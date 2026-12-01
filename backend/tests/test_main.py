
from unittest.mock import MagicMock

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.database import get_db
from sqlalchemy.exc import SQLAlchemyError

client = TestClient(app)


# -----------------------------
# Basic API Tests
# -----------------------------

def test_home_endpoint():
    response = client.get("/")

    assert response.status_code == 200

    assert response.json() == {
        "message": "Welcome to AI Placement Readiness Analyzer",
        "status": "running"
    }


def test_health_endpoint():
    response = client.get("/health")

    assert response.status_code == 200

    assert response.json() == {
        "status": "healthy",
        "application": "AI Placement Readiness Analyzer"
    }


def test_openapi_documentation():
    response = client.get("/openapi.json")

    assert response.status_code == 200

    data = response.json()

    assert data["info"]["title"] == "AI Placement Readiness Analyzer"
    assert "/" in data["paths"]
    assert "/health" in data["paths"]


# -----------------------------
# Input Validation Tests
# -----------------------------

def test_create_job_with_short_description():
    response = client.post(
        "/jobs",
        json={
            "job_title": "Python Developer",
            "company": "Test Company",
            "description": "Too short",
            "required_skills": ["Python"]
        }
    )

    assert response.status_code == 422


def test_match_with_invalid_ids():
    response = client.post(
        "/analysis/match",
        json={
            "resume_id": 0,
            "job_id": 0
        }
    )

    assert response.status_code == 422


# -----------------------------
# Mock Database Fixture
# -----------------------------

@pytest.fixture
def mock_db():
    db = MagicMock()

    app.dependency_overrides[get_db] = lambda: db

    yield db

    app.dependency_overrides.pop(get_db, None)


# -----------------------------
# Resume API Tests
# -----------------------------

def test_get_all_resumes_empty(mock_db):
    mock_db.query.return_value.order_by.return_value.all.return_value = []

    response = client.get("/resumes")

    assert response.status_code == 200

    assert response.json() == {
        "success": True,
        "total_resumes": 0,
        "resumes": []
    }


# -----------------------------
# Job API Tests
# -----------------------------

def test_get_all_jobs_empty(mock_db):
    mock_db.query.return_value.order_by.return_value.all.return_value = []

    response = client.get("/jobs")

    assert response.status_code == 200

    assert response.json() == {
        "success": True,
        "total_jobs": 0,
        "jobs": []
    }

def test_get_all_resumes_with_records(mock_db):
    resume = MagicMock()
    resume.id = 1
    resume.filename = "anju_resume.pdf"
    resume.candidate_name = "Anju Singh"
    resume.email = "anju@example.com"
    resume.phone = "9876543210"
    resume.skills = ["Python", "SQL", "FastAPI"]

    mock_db.query.return_value.order_by.return_value.all.return_value = [
        resume
    ]

    response = client.get("/resumes")

    assert response.status_code == 200

    data = response.json()

    assert data["success"] is True
    assert data["total_resumes"] == 1
    assert data["resumes"][0]["filename"] == "anju_resume.pdf"
    assert data["resumes"][0]["candidate_name"] == "Anju Singh"
    assert data["resumes"][0]["total_skills"] == 3


def test_get_all_jobs_with_records(mock_db):
    job = MagicMock()
    job.id = 1
    job.job_title = "Python Developer"
    job.company = "ABC Technologies"
    job.description = "Python backend developer role."
    job.required_skills = ["Python", "FastAPI", "SQL"]

    mock_db.query.return_value.order_by.return_value.all.return_value = [
        job
    ]

    response = client.get("/jobs")

    assert response.status_code == 200

    data = response.json()

    assert data["success"] is True
    assert data["total_jobs"] == 1
    assert data["jobs"][0]["job_title"] == "Python Developer"
    assert data["jobs"][0]["company"] == "ABC Technologies"
    assert data["jobs"][0]["total_skills"] == 3

def test_upload_resume_rejects_non_pdf():
    response = client.post(
        "/resumes/upload",
        files={
            "file": (
                "resume.txt",
                b"This is not a PDF file",
                "text/plain"
            )
        }
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Only PDF files are allowed."


def test_upload_resume_rejects_empty_pdf():
    response = client.post(
        "/resumes/upload",
        files={
            "file": (
                "resume.pdf",
                b"",
                "application/pdf"
            )
        }
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Uploaded file is empty."


def test_upload_resume_rejects_invalid_pdf():
    response = client.post(
        "/resumes/upload",
        files={
            "file": (
                "resume.pdf",
                b"This is not a valid PDF",
                "application/pdf"
            )
        }
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Invalid PDF file."
def test_upload_resume_rejects_large_file():
    large_file = b"%PDF-" + (b"A" * (5 * 1024 * 1024))

    response = client.post(
        "/resumes/upload",
        files={
            "file": (
                "large_resume.pdf",
                large_file,
                "application/pdf"
            )
        }
    )

    assert response.status_code == 413
    assert response.json()["detail"] == "File size cannot exceed 5 MB."

def test_get_all_resumes_database_error(mock_db):
    mock_db.query.side_effect = SQLAlchemyError("Database connection failed")

    response = client.get("/resumes")

    assert response.status_code == 500
    assert response.json()["detail"] == "Unable to retrieve saved resumes."


def test_get_all_jobs_database_error(mock_db):
    mock_db.query.side_effect = SQLAlchemyError("Database connection failed")

    response = client.get("/jobs")

    assert response.status_code == 500
    assert response.json()["detail"] == "Unable to retrieve saved jobs."


