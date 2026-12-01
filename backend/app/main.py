
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from app.database import get_db

from app.models.resume import Resume
from app.models.job import JobDescription as JobDescriptionDB
from app.models.match_result import MatchResult
from app.models.ai_feedback import AIFeedback

from app.api.routes.resumes import router as resume_router
from app.services.skill_matcher import compare_skills
from fastapi import Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.resume import Resume
from app.models.job import JobDescription as JobDescriptionDB
from app.models.match_result import MatchResult
from app.services.gemini_service import generate_resume_feedback

# --------------------------------------------------
# CREATE FASTAPI APPLICATION
# --------------------------------------------------

app = FastAPI(
    title="AI Placement Readiness Analyzer",
    description="AI-powered Resume and Job Description Analysis API",
    version="1.0.0"
)


# --------------------------------------------------
# CORS CONFIGURATION
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# --------------------------------------------------
# RESUME ROUTER
# --------------------------------------------------

app.include_router(resume_router)


# --------------------------------------------------
# HOME API
# --------------------------------------------------

@app.get("/")
def home():
    return {
        "message": "Welcome to AI Placement Readiness Analyzer",
        "status": "running"
    }


# --------------------------------------------------
# HEALTH CHECK API
# --------------------------------------------------

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "AI Placement Readiness Analyzer"
    }


# --------------------------------------------------
# JOB DESCRIPTION REQUEST MODEL
# --------------------------------------------------

class JobDescription(BaseModel):

    job_title: str = Field(
        min_length=2,
        max_length=100
    )

    company: str | None = None

    description: str = Field(
        min_length=50,
        max_length=10000
    )

    required_skills: list[str] = Field(
        default_factory=list
    )


# --------------------------------------------------
# CREATE JOB API - SAVE TO POSTGRESQL
# --------------------------------------------------

@app.post("/jobs", status_code=201)
def create_job(
    job: JobDescription,
    db: Session = Depends(get_db)
):

    try:
        # 1. Create database object
        job_record = JobDescriptionDB(
            job_title=job.job_title,
            company=job.company,
            description=job.description,
            required_skills=job.required_skills
        )

        # 2. Add record to database session
        db.add(job_record)

        # 3. Save record in PostgreSQL
        db.commit()

        # 4. Retrieve generated database ID
        db.refresh(job_record)

        # 5. Return saved job information
        return {
            "success": True,
            "message": "Job description saved successfully",
            "job_id": job_record.id,
            "job_title": job_record.job_title,
            "company": job_record.company,
            "description_length": len(job_record.description),
            "required_skills": job_record.required_skills,
            "total_skills": len(job_record.required_skills)
        }

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Database error occurred while saving the job."
        )


# --------------------------------------------------
# DATABASE-BASED SKILL MATCH REQUEST MODEL
# --------------------------------------------------

class SkillMatchRequest(BaseModel):

    resume_id: int = Field(gt=0)

    job_id: int = Field(gt=0)


# --------------------------------------------------
# DATABASE-BASED RESUME AND JOB MATCH API
# --------------------------------------------------

@app.post("/analysis/match")
def match_resume_with_job(
    request: SkillMatchRequest,
    db: Session = Depends(get_db)
):

    # 1. Retrieve resume from PostgreSQL
    resume = db.get(
        Resume,
        request.resume_id
    )

    if not resume:
        raise HTTPException(
            status_code=404,
            detail="Resume not found."
        )

    # 2. Retrieve job from PostgreSQL
    job = db.get(
        JobDescriptionDB,
        request.job_id
    )

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job description not found."
        )

    # 3. Compare resume and job skills
    result = compare_skills(
        resume.skills or [],
        job.required_skills or []
    )

    try:
        # 4. Create matching result record
        match_record = MatchResult(
            resume_id=resume.id,
            job_id=job.id,
            matched_skills=result["matched_skills"],
            missing_skills=result["missing_skills"],
            match_percentage=result["match_percentage"]
        )

        # 5. Save matching result in PostgreSQL
        db.add(match_record)
        db.commit()
        db.refresh(match_record)

        # 6. Return matching result
        return {
            "success": True,
            "message": "Resume and job matched successfully",

            "match_id": match_record.id,

            "resume_id": resume.id,
            "job_id": job.id,

            "job_title": job.job_title,

            "matched_skills": result["matched_skills"],
            "missing_skills": result["missing_skills"],

            "total_required_skills": result["total_required_skills"],
            "total_matched_skills": result["total_matched_skills"],
            "total_missing_skills": result["total_missing_skills"],

            "match_percentage": result["match_percentage"]
        }

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Database error occurred while saving match results."
        )

