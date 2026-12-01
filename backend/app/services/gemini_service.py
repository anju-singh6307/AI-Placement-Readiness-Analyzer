
import os
import json
from google import genai
from dotenv import load_dotenv

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_MODEL = os.getenv("GEMINI_MODEL")

if not GEMINI_API_KEY:
    raise RuntimeError("GEMINI_API_KEY is missing from .env")

if not GEMINI_MODEL:
    raise RuntimeError("GEMINI_MODEL is missing from .env")

client = genai.Client(api_key=GEMINI_API_KEY)


def generate_resume_feedback(
    resume_text: str,
    job_title: str,
    job_description: str,
    required_skills: list[str],
    matched_skills: list[str],
    missing_skills: list[str]
) -> dict:

    prompt = f"""
You are an AI career guidance assistant.

Analyze the resume against the target job.

JOB TITLE:
{job_title}

JOB DESCRIPTION:
{job_description}

REQUIRED SKILLS:
{json.dumps(required_skills)}

MATCHED SKILLS:
{json.dumps(matched_skills)}

MISSING SKILLS:
{json.dumps(missing_skills)}

RESUME:
{resume_text[:12000]}

Return ONLY valid JSON with this exact structure:
{{
    "overall_feedback": "Short and practical feedback",
    "strengths": ["strength 1", "strength 2"],
    "improvement_areas": ["area 1", "area 2"],
    "recommended_projects": ["project 1", "project 2"],
    "interview_topics": ["topic 1", "topic 2"],
    "learning_roadmap": [
        {{
            "skill": "skill name",
            "priority": "High",
            "reason": "why this skill matters"
        }}
    ]
}}

Rules:
- Base feedback on the supplied resume and job information.
- Do not invent candidate experience, qualifications, or achievements.
- Focus on practical suggestions for a fresher.
- Use missing skills as learning recommendations, not as claims about proficiency.
"""

    response = client.models.generate_content(
        model=GEMINI_MODEL,
        contents=prompt
    )

    if not response.text:
        raise ValueError("Gemini returned an empty response.")

    result_text = response.text.strip()

    # Remove Markdown code fences if Gemini adds them.
    if result_text.startswith("```"):
        result_text = result_text.replace("```json", "", 1)
        result_text = result_text.rsplit("```", 1)[0].strip()

    result = json.loads(result_text)

    required_keys = {
        "overall_feedback",
        "strengths",
        "improvement_areas",
        "recommended_projects",
        "interview_topics",
        "learning_roadmap"
    }

    if not isinstance(result, dict) or not required_keys.issubset(result):
        raise ValueError("Gemini returned an unexpected response structure.")

    return result
