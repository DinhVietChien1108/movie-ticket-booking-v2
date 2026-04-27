from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Movie, Showtime
from ..schemas import MovieOut, ShowtimeOut
from ..utils import showtime_to_out

router = APIRouter(prefix="/movies", tags=["movies"])


@router.get("", response_model=list[MovieOut])
def list_movies(
    search: str | None = Query(default=None),
    status: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(Movie).order_by(Movie.created_at.desc())
    if search:
        query = query.filter(Movie.title.ilike(f"%{search}%"))
    if status:
        query = query.filter(Movie.status == status)
    return query.all()


@router.get("/{slug}", response_model=MovieOut)
def get_movie(slug: str, db: Session = Depends(get_db)):
    movie = db.query(Movie).filter(Movie.slug == slug).first()
    if not movie:
        raise HTTPException(status_code=404, detail="Movie not found")
    return movie


@router.get("/{movie_id}/showtimes", response_model=list[ShowtimeOut])
def get_movie_showtimes(movie_id: int, db: Session = Depends(get_db)):
    showtimes = (
        db.query(Showtime)
        .filter(Showtime.movie_id == movie_id)
        .order_by(Showtime.start_time.asc())
        .all()
    )
    return [showtime_to_out(item) for item in showtimes]
