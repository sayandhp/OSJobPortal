from rest_framework import permissions


class IsEmployer(permissions.BasePermission):
    """Allow access only to authenticated employer accounts."""

    message = "Only employer accounts can perform this action."

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_employer)


class IsJobSeeker(permissions.BasePermission):
    """Allow access only to authenticated job seeker accounts."""

    message = "Only job seeker accounts can perform this action."

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_job_seeker)


class IsJobOwnerOrReadOnly(permissions.BasePermission):
    """Anyone can read jobs; only the owning employer can modify or delete them."""

    message = "You can only modify job listings that you created."

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_authenticated and obj.employer_id == request.user.id)