@app.get("/analysis/history")
def get_analysis_history(db: Session = Depends(get_db)):
    """
    Retrieve previously saved resume and job matching results.
    """

    try:
        history_records = (
            db.query(MatchResult, Resume, JobDescriptionDB)
            .join(
                Resume,
                MatchResult.resume_id == Resume.id
            )
            .join(
                JobDescriptionDB,
                MatchResult.job_id == JobDescriptionDB.id
            )
            .order_by(MatchResult.id.desc())
            .all()
        )

        history = []

        for match, resume, job in history_records:
            history.append({
                "match_id": match.id,
                "resume_id": resume.id,
                "job_id": job.id,

                "candidate_name": resume.candidate_name,
                "resume_filename": resume.filename,

                "job_title": job.job_title,
                "company": job.company,

                "match_percentage": match.match_percentage,

                "matched_skills": match.matched_skills,
                "missing_skills": match.missing_skills,

                "total_matched_skills": len(
                    match.matched_skills or []
                ),

                "total_missing_skills": len(
                    match.missing_skills or []
                )
            })

        return {
            "success": True,
            "total_records": len(history),
            "history": history
        }

    except Exception as error:
        print("Error retrieving analysis history:", error)

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve analysis history."
        )
@app.get("/resumes")
def get_all_resumes(db: Session = Depends(get_db)):
    """
    Retrieve all previously uploaded resumes.
    """

    try:
        resumes = (
            db.query(Resume)
            .order_by(Resume.id.desc())
            .all()
        )

        resume_list = []

        for resume in resumes:
            resume_list.append({
                "resume_id": resume.id,
                "filename": resume.filename,
                "candidate_name": resume.candidate_name,
                "email": resume.email,
                "phone": resume.phone,
                "skills": resume.skills or [],
                "total_skills": len(resume.skills or [])
            })

        return {
            "success": True,
            "total_resumes": len(resume_list),
            "resumes": resume_list
        }

    except Exception as error:
        print("Error retrieving resumes:", error)

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve saved resumes."
        )

@app.get("/jobs")
def get_all_jobs(db: Session = Depends(get_db)):
    """
    Retrieve all saved job descriptions.
    """
    try:
        jobs = (
            db.query(JobDescriptionDB)
            .order_by(JobDescriptionDB.id.desc())
            .all()
        )

        job_list = []

        for job in jobs:
            job_list.append({
                "job_id": job.id,
                "job_title": job.job_title,
                "company": job.company,
                "description": job.description,
                "required_skills": job.required_skills or [],
                "total_skills": len(job.required_skills or [])
            })

        return {
            "success": True,
            "total_jobs": len(job_list),
            "jobs": job_list
        }

    except Exception as error:
        print("Error retrieving jobs:", error)

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve saved jobs."
        )
    # --------------------------------------------------
# AI FEEDBACK REQUEST MODEL
# --------------------------------------------------

class AIFeedbackRequest(BaseModel):
    resume_id: int = Field(gt=0)
    job_id: int = Field(gt=0)
# --------------------------------------------------
# GEMINI AI RESUME FEEDBACK API
# --------------------------------------------------


