
import re


# ==========================================================
# 1. SKILLS DATABASE
# ==========================================================

SKILLS_DATABASE = [
    # Programming Languages
    "python", "java", "javascript", "typescript",
    "c", "c++", "c#", "go", "rust", "php",
    "ruby", "swift", "kotlin", "r", "scala",

    # Web Development
    "html", "css", "react", "react native", "angular",
    "vue", "node.js", "express", "next.js", "fastapi",
    "django", "flask", "spring boot", "tailwind css",
    "bootstrap", "jquery",

    # Databases
    "sql", "mysql", "postgresql", "mongodb", "redis",
    "sqlite", "oracle", "microsoft sql server",
    "firebase", "elasticsearch",

    # Cloud and DevOps
    "aws", "azure", "google cloud", "docker",
    "kubernetes", "jenkins", "git", "github", "gitlab",
    "ci/cd", "terraform", "linux", "bash", "nginx",

    # AI and Data Science
    "machine learning", "deep learning",
    "artificial intelligence", "natural language processing",
    "computer vision", "data science", "data analysis",
    "data engineering", "pandas", "numpy", "tensorflow",
    "pytorch", "scikit-learn", "matplotlib", "seaborn",
    "opencv", "generative ai", "large language models",

    # Data Visualisation and Office Tools
    "power bi", "tableau", "excel", "power query",
    "power pivot",

    # APIs and Architecture
    "rest api", "graphql", "microservices", "system design",
    "object oriented programming", "data structures",
    "algorithms",

    # Cybersecurity and Networking
    "cybersecurity", "networking", "ethical hacking",
    "penetration testing", "cryptography", "network security",

    # Software Development and Testing
    "software development", "software testing",
    "unit testing", "integration testing", "selenium",
    "pytest", "agile", "scrum", "jira",

    # Soft Skills
    "communication", "leadership", "problem solving",
    "teamwork", "critical thinking", "time management",
    "adaptability", "project management",
]


# ==========================================================
# 2. SKILL SYNONYMS
# ==========================================================

SKILL_SYNONYMS = {
    "python": ["python programming"],

    "javascript": ["js", "ecmascript", "javascript programming"],
    "typescript": ["ts"],

    "c++": ["cpp"],
    "c#": ["c sharp", "c-sharp"],

    "react": ["react.js", "reactjs"],
    "react native": ["react-native", "reactnative"],
    "node.js": ["nodejs", "node js"],
    "express": ["express.js", "expressjs"],
    "next.js": ["nextjs", "next js"],

    "fastapi": ["fast api"],
    "django": ["django framework"],

    "postgresql": ["postgres", "postgre sql"],
    "mongodb": ["mongo db"],

    "microsoft sql server": [
        "ms sql server", "mssql", "sql server"
    ],

    "aws": ["amazon web services"],
    "azure": ["microsoft azure"],
    "google cloud": ["gcp", "google cloud platform"],

    "docker": ["containerisation", "containerization"],
    "kubernetes": ["k8s"],

    "git": ["version control with git"],

    "machine learning": ["ml"],
    "deep learning": ["dl"],
    "artificial intelligence": ["ai"],
    "natural language processing": ["nlp"],
    "computer vision": ["cv"],

    "scikit-learn": ["sklearn", "scikit learn"],
    "tensorflow": ["tensor flow"],
    "pytorch": ["torch"],

    "power bi": ["powerbi", "microsoft power bi"],

    "rest api": [
        "restful api",
        "restful apis",
        "rest apis",
        "representational state transfer",
    ],

    "graphql": ["graph ql"],

    "ci/cd": [
        "continuous integration",
        "continuous delivery",
        "continuous deployment",
    ],

    "object oriented programming": [
        "oop", "object-oriented programming"
    ],

    "data structures": ["data structure", "dsa"],
    "algorithms": ["algorithm"],

    "cybersecurity": [
        "cyber security", "information security"
    ],

    "ethical hacking": ["white hat hacking"],
    "penetration testing": ["pen testing"],

    "agile": ["agile methodology", "agile development"],

    "communication": ["communication skills"],

    "problem solving": [
        "problem-solving", "problem solving skills"
    ],

    "teamwork": ["team work", "collaboration"],
}


# ==========================================================
# 3. SKILL CATEGORIES AND WEIGHTS
# ==========================================================

