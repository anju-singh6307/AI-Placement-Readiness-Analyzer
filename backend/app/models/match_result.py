
from sqlalchemy import Integer, Float, ForeignKey
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class MatchResult(Base):
    __tablename__ = "match_results"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True
    )

    resume_id: Mapped[int] = mapped_column(
        ForeignKey("resumes.id", ondelete="CASCADE"),
        nullable=False
    )

    job_id: Mapped[int] = mapped_column(
        ForeignKey("job_descriptions.id", ondelete="CASCADE"),
        nullable=False
    )

    matched_skills: Mapped[list] = mapped_column(
        JSONB,
        default=list,
        nullable=False
    )

    missing_skills: Mapped[list] = mapped_column(
        JSONB,
        default=list,
        nullable=False
    )

    match_percentage: Mapped[float] = mapped_column(
        Float,
        nullable=False
    )
