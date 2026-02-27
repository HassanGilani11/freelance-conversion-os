from pydantic import BaseModel, Field
from typing import List

class AnswerCreate(BaseModel):
    question_id: int
    answer_value: int = Field(..., ge=0, le=4, description="Score value, typically between 0 and 4")

class AssessmentCreate(BaseModel):
    answers: List[AnswerCreate] = Field(..., min_length=15, max_length=15, description="Must provide exactly 15 answers")

class AssessmentResponse(BaseModel):
    id: int | None = None
    total_score: float
    risk_level: str
    suggestions: List[str]
    created_at: str | None = None
