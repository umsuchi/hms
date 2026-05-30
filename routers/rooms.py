# routers/rooms.py
# All API routes for Rooms (actual physical rooms in the hotel)

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Room
from schemas import RoomCreate, RoomOut
from typing import List

router = APIRouter()


# GET all rooms
@router.get("/rooms", response_model=List[RoomOut])
def get_all_rooms(db: Session = Depends(get_db)):
    return db.query(Room).all()


# GET single room by id
@router.get("/rooms/{room_id}", response_model=RoomOut)
def get_room(room_id: int, db: Session = Depends(get_db)):
    room = db.query(Room).filter(Room.id == room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    return room


# POST create a new room
@router.post("/rooms", response_model=RoomOut)
def create_room(room: RoomCreate, db: Session = Depends(get_db)):
    # Check if room number already exists
    existing = db.query(Room).filter(Room.room_number == room.room_number).first()
    if existing:
        raise HTTPException(status_code=400, detail="Room number already exists")

    new_room = Room(**room.dict())
    db.add(new_room)
    db.commit()
    db.refresh(new_room)
    return new_room


# DELETE a room
@router.delete("/rooms/{room_id}")
def delete_room(room_id: int, db: Session = Depends(get_db)):
    room = db.query(Room).filter(Room.id == room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    db.delete(room)
    db.commit()
    return {"message": "Room deleted"}