@app.post("/analysis/ai-feedback")
def get_ai_resume_feedback(
    request: AIFeedbackRequest,
    db: Session = Depends(get_db)
):

    # 1. Fetch saved resume
    resume = db.get(Resume, request.resume_id)

    if not resume:
        raise HTTPException(
            status_code=404,
            detail="Resume not found."
        )

    # 2. Fetch saved job
    job = db.get(JobDescriptionDB, request.job_id)

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job description not found."
        )

    # 3. Calculate matched and missing skills
    result = compare_skills(
        resume.skills or [],
        job.required_skills or []
    )

    # 4. Generate Gemini AI feedback
    try:
        feedback = generate_resume_feedback(
            resume_text=resume.extracted_text or "",
            job_title=job.job_title,
            job_description=job.description,
            required_skills=job.required_skills or [],
            matched_skills=result["matched_skills"],
            missing_skills=result["missing_skills"]
        )

    except Exception as error:
        print("Gemini AI feedback error:", error)

        raise HTTPException(
            status_code=502,
            detail="Unable to generate AI feedback. Please try again."
        )

    # 5. Save AI feedback in PostgreSQL
    try:
        feedback_record = AIFeedback(
            resume_id=resume.id,
            job_id=job.id,
            match_percentage=result["match_percentage"],
            feedback_data=feedback
        )

        db.add(feedback_record)
        db.commit()
        db.refresh(feedback_record)

    except SQLAlchemyError as error:
        db.rollback()
        print("AI feedback database error:", error)

        raise HTTPException(
            status_code=500,
            detail="AI feedback was generated but could not be saved."
        )

    # 6. Return generated and saved feedback
    return {
        "success": True,
        "message": "AI resume feedback generated and saved successfully",

        "feedback_id": feedback_record.id,

        "resume_id": resume.id,
        "job_id": job.id,

        "candidate_name": resume.candidate_name,
        "job_title": job.job_title,

        "match_percentage": result["match_percentage"],

        "created_at": feedback_record.created_at.isoformat(),

        "ai_feedback": feedback_record.feedback_data
    }


    # 1. Fetch saved resume
    resume = db.get(Resume, request.resume_id)

    if not resume:
        raise HTTPException(
            status_code=404,
            detail="Resume not found."
        )

    # 2. Fetch saved job
    job = db.get(JobDescriptionDB, request.job_id)

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job description not found."
        )

    # 3. Calculate matched and missing skills
    result = compare_skills(
        resume.skills or [],
        job.required_skills or []
    )

    try:
        # 4. Generate Gemini AI feedback
        feedback = generate_resume_feedback(
            resume_text=resume.extracted_text or "",
            job_title=job.job_title,
            job_description=job.description,
            required_skills=job.required_skills or [],
            matched_skills=result["matched_skills"],
            missing_skills=result["missing_skills"]
        )

        # 5. Return complete response
        return {
            "success": True,
            "message": "AI resume feedback generated successfully",

            "resume_id": resume.id,
            "job_id": job.id,

            "candidate_name": resume.candidate_name,
            "job_title": job.job_title,

            "match_percentage": result["match_percentage"],

            "ai_feedback": feedback
        }

    except Exception as error:
        print("Gemini AI feedback error:", error)

        raise HTTPException(
            status_code=502,
            detail="Unable to generate AI feedback. Please try again."
        )

# --------------------------------------------------
# AI FEEDBACK HISTORY API
# --------------------------------------------------

@app.get("/analysis/ai-feedback/history")
def get_ai_feedback_history(
    db: Session = Depends(get_db)
):
    """
    Retrieve previously generated AI feedback from PostgreSQL.
    No Gemini API call is made here.
    """

    try:
        feedback_records = (
            db.query(AIFeedback, Resume, JobDescriptionDB)
            .join(
                Resume,
                AIFeedback.resume_id == Resume.id
            )
            .join(
                JobDescriptionDB,
                AIFeedback.job_id == JobDescriptionDB.id
            )
            .order_by(AIFeedback.created_at.desc())
            .all()
        )

        history = []

        for feedback, resume, job in feedback_records:
            history.append({
                "feedback_id": feedback.id,
                "resume_id": resume.id,
                "job_id": job.id,

                "candidate_name": resume.candidate_name,
                "resume_filename": resume.filename,

                "job_title": job.job_title,
                "company": job.company,

                "match_percentage": feedback.match_percentage,
                "created_at": (
                    feedback.created_at.isoformat()
                    if feedback.created_at else None
                ),

                "ai_feedback": feedback.feedback_data
            })

        return {
            "success": True,
            "total_records": len(history),
            "history": history
        }

    except SQLAlchemyError as error:
        print("AI feedback history database error:", error)

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve AI feedback history."
        )
