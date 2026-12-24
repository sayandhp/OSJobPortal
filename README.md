# OpenHire — Open Source Job Portal

OpenHire is a full-stack job portal built with React, Python, Django REST Framework, HTML5, CSS3, JavaScript (ES6+), and SQL. Job seekers can search roles, save listings, apply with a resume, and track application status. Employers can post jobs, edit or close them, mark roles filled, and review applicants.

Licensed under the [MIT License](LICENSE).

## What It Does

- Users register and log in as either a job seeker or an employer. Auth uses JWT access and refresh tokens with refresh rotation, logout blacklisting, and server-side role checks on protected endpoints.
- Job search runs against title, company name, description, requirements, skills, and category. Results can be filtered by location, job type, work mode (`Remote`, `Hybrid`, `On-Site`), experience level, minimum salary, and listing status, then sorted and paginated.
- Job seekers apply directly from a job page with a cover letter, optional portfolio URL, and an optional resume upload (`.pdf`, `.doc`, `.docx`, up to 5 MB). A SQL unique constraint blocks duplicate applications to the same job. The seeker dashboard tracks application statuses, supports withdrawing applications, and keeps a saved jobs tab.
- Employers manage listings from their own dashboard. They can create, edit, delete, mark roles filled or reopen them, inspect each applicant's profile and resume, change applicant status, and leave internal notes.
- Profile pages differ by role. Job seekers store contact details, headline, bio, skills, education, links, a default resume, and work history rows in the `work_experiences` table. Employers store company details that show up on their job listings.
- Security defaults include PBKDF2 password hashing, Django password validators, ORM parameterized queries, file extension and size checks, CORS allowlisting, security headers, and DRF rate limits.
- Layout is built with semantic HTML5 and modular CSS3 (custom properties, Grid, and Flexbox) so it works on desktop, tablet, and phone screens.

## Stack

- **Frontend:** React 18, React Router 6, Vite 5, HTML5, CSS3, JavaScript (ES6+), Lucide React
- **Backend:** Python 3.12, Django 6.1, Django REST Framework 3.18, SimpleJWT 5.5, django-cors-headers 4.9, python-dotenv 1.2
- **Database:** SQLite3 by default so the app runs without extra setup; PostgreSQL config is built into `settings.py` via `.env`. See `database/schema.sql` for the SQL DDL.

## Running Locally

### 1. Backend (Django API)

```powershell
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
python manage.py migrate
python manage.py seed_data
python manage.py runserver 127.0.0.1:8000
```

The API listens at `http://127.0.0.1:8000/api/` (health check at `/api/health/`).

### 2. Frontend (React + Vite)

```powershell
cd frontend
npm install
npm run dev
```

The app runs at `http://localhost:5173`. If PowerShell blocks `npm.ps1` under your execution policy, run `npm.cmd` instead.

### Demo Accounts

After running `seed_data`, these accounts are available (or click the demo buttons on the login page):

| Role | Email | Password |
| :--- | :--- | :--- |
| Job Seeker | `alex.rivera@example.com` | `DemoPass@123` |
| Job Seeker | `maya.chen@example.com` | `DemoPass@123` |
| Employer | `hr@northstarlabs.io` | `DemoPass@123` |
| Employer | `talent@verdanhealth.com` | `DemoPass@123` |
| Employer | `careers@kestrelfin.co` | `DemoPass@123` |

## Tests and Build

```powershell
cd backend
.\venv\Scripts\python.exe manage.py test --verbosity=2
```

To verify the frontend production bundle:

```powershell
cd frontend
npm.cmd run build
```

## Project Report

The 10-section submission report lives in:
- [docs/PROJECT_REPORT.md](docs/PROJECT_REPORT.md)
- [docs/PROJECT_REPORT.html](docs/PROJECT_REPORT.html)
- [docs/PROJECT_REPORT.pdf](docs/PROJECT_REPORT.pdf)

## Contributing

Pull requests and bug reports are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) first.
