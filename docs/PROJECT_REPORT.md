# Project 2: OpenHire — Open Source Job Portal

---

## 1. Cover Page

| Field | Details |
| :--- | :--- |
| **Project Title** | Project 2 — OpenHire: Open Source Job Portal |
| **Student Name** | Sayandh P |
| **Course Name** | Full Stack Web Development |
| **Instructor's Name** | Sanjana |
| **Submission Date** | December 24, 2026 |
| **Tech Stack** | React, Python, Django REST Framework, HTML5, CSS3, JavaScript (ES6+), SQL |
| **License** | MIT Open Source License |

---

## 2. Introduction

OpenHire is an open-source job portal built as a full-stack web app. Job seekers use it to search openings, save listings, apply with a resume, and keep track of application status. Employers use it to publish roles, edit or close them, and sort through applicants.

I split the project into a React single-page frontend and a Django REST Framework backend talking over JSON and multipart `FormData`. Data lives in a normalized relational SQL database—SQLite3 by default so anyone can clone and run it right away, with optional PostgreSQL settings controlled through environment variables.

### Goals

- Build a working full-stack app with React, HTML5, CSS3, JavaScript, Python, Django, and SQL.
- Separate job seeker and employer access with JWT authentication and server-side permission checks.
- Make job search practical with keyword matching, combinable filters, sorting, and pagination.
- Give both roles their own dashboards: seekers track and withdraw applications or saved jobs; employers post, edit, delete, mark filled/reopen, and review candidates.
- Cover basic security hygiene—hashed passwords, parameterized ORM queries, upload validation, CORS restrictions, and rate throttling.
- Keep the repo ready for open-source contributors with tests, a clear `README.md`, contribution notes, and an MIT license.

### Why This Stack

I picked React 18, React Router 6, and Vite 5 on the frontend so pages render quickly, forms stay reactive, and API calls proxy through `/api` and `/media` during local dev. On the backend, Python 3.12 with Django 6.1 and DRF 3.18 handles models, migrations, validation, admin views, and API serialization without much boilerplate. SimpleJWT handles stateless auth with rotating refresh tokens and logout blacklisting.

---

## 3. Project Structure

The repo separates backend, frontend, database schema, and docs into top-level folders:

