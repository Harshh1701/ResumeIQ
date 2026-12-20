
import pytest

from app.services.matcher import (
    calculate_match,
    extract_skills,
    classify_match_score
)

from app.services.recommendations import (
    build_learning_paths,
    build_improvement_plan
)


def test_extract_programming_languages():
    text = """
    Python Java C C++ C# JavaScript
    """

    skills = extract_skills(text)

    expected_skills = [
        "python",
        "java",
        "c",
        "c++",
        "c#",
        "javascript"
    ]

    for skill in expected_skills:
        assert skill in skills


def test_matcher_returns_required_fields():
    result = calculate_match(
        "Python SQL Git React",
        "Python SQL React Docker Communication"
    )

    expected_fields = [
        "weighted_match_score",
        "raw_match_score",
        "resume_skills",
        "required_skills",
        "matched_skills",
        "missing_skills",
        "skill_gap_analysis",
        "category_performance",
        "recommendations"
    ]

    for field in expected_fields:
        assert field in result


def test_weighted_score_is_between_zero_and_hundred():
    result = calculate_match(
        "Python React SQL Git",
        "Python React SQL Docker"
    )

    assert 0 <= result["weighted_match_score"] <= 100


def test_category_performance_is_list():
    result = calculate_match(
        "Python React SQL",
        "Python React SQL Docker"
    )

    assert isinstance(result["category_performance"], list)


def test_missing_skill_creates_learning_path():
    gaps = [
        {
            "skill": "Python",
            "priority": "High",
            "weight": 5
        }
    ]

    paths = build_learning_paths(gaps)

    assert len(paths) == 1
    assert paths[0]["skill"] == "Python"
    assert paths[0]["priority"] == "High"
    assert paths[0]["resource"]
    assert paths[0]["url"].startswith("https://")


def test_improvement_plan_contains_missing_skills():
    gaps = [
        {
            "skill": "Docker",
            "priority": "High"
        }
    ]

    plan = build_improvement_plan(
        gaps,
        ["Python"],
        50
    )

    assert isinstance(plan, list)
    assert len(plan) > 0
    assert any("Docker" in action for action in plan)


@pytest.mark.parametrize(
    "score, expected",
    [
        (20, "Poor"),
        (50, "Average"),
        (70, "Good"),
        (90, "Excellent")
    ]
)
def test_score_classification(score, expected):
    result = classify_match_score(score)

    assert result["category"] == expected
    assert isinstance(result["description"], str)


def test_job_description_without_skills_raises_error():
    with pytest.raises(ValueError):
        calculate_match(
            "Python Java SQL",
            "This is a description without recognised skills."
        )
