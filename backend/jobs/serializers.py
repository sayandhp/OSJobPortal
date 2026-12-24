from django.utils import timezone
from rest_framework import serializers

from accounts.serializers import SeekerProfileSerializer
from accounts.validators import validate_resume_file

from .models import Application, Job, SavedJob


class JobSerializer(serializers.ModelSerializer):
    employer_id = serializers.IntegerField(source="employer.id", read_only=True)
    employer_name = serializers.SerializerMethodField()
    employer_website = serializers.SerializerMethodField()
    employer_industry = serializers.SerializerMethodField()
    employer_size = serializers.SerializerMethodField()
    employer_description = serializers.SerializerMethodField()
    skills_list = serializers.SerializerMethodField()
    job_type_display = serializers.CharField(source="get_job_type_display", read_only=True)
    work_mode_display = serializers.CharField(source="get_work_mode_display", read_only=True)
    experience_level_display = serializers.CharField(source="get_experience_level_display", read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)
    is_expired = serializers.BooleanField(read_only=True)
    is_accepting_applications = serializers.BooleanField(read_only=True)
    application_count = serializers.IntegerField(read_only=True, default=0)
    has_applied = serializers.SerializerMethodField()
    is_saved = serializers.SerializerMethodField()

    class Meta:
        model = Job
        fields = [
            "id",
            "employer_id",
            "employer_name",
            "employer_website",
            "employer_industry",
            "employer_size",
            "employer_description",
            "title",
            "company_name",
            "category",
            "description",
            "requirements",
            "responsibilities",
            "location",
            "job_type",
            "job_type_display",
            "work_mode",
            "work_mode_display",
            "experience_level",
            "experience_level_display",
            "salary_min",
            "salary_max",
            "salary_currency",
            "skills_required",
            "skills_list",
            "application_deadline",
            "status",
            "status_display",
            "is_expired",
            "is_accepting_applications",
            "application_count",
            "has_applied",
            "is_saved",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "employer_id",
            "employer_name",
            "employer_website",
            "employer_industry",
            "employer_size",
            "employer_description",
            "is_expired",
            "is_accepting_applications",
            "application_count",
            "has_applied",
            "is_saved",
            "created_at",
            "updated_at",
        ]

    def get_employer_name(self, obj):
        return obj.employer.get_full_name().strip() or obj.employer.username

    def _get_emp_profile(self, obj):
        return getattr(obj.employer, "employer_profile", None)

    def get_employer_website(self, obj):
        ep = self._get_emp_profile(obj)
        return ep.company_website if ep else ""

    def get_employer_industry(self, obj):
        ep = self._get_emp_profile(obj)
        return ep.industry if ep else ""

    def get_employer_size(self, obj):
        ep = self._get_emp_profile(obj)
        return ep.company_size if ep else ""

    def get_employer_description(self, obj):
        ep = self._get_emp_profile(obj)
        return ep.company_description if ep else ""

    def get_skills_list(self, obj):
        return obj.skills_list()

    def get_has_applied(self, obj):
        request = self.context.get("request")
        if not request or not request.user.is_authenticated or not request.user.is_job_seeker:
            return False
        applied_ids = self.context.get("applied_job_ids")
        if applied_ids is not None:
            return obj.id in applied_ids
        return Application.objects.filter(job=obj, applicant=request.user).exists()

    def get_is_saved(self, obj):
        request = self.context.get("request")
        if not request or not request.user.is_authenticated or not request.user.is_job_seeker:
            return False
        saved_ids = self.context.get("saved_job_ids")
        if saved_ids is not None:
            return obj.id in saved_ids
        return SavedJob.objects.filter(job=obj, user=request.user).exists()

    def validate(self, attrs):
        salary_min = attrs.get("salary_min", getattr(self.instance, "salary_min", None))
        salary_max = attrs.get("salary_max", getattr(self.instance, "salary_max", None))
        if salary_min is not None and salary_max is not None and salary_min > salary_max:
            raise serializers.ValidationError(
                {"salary_max": "Maximum salary must be greater than or equal to minimum salary."}
            )

        deadline = attrs.get("application_deadline")
        if deadline and self.instance is None and deadline < timezone.localdate():
            raise serializers.ValidationError(
                {"application_deadline": "Application deadline cannot be in the past."}
            )
        return attrs