```text
ln/
├── backend/                          # Python / Django REST API
│   ├── config/                       # Core Django project configuration
│   │   ├── settings.py               # DB, JWT, CORS, security headers, throttling
│   │   ├── urls.py                   # Root URL routing (/api/auth/, /api/, /admin/)
│   │   ├── wsgi.py                   # WSGI entrypoint
│   │   └── asgi.py                   # ASGI entrypoint
│   ├── accounts/                     # Authentication & user profile app
│   │   ├── models.py                 # User, SeekerProfile, WorkExperience, EmployerProfile
│   │   ├── serializers.py            # Validation & JWT token issuance
│   │   ├── views.py                  # Register, Login, Logout, Profile, WorkExperience APIs
│   │   ├── validators.py             # Resume extension & file size validation
│   │   ├── urls.py                   # Auth & profile route definitions
│   │   ├── admin.py                  # Django Admin registrations
│   │   └── tests.py                  # Auth, profile, & RBAC unit/integration tests
│   ├── jobs/                         # Job listings, applications & bookmarks app
│   │   ├── models.py                 # Job, Application, SavedJob models & constraints
│   │   ├── permissions.py            # IsEmployer, IsJobSeeker, IsJobOwnerOrReadOnly
│   │   ├── serializers.py            # Job, Application, Status, SavedJob serializers
│   │   ├── views.py                  # Search, filter, CRUD, status, applicants, stats APIs
│   │   ├── urls.py                   # Job portal endpoint routes
│   │   ├── admin.py                  # Django Admin registrations
│   │   ├── tests.py                  # End-to-end job/application/security tests
│   │   └── management/commands/
│   │       └── seed_data.py          # Populates demo employers, seekers, jobs & apps
│   ├── media/                        # Uploaded resume storage (gitignored)
│   ├── manage.py                     # Django CLI utility
│   ├── requirements.txt              # Pinned Python dependencies
│   └── .env.example                  # Environment variable template
├── frontend/                         # React + Vite SPA
│   ├── public/                       # Static public assets
│   ├── src/
│   │   ├── api/client.js             # Fetch wrapper with automatic JWT token refresh
│   │   ├── context/AuthContext.jsx   # Global auth state & session management
│   │   ├── components/               # Reusable UI components
│   │   │   ├── Navbar.jsx            # Sticky desktop nav + responsive mobile drawer
│   │   │   ├── Footer.jsx            # Site footer with open-source links
│   │   │   ├── JobCard.jsx           # Job summary card with bookmark toggle
│   │   │   ├── StatusBadge.jsx       # Color-coded role & application status pills
│   │   │   ├── Modal.jsx             # Accessible dialog modal (Escape/backdrop close)
│   │   │   └── ProtectedRoute.jsx    # Client-side auth & role route guard
│   │   ├── pages/                    # Route-level page views
│   │   │   ├── HomePage.jsx          # Hero, search bar, live metrics, featured jobs
│   │   │   ├── JobsPage.jsx          # Multi-facet filtering, sorting & pagination
│   │   │   ├── JobDetailPage.jsx     # Full job description & inline Apply modal
│   │   │   ├── LoginPage.jsx         # Login form with quick demo credential fills
│   │   │   ├── RegisterPage.jsx      # Dual-role registration (Seeker / Employer)
│   │   │   ├── SeekerDashboardPage.jsx    # Application tracker & saved jobs tabs
│   │   │   ├── EmployerDashboardPage.jsx  # Job CRUD table & Applicants review modal
│   │   │   ├── PostEditJobPage.jsx   # Structured create/edit job form
│   │   │   ├── ProfilePage.jsx       # Contact, skills, resume & work history CRUD
│   │   │   └── NotFoundPage.jsx      # 404 fallback page
│   │   ├── styles/                   # Modular CSS3 architecture
│   │   │   ├── global.css            # Design tokens, variables, resets, typography
│   │   │   ├── layout.css            # Navbar, mobile drawer, footer grids
│   │   │   ├── components.css        # Buttons, badges, cards, forms, modals, tables
│   │   │   └── pages.css             # Hero, filters, job detail, auth, responsive rules
│   │   ├── utils/format.js           # Salary, date, initials & text helpers
│   │   ├── App.jsx                   # Application router
│   │   └── main.jsx                  # React DOM entry point
│   ├── index.html                    # HTML5 entry with SVG favicon & fonts
│   ├── package.json                  # Frontend dependencies & scripts
│   └── vite.config.js                # Vite config & /api + /media dev proxy
├── database/
│   └── schema.sql                    # Reference SQL DDL schema (tables, FKs, indexes)
├── docs/
│   ├── PROJECT_REPORT.md             # This report (Markdown)
│   ├── PROJECT_REPORT.html           # Styled print-ready HTML version
│   ├── PROJECT_REPORT.pdf            # Exported PDF report
│   └── screenshots/                  # Captured screenshots of the running portal
├── LICENSE                           # MIT Open Source License
├── CONTRIBUTING.md                   # Open-source contribution guidelines
├── CODE_OF_CONDUCT.md                # Community code of conduct
├── .gitignore                        # Git exclusions
└── README.md                         # Setup & usage documentation
```

### Request Flow

```text
[ React + HTML5/CSS3/JS Frontend (Port 5173) ]
             │
             │  REST JSON / Multipart FormData + Bearer JWT
             ▼
[ Django 6.1 + DRF Backend API (Port 8000) ]
   ├── accounts app  (Auth, JWT, Profiles, WorkHistory)
   └── jobs app      (Jobs, Search/Filters, Applications, SavedJobs)
             │
             │  Django ORM (Parameterized SQL Queries)
             ▼
[ Relational SQL Database (SQLite3 / PostgreSQL) ]
```

---

## 4. Technical Stack

