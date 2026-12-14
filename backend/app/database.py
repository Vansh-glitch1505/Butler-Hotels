
import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

env_path = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(env_path)

DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise RuntimeError("DATABASE_URL is not configured")

# Normalize all PostgreSQL URL formats to psycopg 3.
for old_prefix in (
    "postgres://",
    "postgresql://",
    "postgresql+psycopg2://",
):
    if DATABASE_URL.startswith(old_prefix):
        DATABASE_URL = DATABASE_URL.replace(
            old_prefix,
            "postgresql+psycopg://",
            1
        )
        break

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True
)

SessionLocal = sessionmaker(
    bind=engine,
    autocommit=False,
    autoflush=False
)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
