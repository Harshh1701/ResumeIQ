
import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

from fastapi import (
    FastAPI,
    UploadFile,
    File,
    Form,
    HTTPException,
    Depends
)

from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from app.database import engine, get_db, Base
from app.models import User, AnalysisHistory

from app.schemas import (
    UserRegister,
    UserLogin
)

from app.auth import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user
)

from app.services.matcher import calculate_match
from app.services.resume_parser import extract_resume_text
from app.services.recommendations import enrich_analysis


Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="ResumeIQ API",
    description="Resume and Job Description Matching Platform",
    version="2.0.0"
)


# --------------------------------------------------
# CONFIGURATION
# --------------------------------------------------

MAX_UPLOAD_SIZE = 5 * 1024 * 1024
MAX_JOB_DESCRIPTION_LENGTH = 50000

frontend_origins = os.getenv(
    "FRONTEND_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173"
)

allowed_origins = [
    origin.strip()
    for origin in frontend_origins.split(",")
    if origin.strip()
]


app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# --------------------------------------------------
# BASIC ROUTES
# --------------------------------------------------

@app.get("/")
def root():
    return {
        "message": "Welcome to ResumeIQ API",
        "version": "2.0.0"
    }


@app.get("/api/health")
def health():
    return {
        "status": "healthy"
    }


# --------------------------------------------------
# REGISTER
# --------------------------------------------------

@app.post("/api/register")
def register(
    user_data: UserRegister,
    db: Session = Depends(get_db)
):
    email = user_data.email.lower().strip()

    existing_user = db.query(User).filter(
        User.email == email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="An account with this email already exists."
        )

    user = User(
        name=user_data.name.strip(),
        email=email,
        hashed_password=hash_password(user_data.password)
    )

    try:
        db.add(user)
        db.commit()
        db.refresh(user)

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not create account."
        )

    return {
        "message": "Registration successful.",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email
        }
    }


# --------------------------------------------------
# LOGIN
# --------------------------------------------------

@app.post("/api/login")
def login(
    credentials: UserLogin,
    db: Session = Depends(get_db)
):
    email = credentials.email.lower().strip()

    user = db.query(User).filter(
        User.email == email
    ).first()

    if not user or not verify_password(
        credentials.password,
        user.hashed_password
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password."
        )

    # FIX: Pass the integer user ID, not a dictionary.
    token = create_access_token(user.id)

    return {
        "access_token": token,
        "token_type": "bearer"
    }


# --------------------------------------------------
# OAUTH TOKEN ENDPOINT
# --------------------------------------------------

@app.post("/api/token")
def token_login(
    credentials: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    email = credentials.username.lower().strip()

    user = db.query(User).filter(
        User.email == email
    ).first()

    if not user or not verify_password(
        credentials.password,
        user.hashed_password
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid credentials."
        )

    # FIX: Pass the integer user ID, not a dictionary.
    return {
        "access_token": create_access_token(user.id),
        "token_type": "bearer"
    }


# --------------------------------------------------
# CURRENT USER
# --------------------------------------------------

@app.get("/api/me")
def get_profile(
    current_user: User = Depends(get_current_user)
):
    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email
    }


# --------------------------------------------------
# RESUME ANALYSIS
# --------------------------------------------------

