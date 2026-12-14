
from sqlalchemy import select

from app.database import Base, engine, SessionLocal
from app.models import Room, CleaningTask


# Create all database tables
Base.metadata.create_all(bind=engine)


# Initial sample rooms
initial_rooms = [
    {"room_number": "101", "status": "occupied", "guest_name": "John Smith"},
    {"room_number": "102", "status": "dirty", "guest_name": None},
    {"room_number": "103", "status": "ready", "guest_name": None},
    {"room_number": "104", "status": "occupied", "guest_name": "Emma Wilson"},
    {"room_number": "105", "status": "ready", "guest_name": None},
    {"room_number": "106", "status": "dirty", "guest_name": None},
    {"room_number": "107", "status": "ready", "guest_name": None},
    {"room_number": "108", "status": "occupied", "guest_name": "David Brown"},
    {"room_number": "109", "status": "ready", "guest_name": None},
    {"room_number": "110", "status": "ready", "guest_name": None},
]


def initialize_database():
    db = SessionLocal()

    try:
        for room_data in initial_rooms:
            existing_room = db.scalar(
                select(Room).where(
                    Room.room_number == room_data["room_number"]
                )
            )

            if existing_room:
                continue

            room = Room(**room_data)
            db.add(room)
            db.flush()

            if room.status == "dirty":
                task = CleaningTask(
                    room_id=room.id,
                    status="pending",
                    notes="Initial housekeeping task"
                )
                db.add(task)

        db.commit()
        print("Database initialized successfully!")
        print("10 sample rooms are ready.")

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    initialize_database()
