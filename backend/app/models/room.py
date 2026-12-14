
from datetime import datetime

from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from app.models.guest_request import GuestRequest
from sqlalchemy import String, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Room(Base):
    __tablename__ = "rooms"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)

    room_number: Mapped[str] = mapped_column(
        String(10),
        unique=True,
        nullable=False
    )

    status: Mapped[str] = mapped_column(
        String(20),
        default="ready",
        nullable=False
    )

    guest_name: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True
    )

    expected_arrival: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True
    )

    tasks: Mapped[list["CleaningTask"]] = relationship(
        back_populates="room",
        cascade="all, delete-orphan"
    )

    guest_requests: Mapped[list["GuestRequest"]] = relationship(
    back_populates="room",
    cascade="all, delete-orphan"
    )
