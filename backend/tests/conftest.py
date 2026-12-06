import os

os.environ.update({"DATABASE_URL": "sqlite:///./test.db", "JWT_SECRET": "test-secret", "TELEGRAM_BOT_TOKEN": "", "ENV": "development"})

import pytest
from fastapi.testclient import TestClient

from app.database import Base, engine
from app.main import app
from app.ratelimit import ALL_LIMITERS


@pytest.fixture()
def client():
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    for lim in ALL_LIMITERS:
        lim.reset()
    with TestClient(app) as c:
        yield c
