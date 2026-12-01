
from sqlalchemy import Integer, String, Text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class JobDescription(Base):
    __tablename__ = "job_descriptions"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True
    )

    job_title: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    company: Mapped[str | None] = mapped_column(
        String(150),
        nullable=True
    )

    description: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )

    required_skills: Mapped[list] = mapped_column(
        JSONB,
        default=list,
        nullable=False
    )
