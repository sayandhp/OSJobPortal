from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken

from .models import EmployerProfile, SeekerProfile, WorkExperience

User = get_user_model()


class WorkExperienceSerializer(serializers.ModelSerializer):
    class Meta:
        model = WorkExperience
        fields = [
            "id",
            "job_title",
            "company",
            "location",
            "start_date",
            "end_date",
            "is_current",
            "description",
        ]

    def validate(self, attrs):
        start_date = attrs.get("start_date", getattr(self.instance, "start_date", None))
        end_date = attrs.get("end_date", getattr(self.instance, "end_date", None))
        is_current = attrs.get("is_current", getattr(self.instance, "is_current", False))

        if is_current:
            attrs["end_date"] = None
        elif end_date and start_date and end_date < start_date:
            raise serializers.ValidationError(
                {"end_date": "End date cannot be earlier than start date."}
            )
        return attrs


class SeekerProfileSerializer(serializers.ModelSerializer):
    skills_list = serializers.SerializerMethodField()
    work_experiences = WorkExperienceSerializer(many=True, read_only=True)
    resume_url = serializers.SerializerMethodField()

    class Meta:
        model = SeekerProfile
        fields = [
            "id",
            "headline",
            "bio",
            "skills",
            "skills_list",
            "education",
            "portfolio_url",
            "linkedin_url",
            "github_url",
            "resume",
            "resume_url",
            "work_experiences",
            "updated_at",
        ]
        read_only_fields = ["id", "skills_list", "work_experiences", "resume_url", "updated_at"]

    def get_skills_list(self, obj):
        return obj.skills_list()

    def get_resume_url(self, obj):
        if not obj.resume:
            return None
        request = self.context.get("request")
        return request.build_absolute_uri(obj.resume.url) if request else obj.resume.url


class EmployerProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = EmployerProfile
        fields = [
            "id",
            "company_name",
            "company_website",
            "company_size",
            "industry",
            "company_location",
            "company_description",
            "updated_at",
        ]
        read_only_fields = ["id", "updated_at"]


class UserSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()
    seeker_profile = SeekerProfileSerializer(read_only=True)
    employer_profile = EmployerProfileSerializer(read_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "full_name",
            "role",
            "phone",
            "location",
            "seeker_profile",
            "employer_profile",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "email", "role", "created_at", "updated_at"]

    def get_full_name(self, obj):
        return obj.get_full_name().strip() or obj.username


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, style={"input_type": "password"})
    password_confirm = serializers.CharField(write_only=True, style={"input_type": "password"})
    company_name = serializers.CharField(required=False, allow_blank=True, max_length=160)

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "role",
            "phone",
            "location",
            "company_name",
            "password",
            "password_confirm",
        ]

    def validate_email(self, value):
        normalized = value.strip().lower()
        if User.objects.filter(email__iexact=normalized).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return normalized

    def validate(self, attrs):
        if attrs["password"] != attrs["password_confirm"]:
            raise serializers.ValidationError({"password_confirm": "Passwords do not match."})
        validate_password(attrs["password"])
        if attrs.get("role") == User.Role.EMPLOYER and not attrs.get("company_name", "").strip():
            raise serializers.ValidationError(
                {"company_name": "Company name is required for employer accounts."}
            )
        return attrs

    def create(self, validated_data):
        password = validated_data.pop("password")
        validated_data.pop("password_confirm")
        company_name = validated_data.pop("company_name", "").strip()

        user = User(**validated_data)
        user.set_password(password)
        user.save()

        if user.role == User.Role.EMPLOYER:
            EmployerProfile.objects.create(
                user=user,
                company_name=company_name,
                company_location=user.location,
            )
        else:
            SeekerProfile.objects.create(user=user)

        return user

    def to_representation(self, instance):
        refresh = RefreshToken.for_user(instance)
        return {
            "user": UserSerializer(instance, context=self.context).data,
            "tokens": {
                "refresh": str(refresh),
                "access": str(refresh.access_token),
            },
        }


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, style={"input_type": "password"})

    def validate(self, attrs):
        email = attrs.get("email", "").strip().lower()
        password = attrs.get("password", "")
        user = authenticate(
            request=self.context.get("request"),
            username=email,
            password=password,
        )
        if not user:
            raise serializers.ValidationError("Invalid email or password.")
        if not user.is_active:
            raise serializers.ValidationError("This account has been disabled.")
        attrs["user"] = user
        return attrs


class ProfileUpdateSerializer(serializers.ModelSerializer):
    """Updates basic user info plus nested seeker or employer profile fields."""

    # Seeker fields
    headline = serializers.CharField(required=False, allow_blank=True, max_length=160)
    bio = serializers.CharField(required=False, allow_blank=True)
    skills = serializers.CharField(required=False, allow_blank=True, max_length=500)
    education = serializers.CharField(required=False, allow_blank=True)
    portfolio_url = serializers.URLField(required=False, allow_blank=True)
    linkedin_url = serializers.URLField(required=False, allow_blank=True)
    github_url = serializers.URLField(required=False, allow_blank=True)
    resume = serializers.FileField(required=False, allow_null=True)

    # Employer fields
    company_name = serializers.CharField(required=False, allow_blank=True, max_length=160)
    company_website = serializers.URLField(required=False, allow_blank=True)
    company_size = serializers.ChoiceField(
        choices=EmployerProfile.COMPANY_SIZE_CHOICES,
        required=False,
        allow_blank=True,
    )
    industry = serializers.CharField(required=False, allow_blank=True, max_length=120)
    company_location = serializers.CharField(required=False, allow_blank=True, max_length=120)
    company_description = serializers.CharField(required=False, allow_blank=True)

    class Meta:
        model = User
        fields = [
            "first_name",
            "last_name",
            "phone",
            "location",
            "headline",
            "bio",
            "skills",
            "education",
            "portfolio_url",
            "linkedin_url",
            "github_url",
            "resume",
            "company_name",
            "company_website",
            "company_size",
            "industry",
            "company_location",
            "company_description",
        ]

    def validate_resume(self, value):
        if value is not None:
            from .validators import validate_resume_file
            validate_resume_file(value)
        return value

    def update(self, instance, validated_data):
        seeker_fields = [
            "headline",
            "bio",
            "skills",
            "education",
            "portfolio_url",
            "linkedin_url",
            "github_url",
            "resume",
        ]
        employer_fields = [
            "company_name",
            "company_website",
            "company_size",
            "industry",
            "company_location",
            "company_description",
        ]

        for field in ["first_name", "last_name", "phone", "location"]:
            if field in validated_data:
                setattr(instance, field, validated_data[field])
        instance.save()

        if instance.is_job_seeker:
            profile, _ = SeekerProfile.objects.get_or_create(user=instance)
            for field in seeker_fields:
                if field in validated_data:
                    setattr(profile, field, validated_data[field])
            profile.save()
        else:
            profile, _ = EmployerProfile.objects.get_or_create(
                user=instance,
                defaults={"company_name": validated_data.get("company_name") or instance.username},
            )
            for field in employer_fields:
                if field in validated_data:
                    setattr(profile, field, validated_data[field])
            profile.save()

        return instance
