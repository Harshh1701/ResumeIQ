
from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    DateTime,
    JSON,
    ForeignKey,
    Text
)
from sqlalchemy.orm import relationship

from app.database import Base


class User(Base):

    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(100), nullable=False)

    email = Column(
        String(255),
        unique=True,
        index=True,
        nullable=False
    )

    hashed_password = Column(String(255), nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    analyses = relationship(
        "AnalysisHistory",
        back_populates="user"
    )


class AnalysisHistory(Base):

    __tablename__ = "analysis_history"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=True,
        index=True
    )

    filename = Column(String, nullable=False)

    resume_words = Column(Integer, nullable=False)

    # Match scores
    match_score = Column(Float, nullable=False)
    raw_match_score = Column(Float, nullable=True)

    # Weighted scoring information
    total_required_weight = Column(Integer, nullable=True)
    matched_weight = Column(Integer, nullable=True)
    skill_weight_details = Column(JSON, nullable=True)

    # Advanced score analytics
    score_category = Column(String(50), nullable=True)
    score_description = Column(Text, nullable=True)

    # Skill gap and category analytics
    skill_gap_analysis = Column(JSON, nullable=True)
    category_performance = Column(JSON, nullable=True)

    # Skill information
    resume_skills = Column(JSON, nullable=False)
    required_skills = Column(JSON, nullable=False)
    matched_skills = Column(JSON, nullable=False)
    missing_skills = Column(JSON, nullable=False)
    extra_skills = Column(JSON, nullable=False)

    # Recommendations
    recommendations = Column(JSON, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    user = relationship(
        "User",
        back_populates="analyses"
    )
