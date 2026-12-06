from sqlalchemy import select

from app.database import SessionLocal
from app.models import ContactMessage, User

GOOD = {"name": "Aziz Karimov", "email": "aziz@example.com", "project_type": "web_app", "budget": "500_1500", "message": "I need a small web app for orders.", "lang": "ru"}
USER = {"name": "Aziz", "email": "Aziz@Example.com", "password": "correct horse 9"}


def codes(res):
    return {(e["field"], e["code"]) for e in res.json()["detail"]["errors"]}


def test_health(client):
    assert client.get("/api/health").json() == {"status": "ok"}


def test_contact_ok_and_stored(client):
    assert client.post("/api/contact", json=GOOD).status_code == 201
    with SessionLocal() as db:
        row = db.scalar(select(ContactMessage))
        assert row.email == "aziz@example.com" and row.lang == "ru" and row.telegram is None


def test_contact_telegram_only_is_enough_and_normalised(client):
    body = {**GOOD, "email": "", "telegram": "kolliner_dev"}
    assert client.post("/api/contact", json=body).status_code == 201
    with SessionLocal() as db:
        assert db.scalar(select(ContactMessage)).telegram == "@kolliner_dev"


def test_contact_validation_codes(client):
    r = client.post("/api/contact", json={**GOOD, "email": "", "telegram": ""})
    assert r.status_code == 422 and ("_form", "contact_required") in codes(r)
    r = client.post("/api/contact", json={**GOOD, "email": "nope", "message": "short", "name": "", "budget": "free"})
    assert {("email", "invalid_email"), ("message", "too_short"), ("name", "required"), ("budget", "invalid_choice")} <= codes(r)
    r = client.post("/api/contact", json={**GOOD, "telegram": "a b"})
    assert ("telegram", "invalid_telegram") in codes(r)
    assert client.post("/api/contact", json={}).status_code == 422


def test_contact_honeypot_drops_silently(client):
    assert client.post("/api/contact", json={**GOOD, "website": "http://spam.example"}).status_code == 201
    with SessionLocal() as db:
        assert db.scalar(select(ContactMessage)) is None


def test_contact_rate_limit(client):
    statuses = [client.post("/api/contact", json=GOOD).status_code for _ in range(6)]
    assert statuses == [201] * 5 + [429]
    r = client.post("/api/contact", json=GOOD)
    assert r.json()["detail"]["code"] == "rate_limited" and "retry-after" in r.headers


def test_register_login_logout_flow(client):
    assert client.get("/api/auth/me").status_code == 401
    r = client.post("/api/auth/register", json=USER)
    assert r.status_code == 201 and r.json()["email"] == "aziz@example.com" and "password" not in r.text
    cookie = r.headers["set-cookie"].lower()
    assert "httponly" in cookie and "samesite=lax" in cookie
    assert client.get("/api/auth/me").json()["name"] == "Aziz"
    assert client.post("/api/auth/logout").status_code == 200
    assert client.get("/api/auth/me").status_code == 401
    assert client.post("/api/auth/login", json={"email": "aziz@example.com", "password": USER["password"]}).status_code == 200
    assert client.get("/api/auth/me").status_code == 200
    with SessionLocal() as db:
        assert db.scalar(select(User)).password_hash.startswith("$argon2")


def test_register_rules_and_login_errors(client):
    assert ("password", "weak_password") in codes(client.post("/api/auth/register", json={**USER, "password": "onlyletters"}))
    assert ("password", "required") not in codes(client.post("/api/auth/register", json={**USER, "password": "short1"}))
    client.post("/api/auth/register", json=USER)
    assert client.post("/api/auth/register", json=USER).json()["detail"]["code"] == "email_taken"
    bad = client.post("/api/auth/login", json={"email": "aziz@example.com", "password": "wrong-pass-1"})
    unknown = client.post("/api/auth/login", json={"email": "nobody@example.com", "password": "wrong-pass-1"})
    assert bad.status_code == unknown.status_code == 401 and bad.json() == unknown.json()


def test_portal_requires_auth_and_returns_placeholder_data(client):
    for path in ("projects", "files", "messages"):
        assert client.get(f"/api/portal/{path}").status_code == 401
    client.post("/api/auth/register", json=USER)
    for path in ("projects", "files", "messages"):
        r = client.get(f"/api/portal/{path}")
        assert r.status_code == 200 and len(r.json()["items"]) >= 1
    assert client.get("/api/portal/projects").headers["cache-control"] == "no-store"


def test_cors_allows_configured_origin_with_credentials(client):
    r = client.options("/api/contact", headers={"Origin": "http://localhost:5500", "Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "content-type"})
    assert r.headers["access-control-allow-origin"] == "http://localhost:5500" and r.headers["access-control-allow-credentials"] == "true"
    r = client.options("/api/contact", headers={"Origin": "http://evil.example", "Access-Control-Request-Method": "POST"})
    assert "access-control-allow-origin" not in r.headers
