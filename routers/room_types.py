# routers/room_types.py
# All API routes for RoomTypes (e.g. Single, Double, Suite)

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import RoomType
from schemas import RoomTypeCreate, RoomTypeOut
from typing import List

router = APIRouter()


# GET all room types
@router.get("/room-types", response_model=List[RoomTypeOut])
def get_all_room_types(db: Session = Depends(get_db)):
    return db.query(RoomType).all()


# GET single room type by id
@router.get("/room-types/{type_id}", response_model=RoomTypeOut)
def get_room_type(type_id: int, db: Session = Depends(get_db)):
    rt = db.query(RoomType).filter(RoomType.id == type_id).first()
    if not rt:
        raise HTTPException(status_code=404, detail="Room type not found")
    return rt


# POST create a new room type
@router.post("/room-types", response_model=RoomTypeOut)
def create_room_type(rt: RoomTypeCreate, db: Session = Depends(get_db)):
    new_rt = RoomType(**rt.dict())
    db.add(new_rt)
    db.commit()
    db.refresh(new_rt)
    return new_rt


# DELETE a room type
@router.delete("/room-types/{type_id}")
def delete_room_type(type_id: int, db: Session = Depends(get_db)):
    rt = db.query(RoomType).filter(RoomType.id == type_id).first()
    if not rt:
        raise HTTPException(status_code=404, detail="Room type not found")
    db.delete(rt)
    db.commit()
    return {"message": "Room type deleted"}
