import hashlib
import hmac
import time

from fastapi import APIRouter, Depends, HTTPException, Response
from jose import JWTError, jwt
from pydantic import BaseModel, Field, SecretStr

from app.config import settings
from app.middleware.auth import require_admin

router = APIRouter(prefix="/api/auth", tags=["auth"])
SESSION_SECONDS = 8 * 3600


class LoginRequest(BaseModel):
    username: str = Field(max_length=254)
    password: SecretStr


def password_matches(password: str) -> bool:
    try:
        salt, expected = map(bytes.fromhex, settings.ADMIN_PASSWORD_HASH.split(":"))
    except ValueError:
        return False
    if len(salt) < 16 or len(expected) != 32:
        return False
    actual = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, 600_000)
    return hmac.compare_digest(actual, expected)


def verify_token(token: str) -> bool:
    if len(settings.ADMIN_SESSION_SECRET) < 32 or not settings.ADMIN_PASSWORD_HASH:
        return False
    try:
        claims = jwt.decode(
            token, settings.ADMIN_SESSION_SECRET, algorithms=["HS256"],
            audience="portfolio-admin", options={"require_exp": True, "require_aud": True},
        )
        return claims.get("sub") == settings.ADMIN_USERNAME
    except JWTError:
        return False


@router.post("/login")
def login(req: LoginRequest, response: Response):
    if not settings.ADMIN_PASSWORD_HASH or len(settings.ADMIN_SESSION_SECRET) < 32:
        raise HTTPException(status_code=503, detail="Admin login unavailable")

    username = req.username.strip().casefold()
    allowed = (settings.ADMIN_USERNAME.casefold(), settings.ADMIN_EMAIL.casefold())
    if not password_matches(req.password.get_secret_value()) or not username or username not in allowed:
        raise HTTPException(status_code=401, detail="Invalid username or password")

    now = int(time.time())
    token = jwt.encode(
        {"sub": settings.ADMIN_USERNAME, "aud": "portfolio-admin", "iat": now, "exp": now + SESSION_SECONDS},
        settings.ADMIN_SESSION_SECRET, algorithm="HS256",
    )
    response.headers["Cache-Control"] = "no-store"
    return {"access_token": token, "token_type": "bearer"}


@router.get("/session", status_code=204)
def session(response: Response, _: dict = Depends(require_admin)):
    response.headers["Cache-Control"] = "no-store"
