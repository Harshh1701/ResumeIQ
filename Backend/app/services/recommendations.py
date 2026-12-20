
LEARNING_RESOURCES = {
    "python": {
        "resource": "Python Official Tutorial",
        "url": "https://docs.python.org/3/tutorial/",
    },
    "java": {
        "resource": "Java Documentation",
        "url": "https://dev.java/learn/",
    },
    "javascript": {
        "resource": "MDN JavaScript Guide",
        "url": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide",
    },
    "react": {
        "resource": "React Official Documentation",
        "url": "https://react.dev/learn",
    },
    "sql": {
        "resource": "SQL Tutorial",
        "url": "https://www.w3schools.com/sql/",
    },
    "machine learning": {
        "resource": "Google Machine Learning Crash Course",
        "url": "https://developers.google.com/machine-learning/crash-course",
    },
    "docker": {
        "resource": "Docker Getting Started",
        "url": "https://docs.docker.com/get-started/",
    },
    "git": {
        "resource": "Git Documentation",
        "url": "https://git-scm.com/doc",
    },
}


def build_learning_paths(skill_gaps):
    """Create learning resources for skills missing from a resume."""
    learning_paths = []

    for gap in skill_gaps or []:
        skill = gap.get("skill", "")
        normalized_skill = skill.lower().strip()

        resource = LEARNING_RESOURCES.get(
            normalized_skill,
            {
                "resource": f"{skill} Learning Resources",
                "url": f"https://www.google.com/search?q={skill.replace(' ', '+')}+tutorial",
            },
        )

        learning_paths.append({
            "skill": skill,
            "priority": gap.get("priority", "Low"),
            "resource": resource["resource"],
            "url": resource["url"],
        })

    return learning_paths


def build_improvement_plan(skill_gaps, matched_skills, score):
    """Generate an actionable resume improvement plan."""
    plan = []

    if score < 40:
        plan.append(
            "Your current resume has a low match. Focus first on the "
            "most important technical skills required by the job."
        )
    elif score < 60:
        plan.append(
            "Your resume has a moderate match. Improve coverage of the "
            "missing high-priority skills."
        )
    elif score < 80:
        plan.append(
            "Your resume has a good match. Strengthen the remaining "
            "skill gaps and add relevant project evidence."
        )
    else:
        plan.append(
            "Your resume has a strong match. Refine your experience "
            "descriptions and demonstrate measurable achievements."
        )

    high_priority = [
        gap.get("skill")
        for gap in (skill_gaps or [])
        if gap.get("priority") == "High"
    ]

    if high_priority:
        plan.append(
            "Prioritize learning these skills: "
            + ", ".join(high_priority[:5])
            + "."
        )

    if matched_skills:
        plan.append(
            "Highlight your existing matched skills through projects, "
            "internships, and measurable work experience."
        )

    plan.append(
        "Update your resume after gaining relevant experience and "
        "recheck it against the job description."
    )

    return plan


def enrich_analysis(analysis):
    """Add learning paths and an improvement plan to an analysis result."""
    enriched = dict(analysis)

    skill_gaps = enriched.get("skill_gap_analysis", [])
    matched_skills = enriched.get("matched_skills", [])
    score = enriched.get(
        "weighted_match_score",
        enriched.get("match_score", 0),
    )

    enriched["learning_paths"] = build_learning_paths(skill_gaps)

    enriched["improvement_plan"] = build_improvement_plan(
        skill_gaps=skill_gaps,
        matched_skills=matched_skills,
        score=score,
    )

    return enriched
