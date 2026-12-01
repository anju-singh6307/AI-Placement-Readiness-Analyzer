
import re


# Skills supported by our initial extraction engine
SKILL_DATABASE = [
    "Python",
    "Java",
    "C++",
    "JavaScript",
    "TypeScript",
    "SQL",
    "HTML",
    "CSS",
    "React.js",
    "Node.js",
    "Express.js",
    "FastAPI",
    "Django",
    "Flask",
    "MongoDB",
    "MySQL",
    "PostgreSQL",
    "Git",
    "GitHub",
    "Docker",
    "AWS",
    "Machine Learning",
    "Deep Learning",
    "Generative AI",
    "Power BI",
    "Excel",
    "Pandas",
    "NumPy"
]


# Recognized resume section headings
SECTION_ALIASES = {
    "education": [
        "education",
        "academic qualifications",
        "educational qualifications"
    ],
    "skills": [
        "skills",
        "technical skills",
        "technical expertise"
    ],
    "projects": [
        "projects",
        "academic projects",
        "personal projects"
    ],
    "experience": [
        "experience",
        "work experience",
        "professional experience",
        "internship"
    ]
}


def normalize_text(text: str) -> str:
    """Clean unnecessary whitespace."""

    text = text.replace("\r", "\n")
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)

    return text.strip()


def extract_email(text: str):
    """Extract email address."""

    pattern = r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b"

    match = re.search(pattern, text)

    return match.group(0) if match else None


def extract_phone(text: str):
    """Extract a likely Indian mobile number."""

    pattern = r"(?<!\d)(?:\+91[\s-]?)?[6-9]\d{9}(?!\d)"

    match = re.search(pattern, text)

    if not match:
        return None

    return match.group(0)


def extract_name(text: str):
    """
    Heuristic: use the first non-empty line
    if it looks like a candidate name.
    """

    lines = [
        line.strip()
        for line in text.splitlines()
        if line.strip()
    ]

    if not lines:
        return None

    candidate = lines[0]

    if len(candidate) > 60:
        return None

    if "@" in candidate or re.search(r"\d", candidate):
        return None

    if not re.fullmatch(
        r"[A-Za-z][A-Za-z .'-]*",
        candidate
    ):
        return None

    return candidate


def extract_skills(text: str):
    """Identify skills from our predefined skill database."""

    found_skills = []

    normalized_text = text.lower()

    for skill in SKILL_DATABASE:

        pattern = (
            r"(?<![a-z0-9])"
            + re.escape(skill.lower())
            + r"(?![a-z0-9])"
        )

        if re.search(pattern, normalized_text):
            found_skills.append(skill)

    return found_skills


def detect_sections(text: str):
    """Extract content under recognized resume headings."""

    lines = text.splitlines()

    heading_lookup = {}

    for section, aliases in SECTION_ALIASES.items():
        for alias in aliases:
            heading_lookup[alias] = section

    sections = {}
    current_section = None

    for line in lines:

        cleaned = line.strip().lower()
        cleaned = re.sub(r"[:\s]+$", "", cleaned)

        if cleaned in heading_lookup:

            current_section = heading_lookup[cleaned]

            sections.setdefault(current_section, [])

            continue

        if current_section and line.strip():

            sections[current_section].append(
                line.strip()
            )

    return {
        section: content[:30]
        for section, content in sections.items()
    }


def analyze_resume(text: str) -> dict:
    """Generate a structured resume profile."""

    cleaned_text = normalize_text(text)

    skills = extract_skills(cleaned_text)

    sections = detect_sections(cleaned_text)

    return {
        "candidate_name": extract_name(cleaned_text),
        "email": extract_email(cleaned_text),
        "phone": extract_phone(cleaned_text),
        "skills": skills,
        "education": sections.get("education", []),
        "projects": sections.get("projects", []),
        "experience": sections.get("experience", []),
        "extraction_method": "rule_based"
    }
