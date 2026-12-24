from datetime import timedelta

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import EmployerProfile, SeekerProfile
from jobs.models import Application, Job

User = get_user_model()


class JobPortalFlowTests(APITestCase):
    def setUp(self):
        self.today = timezone.localdate()
        self.employer1 = User.objects.create_user(
            username="emp1",
            email="emp1@example.com",
            password="StrongPassword!99",
            role=User.Role.EMPLOYER,
        )
        EmployerProfile.objects.create(user=self.employer1, company_name="Alpha Corp")

        self.employer2 = User.objects.create_user(
            username="emp2",
            email="emp2@example.com",
            password="StrongPassword!99",
            role=User.Role.EMPLOYER,
        )
        EmployerProfile.objects.create(user=self.employer2, company_name="Beta Tech")

        self.seeker = User.objects.create_user(
            username="seeker1",
            email="seeker1@example.com",
            password="StrongPassword!99",
            role=User.Role.JOB_SEEKER,
        )
        SeekerProfile.objects.create(user=self.seeker, skills="Python, Django, React, SQL")

        self.job = Job.objects.create(
            employer=self.employer1,
            title="Django Engineer",
            company_name="Alpha Corp",
            category="Backend Engineering",
            description="Build Django REST APIs",
            requirements="Python, Django, SQL",
            location="Remote",
            job_type=Job.JobType.FULL_TIME,
            work_mode=Job.WorkMode.REMOTE,
            experience_level=Job.ExperienceLevel.MID,
            salary_min=90000,
            salary_max=120000,
            skills_required="Python, Django, SQL",
            application_deadline=self.today + timedelta(days=20),
            status=Job.Status.OPEN,
        )

    def test_public_job_search_and_filtering(self):
        Job.objects.create(
            employer=self.employer2,
            title="Frontend Intern",
            company_name="Beta Tech",
            category="Internship",
            description="React UI work",
            requirements="HTML, CSS, JS, React",
            location="Boston, MA",
            job_type=Job.JobType.INTERNSHIP,
            work_mode=Job.WorkMode.ON_SITE,
            experience_level=Job.ExperienceLevel.ENTRY,
            application_deadline=self.today + timedelta(days=15),
        )
        url = reverse("job-list-create")
        res = self.client.get(url, {"search": "Django", "work_mode": "remote"})
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data["count"], 1)
        self.assertEqual(res.data["results"][0]["title"], "Django Engineer")

    def test_seeker_cannot_create_job(self):
        self.client.force_authenticate(user=self.seeker)
        res = self.client.post(
            reverse("job-list-create"),
            {
                "title": "Unauthorized Role",
                "company_name": "Fake Co",
                "description": "Test",
                "requirements": "Test",
                "location": "Remote",
                "application_deadline": str(self.today + timedelta(days=10)),
            },
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

    def test_employer_cannot_edit_another_employers_job(self):
        self.client.force_authenticate(user=self.employer2)
        res = self.client.patch(
            reverse("job-detail", args=[self.job.id]),
            {"title": "Hijacked Title"},
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

    def test_employer_can_mark_job_filled_blocking_applications(self):
        self.client.force_authenticate(user=self.employer1)
        toggle = self.client.post(
            reverse("job-toggle-status", args=[self.job.id]),
            {"status": "filled"},
            format="json",
        )
        self.assertEqual(toggle.status_code, status.HTTP_200_OK)
        self.assertEqual(toggle.data["status"], "filled")

        self.client.force_authenticate(user=self.seeker)
        apply_res = self.client.post(
            reverse("application-list-create"),
            {"job": self.job.id, "cover_letter": "Please hire me."},
            format="json",
        )
        self.assertEqual(apply_res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_full_application_lifecycle_and_duplicate_prevention(self):
        self.client.force_authenticate(user=self.seeker)
        fake_pdf = SimpleUploadedFile("resume.pdf", b"%PDF-1.4 fake content", content_type="application/pdf")
        res = self.client.post(
            reverse("application-list-create"),
            {"job": self.job.id, "cover_letter": "Strong Django skills.", "resume": fake_pdf},
            format="multipart",
        )
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        app_id = res.data["id"]

        # Duplicate prevented
        dup = self.client.post(
            reverse("application-list-create"),
            {"job": self.job.id, "cover_letter": "Applying again."},
            format="json",
        )
        self.assertEqual(dup.status_code, status.HTTP_400_BAD_REQUEST)

        # Employer updates status
        self.client.force_authenticate(user=self.employer1)
        applicants = self.client.get(reverse("job-applicants", args=[self.job.id]))
        self.assertEqual(len(applicants.data), 1)

        upd = self.client.patch(
            reverse("application-status", args=[app_id]),
            {"status": "shortlisted", "employer_notes": "Great fit"},
            format="json",
        )
        self.assertEqual(upd.status_code, status.HTTP_200_OK)
        self.assertEqual(upd.data["status"], "shortlisted")

        # Other employer cannot view applicants
        self.client.force_authenticate(user=self.employer2)
        forbidden = self.client.get(reverse("job-applicants", args=[self.job.id]))
        self.assertEqual(forbidden.status_code, status.HTTP_403_FORBIDDEN)

        # Seeker withdraws application
        self.client.force_authenticate(user=self.seeker)
        wd = self.client.delete(reverse("application-detail", args=[app_id]))
        self.assertEqual(wd.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(Application.objects.get(id=app_id).status, Application.Status.WITHDRAWN)

    def test_invalid_resume_extension_rejected(self):
        self.client.force_authenticate(user=self.seeker)
        bad_file = SimpleUploadedFile("malware.exe", b"MZ...", content_type="application/octet-stream")
        res = self.client.post(
            reverse("application-list-create"),
            {"job": self.job.id, "cover_letter": "Hi", "resume": bad_file},
            format="multipart",
        )
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("resume", res.data)

    def test_save_job_toggle(self):
        self.client.force_authenticate(user=self.seeker)
        url = reverse("job-save-toggle", args=[self.job.id])
        save_res = self.client.post(url)
        self.assertEqual(save_res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(save_res.data["saved"])

        unsave_res = self.client.post(url)
        self.assertEqual(unsave_res.status_code, status.HTTP_200_OK)
        self.assertFalse(unsave_res.data["saved"])