| Layer | Technologies / Tools | What It Handles |
| :--- | :--- | :--- |
| **Frontend Languages** | HTML5, CSS3, JavaScript (ES6+) | Page markup, responsive layout, client-side logic |
| **Frontend Framework** | React 18, React Router 6 | Components, state, client-side routing |
| **Build Tooling** | Vite 5 | Dev server, `/api` and `/media` proxy, production bundling |
| **UI Icons & Fonts** | Lucide React, Plus Jakarta Sans, Inter | Icons and typography |
| **Backend Language** | Python 3.12 | Server-side logic and CLI commands |
| **Backend Framework** | Django 6.1, Django REST Framework 3.18 | REST endpoints, serializers, validation, admin UI |
| **Authentication** | `djangorestframework-simplejwt` 5.5 | JWT access/refresh tokens, rotation, blacklist on logout |
| **Security & CORS** | `django-cors-headers` 4.9, `python-dotenv` 1.2 | Allowed origins and `.env` configuration |
| **Database** | SQL (SQLite3 default; PostgreSQL-ready) | Normalized relational tables, foreign keys, indexes |
| **Testing** | Django `APITestCase`, Vite build, Chrome CDP | API/security tests, bundle check, browser checks |
| **Version Control** | Git / GitHub (MIT License) | Source history and open-source hosting |

---

## 5. Features and Functionalities

This maps directly to the 12 requirements in Project 2.

### 5.1 User Registration and Authentication
Users pick **Job Seeker** or **Employer** during sign-up. Employer accounts require a `company_name`. Login checks email and password against Django's PBKDF2 SHA-256 hashes and returns a 2-hour JWT access token plus a 7-day refresh token. Logging out blacklists the refresh token on the server. When an access token expires mid-session, `frontend/src/api/client.js` silently refreshes it and retries the request. Both React (`ProtectedRoute`) and DRF (`IsEmployer`, `IsJobSeeker`, `IsJobOwnerOrReadOnly`) enforce role restrictions. I also added one-click demo fill buttons on the login page so reviewers don't have to type passwords manually.

### 5.2 Job Listing Creation
Employers post jobs with title, company name, category, description, responsibilities, requirements, location, job type (`full_time`, `part_time`, `contract`, `internship`), work mode (`on_site`, `hybrid`, `remote`), experience level, salary min/max, skills, and application deadline. Serializers reject listings where `salary_min > salary_max` or where a brand-new job has a deadline in the past.

### 5.3 Job Search and Filtering
The search input queries across title, company name, description, requirements, skills, and category. A separate location input matches cities, countries, or `Remote`. Checkboxes narrow results by job type, work mode, and experience level, alongside dropdowns for minimum salary and listing status (`open` or `all`). Sorting covers newest, earliest deadline, highest salary, and oldest first. Filter state stays synced to the URL query string so links are shareable, and results are paginated server-side.

### 5.4 Job Application and Seeker Dashboard
Candidates apply directly from a job detail page through a modal accepting a cover letter, optional portfolio URL, and optional resume upload (`.pdf`, `.doc`, `.docx`, up to 5 MB). Applications are blocked if a job is marked `filled`, `closed`, or past its deadline. A SQL `UNIQUE(job_id, applicant_id)` constraint prevents duplicates even under concurrent requests.

The **Job Seeker Dashboard** shows five summary counts (total applied, active pipeline, shortlisted/interviews, offers accepted, saved jobs), switches between **My Applications** and **Saved Jobs**, filters applications by status, and lets users withdraw an application behind a confirmation modal.

### 5.5 Employer Dashboard
Employers see counts for total listings, open roles, filled roles, total applicants, and shortlisted candidates. From the listings table they can edit a role, delete it (with confirmation), toggle it between `open` and `filled`, or open the **Applicants** modal. Inside that modal each candidate card displays their headline, contact details, skill chips, cover letter, resume and portfolio links, a status selector (`Applied`, `Under Review`, `Shortlisted`, `Interview Scheduled`, `Accepted`, `Rejected`), and an internal notes field that saves right back to the API.

### 5.6 User Profiles
Job seekers edit contact info, headline, bio, skills (shown live as chips), education, portfolio/GitHub/LinkedIn URLs, and a default resume. Work history entries live in their own `work_experiences` table and support adding and deleting roles separately. Employers edit contact details and organization info (company name, industry, size, headquarters, website, description), which renders in the sidebar of their job detail pages.

