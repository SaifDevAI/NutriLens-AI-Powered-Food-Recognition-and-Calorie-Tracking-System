"""Account creation, signed sessions and role checks."""
import os
import secrets
from datetime import datetime, timezone

import jwt
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Request, Response
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pwdlib import PasswordHash
from pydantic import BaseModel, Field
from pymongo.errors import DuplicateKeyError

from database import users_collection as users

router = APIRouter()
secret = os.environ["JWT_SECRET"]
if len(secret) < 32:
    raise RuntimeError("Generate a fresh JWT_SECRET before starting.")
lifetime = 15 * 60
passwords = PasswordHash.recommended()
dummy_hash = passwords.hash(secrets.token_urlsafe(24))
bearer = OAuth2PasswordBearer(tokenUrl="token", auto_error=False)
users.create_index("email", unique=True)


class Registration(BaseModel):
    name: str = Field(min_length=1, max_length=70)
    email: str = Field(max_length=254, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    password: str = Field(min_length=8, max_length=128)


def public(user):
    return {"id": str(user["_id"]), "email": user["email"], "name": user["name"],
            "role": user["role"], "active": user["active"], "goal": user["goal"]}


@router.post("/register", status_code=201)
def register(data: Registration):
    if not data.name.strip() or len(data.password.strip()) < 8:
        raise HTTPException(422, "Enter a name and a password of at least 8 characters.")
    user = {"name": data.name.strip(), "email": data.email.lower(),
            "password_hash": passwords.hash(data.password), "role": "user",
            "active": True, "goal": 2000}
    try:
        users.insert_one(user)
    except DuplicateKeyError:
        raise HTTPException(409, "This email is already registered.")
    return public(user)


@router.post("/token")
def login(response: Response, form: OAuth2PasswordRequestForm = Depends()):
    user = users.find_one({"email": form.username.strip().lower()})
    stored = user["password_hash"] if user else dummy_hash
    if len(form.password) > 128 or not passwords.verify(form.password, stored) or not user or not user["active"]:
        raise HTTPException(401, "Invalid email or password.")
    session = secrets.token_urlsafe(24)
    expires = int(datetime.now(timezone.utc).timestamp()) + lifetime
    claims = {"sub": str(user["_id"]), "role": user["role"], "exp": expires, "jti": session}
    token = jwt.encode(claims, secret, algorithm="HS256")
    users.update_one({"_id": user["_id"], "active": True}, {"$set": {"session": session}})
    response.set_cookie("nutrilens", token, httponly=True, samesite="strict", max_age=lifetime)
    response.headers["Cache-Control"] = "no-store"
    return {"access_token": token, "token_type": "bearer", "user": public(user)}


def get_current_user(request: Request, token: str | None = Depends(bearer)):
    invalid = HTTPException(401, "Please log in again.", headers={"WWW-Authenticate": "Bearer"})
    token = token or request.cookies.get("nutrilens")
    if not token:
        raise invalid
    try:
        claims = jwt.decode(token, secret, algorithms=["HS256"],
                            options={"require": ["sub", "role", "exp", "jti"]})
    except jwt.InvalidTokenError:
        raise invalid
    if not ObjectId.is_valid(claims["sub"]):
        raise invalid
    user = users.find_one({"_id": ObjectId(claims["sub"]), "active": True,
                           "role": claims["role"], "session": claims["jti"]})
    if not user:
        raise invalid
    user["expiresAt"] = claims["exp"]
    return user


def require_admin(user=Depends(get_current_user)):
    if user["role"] != "admin":
        raise HTTPException(403, "Administrator access required.")
    return user


@router.get("/me")
def me(user=Depends(get_current_user)):
    return {**public(user), "expiresAt": user["expiresAt"]}


@router.post("/logout")
def logout(response: Response, user=Depends(get_current_user)):
    users.update_one({"_id": user["_id"], "session": user["session"]}, {"$unset": {"session": ""}})
    response.delete_cookie("nutrilens", httponly=True, samesite="strict")
    return {"ok": True}
