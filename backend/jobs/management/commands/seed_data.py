from datetime import date, timedelta

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.utils import timezone

from accounts.models import EmployerProfile, SeekerProfile, WorkExperience
from jobs.models import Application, Job, SavedJob

User = get_user_model()


class Command(BaseCommand):
    help = "Seed the database with realistic demo employers, seekers, job listings, and applications."

    def handle(self, *args, **options):
        today = timezone.localdate()

        # Employers
        employers_data = [
            {
                "email": "hr@northstarlabs.io",
                "username": "northstar_hr",
                "first_name": "Elena",
                "last_name": "Vance",
                "phone": "+1 415-555-0192",
                "location": "San Francisco, CA",
                "company_name": "Northstar Labs",
                "company_website": "https://northstarlabs.example.com",
                "company_size": "51-200",
                "industry": "Developer Tools & Cloud",
                "company_description": (
                    "Northstar Labs builds open-source observability and cloud automation tools "
                    "trusted by engineering teams worldwide. We value transparent engineering, "
                    "remote-first collaboration, and thoughtful product craft."
                ),
            },
            {
                "email": "talent@verdanhealth.com",
                "username": "verdan_talent",
                "first_name": "Marcus",
                "last_name": "Patel",
                "phone": "+1 617-555-0148",
                "location": "Boston, MA",
                "company_name": "Verdan Health",
                "company_website": "https://verdanhealth.example.com",
                "company_size": "201-1000",
                "industry": "Healthcare Technology",
                "company_description": (
                    "Verdan Health connects patients and clinicians through accessible, data-driven "
                    "digital care platforms built with modern web technologies."
                ),
            },
            {
                "email": "careers@kestrelfin.co",
                "username": "kestrel_careers",
                "first_name": "Priya",
                "last_name": "Nair",
                "phone": "+91 80-4555-0123",
                "location": "Bengaluru, India",
                "company_name": "Kestrel Financial",
                "company_website": "https://kestrelfin.example.com",
                "company_size": "11-50",
                "industry": "FinTech & Analytics",
                "company_description": (
                    "Kestrel Financial empowers small businesses with transparent cash-flow "
                    "forecasting, automated bookkeeping, and instant analytics."
                ),
            },
        ]

        employers = []
        for data in employers_data:
            user, created = User.objects.get_or_create(
                email=data["email"],
                defaults={
                    "username": data["username"],
                    "first_name": data["first_name"],
                    "last_name": data["last_name"],
                    "role": User.Role.EMPLOYER,
                    "phone": data["phone"],
                    "location": data["location"],
                },
            )
            if created:
                user.set_password("DemoPass@123")
                user.save()
            EmployerProfile.objects.update_or_create(
                user=user,
                defaults={
                    "company_name": data["company_name"],
                    "company_website": data["company_website"],
                    "company_size": data["company_size"],
                    "industry": data["industry"],
                    "company_location": data["location"],
                    "company_description": data["company_description"],
                },
            )
            employers.append(user)

        # Job Seekers
        seeker1, created = User.objects.get_or_create(
            email="alex.rivera@example.com",
            defaults={
                "username": "alex_rivera",
                "first_name": "Alex",
                "last_name": "Rivera",
                "role": User.Role.JOB_SEEKER,
                "phone": "+1 206-555-0174",
                "location": "Seattle, WA",
            },
        )
        if created:
            seeker1.set_password("DemoPass@123")
            seeker1.save()

        profile1, _ = SeekerProfile.objects.update_or_create(
            user=seeker1,
            defaults={
                "headline": "Full-Stack Developer | Python, Django, React & SQL",
                "bio": (
                    "Computer science graduate passionate about building reliable web applications, "
                    "clean REST APIs, and accessible user interfaces. Active open-source contributor."
                ),
                "skills": "Python, Django, React, JavaScript, HTML, CSS, SQL, PostgreSQL, REST APIs, Git",
                "education": "B.S. in Computer Science, University of Washington (2024)",
                "portfolio_url": "https://alexrivera.example.com",
                "linkedin_url": "https://linkedin.com/in/alexrivera-example",
                "github_url": "https://github.com/alexrivera-example",
            },
        )
        if not profile1.work_experiences.exists():
            WorkExperience.objects.create(
                seeker_profile=profile1,
                job_title="Junior Software Engineer",
                company="Cascade Digital",
                location="Seattle, WA",
                start_date=date(2024, 6, 1),
                is_current=True,
                description="Built customer-facing React dashboards and Django REST endpoints backed by SQL databases.",
            )
            WorkExperience.objects.create(
                seeker_profile=profile1,
                job_title="Web Development Intern",
                company="Harbor Tech Collective",
                location="Remote",
                start_date=date(2023, 5, 15),
                end_date=date(2023, 8, 30),
                is_current=False,
                description="Developed responsive landing pages and automated end-to-end form validation workflows.",
            )

        seeker2, created = User.objects.get_or_create(
            email="maya.chen@example.com",
            defaults={
                "username": "maya_chen",
                "first_name": "Maya",
                "last_name": "Chen",
                "role": User.Role.JOB_SEEKER,
                "phone": "+1 312-555-0188",
                "location": "Chicago, IL",
            },
        )
        if created:
            seeker2.set_password("DemoPass@123")
            seeker2.save()

        profile2, _ = SeekerProfile.objects.update_or_create(
            user=seeker2,
            defaults={
                "headline": "Frontend & UI Engineer | React, CSS Architecture & Accessibility",
                "bio": "Design-minded software engineer specializing in responsive web interfaces and component systems.",
                "skills": "React, JavaScript, HTML5, CSS3, Accessibility, Figma, REST APIs, Python",
                "education": "B.A. in Informatics, University of Illinois (2023)",
                "github_url": "https://github.com/mayachen-example",
            },
        )
        if not profile2.work_experiences.exists():
            WorkExperience.objects.create(
                seeker_profile=profile2,
                job_title="Frontend Engineer",
                company="Lakefront Studio",
                location="Chicago, IL",
                start_date=date(2023, 9, 1),
                is_current=True,
                description="Led migration to modular React components, improving Lighthouse accessibility scores to 99.",
            )

        # Jobs
        jobs_data = [
            {
                "employer": employers[0],
                "title": "Full-Stack Python & React Engineer",
                "company_name": "Northstar Labs",
                "category": "Software Engineering",
                "location": "San Francisco, CA",
                "job_type": Job.JobType.FULL_TIME,
                "work_mode": Job.WorkMode.REMOTE,
                "experience_level": Job.ExperienceLevel.MID,
                "salary_min": 115000,
                "salary_max": 145000,
                "skills_required": "Python, Django, React, SQL, PostgreSQL, REST APIs",
                "deadline_days": 30,
                "status": Job.Status.OPEN,
                "description": (
                    "Join our core platform team to build open-source telemetry dashboards and developer workflows. "
                    "You will design Django REST APIs, optimize relational SQL queries, and craft crisp React interfaces."
                ),
                "requirements": (
                    "2+ years of experience with Python and Django REST Framework\n"
                    "Strong proficiency in React, JavaScript (ES6+), HTML5, and CSS3\n"
                    "Solid understanding of relational database design and SQL optimization\n"
                    "Comfort working asynchronously with distributed open-source contributors"
                ),
                "responsibilities": (
                    "Design, implement, and maintain full-stack features end-to-end\n"
                    "Write automated unit and integration tests for backend and frontend flows\n"
                    "Collaborate with designers on accessible, responsive UI components\n"
                    "Review community pull requests and help mentor junior contributors"
                ),
            },
            {
                "employer": employers[0],
                "title": "Backend Django Developer",
                "company_name": "Northstar Labs",
                "category": "Backend Engineering",
                "location": "Austin, TX",
                "job_type": Job.JobType.FULL_TIME,
                "work_mode": Job.WorkMode.HYBRID,
                "experience_level": Job.ExperienceLevel.SENIOR,
                "salary_min": 135000,
                "salary_max": 168000,
                "skills_required": "Python, Django, SQL, Security, Docker, Redis",
                "deadline_days": 21,
                "status": Job.Status.OPEN,
                "description": (
                    "Lead the architecture of our high-throughput ingestion API and authentication services. "
                    "You will ensure reliability, data security, and clean schema migrations."
                ),
                "requirements": (
                    "4+ years of production Python/Django experience\n"
                    "Deep knowledge of SQL indexing, query tuning, and transactions\n"
                    "Experience with JWT authentication, RBAC, and web security best practices\n"
                    "Track record of writing well-tested, maintainable APIs"
                ),
                "responsibilities": (
                    "Architect scalable RESTful APIs and background job pipelines\n"
                    "Own database schema design and migration strategy\n"
                    "Strengthen security posture through code reviews and automated tests"
                ),
            },
            {
                "employer": employers[1],
                "title": "Frontend React Developer",
                "company_name": "Verdan Health",
                "category": "Frontend Engineering",
                "location": "Boston, MA",
                "job_type": Job.JobType.FULL_TIME,
                "work_mode": Job.WorkMode.HYBRID,
                "experience_level": Job.ExperienceLevel.MID,
                "salary_min": 98000,
                "salary_max": 124000,
                "skills_required": "React, JavaScript, HTML5, CSS3, Responsive Design, Accessibility",
                "deadline_days": 25,
                "status": Job.Status.OPEN,
                "description": (
                    "Help us design and build intuitive patient portals and clinician scheduling tools "
                    "that work seamlessly across desktop, tablet, and mobile devices."
                ),
                "requirements": (
                    "2+ years building modern web apps with React and JavaScript\n"
                    "Strong command of semantic HTML5, responsive CSS Grid/Flexbox, and WCAG accessibility\n"
                    "Experience integrating REST APIs and handling authentication state\n"
                    "Passion for clean UX and readable code"
                ),
                "responsibilities": (
                    "Translate product requirements into responsive React pages\n"
                    "Build reusable component primitives and maintain design consistency\n"
                    "Optimize page performance and cross-browser compatibility"
                ),
            },
            {
                "employer": employers[1],
                "title": "SQL Data Analyst",
                "company_name": "Verdan Health",
                "category": "Data & Analytics",
                "location": "Chicago, IL",
                "job_type": Job.JobType.FULL_TIME,
                "work_mode": Job.WorkMode.REMOTE,
                "experience_level": Job.ExperienceLevel.ENTRY,
                "salary_min": 72000,
                "salary_max": 90000,
                "skills_required": "SQL, Python, Data Visualization, PostgreSQL, Reporting",
                "deadline_days": 40,
                "status": Job.Status.OPEN,
                "description": (
                    "Analyze clinical workflow trends and produce clear operational dashboards that help "
                    "partner clinics reduce wait times and improve patient outcomes."
                ),
                "requirements": (
                    "Strong SQL skills including joins, CTEs, and window functions\n"
                    "Working knowledge of Python for data cleaning and automation\n"
                    "Clear written communication and attention to data accuracy"
                ),
                "responsibilities": (
                    "Write analytical SQL queries and validate reporting datasets\n"
                    "Partner with engineering to define clean event schemas\n"
                    "Present weekly insights to clinical product leads"
                ),
            },
            {
                "employer": employers[2],
                "title": "Software Engineering Intern (Django + React)",
                "company_name": "Kestrel Financial",
                "category": "Internship",
                "location": "Bengaluru, India",
                "job_type": Job.JobType.INTERNSHIP,
                "work_mode": Job.WorkMode.HYBRID,
                "experience_level": Job.ExperienceLevel.ENTRY,
                "salary_min": 28000,
                "salary_max": 36000,
                "skills_required": "Python, Django, React, JavaScript, HTML, CSS, SQL",
                "deadline_days": 18,
                "status": Job.Status.OPEN,
                "description": (
                    "A 6-month hands-on engineering internship working directly with founders to build "
                    "new invoicing, reporting, and analytics tools for small businesses."
                ),
                "requirements": (
                    "Currently pursuing or recently completed a degree in CS or related field\n"
                    "Familiarity with Python/Django or React/JavaScript through projects\n"
                    "Understanding of basic SQL tables and relational concepts\n"
                    "Eagerness to learn, ask thoughtful questions, and ship quality work"
                ),
                "responsibilities": (
                    "Build small full-stack features with guidance from senior mentors\n"
                    "Write clean unit tests and assist in QA testing\n"
                    "Document API endpoints and UI workflows"
                ),
            },
            {
                "employer": employers[2],
                "title": "Junior Web Developer",
                "company_name": "Kestrel Financial",
                "category": "Web Development",
                "location": "Mumbai, India",
                "job_type": Job.JobType.FULL_TIME,
                "work_mode": Job.WorkMode.ON_SITE,
                "experience_level": Job.ExperienceLevel.ENTRY,
                "salary_min": 55000,
                "salary_max": 72000,
                "skills_required": "HTML, CSS, JavaScript, React, REST APIs, Git",
                "deadline_days": 28,
                "status": Job.Status.OPEN,
                "description": (
                    "Create fast, mobile-responsive web pages and internal dashboards for our "
                    "growing financial operations team."
                ),
                "requirements": (
                    "Strong fundamentals in HTML5, CSS3, and modern JavaScript\n"
                    "Exposure to React hooks and component-based UI design\n"
                    "Basic familiarity with Git workflows and pull requests"
                ),
                "responsibilities": (
                    "Develop responsive UI views and interactive forms\n"
                    "Collaborate closely with backend engineers on API contracts\n"
                    "Fix visual bugs and refine accessibility across devices"
                ),
            },
            {
                "employer": employers[0],
                "title": "QA & Test Automation Engineer",
                "company_name": "Northstar Labs",
                "category": "Quality Assurance",
                "location": "Remote",
                "job_type": Job.JobType.CONTRACT,
                "work_mode": Job.WorkMode.REMOTE,
                "experience_level": Job.ExperienceLevel.MID,
                "salary_min": 85000,
                "salary_max": 105000,
                "skills_required": "Python, Automated Testing, API Testing, SQL, CI/CD",
                "deadline_days": 35,
                "status": Job.Status.OPEN,
                "description": (
                    "Design robust automated testing suites covering our REST APIs, authentication flows, "
                    "and responsive React frontend."
                ),
                "requirements": (
                    "2+ years in QA automation using Python or JavaScript test frameworks\n"
                    "Experience validating REST API contracts and database state with SQL\n"
                    "Familiarity with security testing basics and regression suites"
                ),
                "responsibilities": (
                    "Build and maintain automated end-to-end and API test suites\n"
                    "Triage bugs with clear reproduction steps and logs\n"
                    "Improve release confidence through CI test reporting"
                ),
            },
            {
                "employer": employers[1],
                "title": "Database Engineer (PostgreSQL)",
                "company_name": "Verdan Health",
                "category": "Data & Analytics",
                "location": "New York, NY",
                "job_type": Job.JobType.FULL_TIME,
                "work_mode": Job.WorkMode.HYBRID,
                "experience_level": Job.ExperienceLevel.SENIOR,
                "salary_min": 130000,
                "salary_max": 160000,
                "skills_required": "SQL, PostgreSQL, Django, Indexing, Backup & Recovery",
                "deadline_days": 14,
                "status": Job.Status.OPEN,
                "description": (
                    "Own the design, performance, and security of our core relational databases "
                    "powering patient and provider portals."
                ),
                "requirements": (
                    "4+ years managing production PostgreSQL or similar SQL databases\n"
                    "Deep expertise in normalization, indexing, and execution plans\n"
                    "Experience partnering with Django/Python engineering teams"
                ),
                "responsibilities": (
                    "Tune slow SQL queries and maintain schema documentation\n"
                    "Lead zero-downtime migration strategies\n"
                    "Establish automated backup verification and audit logging"
                ),
            },
            {
                "employer": employers[2],
                "title": "Technical Product Designer",
                "company_name": "Kestrel Financial",
                "category": "Design",
                "location": "Remote",
                "job_type": Job.JobType.PART_TIME,
                "work_mode": Job.WorkMode.REMOTE,
                "experience_level": Job.ExperienceLevel.MID,
                "salary_min": 60000,
                "salary_max": 78000,
                "skills_required": "UI/UX, HTML, CSS, Design Systems, Prototyping",
                "deadline_days": 22,
                "status": Job.Status.OPEN,
                "description": (
                    "Craft calm, clear financial interfaces and partner with React engineers to keep "
                    "our design system cohesive across web and mobile."
                ),
                "requirements": (
                    "Portfolio demonstrating clean, accessible web application design\n"
                    "Working familiarity with HTML and CSS constraints\n"
                    "Ability to simplify complex data tables and multi-step flows"
                ),
                "responsibilities": (
                    "Design responsive wireframes and interactive prototypes\n"
                    "Document reusable color, spacing, and typography tokens\n"
                    "Conduct usability reviews before each release"
                ),
            },
            {
                "employer": employers[0],
                "title": "Engineering Manager — Developer Portal",
                "company_name": "Northstar Labs",
                "category": "Software Engineering",
                "location": "San Francisco, CA",
                "job_type": Job.JobType.FULL_TIME,
                "work_mode": Job.WorkMode.HYBRID,
                "experience_level": Job.ExperienceLevel.LEAD,
                "salary_min": 160000,
                "salary_max": 195000,
                "skills_required": "Python, React, Leadership, Architecture, Open Source",
                "deadline_days": 10,
                "status": Job.Status.FILLED,
                "description": (
                    "Lead a cross-functional squad of 6 engineers building Northstar's open-source developer portal."
                ),
                "requirements": (
                    "5+ years of software engineering and 2+ years leading engineering teams\n"
                    "Experience with Python/Django and modern JavaScript stacks\n"
                    "Strong commitment to mentorship and inclusive team culture"
                ),
                "responsibilities": (
                    "Guide technical direction and delivery rhythm\n"
                    "Coach engineers through career growth and code quality standards"
                ),
            },
        ]

        created_jobs = []
        for item in jobs_data:
            job, _ = Job.objects.get_or_create(
                employer=item["employer"],
                title=item["title"],
                defaults={
                    "company_name": item["company_name"],
                    "category": item["category"],
                    "description": item["description"],
                    "requirements": item["requirements"],
                    "responsibilities": item["responsibilities"],
                    "location": item["location"],
                    "job_type": item["job_type"],
                    "work_mode": item["work_mode"],
                    "experience_level": item["experience_level"],
                    "salary_min": item["salary_min"],
                    "salary_max": item["salary_max"],
                    "skills_required": item["skills_required"],
                    "application_deadline": today + timedelta(days=item["deadline_days"]),
                    "status": item["status"],
                },
            )
            created_jobs.append(job)

        # Sample Applications
        app_specs = [
            (
                created_jobs[0],
                seeker1,
                Application.Status.SHORTLISTED,
                "I have spent the past year building Django REST APIs and React dashboards backed by PostgreSQL. I would love to contribute to Northstar's open-source mission.",
                "Strong portfolio and clean open-source PRs. Move to technical interview.",
            ),
            (
                created_jobs[2],
                seeker1,
                Application.Status.APPLIED,
                "Excited about Verdan Health's mission to build accessible web portals for patients and clinicians.",
                "",
            ),
            (
                created_jobs[4],
                seeker1,
                Application.Status.REVIEWING,
                "My full-stack coursework and internship match the Django + React + SQL stack closely.",
                "Reviewing GitHub projects.",
            ),
            (
                created_jobs[0],
                seeker2,
                Application.Status.INTERVIEW,
                "I specialize in responsive React architecture and accessibility and would love to elevate Northstar's telemetry UI.",
                "Scheduled panel call for next Tuesday.",
            ),
            (
                created_jobs[2],
                seeker2,
                Application.Status.ACCEPTED,
                "Accessibility-first frontend engineering is my core focus—I have improved Lighthouse scores across multiple production apps.",
                "Offer sent and accepted!",
            ),
        ]

        for job, applicant, app_status, cover, notes in app_specs:
            Application.objects.get_or_create(
                job=job,
                applicant=applicant,
                defaults={
                    "status": app_status,
                    "cover_letter": cover,
                    "employer_notes": notes,
                    "portfolio_url": getattr(applicant.seeker_profile, "portfolio_url", "") or "",
                },
            )

        # Sample Saved Jobs
        for j in (created_jobs[1], created_jobs[3]):
            SavedJob.objects.get_or_create(user=seeker1, job=j)

        self.stdout.write(
            self.style.SUCCESS(
                f"Seed complete: {len(employers)} employers, 2 job seekers, {len(created_jobs)} jobs, {len(app_specs)} applications."
            )
        )
