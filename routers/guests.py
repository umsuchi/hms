# routers/guests.py
# All API routes related to Guests (the people who book rooms)

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Guest
from schemas import GuestCreate, GuestOut
from typing import List

router = APIRouter()


# GET all guests
@router.get("/guests", response_model=List[GuestOut])
def get_all_guests(db: Session = Depends(get_db)):
    guests = db.query(Guest).all()
    return guests


# GET single guest by id
@router.get("/guests/{guest_id}", response_model=GuestOut)
def get_guest(guest_id: int, db: Session = Depends(get_db)):
    guest = db.query(Guest).filter(Guest.id == guest_id).first()
    if not guest:
        raise HTTPException(status_code=404, detail="Guest not found")
    return guest


# POST create a new guest
@router.post("/guests", response_model=GuestOut)
def create_guest(guest: GuestCreate, db: Session = Depends(get_db)):
    new_guest = Guest(**guest.dict())
    db.add(new_guest)
    db.commit()
    db.refresh(new_guest)
    return new_guest


# DELETE a guest
@router.delete("/guests/{guest_id}")
def delete_guest(guest_id: int, db: Session = Depends(get_db)):
    guest = db.query(Guest).filter(Guest.id == guest_id).first()
    if not guest:
        raise HTTPException(status_code=404, detail="Guest not found")
    db.delete(guest)
    db.commit()
    return {"message": "Guest deleted"}
