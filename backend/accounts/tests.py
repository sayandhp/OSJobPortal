from datetime import date

from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

User = get_user_model()


class AccountsAuthTests(APITestCase):
    def setUp(self):
        self.register_url = reverse("auth-register")
        self.login_url = reverse("auth-login")
        self.profile_url = reverse("auth-profile")
        self.exp_url = reverse("work-experience-list")

    def test_register_job_seeker_and_access_profile(self):
        payload = {
            "username": "jane_dev",
            "email": "jane@example.com",
            "first_name": "Jane",
            "last_name": "Doe",
            "role": "job_seeker",
            "location": "Remote",
            "password": "StrongPassword!99",
            "password_confirm": "StrongPassword!99",
        }
        res = self.client.post(self.register_url, payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertIn("tokens", res.data)
        token = res.data["tokens"]["access"]

        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        me = self.client.get(self.profile_url)
        self.assertEqual(me.status_code, status.HTTP_200_OK)
        self.assertEqual(me.data["role"], "job_seeker")
        self.assertIsNotNone(me.data["seeker_profile"])

    def test_register_employer_requires_company_name(self):
        payload = {
            "username": "acme_hr",
            "email": "hr@acme.example.com",
            "role": "employer",
            "password": "StrongPassword!99",
            "password_confirm": "StrongPassword!99",
        }
        res = self.client.post(self.register_url, payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("company_name", res.data)

    def test_login_with_valid_and_invalid_credentials(self):
        User.objects.create_user(
            username="sam",
            email="sam@example.com",
            password="StrongPassword!99",
            role=User.Role.JOB_SEEKER,
        )
        ok = self.client.post(
            self.login_url,
            {"email": "sam@example.com", "password": "StrongPassword!99"},
            format="json",
        )
        self.assertEqual(ok.status_code, status.HTTP_200_OK)
        self.assertIn("access", ok.data["tokens"])

        bad = self.client.post(
            self.login_url,
            {"email": "sam@example.com", "password": "WrongPassword"},
            format="json",
        )
        self.assertEqual(bad.status_code, status.HTTP_400_BAD_REQUEST)

    def test_unauthenticated_profile_access_blocked(self):
        res = self.client.get(self.profile_url)
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_seeker_work_experience_crud(self):
        user = User.objects.create_user(
            username="worker",
            email="worker@example.com",
            password="StrongPassword!99",
            role=User.Role.JOB_SEEKER,
        )
        self.client.force_authenticate(user=user)
        create = self.client.post(
            self.exp_url,
            {
                "job_title": "Python Developer",
                "company": "OpenStack Co",
                "location": "Remote",
                "start_date": "2024-01-01",
                "end_date": "2025-01-01",
                "is_current": False,
                "description": "Built REST APIs.",
            },
            format="json",
        )
        self.assertEqual(create.status_code, status.HTTP_201_CREATED)
        exp_id = create.data["id"]

        listed = self.client.get(self.exp_url)
        self.assertEqual(len(listed.data["results"]), 1)

        delete = self.client.delete(reverse("work-experience-detail", args=[exp_id]))
        self.assertEqual(delete.status_code, status.HTTP_204_NO_CONTENT)
