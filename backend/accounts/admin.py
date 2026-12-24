from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import EmployerProfile, SeekerProfile, User, WorkExperience


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ("email", "username", "first_name", "last_name", "role", "is_active", "created_at")
    list_filter = ("role", "is_active", "is_staff")
    search_fields = ("email", "username", "first_name", "last_name")
    fieldsets = BaseUserAdmin.fieldsets + (
        ("OpenHire Fields", {"fields": ("role", "phone", "location")}),
    )


@admin.register(SeekerProfile)
class SeekerProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "headline", "updated_at")
    search_fields = ("user__email", "headline", "skills")


@admin.register(WorkExperience)
class WorkExperienceAdmin(admin.ModelAdmin):
    list_display = ("job_title", "company", "seeker_profile", "start_date", "end_date", "is_current")
    list_filter = ("is_current",)


@admin.register(EmployerProfile)
class EmployerProfileAdmin(admin.ModelAdmin):
    list_display = ("company_name", "user", "industry", "company_size", "company_location")
    search_fields = ("company_name", "industry", "user__email")
