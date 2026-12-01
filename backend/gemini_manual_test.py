
from app.services.gemini_service import generate_resume_feedback

result = generate_resume_feedback(
    resume_text="Python, SQL, FastAPI, PostgreSQL. B.Tech Computer Science fresher.",
    job_title="Python Backend Developer",
    job_description="Looking for a fresher with Python, FastAPI, SQL and REST API knowledge.",
    required_skills=["Python", "FastAPI", "SQL", "REST APIs"],
    matched_skills=["Python", "FastAPI", "SQL"],
    missing_skills=["REST APIs"]
)

print("\nGEMINI AI FEEDBACK:\n")
print(result)
