# main.py
# This is the entry point of the application.
# It creates the FastAPI app, creates DB tables, and registers all routes.

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware

from database import engine, Base
import models  # importing models so SQLAlchemy knows about all tables

# Import all routers
from routers import users, guests, room_types, rooms, bookings, payments

# Create all tables in the database (if they don't exist yet)
# In production you'd use Alembic migrations instead
Base.metadata.create_all(bind=engine)

# Create the FastAPI app
app = FastAPI(title="Hotel Management API")

# Allow the frontend (HTML/JS) to call this API
# Since we're running on the same machine, this is fine for local dev
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register all routers with /api prefix
app.include_router(users.router,      prefix="/api", tags=["Users"])
app.include_router(guests.router,     prefix="/api", tags=["Guests"])
app.include_router(room_types.router, prefix="/api", tags=["Room Types"])
app.include_router(rooms.router,      prefix="/api", tags=["Rooms"])
app.include_router(bookings.router,   prefix="/api", tags=["Bookings"])
app.include_router(payments.router,   prefix="/api", tags=["Payments"])

# Serve the static HTML/CSS/JS frontend from the /static folder
# Visit http://localhost:8000 to see the UI
app.mount("/", StaticFiles(directory="static", html=True), name="static")
