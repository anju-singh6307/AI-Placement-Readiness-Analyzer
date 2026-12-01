
# Standard skill names and their accepted aliases.
SKILL_ALIASES = {
    "python": ["python", "python3"],
    "javascript": ["javascript", "js", "ecmascript"],
    "typescript": ["typescript", "ts"],
    "react.js": ["react", "reactjs", "react.js"],
    "node.js": ["node", "nodejs", "node.js"],
    "express.js": ["express", "expressjs", "express.js"],
    "fastapi": ["fastapi", "fast api"],
    "machine learning": ["machine learning", "ml"],
    "deep learning": ["deep learning", "dl"],
    "generative ai": ["generative ai", "gen ai", "genai"],
    "natural language processing": [
        "natural language processing",
        "nlp"
    ],
    "rest apis": ["rest api", "rest apis", "restful api", "restful apis"],
    "postgresql": ["postgres", "postgresql"],
    "mongodb": ["mongo", "mongodb"],
    "power bi": ["powerbi", "power bi"],
    "scikit-learn": ["sklearn", "scikit-learn"],
    "c++": ["cpp", "c++"],
    "c#": ["c sharp", "c#"],
}


def normalize_skill(skill: str) -> str:
    """
    Convert a skill name or alias into its standard name.
    """
    cleaned_skill = " ".join(skill.strip().casefold().split())

    for canonical_name, aliases in SKILL_ALIASES.items():
        if cleaned_skill in aliases:
            return canonical_name

    return cleaned_skill


def compare_skills(
    resume_skills: list[str],
    required_skills: list[str]
) -> dict:
    """
    Compare resume skills against job requirements.

    Supports equivalent names through skill normalization.
    """

    normalized_resume_skills = {
        normalize_skill(skill)
        for skill in resume_skills
        if isinstance(skill, str) and skill.strip()
    }

    matched_skills = []
    missing_skills = []

    for skill in required_skills:
        if not isinstance(skill, str):
            continue

        cleaned_skill = skill.strip()

        if not cleaned_skill:
            continue

        normalized_job_skill = normalize_skill(cleaned_skill)

        if normalized_job_skill in normalized_resume_skills:
            matched_skills.append(cleaned_skill)
        else:
            missing_skills.append(cleaned_skill)

    total_required = len(matched_skills) + len(missing_skills)

    match_percentage = (
        round((len(matched_skills) / total_required) * 100, 2)
        if total_required > 0
        else 0.0
    )

    return {
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "total_required_skills": total_required,
        "total_matched_skills": len(matched_skills),
        "total_missing_skills": len(missing_skills),
        "match_percentage": match_percentage
    }