class ApplicationSerializer(serializers.ModelSerializer):
    job_title = serializers.CharField(source="job.title", read_only=True)
    company_name = serializers.CharField(source="job.company_name", read_only=True)
    job_location = serializers.CharField(source="job.location", read_only=True)
    job_type_display = serializers.CharField(source="job.get_job_type_display", read_only=True)
    job_status = serializers.CharField(source="job.status", read_only=True)
    job_deadline = serializers.DateField(source="job.application_deadline", read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)
    applicant_id = serializers.IntegerField(source="applicant.id", read_only=True)
    applicant_name = serializers.SerializerMethodField()
    applicant_email = serializers.EmailField(source="applicant.email", read_only=True)
    applicant_phone = serializers.CharField(source="applicant.phone", read_only=True)
    applicant_location = serializers.CharField(source="applicant.location", read_only=True)
    applicant_profile = serializers.SerializerMethodField()
    resume_url = serializers.SerializerMethodField()

    class Meta:
        model = Application
        fields = [
            "id",
            "job",
            "job_title",
            "company_name",
            "job_location",
            "job_type_display",
            "job_status",
            "job_deadline",
            "applicant_id",
            "applicant_name",
            "applicant_email",
            "applicant_phone",
            "applicant_location",
            "applicant_profile",
            "cover_letter",
            "resume",
            "resume_url",
            "portfolio_url",
            "status",
            "status_display",
            "employer_notes",
            "applied_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "applicant_id",
            "status",
            "employer_notes",
            "applied_at",
            "updated_at",
        ]

    def get_applicant_name(self, obj):
        return obj.applicant.get_full_name().strip() or obj.applicant.username

    def get_applicant_profile(self, obj):
        profile = getattr(obj.applicant, "seeker_profile", None)
        if not profile:
            return None
        return SeekerProfileSerializer(profile, context=self.context).data

    def get_resume_url(self, obj):
        request = self.context.get("request")
        file_obj = obj.resume
        if not file_obj:
            profile = getattr(obj.applicant, "seeker_profile", None)
            file_obj = profile.resume if profile and profile.resume else None
        if not file_obj:
            return None
        return request.build_absolute_uri(file_obj.url) if request else file_obj.url

    def validate_resume(self, value):
        if value is not None:
            validate_resume_file(value)
        return value

    def validate_job(self, value):
        if value.status != Job.Status.OPEN:
            raise serializers.ValidationError("This job is no longer accepting applications.")
        if value.is_expired:
            raise serializers.ValidationError("The application deadline for this job has passed.")
        return value

    def validate(self, attrs):
        request = self.context.get("request")
        job = attrs.get("job")
        if request and job and self.instance is None:
            if Application.objects.filter(job=job, applicant=request.user).exists():
                raise serializers.ValidationError(
                    {"job": "You have already applied to this position."}
                )
        return attrs


class ApplicationStatusUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Application
        fields = ["status", "employer_notes"]

    def validate_status(self, value):
        allowed = [
            Application.Status.APPLIED,
            Application.Status.REVIEWING,
            Application.Status.SHORTLISTED,
            Application.Status.INTERVIEW,
            Application.Status.ACCEPTED,
            Application.Status.REJECTED,
        ]
        if value not in allowed:
            raise serializers.ValidationError("Invalid status transition by employer.")
        return value


class SavedJobSerializer(serializers.ModelSerializer):
    job_detail = JobSerializer(source="job", read_only=True)

    class Meta:
        model = SavedJob
        fields = ["id", "job", "job_detail", "saved_at"]
        read_only_fields = ["id", "saved_at"]
