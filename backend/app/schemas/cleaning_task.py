
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict


TaskStatus = Literal["pending", "in_progress", "completed"]


class CleaningTaskResponse(BaseModel):
    id: int
    room_id: int
    assigned_cleaner: str | None
    status: TaskStatus
    notes: str | None
    created_at: datetime
    completed_at: datetime | None
    task_type: str
    details: str | None

    model_config = ConfigDict(from_attributes=True)


class CleanerAssignment(BaseModel):
    assigned_cleaner: str


class TaskCompletion(BaseModel):
    notes: str | None = None
