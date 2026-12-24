from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

from .models import SeekerProfile, WorkExperience
from .serializers import (
    LoginSerializer,
    ProfileUpdateSerializer,
    RegisterSerializer,
    UserSerializer,
    WorkExperienceSerializer,
)

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    """Register a new job seeker or employer account and return JWT tokens."""

    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "auth"


class LoginView(APIView):
    """Authenticate user by email/password and issue JWT access and refresh tokens."""

    permission_classes = [permissions.AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "auth"

    def post(self, request):
        serializer = LoginSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data["user"]
        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "user": UserSerializer(user, context={"request": request}).data,
                "tokens": {
                    "refresh": str(refresh),
                    "access": str(refresh.access_token),
                },
            },
            status=status.HTTP_200_OK,
        )


class LogoutView(APIView):
    """Blacklist the provided refresh token to log the user out securely."""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        refresh_token = request.data.get("refresh")
        if refresh_token:
            try:
                token = RefreshToken(refresh_token)
                token.blacklist()
            except TokenError:
                pass
        return Response({"detail": "Successfully logged out."}, status=status.HTTP_200_OK)


class ProfileView(APIView):
    """Retrieve or update the authenticated user's profile."""

    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get(self, request):
        serializer = UserSerializer(request.user, context={"request": request})
        return Response(serializer.data)

    def patch(self, request):
        serializer = ProfileUpdateSerializer(
            request.user,
            data=request.data,
            partial=True,
            context={"request": request},
        )
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(UserSerializer(user, context={"request": request}).data)

    def put(self, request):
        return self.patch(request)


class WorkExperienceListCreateView(generics.ListCreateAPIView):
    """List or add work history entries for the authenticated job seeker."""

    serializer_class = WorkExperienceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if not self.request.user.is_job_seeker:
            return WorkExperience.objects.none()
        profile, _ = SeekerProfile.objects.get_or_create(user=self.request.user)
        return WorkExperience.objects.filter(seeker_profile=profile)

    def perform_create(self, serializer):
        if not self.request.user.is_job_seeker:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("Only job seekers can add work experience entries.")
        profile, _ = SeekerProfile.objects.get_or_create(user=self.request.user)
        serializer.save(seeker_profile=profile)


class WorkExperienceDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Update or delete a work history entry owned by the authenticated job seeker."""

    serializer_class = WorkExperienceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if not self.request.user.is_job_seeker:
            return WorkExperience.objects.none()
        return WorkExperience.objects.filter(seeker_profile__user=self.request.user)


class PublicUserProfileView(APIView):
    """Allow employers to view applicant profiles or seekers to view employer company info."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, pk):
        target = get_object_or_404(User, pk=pk)
        if target.id != request.user.id and request.user.is_employer and target.is_job_seeker:
            # Verify the seeker actually applied to one of this employer's jobs
            from jobs.models import Application

            has_applied = Application.objects.filter(
                applicant=target,
                job__employer=request.user,
            ).exists()
            if not has_applied:
                return Response(
                    {"detail": "You can only view profiles of candidates who applied to your jobs."},
                    status=status.HTTP_403_FORBIDDEN,
                )
        elif target.id != request.user.id and target.is_job_seeker:
            return Response(
                {"detail": "You do not have permission to view this profile."},
                status=status.HTTP_403_FORBIDDEN,
            )

        data = UserSerializer(target, context={"request": request}).data
        return Response(data)
