
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.room import Room
from app.models.guest_request import GuestRequest
from app.models.cleaning_task import CleaningTask

from app.schemas.guest_request import (
    GuestRequestCreate,
    GuestRequestResponse
)

from app.services.ai_service import analyze_guest_request


router = APIRouter(
    prefix="/guest-requests",
    tags=["Guest Requests"]
)


TASK_TYPE_MAPPING = {
    "towel_delivery": "towel_delivery",
    "water_delivery": "water_delivery",
    "cleaning_request": "cleaning_request",
    "maintenance_request": "maintenance_request"
}


# Used when staff need to classify an AI-generated human_review action.
class ActionApprovalRequest(BaseModel):
    action_type: Literal[
        "towel_delivery",
        "water_delivery",
        "do_not_clean",
        "cleaning_request",
        "maintenance_request"
    ] | None = None

    details: str | None = Field(
        default=None,
        min_length=1,
        max_length=1000
    )


def update_request_status(guest_request: GuestRequest):
    """
    Recalculate the overall request status
    after an individual action is reviewed.
    """

    actions = guest_request.extracted_actions or []

    pending_count = sum(
        action.get("status") == "pending_review"
        for action in actions
    )

    resolved_count = sum(
        action.get("status") in ["processed", "rejected"]
        for action in actions
    )

    if pending_count and resolved_count:
        guest_request.status = "partially_processed"

    elif pending_count:
        guest_request.status = "pending_review"

    else:
        guest_request.status = "processed"
        guest_request.review_reason = None


def create_task_from_action(
    action: dict,
    room_id: int,
    guest_request_id: int,
    db: Session
):
    """
    Create a task for an approved actionable request.
    """

    task_type = TASK_TYPE_MAPPING.get(action["type"])

    # do_not_clean is an instruction, not a task.
    if task_type is None:
        return

    task = CleaningTask(
        room_id=room_id,
        task_type=task_type,
        details=action["details"],
        status="pending",
        notes=f"Created from guest request #{guest_request_id}"
    )

    db.add(task)


# Submit and automatically process a guest request
@router.post(
    "/",
    response_model=GuestRequestResponse,
    status_code=201
)
def create_guest_request(
    request: GuestRequestCreate,
    db: Session = Depends(get_db)
):

    # 1. Verify that the room exists
    room = db.scalar(
        select(Room).where(Room.id == request.room_id)
    )

    if not room:
        raise HTTPException(
            status_code=404,
            detail="Room not found"
        )

    # 2. Save the original message FIRST
    guest_request = GuestRequest(
        room_id=request.room_id,
        original_request=request.original_request,
        status="pending_review"
    )

    db.add(guest_request)
    db.commit()
    db.refresh(guest_request)

    # 3. Analyze the guest message using Groq
    try:
        analysis = analyze_guest_request(
            request.original_request
        )

    except Exception:
        db.rollback()

        guest_request = db.get(
            GuestRequest,
            guest_request.id
        )

        guest_request.status = "pending_review"
        guest_request.review_reason = (
            "AI processing failed. Staff must review "
            "the original guest request."
        )

        guest_request.extracted_actions = [
            {
                "type": "human_review",
                "details": "AI could not process this request.",
                "requires_review": True,
                "status": "pending_review"
            }
        ]

        db.commit()
        db.refresh(guest_request)

        return guest_request

    # 4. Store extracted actions
    actions = [
        action.model_dump()
        for action in analysis.actions
    ]

    if not actions:
        guest_request.extracted_actions = [
            {
                "type": "human_review",
                "details": "No actionable request could be extracted.",
                "requires_review": True,
                "status": "pending_review"
            }
        ]

        guest_request.status = "pending_review"
        guest_request.review_reason = (
            analysis.review_reason
            or "No actionable request could be extracted."
        )

        db.commit()
        db.refresh(guest_request)

        return guest_request

    # 5. Process each action independently
    processed_count = 0
    review_count = 0

    for action in actions:

        action_type = action["type"]

        requires_review = (
            action.get("requires_review", False)
            or action_type == "human_review"
            or analysis.needs_review
        )

        if requires_review:
            action["status"] = "pending_review"
            review_count += 1

        else:
            if action_type in TASK_TYPE_MAPPING:
                create_task_from_action(
                    action=action,
                    room_id=room.id,
                    guest_request_id=guest_request.id,
                    db=db
                )

            action["status"] = "processed"
            processed_count += 1

    guest_request.extracted_actions = actions

    if review_count > 0 and processed_count > 0:
        guest_request.status = "partially_processed"

    elif review_count > 0:
        guest_request.status = "pending_review"

    else:
        guest_request.status = "processed"

    if review_count > 0:
        guest_request.review_reason = (
            analysis.review_reason
            or "One or more actions require staff review."
        )
    else:
        guest_request.review_reason = None

    db.commit()
    db.refresh(guest_request)

    return guest_request


