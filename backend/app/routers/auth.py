from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..config import settings
from ..database import get_db
from ..deps import current_user
from ..models import User
from ..ratelimit import login_limiter, register_limiter
from ..schemas import LoginIn, RegisterIn, UserOut
from ..security import DUMMY_HASH, create_token, hash_password, verify_password

router = APIRouter(prefix="/auth", tags=["auth"])


def _cookie_args() -> dict:
    return {"key": settings.cookie_name, "path": "/", "domain": settings.cookie_domain or None, "secure": settings.cookie_secure, "httponly": True, "samesite": settings.cookie_samesite.lower()}


def _set_session(response: Response, user: User) -> None:
    response.set_cookie(value=create_token(user.id), max_age=settings.jwt_expire_minutes * 60, **_cookie_args())


@router.post("/register", status_code=201, response_model=UserOut, dependencies=[Depends(register_limiter)])
def register(payload: RegisterIn, response: Response, db: Session = Depends(get_db)):
    email = payload.email.lower()
    taken = HTTPException(409, detail={"code": "email_taken", "message": "An account with this email already exists."})
    if db.scalar(select(User).where(User.email == email)):
        raise taken
    user = User(name=payload.name, email=email, password_hash=hash_password(payload.password))
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise taken
    _set_session(response, user)
    return user


@router.post("/login", response_model=UserOut, dependencies=[Depends(login_limiter)])
def login(payload: LoginIn, response: Response, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == payload.email.lower()))
    ok = verify_password(user.password_hash if user else DUMMY_HASH, payload.password)
    if not (user and ok and user.is_active):
        raise HTTPException(401, detail={"code": "invalid_credentials", "message": "Invalid email or password."})
    _set_session(response, user)
    return user


@router.post("/logout")
def logout(response: Response):
    args = _cookie_args()
    response.delete_cookie(args["key"], path=args["path"], domain=args["domain"], secure=args["secure"], httponly=True, samesite=args["samesite"])
    return {"ok": True}


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(current_user)):
    return user
