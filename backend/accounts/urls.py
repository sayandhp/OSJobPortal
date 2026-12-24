from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    LoginView,
    LogoutView,
    ProfileView,
    PublicUserProfileView,
    RegisterView,
    WorkExperienceDetailView,
    WorkExperienceListCreateView,
)

urlpatterns = [
    path("register/", RegisterView.as_view(), name="auth-register"),
    path("login/", LoginView.as_view(), name="auth-login"),
    path("logout/", LogoutView.as_view(), name="auth-logout"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token-refresh"),
    path("me/", ProfileView.as_view(), name="auth-profile"),
    path("experiences/", WorkExperienceListCreateView.as_view(), name="work-experience-list"),
    path("experiences/<int:pk>/", WorkExperienceDetailView.as_view(), name="work-experience-detail"),
    path("users/<int:pk>/", PublicUserProfileView.as_view(), name="public-user-profile"),
]
