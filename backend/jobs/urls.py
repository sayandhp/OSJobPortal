from django.urls import path

from .views import (
    ApplicationDetailView,
    ApplicationListCreateView,
    ApplicationStatusUpdateView,
    DashboardSummaryView,
    EmployerJobsView,
    JobApplicantsView,
    JobDetailView,
    JobListCreateView,
    JobToggleStatusView,
    PortalStatsView,
    SavedJobListView,
    SavedJobToggleView,
)

urlpatterns = [
    path("stats/", PortalStatsView.as_view(), name="portal-stats"),
    path("dashboard/summary/", DashboardSummaryView.as_view(), name="dashboard-summary"),
    path("jobs/", JobListCreateView.as_view(), name="job-list-create"),
    path("jobs/<int:pk>/", JobDetailView.as_view(), name="job-detail"),
    path("jobs/<int:pk>/status/", JobToggleStatusView.as_view(), name="job-toggle-status"),
    path("jobs/<int:pk>/applicants/", JobApplicantsView.as_view(), name="job-applicants"),
    path("jobs/<int:pk>/save/", SavedJobToggleView.as_view(), name="job-save-toggle"),
    path("employer/jobs/", EmployerJobsView.as_view(), name="employer-jobs"),
    path("applications/", ApplicationListCreateView.as_view(), name="application-list-create"),
    path("applications/<int:pk>/", ApplicationDetailView.as_view(), name="application-detail"),
    path("applications/<int:pk>/status/", ApplicationStatusUpdateView.as_view(), name="application-status"),
    path("saved-jobs/", SavedJobListView.as_view(), name="saved-job-list"),
]
