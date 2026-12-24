import os
from django.conf import settings
from django.core.exceptions import ValidationError


def validate_resume_file(file_obj):
    """Validate uploaded resume extension and maximum file size."""
    ext = os.path.splitext(file_obj.name)[1].lower()
    if ext not in settings.ALLOWED_RESUME_EXTENSIONS:
        allowed = ", ".join(settings.ALLOWED_RESUME_EXTENSIONS)
        raise ValidationError(f"Unsupported file format '{ext}'. Allowed formats: {allowed}.")
    if file_obj.size > settings.MAX_UPLOAD_SIZE_BYTES:
        max_mb = settings.MAX_UPLOAD_SIZE_BYTES // (1024 * 1024)
        raise ValidationError(f"File size exceeds the {max_mb} MB limit.")
