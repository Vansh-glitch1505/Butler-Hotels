from typing import Literal

from pydantic import BaseModel, Field


ActionType = Literal[
    "towel_delivery",
    "water_delivery",
    "do_not_clean",
    "cleaning_request",
    "maintenance_request",
    "human_review",
]


class GuestAction(BaseModel):
    type: ActionType
    details: str = Field(min_length=1)
    requires_review: bool = False


class GuestAnalysis(BaseModel):
    actions: list[GuestAction] = Field(default_factory=list)
    needs_review: bool = False
    review_reason: str | None = None