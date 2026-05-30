# models.py
# These are our database table definitions.
# Each class = one table in PostgreSQL.
# SQLAlchemy will read these and create the tables automatically.

from sqlalchemy import Column, Integer, String, Date, Numeric, ForeignKey, DateTime
from sqlalchemy.sql import func
from database import Base


# --- USERS TABLE ---
# Users are hotel staff: admin or receptionist
class User(Base):
    __tablename__ = "users"

    id            = Column(Integer, primary_key=True, index=True)
    full_name     = Column(String(100), nullable=False)
    email         = Column(String(100), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role          = Column(String(50), nullable=False)   # e.g. "admin" or "receptionist"
    created_at    = Column(DateTime, default=func.now())


# --- GUESTS TABLE ---
# Guests are the people who book rooms
class Guest(Base):
    __tablename__ = "guests"

    id           = Column(Integer, primary_key=True, index=True)
    full_name    = Column(String(100), nullable=False)
    phone        = Column(String(20))
    email        = Column(String(100), unique=True)
    address      = Column(String(255))
    nid_passport = Column(String(50), unique=True)
    created_at   = Column(DateTime, default=func.now())


# --- ROOM TYPES TABLE ---
# Defines types like "Single", "Double", "Suite"
class RoomType(Base):
    __tablename__ = "room_types"

    id              = Column(Integer, primary_key=True, index=True)
    name            = Column(String(100), nullable=False)
    price_per_night = Column(Numeric(10, 2), nullable=False)
    max_capacity    = Column(Integer, nullable=False)


# --- ROOMS TABLE ---
# Individual physical rooms in the hotel
class Room(Base):
    __tablename__ = "rooms"

    id           = Column(Integer, primary_key=True, index=True)
    room_number  = Column(String(20), unique=True, nullable=False)
    floor        = Column(Integer)
    status       = Column(String(50), default="available")  # available, occupied, maintenance
    room_type_id = Column(Integer, ForeignKey("room_types.id"))  # links to RoomType


# --- BOOKINGS TABLE ---
# A booking links a guest to a room, managed by a user
class Booking(Base):
    __tablename__ = "bookings"

    id             = Column(Integer, primary_key=True, index=True)
    check_in_date  = Column(Date, nullable=False)
    check_out_date = Column(Date, nullable=False)
    total_amount   = Column(Numeric(10, 2))
    booking_status = Column(String(50), default="confirmed")  # confirmed, cancelled, completed
    guest_id       = Column(Integer, ForeignKey("guests.id"))
    room_id        = Column(Integer, ForeignKey("rooms.id"))
    user_id        = Column(Integer, ForeignKey("users.id"))  # which staff managed this


# --- PAYMENTS TABLE ---
# One payment per booking
class Payment(Base):
    __tablename__ = "payments"

    id             = Column(Integer, primary_key=True, index=True)
    amount         = Column(Numeric(10, 2), nullable=False)
    payment_method = Column(String(50))     # cash, card, mobile banking
    payment_date   = Column(Date)
    payment_status = Column(String(50), default="pending")  # pending, paid, refunded
    booking_id     = Column(Integer, ForeignKey("bookings.id"))
