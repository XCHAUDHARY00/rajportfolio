"""Generate server-only environment values. Rotate both when changing the password."""
import hashlib
import secrets
from getpass import getpass


def generate(password: str) -> str:
    if not password:
        raise ValueError("Empty passwords are not allowed")
    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, 600_000)
    return (f"ADMIN_PASSWORD_HASH={salt.hex()}:{digest.hex()}\n"
            f"ADMIN_SESSION_SECRET={secrets.token_hex(48)}\n")


if __name__ == "__main__":
    print(generate(getpass("New admin password: ")), end="")