@app.post("/api/analyze")
async def analyze_resume(
    resume: UploadFile = File(...),
    job_description: str = Form(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    filename = Path(resume.filename or "").name
    extension = Path(filename).suffix.lower()

    if extension not in [".pdf", ".docx"]:
        raise HTTPException(
            status_code=400,
            detail="Only PDF and DOCX files are supported."
        )

    if not job_description or not job_description.strip():
        raise HTTPException(
            status_code=400,
            detail="Job description cannot be empty."
        )

    job_description = job_description.strip()

    if len(job_description) > MAX_JOB_DESCRIPTION_LENGTH:
        raise HTTPException(
            status_code=400,
            detail="Job description is too long."
        )

    file_content = await resume.read(MAX_UPLOAD_SIZE + 1)

    if len(file_content) > MAX_UPLOAD_SIZE:
        raise HTTPException(
            status_code=400,
            detail="Resume must be 5 MB or smaller."
        )

    if not file_content:
        raise HTTPException(
            status_code=400,
            detail="Uploaded resume is empty."
        )

    try:
        resume_text = extract_resume_text(
            file_content,
            filename
        )

        if not resume_text or not resume_text.strip():
            raise ValueError("No readable resume text was found.")

        analysis = calculate_match(
            resume_text,
            job_description
        )

        analysis = enrich_analysis(analysis)

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception:
        raise HTTPException(
            status_code=400,
            detail=(
                "Could not process this resume. "
                "Check that the document is valid and readable."
            )
        )

    history = AnalysisHistory(
        user_id=current_user.id,
        filename=filename,
        resume_words=len(resume_text.split()),

        match_score=analysis["weighted_match_score"],
        raw_match_score=analysis["raw_match_score"],

        total_required_weight=analysis["total_required_weight"],
        matched_weight=analysis["matched_weight"],

        skill_weight_details=analysis["skill_weight_details"],

        score_category=analysis["score_category"],
        score_description=analysis["score_description"],

        skill_gap_analysis=analysis["skill_gap_analysis"],
        category_performance=analysis["category_performance"],

        resume_skills=analysis["resume_skills"],
        required_skills=analysis["required_skills"],
        matched_skills=analysis["matched_skills"],
        missing_skills=analysis["missing_skills"],
        extra_skills=analysis["extra_skills"],

        recommendations=analysis["recommendations"]
    )

    try:
        db.add(history)
        db.commit()
        db.refresh(history)

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not save analysis."
        )

    return {
        "message": "Resume analysis completed.",
        "analysis_id": history.id,
        "filename": filename,
        "resume_words": history.resume_words,
        "analysis": analysis
    }


# --------------------------------------------------
# ANALYSIS HISTORY
# --------------------------------------------------

@app.get("/api/history")
def get_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    records = db.query(AnalysisHistory).filter(
        AnalysisHistory.user_id == current_user.id
    ).order_by(
        AnalysisHistory.created_at.desc()
    ).all()

    return {
        "total": len(records),
        "history": [
            {
                "id": record.id,
                "filename": record.filename,
                "resume_words": record.resume_words,
                "match_score": record.match_score,
                "raw_match_score": record.raw_match_score,
                "score_category": record.score_category,
                "score_description": record.score_description,
                "required_skills": record.required_skills or [],
                "matched_skills": record.matched_skills or [],
                "missing_skills": record.missing_skills or [],
                "created_at": record.created_at
            }
            for record in records
        ]
    }


# --------------------------------------------------
# SINGLE ANALYSIS DETAILS
# --------------------------------------------------

@app.get("/api/history/{analysis_id}")
def get_analysis_details(
    analysis_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    record = db.query(AnalysisHistory).filter(
        AnalysisHistory.id == analysis_id,
        AnalysisHistory.user_id == current_user.id
    ).first()

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Analysis not found."
        )

    analysis = {
        "match_score": record.match_score,
        "weighted_match_score": record.match_score,
        "raw_match_score": record.raw_match_score,

        "total_required_weight": record.total_required_weight,
        "matched_weight": record.matched_weight,

        "skill_weight_details": record.skill_weight_details or [],

        "score_category": record.score_category,
        "score_description": record.score_description,

        "skill_gap_analysis": record.skill_gap_analysis or [],
        "category_performance": record.category_performance or [],

        "resume_skills": record.resume_skills or [],
        "required_skills": record.required_skills or [],
        "matched_skills": record.matched_skills or [],
        "missing_skills": record.missing_skills or [],
        "extra_skills": record.extra_skills or [],

        "recommendations": record.recommendations or []
    }

    analysis = enrich_analysis(analysis)

    return {
        "id": record.id,
        "filename": record.filename,
        "resume_words": record.resume_words,
        "created_at": record.created_at,
        "analysis": analysis
    }


# --------------------------------------------------
# DELETE ANALYSIS
# --------------------------------------------------

@app.delete("/api/history/{analysis_id}")
def delete_analysis(
    analysis_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    record = db.query(AnalysisHistory).filter(
        AnalysisHistory.id == analysis_id,
        AnalysisHistory.user_id == current_user.id
    ).first()

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Analysis not found."
        )

    try:
        db.delete(record)
        db.commit()

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not delete analysis."
        )

    return {
        "message": "Analysis deleted successfully."
    }
