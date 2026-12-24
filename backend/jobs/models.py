from django.conf import settings
from django.db import models
from django.utils import timezone

from accounts.validators import validate_resume_file


class Job(models.Model):
    """Job listing posted by an employer."""

    class JobType(models.TextChoices):
        FULL_TIME = "full_time", "Full-Time"
        PART_TIME = "part_time", "Part-Time"
        CONTRACT = "contract", "Contract"
        INTERNSHIP = "internship", "Internship"

    class WorkMode(models.TextChoices):
        ON_SITE = "on_site", "On-Site"
        HYBRID = "hybrid", "Hybrid"
        REMOTE = "remote", "Remote"

    class ExperienceLevel(models.TextChoices):
        ENTRY = "entry", "Entry Level"
        MID = "mid", "Mid Level"
        SENIOR = "senior", "Senior Level"
        LEAD = "lead", "Lead / Manager"

    class Status(models.TextChoices):
        OPEN = "open", "Open"
        FILLED = "filled", "Filled"
        CLOSED = "closed", "Closed"

    employer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="posted_jobs",
    )
    title = models.CharField(max_length=180, db_index=True)
    company_name = models.CharField(max_length=160, db_index=True)
    category = models.CharField(max_length=100, default="Software Engineering", db_index=True)
    description = models.TextField()
    requirements = models.TextField()
    responsibilities = models.TextField(blank=True)
    location = models.CharField(max_length=140, db_index=True)
    job_type = models.CharField(
        max_length=20,
        choices=JobType.choices,
        default=JobType.FULL_TIME,
        db_index=True,
    )
    work_mode = models.CharField(
        max_length=20,
        choices=WorkMode.choices,
        default=WorkMode.HYBRID,
        db_index=True,
    )
    experience_level = models.CharField(
        max_length=20,
        choices=ExperienceLevel.choices,
        default=ExperienceLevel.MID,
        db_index=True,
    )
    salary_min = models.PositiveIntegerField(blank=True, null=True)
    salary_max = models.PositiveIntegerField(blank=True, null=True)
    salary_currency = models.CharField(max_length=10, default="USD")
    skills_required = models.CharField(
        max_length=500,
        blank=True,
        help_text="Comma-separated skills (e.g., Python, Django, React, SQL)",
    )
    application_deadline = models.DateField(db_index=True)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.OPEN,
        db_index=True,
    )
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "jobs"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["status", "application_deadline"]),
            models.Index(fields=["job_type", "work_mode"]),
        ]

    def __str__(self):
        return f"{self.title} - {self.company_name}"

    @property
    def is_expired(self):
        return self.application_deadline < timezone.localdate()

    @property
    def is_accepting_applications(self):
        return self.status == self.Status.OPEN and not self.is_expired

    def skills_list(self):
        return [s.strip() for s in self.skills_required.split(",") if s.strip()]


class Application(models.Model):
    """Job application submitted by a job seeker for a specific job listing."""

    class Status(models.TextChoices):
        APPLIED = "applied", "Applied"
        REVIEWING = "reviewing", "Under Review"
        SHORTLISTED = "shortlisted", "Shortlisted"
        INTERVIEW = "interview", "Interview Scheduled"
        ACCEPTED = "accepted", "Accepted"
        REJECTED = "rejected", "Rejected"
        WITHDRAWN = "withdrawn", "Withdrawn"

    job = models.ForeignKey(
        Job,
        on_delete=models.CASCADE,
        related_name="applications",
    )
    applicant = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="applications",
    )
    cover_letter = models.TextField(blank=True)
    resume = models.FileField(
        upload_to="resumes/applications/",
        blank=True,
        null=True,
        validators=[validate_resume_file],
    )
    portfolio_url = models.URLField(blank=True)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.APPLIED,
        db_index=True,
    )
    employer_notes = models.TextField(blank=True)
    applied_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "applications"
        ordering = ["-applied_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["job", "applicant"],
                name="unique_job_applicant",
            )
        ]

    def __str__(self):
        return f"{self.applicant.email} -> {self.job.title} ({self.status})"


class SavedJob(models.Model):
    """Bookmarked jobs saved by job seekers for later review."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="saved_jobs",
    )
    job = models.ForeignKey(
        Job,
        on_delete=models.CASCADE,
        related_name="saved_by",
    )
    saved_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "saved_jobs"
        ordering = ["-saved_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["user", "job"],
                name="unique_user_saved_job",
            )
        ]

    def __str__(self):
        return f"{self.user.email} saved {self.job.title}"
