from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Cinema
from ..schemas import CinemaOut

router = APIRouter(prefix="/cinemas", tags=["cinemas"])


@router.get("", response_model=list[CinemaOut])
def list_cinemas(city: str | None = None, db: Session = Depends(get_db)):
    query = db.query(Cinema).order_by(Cinema.city.asc(), Cinema.name.asc())
    if city:
        query = query.filter(Cinema.city.ilike(f"%{city}%"))
    return query.all()
