from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Application, Job, SavedJob
from .permissions import IsEmployer, IsJobOwnerOrReadOnly, IsJobSeeker
from .serializers import (
    ApplicationSerializer,
    ApplicationStatusUpdateSerializer,
    JobSerializer,
    SavedJobSerializer,
)


def _get_user_job_sets(user):
    if user and user.is_authenticated and user.is_job_seeker:
        applied = set(Application.objects.filter(applicant=user).values_list("job_id", flat=True))
        saved = set(SavedJob.objects.filter(user=user).values_list("job_id", flat=True))
        return applied, saved
    return set(), set()


class JobListCreateView(generics.ListCreateAPIView):
    """Public searchable/filterable job listings; authenticated employers can post jobs."""

    serializer_class = JobSerializer

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsEmployer()]
        return [permissions.AllowAny()]

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        applied, saved = _get_user_job_sets(self.request.user)
        ctx["applied_job_ids"] = applied
        ctx["saved_job_ids"] = saved
        return ctx

    def get_queryset(self):
        qs = (
            Job.objects.select_related("employer", "employer__employer_profile")
            .annotate(application_count=Count("applications"))
        )
        params = self.request.query_params

        status_filter = params.get("status", "open")
        if status_filter and status_filter != "all":
            qs = qs.filter(status=status_filter)

        search = params.get("search", "").strip()
        if search:
            qs = qs.filter(
                Q(title__icontains=search)
                | Q(company_name__icontains=search)
                | Q(description__icontains=search)
                | Q(requirements__icontains=search)
                | Q(skills_required__icontains=search)
                | Q(category__icontains=search)
            )

        location = params.get("location", "").strip()
        if location:
            qs = qs.filter(location__icontains=location)

        category = params.get("category", "").strip()
        if category:
            qs = qs.filter(category__iexact=category)

        job_type = params.get("job_type", "").strip()
        if job_type:
            types = [t.strip() for t in job_type.split(",") if t.strip()]
            qs = qs.filter(job_type__in=types)

        work_mode = params.get("work_mode", "").strip()
        if work_mode:
            modes = [m.strip() for m in work_mode.split(",") if m.strip()]
            qs = qs.filter(work_mode__in=modes)

        experience_level = params.get("experience_level", "").strip()
        if experience_level:
            levels = [l.strip() for l in experience_level.split(",") if l.strip()]
            qs = qs.filter(experience_level__in=levels)

        min_salary = params.get("min_salary", "").strip()
        if min_salary.isdigit():
            qs = qs.filter(Q(salary_max__gte=int(min_salary)) | Q(salary_min__gte=int(min_salary)))

        sort_by = params.get("sort", "newest")
        if sort_by == "deadline":
            qs = qs.order_by("application_deadline", "-created_at")
        elif sort_by == "salary_high":
            qs = qs.order_by("-salary_max", "-salary_min", "-created_at")
        elif sort_by == "oldest":
            qs = qs.order_by("created_at")
        else:
            qs = qs.order_by("-created_at")

        return qs

    def perform_create(self, serializer):
        company_name = serializer.validated_data.get("company_name", "").strip()
        if not company_name:
            emp_profile = getattr(self.request.user, "employer_profile", None)
            company_name = emp_profile.company_name if emp_profile else self.request.user.username
        serializer.save(employer=self.request.user, company_name=company_name)


class JobDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve a job listing or allow the owning employer to edit/delete it."""

    serializer_class = JobSerializer
    permission_classes = [IsJobOwnerOrReadOnly]

    def get_queryset(self):
        return Job.objects.select_related("employer", "employer__employer_profile").annotate(
            application_count=Count("applications")
        )

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        applied, saved = _get_user_job_sets(self.request.user)
        ctx["applied_job_ids"] = applied
        ctx["saved_job_ids"] = saved
        return ctx


class JobToggleStatusView(APIView):
    """Mark an employer's job as filled, closed, or reopen it."""

    permission_classes = [IsEmployer]

    def post(self, request, pk):
        job = get_object_or_404(Job, pk=pk)
        if job.employer_id != request.user.id:
            return Response(
                {"detail": "You can only update status for your own job listings."},
                status=status.HTTP_403_FORBIDDEN,
            )
        new_status = request.data.get("status")
        if new_status not in (Job.Status.OPEN, Job.Status.FILLED, Job.Status.CLOSED):
            return Response(
                {"detail": "Status must be one of: open, filled, closed."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        job.status = new_status
        job.save(update_fields=["status", "updated_at"])
        serializer = JobSerializer(
            Job.objects.annotate(application_count=Count("applications")).get(pk=job.pk),
            context={"request": request},
        )
        return Response(serializer.data)


class EmployerJobsView(generics.ListAPIView):
    """List all jobs created by the authenticated employer."""

    serializer_class = JobSerializer
    permission_classes = [IsEmployer]
    pagination_class = None

    def get_queryset(self):
        return (
            Job.objects.filter(employer=self.request.user)
            .select_related("employer", "employer__employer_profile")
            .annotate(application_count=Count("applications"))
            .order_by("-created_at")
        )


class JobApplicantsView(generics.ListAPIView):
    """Allow an employer to inspect all applications for one of their job listings."""

    serializer_class = ApplicationSerializer
    permission_classes = [IsEmployer]
    pagination_class = None

    def get_queryset(self):
        job = get_object_or_404(Job, pk=self.kwargs["pk"])
        if job.employer_id != self.request.user.id:
            raise PermissionDenied("You can only view applicants for your own job listings.")
        return (
            Application.objects.filter(job=job)
            .select_related("job", "applicant", "applicant__seeker_profile")
            .prefetch_related("applicant__seeker_profile__work_experiences")
            .order_by("-applied_at")
        )


class ApplicationListCreateView(generics.ListCreateAPIView):
    """Job seeker: list own applications or submit a new application."""

    serializer_class = ApplicationSerializer
    permission_classes = [IsJobSeeker]
    parser_classes = [JSONParser, MultiPartParser, FormParser]
    pagination_class = None

    def get_queryset(self):
        qs = (
            Application.objects.filter(applicant=self.request.user)
            .select_related("job", "applicant", "applicant__seeker_profile")
            .order_by("-applied_at")
        )
        status_filter = self.request.query_params.get("status", "").strip()
        if status_filter and status_filter != "all":
            qs = qs.filter(status=status_filter)
        return qs

    def perform_create(self, serializer):
        serializer.save(applicant=self.request.user, status=Application.Status.APPLIED)


class ApplicationDetailView(generics.RetrieveDestroyAPIView):
    """Retrieve an application (seeker or job owner) or withdraw/delete (seeker)."""

    serializer_class = ApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Application.objects.select_related(
            "job", "applicant", "applicant__seeker_profile"
        ).prefetch_related("applicant__seeker_profile__work_experiences")

    def get_object(self):
        obj = super().get_object()
        user = self.request.user
        if obj.applicant_id != user.id and obj.job.employer_id != user.id:
            raise PermissionDenied("You do not have permission to access this application.")
        return obj

    def perform_destroy(self, instance):
        if instance.applicant_id != self.request.user.id:
            raise PermissionDenied("Only the applicant can withdraw this application.")
        instance.status = Application.Status.WITHDRAWN
        instance.save(update_fields=["status", "updated_at"])


class ApplicationStatusUpdateView(APIView):
    """Allow an employer to update the status and internal notes for an application to their job."""

    permission_classes = [IsEmployer]

    def patch(self, request, pk):
        application = get_object_or_404(Application.objects.select_related("job"), pk=pk)
        if application.job.employer_id != request.user.id:
            return Response(
                {"detail": "You can only update applications for your own job listings."},
                status=status.HTTP_403_FORBIDDEN,
            )
        serializer = ApplicationStatusUpdateSerializer(application, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(ApplicationSerializer(application, context={"request": request}).data)


class SavedJobListView(generics.ListAPIView):
    """List saved/bookmarked jobs for the authenticated job seeker."""

    serializer_class = SavedJobSerializer
    permission_classes = [IsJobSeeker]
    pagination_class = None

    def get_queryset(self):
        return SavedJob.objects.filter(user=self.request.user).select_related(
            "job", "job__employer", "job__employer__employer_profile"
        )


class SavedJobToggleView(APIView):
    """Toggle bookmark status for a job listing."""

    permission_classes = [IsJobSeeker]

    def post(self, request, pk):
        job = get_object_or_404(Job, pk=pk)
        saved_obj = SavedJob.objects.filter(user=request.user, job=job).first()
        if saved_obj:
            saved_obj.delete()
            return Response({"saved": False, "detail": "Job removed from saved list."})
        SavedJob.objects.create(user=request.user, job=job)
        return Response({"saved": True, "detail": "Job saved."}, status=status.HTTP_201_CREATED)


class PortalStatsView(APIView):
    """Public landing page metrics and dashboard summary stats."""

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        from accounts.models import EmployerProfile, User

        today = timezone.localdate()
        open_jobs = Job.objects.filter(status=Job.Status.OPEN, application_deadline__gte=today).count()
        total_companies = EmployerProfile.objects.values("company_name").distinct().count()
        total_seekers = User.objects.filter(role=User.Role.JOB_SEEKER).count()
        total_applications = Application.objects.count()
        categories = list(
            Job.objects.filter(status=Job.Status.OPEN)
            .values("category")
            .annotate(count=Count("id"))
            .order_by("-count")[:8]
        )

        return Response(
            {
                "open_jobs": open_jobs,
                "total_companies": total_companies,
                "total_seekers": total_seekers,
                "total_applications": total_applications,
                "categories": categories,
            }
        )


class DashboardSummaryView(APIView):
    """Role-specific analytics cards for Seeker and Employer dashboards."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        if user.is_employer:
            jobs = Job.objects.filter(employer=user)
            apps = Application.objects.filter(job__employer=user)
            return Response(
                {
                    "role": "employer",
                    "total_jobs": jobs.count(),
                    "open_jobs": jobs.filter(status=Job.Status.OPEN).count(),
                    "filled_jobs": jobs.filter(status=Job.Status.FILLED).count(),
                    "total_applications": apps.exclude(status=Application.Status.WITHDRAWN).count(),
                    "shortlisted_count": apps.filter(
                        status__in=[Application.Status.SHORTLISTED, Application.Status.INTERVIEW]
                    ).count(),
                }
            )

        apps = Application.objects.filter(applicant=user)
        return Response(
            {
                "role": "job_seeker",
                "total_applications": apps.count(),
                "active_applications": apps.filter(
                    status__in=[
                        Application.Status.APPLIED,
                        Application.Status.REVIEWING,
                        Application.Status.SHORTLISTED,
                        Application.Status.INTERVIEW,
                    ]
                ).count(),
                "shortlisted_count": apps.filter(
                    status__in=[Application.Status.SHORTLISTED, Application.Status.INTERVIEW]
                ).count(),
                "accepted_count": apps.filter(status=Application.Status.ACCEPTED).count(),
                "saved_jobs": SavedJob.objects.filter(user=user).count(),
            }
        )
