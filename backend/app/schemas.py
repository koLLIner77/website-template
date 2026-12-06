import re
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator, model_validator

# Validation messages are machine-readable codes; the frontend turns them into translated text.
ProjectType = Literal["website", "web_app", "bot", "automation", "other"]
Budget = Literal["under_500", "500_1500", "1500_5000", "over_5000", "not_sure"]
_TELEGRAM = re.compile(r"^@?[A-Za-z][A-Za-z0-9_]{4,31}$")


def _blank_to_none(v):
    return None if isinstance(v, str) and not v.strip() else v


class ContactIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="ignore")

    name: str = Field(min_length=2, max_length=100)
    email: EmailStr | None = None
    telegram: str | None = Field(default=None, max_length=33)
    project_type: ProjectType
    budget: Budget
    message: str = Field(min_length=10, max_length=5000)
    lang: Literal["uz", "en", "ru"] = "uz"
    website: str = Field(default="", max_length=200)  # honeypot: real users never fill this in

    _blank = field_validator("email", "telegram", mode="before")(_blank_to_none)

    @field_validator("telegram")
    @classmethod
    def _telegram(cls, v):
        if v is None:
            return v
        if not _TELEGRAM.match(v):
            raise ValueError("invalid_telegram")
        return "@" + v.lstrip("@")

    @model_validator(mode="after")
    def _one_contact(self):
        if not self.email and not self.telegram:
            raise ValueError("contact_required")
        return self


class RegisterIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="ignore")
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)

    @field_validator("password")
    @classmethod
    def _strong(cls, v):
        if not (re.search(r"[A-Za-z]", v) and re.search(r"\d", v)):
            raise ValueError("weak_password")
        return v


class LoginIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="ignore")
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    email: str
