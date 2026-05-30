# database.py
# This file sets up the connection to our PostgreSQL database.
# SQLAlchemy handles the connection for us - we just give it the URL.

from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# Change this to match your local PostgreSQL setup:
# Format: postgresql://username:password@host:port/database_name
DATABASE_URL = "postgresql://neondb_owner:npg_fFIzY3J9diEU@ep-withered-thunder-a1qur9xq-pooler.ap-southeast-1.aws.neon.tech/hotel_db?sslmode=require&channel_binding=require"

# The engine is the actual connection to the database
engine = create_engine(DATABASE_URL)

# SessionLocal is used to create DB sessions (one per request)
SessionLocal = sessionmaker(bind=engine, autocommit=False, autoflush=False)

# Base is the parent class for all our database models
Base = declarative_base()


# This function gives us a database session for each request
# FastAPI will call this automatically using Depends()
def get_db():
    db = SessionLocal()
    try:
        yield db          # give the session to the route handler
    finally:
        db.close()        # always close it after the request is done
