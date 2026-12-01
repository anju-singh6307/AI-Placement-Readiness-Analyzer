
from fastapi import (
    APIRouter,
    UploadFile,
    File,
    HTTPException,
    status,
    Depends
)

from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from app.database import get_db
from app.models.resume import Resume

from app.services.resume_parser import extract_resume_text
from app.services.resume_analyzer import analyze_resume


router = APIRouter(
    prefix="/resumes",
    tags=["Resumes"]
)

MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB


@router.post("/upload", status_code=status.HTTP_200_OK)
async def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):

    try:
        # 1. Validate filename and extension
        if not file.filename:
            raise HTTPException(
                status_code=400,
                detail="Filename is required."
            )

        if not file.filename.lower().endswith(".pdf"):
            raise HTTPException(
                status_code=400,
                detail="Only PDF files are allowed."
            )

        # 2. Read maximum 5 MB + 1 byte
        file_bytes = await file.read(MAX_FILE_SIZE + 1)

        # 3. Validate file size
        if not file_bytes:
            raise HTTPException(
                status_code=400,
                detail="Uploaded file is empty."
            )

        if len(file_bytes) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=413,
                detail="File size cannot exceed 5 MB."
            )

        # 4. Validate PDF signature
        if not file_bytes.startswith(b"%PDF-"):
            raise HTTPException(
                status_code=400,
                detail="Invalid PDF file."
            )

        # 5. Extract text from PDF
        result = extract_resume_text(file_bytes)

        # 6. Analyze extracted resume text
        profile = analyze_resume(
            result["extracted_text"]
        )

        # 7. Create database record
        resume_record = Resume(
            filename=file.filename,
            candidate_name=profile.get("candidate_name"),
            email=profile.get("email"),
            phone=profile.get("phone"),
            skills=profile.get("skills", []),
            extracted_text=result["extracted_text"]
        )

        # 8. Save record in PostgreSQL
        db.add(resume_record)
        db.commit()
        db.refresh(resume_record)

        # 9. Return response
        return {
            "success": True,
            "message": "Resume uploaded, analyzed and saved successfully",
            "resume_id": resume_record.id,
            "filename": resume_record.filename,
            "total_pages": result["total_pages"],
            "extracted_characters": result["extracted_characters"],
            "candidate_profile": profile
        }

    except HTTPException:
        raise

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Database error occurred while saving the resume."
        )

    finally:
        await file.close()
