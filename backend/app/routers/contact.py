import logging

from fastapi import APIRouter, BackgroundTasks, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import ContactMessage
from ..notify import send_telegram, telegram_text
from ..ratelimit import contact_limiter
from ..schemas import ContactIn

router = APIRouter(tags=["contact"])
log = logging.getLogger("kolliner")


@router.post("/contact", status_code=201, dependencies=[Depends(contact_limiter)])
def create_contact(payload: ContactIn, background: BackgroundTasks, db: Session = Depends(get_db)):
    if payload.website:  # honeypot tripped: pretend success, store nothing
        log.info("Honeypot triggered; message dropped")
        return {"ok": True}
    row = ContactMessage(**payload.model_dump(exclude={"website"}))
    db.add(row)
    db.commit()
    background.add_task(send_telegram, telegram_text(row))
    return {"ok": True}
