"""Run locally once. Never serve the generated credentials through FastAPI."""
import os
import secrets
from pathlib import Path

from pwdlib import PasswordHash
from database import users_collection as users

if __name__ == "__main__":
    if not os.getenv("JWT_SECRET"):
        with Path(__file__).with_name(".env").open("a", encoding="utf8") as env:
            env.write("\nJWT_SECRET=" + secrets.token_urlsafe(48) + "\n")
    email = "admin@nutrilens.local"
    users.create_index("email", unique=True)
    if users.find_one({"email": email}):
        raise SystemExit("Admin email already taken. No account changed.")
    password = secrets.token_urlsafe(21)
    path = Path(os.environ["LOCALAPPDATA"]) / "NutriLens" / "admin-login.txt"
    path.parent.mkdir(exist_ok=True)
    with path.open("x", encoding="utf8") as file:
        file.write(f"http://127.0.0.1:3041/login\n{email}\n{password}\n")
    users.insert_one({"name": "NutriLens Admin", "email": email, "role": "admin",
                      "password_hash": PasswordHash.recommended().hash(password),
                      "active": True, "goal": 2000})
    print("Created administrator. Credentials saved in", path)
