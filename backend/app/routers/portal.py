from fastapi import APIRouter, Depends

from ..deps import current_user
from ..models import User

# Placeholder data. Replace with real queries when projects/files/messages get tables.
router = APIRouter(prefix="/portal", tags=["portal"], dependencies=[Depends(current_user)])


@router.get("/projects")
def projects():
    return {"items": [
        {"id": 1, "title": "Company website", "status": "in_progress", "progress": 65, "due": "2026-12-20"},
        {"id": 2, "title": "Telegram booking bot", "status": "review", "progress": 90, "due": "2026-12-05"},
        {"id": 3, "title": "Reporting automation", "status": "done", "progress": 100, "due": "2026-11-10"},
    ]}


@router.get("/files")
def files():
    return {"items": [
        {"id": 1, "name": "project-brief.pdf", "size_kb": 420, "uploaded": "2026-11-02"},
        {"id": 2, "name": "design-mockups.zip", "size_kb": 8350, "uploaded": "2026-11-18"},
        {"id": 3, "name": "invoice-2026-11.pdf", "size_kb": 96, "uploaded": "2026-11-25"},
    ]}


@router.get("/messages")
def messages():
    return {"items": [
        {"id": 1, "from": "Kolliner", "text": "Welcome! This is where we will keep project updates in one place.", "sent": "2026-11-20T09:30:00Z"},
        {"id": 2, "from": "Kolliner", "text": "The first design mockups are in your files. Tell me what you think.", "sent": "2026-11-26T14:05:00Z"},
    ]}