### 5.7 Responsive Design and Accessibility
Styles are split across four plain CSS3 files using custom properties, Flexbox, and Grid with breakpoints for desktop (`1366px+`), tablet (`<= 1024px`), and mobile (`<= 760px` / `390px`). Small screens collapse the top bar into a toggle drawer, hide filters behind a button, scroll wide tables horizontally, and stack applicant action controls vertically. Interactive elements keep keyboard focus outlines, semantic landmarks, `aria-label` values, and Escape-to-close dialogs.

### 5.8 Security Measures
- Passwords use PBKDF2 SHA-256 hashing and Django's four built-in validators (minimum length 8, similarity, common password, numeric).
- API views check object ownership so employers cannot edit or inspect another employer's listings or applicants, and seekers cannot post jobs or read other candidates' private profiles.
- All queries go through Django ORM parameterization, protecting against SQL injection. React escapes rendered text by default to avoid XSS.
- Resume uploads pass through `validate_resume_file`, which checks file extensions and enforces a 5 MB limit.
- Settings configure a CORS allowlist, `X_FRAME_OPTIONS = "DENY"`, `SECURE_CONTENT_TYPE_NOSNIFF`, referrer policy, `.env`-based secrets, and DRF throttling (`anon: 120/minute`, `user: 300/minute`, `auth: 20/minute`).

### 5.9 Testing and Verification
- 12 automated tests in `accounts/tests.py` and `jobs/tests.py` cover registration, login, invalid credentials, unauthenticated blocking, RBAC, cross-employer isolation, search/filtering, application status changes, duplicate blocking, filled-job blocking, invalid resume rejection, work experience CRUD, and job bookmarking. All 12 pass.
- `npm.cmd run build` compiles the Vite production bundle with zero errors.
- Automated checks via headless Chrome DevTools Protocol walked through desktop and mobile pages and logged 0 console or runtime errors.

---

## 6. Screenshots and Visuals

All screenshots below come straight from the running OpenHire app with the seeded SQL demo data loaded.

### 6.1 Home Landing Page (Desktop)
Hero search bar, quick technology filter pills, live stats from `/api/stats/`, featured open jobs, three-step workflow summary, split seeker/employer CTAs, and footer.

![OpenHire Home Landing Page](screenshots/01-home-desktop.png)

### 6.2 Job Search and Filtering
Sidebar filters (job type, work mode, experience level, minimum salary, status), sort dropdown, live result count, and job cards with bookmark toggles.

![OpenHire Job Search and Filtering Page](screenshots/02-jobs-browse.png)

### 6.3 Job Detail Page
Full description, responsibilities, requirements, required skills, company info, sticky Position Summary sidebar with deadline and applicant count, and the **Apply Now** button.

![OpenHire Job Detail Page](screenshots/03-job-detail.png)

### 6.4 Sign In Page
Email/password login form with show/hide toggle and one-click demo buttons for testing either role quickly.

![OpenHire Login Page](screenshots/04-login-page.png)

### 6.5 Job Seeker Dashboard
Summary KPI cards, tabs for **My Applications** and **Saved Jobs**, status filter dropdown, status badges, and View/Withdraw buttons.

![OpenHire Job Seeker Dashboard](screenshots/05-seeker-dashboard.png)

### 6.6 Candidate Profile and Work History
Contact fields, headline, bio, live skill chip preview, education, URLs, default resume upload, and the Work History section backed by `work_experiences`.

![OpenHire Candidate Profile Page](screenshots/06-profile-page.png)

### 6.7 Employer Dashboard
Employer counts, posted jobs table, applicant count triggers, Edit/Delete buttons, and Mark Filled / Reopen actions.

![OpenHire Employer Dashboard](screenshots/07-employer-dashboard.png)

### 6.8 Employer Applicants Review Modal
Applicant review modal showing `Maya Chen` and `Alex Rivera`, their skills, cover letters, status dropdowns, and internal reviewer notes.

![OpenHire Employer Applicants Review Modal](screenshots/08-employer-applicants.png)

### 6.9 Post a New Job Listing Form
Employer form for creating or editing listings with validation for deadlines, salaries, and required fields.