CORE_TECHNICAL_SKILLS = {
    "python", "java", "javascript", "typescript",
    "c", "c++", "c#", "go", "rust",
    "machine learning", "deep learning",
    "artificial intelligence", "data science",
    "data engineering", "natural language processing",
    "computer vision", "generative ai",
    "large language models", "system design",
    "data structures", "algorithms",
}

TOOL_SKILLS = {
    "git", "github", "gitlab", "docker",
    "kubernetes", "jenkins", "terraform",
    "linux", "bash", "nginx", "aws", "azure",
    "google cloud", "jira", "excel", "power bi",
    "tableau", "power query", "power pivot",
    "selenium", "pytest",
}

SOFT_SKILLS = {
    "communication", "leadership", "problem solving",
    "teamwork", "critical thinking", "time management",
    "adaptability", "project management",
}

SKILL_WEIGHTS = {}

for skill in SKILLS_DATABASE:
    if skill in CORE_TECHNICAL_SKILLS:
        SKILL_WEIGHTS[skill] = 5
    elif skill in TOOL_SKILLS:
        SKILL_WEIGHTS[skill] = 3
    elif skill in SOFT_SKILLS:
        SKILL_WEIGHTS[skill] = 2
    else:
        SKILL_WEIGHTS[skill] = 4


def get_skill_category(skill: str) -> str:
    if skill in CORE_TECHNICAL_SKILLS:
        return "Core Technical"

    if skill in TOOL_SKILLS:
        return "Tools and Platforms"

    if skill in SOFT_SKILLS:
        return "Soft Skills"

    return "Technical Skills"


# ==========================================================
# 4. SKILL MATCHING
# ==========================================================

def contains_skill(text: str, skill: str) -> bool:
    if skill == "c":
        pattern = r"(?<!\w)c(?![\w+#])"
    else:
        pattern = (
            r"(?<!\w)"
            + re.escape(skill)
            + r"(?!\w)"
        )

    return re.search(pattern, text, re.IGNORECASE) is not None


# ==========================================================
# 5. SKILL EXTRACTION
# ==========================================================

def extract_skills(text: str) -> list:
    text = text.lower()
    found_skills = []

    for skill in SKILLS_DATABASE:

        if contains_skill(text, skill):
            found_skills.append(skill)
            continue

        for synonym in SKILL_SYNONYMS.get(skill, []):
            if contains_skill(text, synonym):
                found_skills.append(skill)
                break

    return found_skills


# ==========================================================
# 6. SCORE CLASSIFICATION
# ==========================================================

def classify_match_score(score: float) -> dict:
    if score < 40:
        return {
            "category": "Poor",
            "description": "Significant skill gaps exist.",
        }

    if score < 60:
        return {
            "category": "Average",
            "description": "Some important job requirements are missing.",
        }

    if score < 80:
        return {
            "category": "Good",
            "description": "Your resume matches many job requirements.",
        }

    return {
        "category": "Excellent",
        "description": "Your resume matches most weighted requirements.",
    }


# ==========================================================
# 7. SKILL GAP ANALYSIS
# ==========================================================

def calculate_skill_gaps(
    missing_skills: list,
    total_required_weight: int
) -> list:

    skill_gaps = []

    for skill in missing_skills:
        weight = SKILL_WEIGHTS[skill]

        contribution = round(
            (weight / total_required_weight) * 100,
            2
        )

        skill_gaps.append({
            "skill": skill,
            "weight": weight,
            "category": get_skill_category(skill),
            "priority": (
                "High" if weight == 5
                else "Medium" if weight == 4
                else "Low"
            ),
            "score_impact": contribution,
        })

    skill_gaps.sort(
        key=lambda item: item["weight"],
        reverse=True
    )

    return skill_gaps


# ==========================================================
# 8. CATEGORY PERFORMANCE
# ==========================================================

def calculate_category_performance(skill_weight_details: list) -> list:
    categories = {}

    for detail in skill_weight_details:
        category = get_skill_category(detail["skill"])

        if category not in categories:
            categories[category] = {
                "category": category,
                "total_skills": 0,
                "matched_skills": 0,
                "total_weight": 0,
                "matched_weight": 0,
            }

        categories[category]["total_skills"] += 1
        categories[category]["total_weight"] += detail["weight"]

        if detail["matched"]:
            categories[category]["matched_skills"] += 1
            categories[category]["matched_weight"] += detail["weight"]

    results = []

    for category in categories.values():
        score = (
            category["matched_weight"] /
            category["total_weight"] * 100
            if category["total_weight"] > 0
            else 0
        )

        category["match_percentage"] = round(score, 2)
        results.append(category)

    return results


