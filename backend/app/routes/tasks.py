
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.room import Room
from app.models.cleaning_task import CleaningTask

from app.schemas.room import RoomResponse
from app.schemas.cleaning_task import (
    CleaningTaskResponse,
    CleanerAssignment,
)


router = APIRouter(
    prefix="/tasks",
    tags=["Cleaning Tasks"]
)


# GET all cleaning tasks
@router.get("/", response_model=list[CleaningTaskResponse])
def get_all_tasks(db: Session = Depends(get_db)):

    tasks = db.scalars(
        select(CleaningTask).order_by(
            CleaningTask.created_at.desc()
        )
    ).all()

    return tasks


# ASSIGN cleaner
@router.patch(
    "/{task_id}/assign",
    response_model=CleaningTaskResponse
)
def assign_cleaner(
    task_id: int,
    request: CleanerAssignment,
    db: Session = Depends(get_db)
):

    try:
        task = db.get(CleaningTask, task_id)

        if not task:
            raise HTTPException(
                status_code=404,
                detail="Cleaning task not found"
            )

        if task.status == "completed":
            raise HTTPException(
                status_code=409,
                detail="Cannot assign a completed task"
            )

        cleaner_name = request.assigned_cleaner.strip()

        if not cleaner_name:
            raise HTTPException(
                status_code=422,
                detail="Cleaner name cannot be empty"
            )

        task.assigned_cleaner = cleaner_name
        task.status = "in_progress"

        db.commit()
        db.refresh(task)

        return task

    except HTTPException:
        db.rollback()
        raise

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Cleaner assignment failed"
        )


# COMPLETE task
@router.patch("/{task_id}/complete")
def complete_task(
    task_id: int,
    db: Session = Depends(get_db)
):

    try:
        task = db.scalar(
            select(CleaningTask)
            .where(CleaningTask.id == task_id)
            .with_for_update()
        )

        if not task:
            raise HTTPException(
                status_code=404,
                detail="Cleaning task not found"
            )

        if task.status == "completed":
            raise HTTPException(
                status_code=409,
                detail="Task is already completed"
            )

        if not task.assigned_cleaner:
            raise HTTPException(
                status_code=409,
                detail="Assign a cleaner before completing this task"
            )

        room = db.scalar(
            select(Room)
            .where(Room.id == task.room_id)
            .with_for_update()
        )

        if not room:
            raise HTTPException(
                status_code=404,
                detail="Associated room not found"
            )

        # Mark the task as completed
        task.status = "completed"
        task.completed_at = datetime.now(timezone.utc)

        # Only room-cleaning tasks can make a room ready
        if task.task_type == "room_cleaning":

            other_active_cleaning_tasks = db.scalar(
                select(CleaningTask.id).where(
                    CleaningTask.room_id == room.id,
                    CleaningTask.id != task.id,
                    CleaningTask.task_type == "room_cleaning",
                    CleaningTask.status.in_(
                        ["pending", "in_progress"]
                    )
                ).limit(1)
            )

            # Room becomes ready only when all room-cleaning
            # tasks have been completed
            if other_active_cleaning_tasks is None:
                room.status = "ready"

        # Prepare response before committing
        task_data = CleaningTaskResponse.model_validate(task)
        room_data = RoomResponse.model_validate(room)

        db.commit()

        return {
            "message": "Task completed successfully",
            "task": task_data,
            "room": room_data
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Task completion failed"
        )
