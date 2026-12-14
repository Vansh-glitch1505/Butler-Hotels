
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict


RoomStatus = Literal["occupied", "dirty", "ready"]


class RoomBase(BaseModel):
    room_number: str


class RoomResponse(BaseModel):
    id: int
    room_number: str
    status: RoomStatus
    guest_name: str | None
    expected_arrival: datetime | None

    model_config = ConfigDict(from_attributes=True)


class CheckInRequest(BaseModel):
    guest_name: str


class RoomStatusUpdate(BaseModel):
    status: RoomStatus
