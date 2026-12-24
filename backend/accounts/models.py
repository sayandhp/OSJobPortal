from django.contrib.auth.models import AbstractUser
from django.db import models

from .validators import validate_resume_file


class User(AbstractUser):
    """Custom user supporting job seekers and employers."""

    class Role(models.TextChoices):
        JOB_SEEKER = "job_seeker", "Job Seeker"
        EMPLOYER = "employer", "Employer"

    email = models.EmailField(unique=True)
    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.JOB_SEEKER,
        db_index=True,
    )
    phone = models.CharField(max_length=30, blank=True)
    location = models.CharField(max_length=120, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["username"]

    class Meta:
        db_table = "users"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.get_full_name() or self.username} ({self.role})"

    @property
    def is_employer(self):
        return self.role == self.Role.EMPLOYER

    @property
    def is_job_seeker(self):
        return self.role == self.Role.JOB_SEEKER


class SeekerProfile(models.Model):
    """Extended profile information for job seekers."""

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="seeker_profile",
    )
    headline = models.CharField(max_length=160, blank=True)
    bio = models.TextField(blank=True)
    skills = models.CharField(
        max_length=500,
        blank=True,
        help_text="Comma-separated list of skills (e.g., Python, Django, React, SQL)",
    )
    education = models.TextField(blank=True)
    portfolio_url = models.URLField(blank=True)
    linkedin_url = models.URLField(blank=True)
    github_url = models.URLField(blank=True)
    resume = models.FileField(
        upload_to="resumes/profiles/",
        blank=True,
        null=True,
        validators=[validate_resume_file],
    )
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "seeker_profiles"

    def __str__(self):
        return f"SeekerProfile({self.user.email})"

    def skills_list(self):
        return [s.strip() for s in self.skills.split(",") if s.strip()]


class WorkExperience(models.Model):
    """Normalized work history entries belonging to a job seeker profile."""

    seeker_profile = models.ForeignKey(
        SeekerProfile,
        on_delete=models.CASCADE,
        related_name="work_experiences",
    )
    job_title = models.CharField(max_length=120)
    company = models.CharField(max_length=120)
    location = models.CharField(max_length=120, blank=True)
    start_date = models.DateField()
    end_date = models.DateField(blank=True, null=True)
    is_current = models.BooleanField(default=False)
    description = models.TextField(blank=True)

    class Meta:
        db_table = "work_experiences"
        ordering = ["-is_current", "-start_date"]

    def __str__(self):
        return f"{self.job_title} at {self.company}"


class EmployerProfile(models.Model):
    """Company and contact details for employer accounts."""

    COMPANY_SIZE_CHOICES = [
        ("1-10", "1-10 employees"),
        ("11-50", "11-50 employees"),
        ("51-200", "51-200 employees"),
        ("201-1000", "201-1,000 employees"),
        ("1000+", "1,000+ employees"),
    ]

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="employer_profile",
    )
    company_name = models.CharField(max_length=160)
    company_website = models.URLField(blank=True)
    company_size = models.CharField(
        max_length=20,
        choices=COMPANY_SIZE_CHOICES,
        blank=True,
    )
    industry = models.CharField(max_length=120, blank=True)
    company_location = models.CharField(max_length=120, blank=True)
    company_description = models.TextField(blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "employer_profiles"

    def __str__(self):
        return f"{self.company_name} ({self.user.email})"
