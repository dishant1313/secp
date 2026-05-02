import os
from sqlalchemy import create_engine, text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

from app.core.config import settings

SQLITE_URL = "sqlite:///./devlens.db"

# Use DATABASE_URL from env if set, otherwise use config default
db_url = os.getenv("DATABASE_URL", "").strip()
if not db_url:
    db_url = getattr(settings, "DATABASE_URL", None)
    if not db_url or db_url.strip() == "":
        db_url = SQLITE_URL

# If PostgreSQL is configured, verify driver and connectivity; fallback to SQLite if unavailable
if db_url.startswith("postgresql"):
    try:
        import psycopg2  # noqa: F401
        _test_engine = create_engine(db_url, pool_pre_ping=True)
        with _test_engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        _test_engine.dispose()
    except Exception as e:
        print(f"[DevLens] PostgreSQL unavailable ({type(e).__name__}), falling back to SQLite.")
        db_url = SQLITE_URL

connect_args = {}
if db_url.startswith("sqlite"):
    connect_args = {"check_same_thread": False}

engine = create_engine(db_url, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
