from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.models.base import Base

class Assessment(Base):
    __tablename__ = "assessments"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=True, index=True)
    total_score = Column(Float, nullable=False)
    risk_level = Column(String, index=True, nullable=False)
    suggestions = Column(Text, nullable=False)  # Store JSON string of suggestions array
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    answers = relationship("AssessmentAnswer", back_populates="assessment", cascade="all, delete-orphan")
    user = relationship("User", back_populates="assessments")

class AssessmentAnswer(Base):
    __tablename__ = "assessment_answers"

    id = Column(Integer, primary_key=True, index=True)
    assessment_id = Column(Integer, ForeignKey("assessments.id", ondelete="CASCADE"), nullable=False)
    question_id = Column(Integer, index=True, nullable=False)
    answer_value = Column(Integer, nullable=False)
    weight = Column(Float, nullable=False)

    assessment = relationship("Assessment", back_populates="answers")
