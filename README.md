# ResumeIQ 📄

### Smart Resume Analysis & Job Matching Platform

ResumeIQ is a full-stack resume analysis platform that evaluates how well a candidate's resume matches a given job description. It uses weighted skill matching to calculate compatibility scores, identify missing skills, and provide actionable recommendations to improve a candidate's profile.

🔗 **Live Demo:** [Add your Vercel URL]  
📂 **GitHub Repository:** [Add your GitHub repository URL]  
📘 **API Documentation:** [Add your Render backend URL]/docs

---

## 🚀 Features

- **Resume Parsing:** Upload resumes in PDF and DOCX formats.
- **Skill Extraction:** Automatically extracts relevant technical and professional skills from resumes and job descriptions.
- **Weighted Match Scoring:** Calculates a compatibility score based on required skills and their assigned weights.
- **Skill Gap Analysis:** Identifies missing skills and highlights areas that need improvement.
- **Personalized Recommendations:** Provides suggestions to help candidates improve their resume-job compatibility.
- **Learning Paths:** Provides learning resources for missing skills.
- **Analysis History:** Saves previous resume analyses so users can revisit their results.
- **User Authentication:** Secure registration and login using JWT authentication.
- **Dashboard:** Displays analysis results, match scores, and skill performance.
- **Analysis Management:** View and delete previous analysis records.

---

## 🛠️ Tech Stack

### Frontend
- React.js
- JavaScript
- Tailwind CSS
- Vite
- Axios

### Backend
- Python
- FastAPI
- SQLAlchemy
- PyJWT
- Pydantic

### Database
- SQLite (local development)
- PostgreSQL (production)

### Other Tools & Services
- Git & GitHub
- Render (Backend Deployment)
- Vercel (Frontend Deployment)
- Pytest (Backend Testing)

---

## 🏗️ System Architecture

```text
                 ┌──────────────────────┐
                 │       User           │
                 └──────────┬───────────┘
                            │
                            ▼
                 ┌──────────────────────┐
                 │   React Frontend     │
                 │   Vercel Hosting     │
                 └──────────┬───────────┘
                            │ REST API
                            ▼
                 ┌──────────────────────┐
                 │    FastAPI Backend   │
                 │   Render Hosting     │
                 └──────────┬───────────┘
                            │
             ┌──────────────┼──────────────┐
             ▼              ▼              ▼
       ┌───────────┐  ┌────────────┐  ┌────────────┐
       │  Resume   │  │   Skill    │  │   Match    │
       │  Parser   │  │ Extraction │  │  Engine    │
       └───────────┘  └────────────┘  └────────────┘
                            │
                            ▼
                 ┌──────────────────────┐
                 │  Recommendations &   │
                 │   Skill Gap Analysis │
                 └──────────┬───────────┘
                            │
                            ▼
                 ┌──────────────────────┐
                 │ PostgreSQL Database  │
                 │ Analysis & User Data │
                 └──────────────────────┘
```

---

## ⚙️ How It Works

1. The user creates an account or logs in.
2. The user uploads a resume in PDF or DOCX format.
3. The user provides a target job description.
4. ResumeIQ extracts skills from both documents.
5. The matching engine compares extracted skills using weighted scoring.
6. The platform calculates a match percentage.
7. Missing skills and skill gaps are identified.
8. The platform generates improvement recommendations and learning paths.
9. The analysis is saved and can be accessed through the dashboard.

---

## 📊 Matching Engine

ResumeIQ uses a rule-based weighted skill matching approach.

The matching score is calculated using:

**Weighted Match Score**

```text
Match Score = (Matched Skill Weight / Total Required Skill Weight) × 100
```

The engine also identifies:

- Skills found in the resume
- Skills required by the job description
- Missing skills
- Category-wise skill performance
- Potential improvements

This helps candidates understand not just their overall compatibility score, but also which skills they should focus on developing.

---

## 📁 Project Structure

```text
ResumeIQ/
│
├── Backend/
│   ├── app/
│   │   ├── services/
│   │   │   ├── matcher.py
│   │   │   ├── resume_parser.py
│   │   │   └── recommendations.py
│   │   ├── auth.py
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py
│   │   └── schemas.py
│   │
│   ├── tests/
│   ├── requirements.txt
│   └── .env.example
│
├── Frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   │
│   ├── public/
│   ├── package.json
│   └── vercel.json
│
└── README.md
```

---

## 💻 Local Installation & Setup

### Prerequisites

- Python 3.10+
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd ResumeIQ
```

### 2. Backend Setup

```bash
cd Backend
```

Create and activate a virtual environment:

**Windows PowerShell:**

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file in the Backend directory and configure:

```env
DATABASE_URL=sqlite:///./resumeiq.db
JWT_SECRET_KEY=your_secret_key
FRONTEND_ORIGINS=http://localhost:5173
```

Start the backend:

```bash
uvicorn app.main:app --reload
```

Backend runs at:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

### 3. Frontend Setup

Open another terminal:

```bash
cd Frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the Frontend directory:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at:

`http://localhost:5173`

---

## 🧪 Testing

Backend tests are written using Pytest.

Run the tests from the Backend directory:

```bash
python -m pytest -v
```

---

## 🌐 Deployment

ResumeIQ is deployed using:

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Production Database | PostgreSQL on Render |
| Source Code | GitHub |

---

## 🔐 Security

- JWT-based authentication
- Password hashing
- Protected API endpoints
- Environment-based configuration
- CORS configuration
- File upload size validation

**Note:** Never commit `.env` files, database credentials, JWT secrets, or private user data to the repository.

---

## 🎯 Future Improvements

- Semantic resume matching using NLP and embeddings
- AI-powered resume feedback
- Resume section-wise evaluation
- Job recommendation system
- Resume optimization suggestions
- Exportable analysis reports
- More advanced skill taxonomy and matching models

---

## 👨‍💻 Author

**Your Name**

Student Developer | Full-Stack Development | Python | React

---

## ⭐ Support

If you find this project interesting, consider giving the repository a star!

Built to make resume evaluation and career preparation more structured, transparent, and actionable.