# Retrieve all guest requests
@router.get(
    "/",
    response_model=list[GuestRequestResponse]
)
def get_guest_requests(
    db: Session = Depends(get_db)
):

    requests = db.scalars(
        select(GuestRequest).order_by(
            GuestRequest.created_at.desc()
        )
    ).all()

    return requests


# Retrieve only requests that contain pending actions
@router.get(
    "/pending",
    response_model=list[GuestRequestResponse]
)
def get_pending_guest_requests(
    db: Session = Depends(get_db)
):

    requests = db.scalars(
        select(GuestRequest)
        .where(
            GuestRequest.status.in_([
                "pending_review",
                "partially_processed"
            ])
        )
        .order_by(GuestRequest.created_at.desc())
    ).all()

    return [
        request
        for request in requests
        if any(
            action.get("status") == "pending_review"
            for action in (request.extracted_actions or [])
        )
    ]


# Retrieve one guest request by ID
@router.get(
    "/{request_id}",
    response_model=GuestRequestResponse
)
def get_guest_request(
    request_id: int,
    db: Session = Depends(get_db)
):

    guest_request = db.get(GuestRequest, request_id)

    if not guest_request:
        raise HTTPException(
            status_code=404,
            detail="Guest request not found"
        )

    return guest_request


# Approve one individual action
@router.patch(
    "/{request_id}/actions/{action_index}/approve",
    response_model=GuestRequestResponse
)
def approve_guest_action(
    request_id: int,
    action_index: int,
    approval: ActionApprovalRequest | None = None,
    db: Session = Depends(get_db)
):

    # Lock the request to prevent simultaneous duplicate approvals.
    guest_request = db.scalar(
        select(GuestRequest)
        .where(GuestRequest.id == request_id)
        .with_for_update()
    )

    if not guest_request:
        raise HTTPException(
            status_code=404,
            detail="Guest request not found"
        )

    actions = list(guest_request.extracted_actions or [])

    if action_index < 0 or action_index >= len(actions):
        raise HTTPException(
            status_code=404,
            detail="Action not found"
        )

    action = dict(actions[action_index])

    if action.get("status") != "pending_review":
        raise HTTPException(
            status_code=409,
            detail="This action has already been reviewed or processed."
        )

    # Human review placeholders need staff to classify the action.
    if action["type"] == "human_review":

        if (
            approval is None
            or approval.action_type is None
            or not approval.details
        ):
            raise HTTPException(
                status_code=400,
                detail=(
                    "To approve a human_review action, provide "
                    "action_type and details."
                )
            )

        action["type"] = approval.action_type
        action["details"] = approval.details

    # Create a task if this approved action requires one.
    create_task_from_action(
        action=action,
        room_id=guest_request.room_id,
        guest_request_id=guest_request.id,
        db=db
    )

    action["requires_review"] = False
    action["status"] = "processed"

    actions[action_index] = action

    # Reassign JSON so SQLAlchemy detects the change.
    guest_request.extracted_actions = actions

    update_request_status(guest_request)

    db.commit()
    db.refresh(guest_request)

    return guest_request


# Reject one individual action
@router.patch(
    "/{request_id}/actions/{action_index}/reject",
    response_model=GuestRequestResponse
)
def reject_guest_action(
    request_id: int,
    action_index: int,
    db: Session = Depends(get_db)
):

    guest_request = db.scalar(
        select(GuestRequest)
        .where(GuestRequest.id == request_id)
        .with_for_update()
    )

    if not guest_request:
        raise HTTPException(
            status_code=404,
            detail="Guest request not found"
        )

    actions = list(guest_request.extracted_actions or [])

    if action_index < 0 or action_index >= len(actions):
        raise HTTPException(
            status_code=404,
            detail="Action not found"
        )

    action = dict(actions[action_index])

    if action.get("status") != "pending_review":
        raise HTTPException(
            status_code=409,
            detail="This action has already been reviewed or processed."
        )

    action["status"] = "rejected"

    actions[action_index] = action

    guest_request.extracted_actions = actions

    update_request_status(guest_request)

    db.commit()
    db.refresh(guest_request)
    return guest_request
