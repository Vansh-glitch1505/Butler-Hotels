
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.room import Room
from app.models.cleaning_task import CleaningTask
from app.schemas.room import RoomResponse
from app.schemas.cleaning_task import CleaningTaskResponse


router = APIRouter(
    prefix="/rooms",
    tags=["Rooms"]
)


# GET all rooms
@router.get("/", response_model=list[RoomResponse])
def get_all_rooms(db: Session = Depends(get_db)):

    rooms = db.scalars(
        select(Room).order_by(Room.room_number)
    ).all()

    return rooms


# POST checkout guest
@router.post("/{room_id}/checkout")
def checkout_guest(
    room_id: int,
    db: Session = Depends(get_db)
):

    try:
        # Find the room
        room = db.scalar(
            select(Room).where(Room.id == room_id)
        )

        if not room:
            raise HTTPException(
                status_code=404,
                detail="Room not found"
            )

        # Only occupied rooms can be checked out
        if room.status != "occupied":
            raise HTTPException(
                status_code=409,
                detail="Only occupied rooms can be checked out"
            )

        # Update room status
        room.status = "dirty"
        room.guest_name = None

        # Automatically create cleaning task
        task = CleaningTask(
            room_id=room.id,
            task_type="room_cleaning",
            details="Complete checkout cleaning",
            status="pending",
            notes="Guest checkout - room requires cleaning"
        )

        db.add(task)

        # Save both changes together
        db.flush()

        room_data = RoomResponse.model_validate(room)
        task_data = CleaningTaskResponse.model_validate(task)

        db.commit()

        return {
            "message": "Guest checked out successfully. Cleaning task created.",
            "room": room_data,
            "cleaning_task": task_data
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Checkout failed. Please try again."
        )