![OpenHire Post a New Job Form](screenshots/09-post-job-form.png)

### 6.10 Mobile Responsive View (390 × 844)
Phone viewport showing the hamburger menu button, stacked search fields, wrapped pills, and two-column metric cards.

![OpenHire Mobile Responsive Home Page](screenshots/10-mobile-home.png)

---

## 7. Database Structure

The database follows a normalized relational SQL schema built with Django migrations. Full reference DDL is saved at [`database/schema.sql`](../database/schema.sql). SQLite3 runs out of the box, and PostgreSQL can be turned on through `.env`.

### 7.1 Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USERS ||--o| SEEKER_PROFILES : "has (1:1)"
    USERS ||--o| EMPLOYER_PROFILES : "has (1:1)"
    SEEKER_PROFILES ||--o{ WORK_EXPERIENCES : "includes (1:N)"
    USERS ||--o{ JOBS : "posts (1:N)"
    JOBS ||--o{ APPLICATIONS : "receives (1:N)"
    USERS ||--o{ APPLICATIONS : "submits (1:N)"
    USERS ||--o{ SAVED_JOBS : "bookmarks (1:N)"
    JOBS ||--o{ SAVED_JOBS : "bookmarked_in (1:N)"

    USERS {
        BIGINT id PK
        VARCHAR email UK
        VARCHAR username UK
        VARCHAR password
        VARCHAR first_name
        VARCHAR last_name
        VARCHAR role "job_seeker | employer"
        VARCHAR phone
        VARCHAR location
        TIMESTAMP created_at
    }

    SEEKER_PROFILES {
        BIGINT id PK
        BIGINT user_id FK, UK
        VARCHAR headline
        TEXT bio
        VARCHAR skills
        TEXT education
        VARCHAR portfolio_url
        VARCHAR linkedin_url
        VARCHAR github_url
        VARCHAR resume
    }

    WORK_EXPERIENCES {
        BIGINT id PK
        BIGINT seeker_profile_id FK
        VARCHAR job_title
        VARCHAR company
        VARCHAR location
        DATE start_date
        DATE end_date
        BOOLEAN is_current
        TEXT description
    }

    EMPLOYER_PROFILES {
        BIGINT id PK
        BIGINT user_id FK, UK
        VARCHAR company_name
        VARCHAR company_website
        VARCHAR company_size
        VARCHAR industry
        VARCHAR company_location
        TEXT company_description
    }

    JOBS {
        BIGINT id PK
        BIGINT employer_id FK
        VARCHAR title
        VARCHAR company_name
        VARCHAR category
        TEXT description
        TEXT requirements
        TEXT responsibilities
        VARCHAR location
        VARCHAR job_type
        VARCHAR work_mode
        VARCHAR experience_level
        INT salary_min
        INT salary_max
        VARCHAR skills_required
        DATE application_deadline
        VARCHAR status "open | filled | closed"
    }

    APPLICATIONS {
        BIGINT id PK
        BIGINT job_id FK
        BIGINT applicant_id FK
        TEXT cover_letter
        VARCHAR resume
        VARCHAR portfolio_url
        VARCHAR status
        TEXT employer_notes
        TIMESTAMP applied_at
    }

    SAVED_JOBS {
        BIGINT id PK
        BIGINT user_id FK
        BIGINT job_id FK
        TIMESTAMP saved_at
    }
```

### 7.2 Tables and Constraints

| Table | Relationship | Key Constraints & Indexes |
| :--- | :--- | :--- |
| `users` | Base identity table | `UNIQUE(email)`, `UNIQUE(username)`, `CHECK(role IN ('job_seeker','employer'))`, index on `role` |
| `seeker_profiles` | `1:1` with `users` | `UNIQUE(user_id)` FK with `ON DELETE CASCADE` |
| `work_experiences` | `N:1` with `seeker_profiles` | FK `seeker_profile_id` with `ON DELETE CASCADE`; ordered by `is_current DESC, start_date DESC` |
| `employer_profiles` | `1:1` with `users` | `UNIQUE(user_id)` FK with `ON DELETE CASCADE` |
| `jobs` | `N:1` with `users` (employer) | Composite indexes on `(status, application_deadline)` and `(job_type, work_mode)`; single indexes on `title`, `location` |
| `applications` | `N:1` with `jobs` & `users` | `UNIQUE(job_id, applicant_id)` blocks duplicate applications; index on `status` |
| `saved_jobs` | `N:1` with `users` & `jobs` | `UNIQUE(user_id, job_id)` blocks duplicate bookmarks |

Framework tables (`token_blacklist_outstandingtoken`, `token_blacklist_blacklistedtoken`, plus Django's admin and session tables) handle JWT logout revocation and the admin panel.

---

## 8. Challenges Faced

Hiding buttons in React does not protect an API, so role boundaries had to live on the server. I wrote custom DRF permission classes (`IsEmployer`, `IsJobSeeker`, `IsJobOwnerOrReadOnly`) and added explicit ownership checks in `JobApplicantsView`, `JobToggleStatusView`, `ApplicationStatusUpdateView`, and `PublicUserProfileView`. The Django test suite exercises cross-employer requests and verifies they return `403 Forbidden`.

When an access token expires while a page fires multiple requests at once, naive refresh logic sends duplicate refresh calls and risks logging the user out. To avoid that, `frontend/src/api/client.js` stores a single in-flight `refreshPromise`. Concurrent `401` responses wait for that one refresh, save the rotated token pair to `localStorage`, and retry cleanly.

Supporting resume uploads alongside text fields meant both the Profile view and the Job Application view needed multipart support. I registered `MultiPartParser` and `FormParser` next to `JSONParser` on those DRF views, shared `validate_resume_file` across models and serializers (checking extensions and the 5 MB cap), and made the fetch wrapper switch to `FormData` automatically when a file is attached.

The job search endpoint mixes optional keywords, location, multi-value checkboxes, salary thresholds, sorting, and per-user `has_applied` / `is_saved` booleans. Querying those flags row by row would trigger N+1 queries. Using `select_related`, `annotate(application_count=Count("applications"))`, bulk `applied_job_ids` / `saved_job_ids` sets in serializer context, and composite indexes keeps the queries compact.

Fitting filter sidebars, employer action tables, and applicant review cards onto a `390px` phone screen took extra CSS rules. I moved the navbar into a slide-down drawer below `860px`, turned the filter panel into a toggle below `1024px`, wrapped data tables in horizontal scroll containers, and stacked applicant status/note controls below `640px`.

On Windows PowerShell 5.1, running `npm` directly failed because the system script policy blocks `npm.ps1`. Calling `npm.cmd` worked around it for package installs, dev server startup, and production builds, so I noted that in `README.md`.

---

## 9. Conclusion

OpenHire covers all 12 requirements for Project 2. The React frontend has 10 responsive pages and renders with zero console errors. The Django REST backend enforces JWT auth, role isolation, and file validation, with 12 passing automated tests. Data sits in a normalized 7-table SQL schema backed by migrations and `database/schema.sql`, and the repo includes `README.md`, `LICENSE`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, and `.env.example`.

Building it reinforced a few practical habits: keep authorization on the server first, design foreign keys and unique constraints in SQL rather than trusting app code alone, use one shared token-refresh promise in SPA fetch clients, and run automated checks plus real browser captures before calling a UI done.

---

## 10. GitHub Repository

- **Repository URL:** https://github.com/sayandhp/OSJobPortal
- **Branch:** `main`
- **License:** MIT License ([`LICENSE`](../LICENSE))

### Publishing to GitHub

```bash
git init
git add .
git commit -m "Initial commit: OpenHire Open Source Job Portal"
git branch -M main
git remote add origin https://github.com/sayandhp/OSJobPortal.git
git push -u origin main
```

### Files Included

- Source code in `backend/` and `frontend/`
- Reference SQL DDL in `database/schema.sql`
- Report files at `docs/PROJECT_REPORT.md`, `docs/PROJECT_REPORT.html`, and `docs/PROJECT_REPORT.pdf`
- App screenshots in `docs/screenshots/`
- Repo docs and license: `README.md`, `LICENSE`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `.gitignore`
