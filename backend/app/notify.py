import logging

import httpx

from .config import settings
from .models import ContactMessage

log = logging.getLogger("kolliner")


def telegram_text(m: ContactMessage) -> str:
    contact = ", ".join(x for x in (m.email, m.telegram) if x)
    return f"New message from {m.name}\nContact: {contact}\nProject: {m.project_type} | Budget: {m.budget} | Lang: {m.lang}\n\n{m.message}"[:4000]


def send_telegram(text: str) -> None:
    """Runs in a background task. Failures are logged and never reach the visitor. Plain text (no parse_mode) so user input cannot inject markup."""
    if not settings.telegram_enabled:
        return
    try:
        r = httpx.post(f"https://api.telegram.org/bot{settings.telegram_bot_token}/sendMessage", json={"chat_id": settings.telegram_chat_id, "text": text}, timeout=8)
        r.raise_for_status()
    except Exception as exc:  # noqa: BLE001
        log.error("Telegram notification failed: %s", type(exc).__name__)
