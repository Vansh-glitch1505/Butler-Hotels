
from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field


class GuestRequestCreate(BaseModel):
    room_id: int

    original_request: str = Field(
        min_length=5,
        max_length=2000
    )


class GuestRequestResponse(BaseModel):
    id: int
    room_id: int
    original_request: str

    extracted_actions: list[Any] | None

    status: Literal[
        "processed",
        "pending_review",
        "partially_processed",
        "failed"
    ]

    review_reason: str | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
