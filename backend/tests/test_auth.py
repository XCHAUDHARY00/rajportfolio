import secrets
import unittest
from io import StringIO
from unittest.mock import patch

from dotenv import dotenv_values
from fastapi import FastAPI
from fastapi.testclient import TestClient

from admin_secrets import generate
from app.config import settings
from app.routers import auth


class AdminAuthTests(unittest.TestCase):
    def setUp(self):
        self.password = secrets.token_hex(16)
        values = dotenv_values(stream=StringIO(generate(self.password)))
        self.enterContext(patch.multiple(settings, COGNITO_USER_POOL_ID="", **values))
        app = FastAPI()
        app.include_router(auth.router)
        self.client = TestClient(app)

    def login(self, password):
        return self.client.post("/api/auth/login", json={
            "username": settings.ADMIN_USERNAME, "password": password,
        })

    def test_session_and_rotation(self):
        result = self.login(self.password)
        self.assertEqual(result.status_code, 200)
        self.assertEqual(result.headers["cache-control"], "no-store")
        headers = {"Authorization": "Bearer " + result.json()["access_token"]}
        self.assertEqual(self.client.get("/api/auth/session", headers=headers).status_code, 204)
        settings.ADMIN_SESSION_SECRET = secrets.token_hex(48)
        self.assertEqual(self.client.get("/api/auth/session", headers=headers).status_code, 401)

    def test_rejects_invalid_credentials(self):
        self.assertEqual(self.login(self.password + " ").status_code, 401)
        response = self.client.get("/api/auth/session", headers={"Authorization": "Bearer invalid"})
        self.assertEqual(response.status_code, 401)

    def test_no_default_credentials(self):
        settings.ADMIN_PASSWORD_HASH = ""
        self.assertEqual(self.login(self.password).status_code, 503)