# ==========================================================
# 9. RECOMMENDATION GENERATOR
# ==========================================================

def generate_recommendations(
    missing_skills: list,
    matched_skills: list,
    weighted_score: float,
    skill_gaps: list
) -> list:

    recommendations = []

    if not missing_skills:
        recommendations.append(
            "Your resume contains all recognised skills "
            "from the job description."
        )
    else:
        high_priority = [
            item["skill"]
            for item in skill_gaps
            if item["priority"] == "High"
        ]

        medium_priority = [
            item["skill"]
            for item in skill_gaps
            if item["priority"] == "Medium"
        ]

        if high_priority:
            recommendations.append(
                "High-priority skills to develop: "
                + ", ".join(high_priority)
            )

        if medium_priority:
            recommendations.append(
                "Other important skills to consider: "
                + ", ".join(medium_priority)
            )

        if len(missing_skills) > 5:
            recommendations.append(
                "Your resume has several skill gaps. "
                "Prioritise the most relevant skills before applying."
            )

    if weighted_score >= 80:
        recommendations.append(
            "Your match score is strong. Focus on presenting "
            "relevant projects and measurable achievements."
        )
    elif weighted_score >= 60:
        recommendations.append(
            "Improve your resume by adding evidence of "
            "relevant technical skills and project experience."
        )
    else:
        recommendations.append(
            "Consider developing the missing core skills "
            "and building projects that demonstrate them."
        )

    if matched_skills:
        recommendations.append(
            "Highlight these matching skills clearly in your resume: "
            + ", ".join(matched_skills[:5])
        )

    return recommendations


# ==========================================================
# 10. MAIN MATCH CALCULATION
# ==========================================================

def calculate_match(resume_text: str, job_description: str) -> dict:

    resume_skills = extract_skills(resume_text)
    required_skills = extract_skills(job_description)

    if not required_skills:
        raise ValueError(
            "No recognised skills found in the job description."
        )

    matched_skills = [
        skill for skill in required_skills
        if skill in resume_skills
    ]

    missing_skills = [
        skill for skill in required_skills
        if skill not in resume_skills
    ]

    extra_skills = [
        skill for skill in resume_skills
        if skill not in required_skills
    ]

    # Weighted scoring
    total_required_weight = sum(
        SKILL_WEIGHTS[skill]
        for skill in required_skills
    )

    matched_weight = sum(
        SKILL_WEIGHTS[skill]
        for skill in matched_skills
    )

    weighted_match_score = round(
        matched_weight / total_required_weight * 100,
        2
    )

    # Raw scoring
    raw_match_score = round(
        len(matched_skills) / len(required_skills) * 100,
        2
    )

    # Individual skill details
    skill_weight_details = []

    for skill in required_skills:
        skill_weight_details.append({
            "skill": skill,
            "weight": SKILL_WEIGHTS[skill],
            "category": get_skill_category(skill),
            "matched": skill in resume_skills,
        })

    # Advanced skill gap analysis
    skill_gap_analysis = calculate_skill_gaps(
        missing_skills,
        total_required_weight
    )

    # Category performance
    category_performance = calculate_category_performance(
        skill_weight_details
    )

    # Score classification
    score_classification = classify_match_score(
        weighted_match_score
    )

    # Recommendations
    recommendations = generate_recommendations(
        missing_skills,
        matched_skills,
        weighted_match_score,
        skill_gap_analysis
    )

    return {
        # Existing fields preserved
        "match_score": weighted_match_score,
        "weighted_match_score": weighted_match_score,
        "raw_match_score": raw_match_score,

        "resume_skills": resume_skills,
        "required_skills": required_skills,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "extra_skills": extra_skills,

        "total_required_skills": len(required_skills),
        "total_matched_skills": len(matched_skills),

        "total_required_weight": total_required_weight,
        "matched_weight": matched_weight,

        "skill_weight_details": skill_weight_details,
        "recommendations": recommendations,

        # New advanced fields
        "score_category": score_classification["category"],
        "score_description": score_classification["description"],

        "skill_gap_analysis": skill_gap_analysis,
        "category_performance": category_performance,
    }
