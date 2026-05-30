# schemas.py
# Pydantic schemas validate incoming request data and shape the response.
# Think of them as "what data do I expect to receive / send back?"
# They are separate from models.py (which is about the DB structure).

from pydantic import BaseModel
from typing import Optional
from datetime import date, datetime
from decimal import Decimal


# ---- USER SCHEMAS ----

class UserCreate(BaseModel):
    full_name: str
    email: str
    password: str       # plain text — we hash it before storing
    role: str


# ---- AUTH SCHEMAS ----

class LoginRequest(BaseModel):
    email: str
    password: str

class TokenOut(BaseModel):
    access_token: str
    token_type: str
    user: "UserOut"

class UserOut(BaseModel):
    id: int
    full_name: str
    email: str
    role: str
    created_at: Optional[datetime]

    class Config:
        from_attributes = True   # allows reading from SQLAlchemy objects


# ---- GUEST SCHEMAS ----

class GuestCreate(BaseModel):
    full_name: str
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    nid_passport: Optional[str] = None

class GuestOut(BaseModel):
    id: int
    full_name: str
    phone: Optional[str]
    email: Optional[str]
    address: Optional[str]
    nid_passport: Optional[str]
    created_at: Optional[datetime]

    class Config:
        from_attributes = True


# ---- ROOM TYPE SCHEMAS ----

class RoomTypeCreate(BaseModel):
    name: str
    price_per_night: Decimal
    max_capacity: int

class RoomTypeOut(BaseModel):
    id: int
    name: str
    price_per_night: Decimal
    max_capacity: int

    class Config:
        from_attributes = True


# ---- ROOM SCHEMAS ----

class RoomCreate(BaseModel):
    room_number: str
    floor: Optional[int] = None
    status: Optional[str] = "available"
    room_type_id: int

class RoomOut(BaseModel):
    id: int
    room_number: str
    floor: Optional[int]
    status: Optional[str]
    room_type_id: Optional[int]

    class Config:
        from_attributes = True


# ---- BOOKING SCHEMAS ----

class BookingCreate(BaseModel):
    check_in_date: date
    check_out_date: date
    total_amount: Optional[Decimal] = None
    booking_status: Optional[str] = "confirmed"
    guest_id: int
    room_id: int
    user_id: int

class BookingOut(BaseModel):
    id: int
    check_in_date: date
    check_out_date: date
    total_amount: Optional[Decimal]
    booking_status: Optional[str]
    guest_id: int
    room_id: int
    user_id: int

    class Config:
        from_attributes = True


# ---- PAYMENT SCHEMAS ----

class PaymentCreate(BaseModel):
    amount: Decimal
    payment_method: Optional[str] = None
    payment_date: Optional[date] = None
    payment_status: Optional[str] = "pending"
    booking_id: int

class PaymentOut(BaseModel):
    id: int
    amount: Decimal
    payment_method: Optional[str]
    payment_date: Optional[date]
    payment_status: Optional[str]
    booking_id: int

    class Config:
        from_attributes = True
