from datetime import datetime, timedelta
from decimal import Decimal
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..deps import require_admin
from ..models import Auditorium, Booking, Cinema, Movie, Showtime, User
from ..schemas import (
    AuditoriumAdminOut,
    AuditoriumCreate,
    AuditoriumOut,
    BookingOut,
    CinemaCreate,
    CinemaOut,
    MovieCreate,
    MovieOut,
    MovieUpdate,
    ShowtimeCreate,
    ShowtimeOut,
)
from ..utils import booking_to_out, generate_seats_for_auditorium, showtime_to_out, unique_movie_slug

router = APIRouter(prefix="/admin", tags=["admin"])


def _create_default_showtimes(db: Session, movie: Movie) -> None:
    rooms = db.query(Auditorium).order_by(Auditorium.id.asc()).all()
    if not rooms:
        return
    start_base = datetime.now().replace(hour=9, minute=0, second=0, microsecond=0) + timedelta(days=1)
    slots = [(0, Decimal("85000")), (4, Decimal("90000")), (8, Decimal("105000")), (11, Decimal("115000"))]
    for index, (hour_offset, price) in enumerate(slots):
        room = rooms[index % len(rooms)]
        db.add(
            Showtime(
                movie_id=movie.id,
                auditorium_id=room.id,
                start_time=start_base + timedelta(hours=hour_offset),
                price=price,
                status="OPEN",
            )
        )


@router.get("/movies", response_model=list[MovieOut])
def admin_list_movies(_: User = Depends(require_admin), db: Session = Depends(get_db)):
    return db.query(Movie).order_by(Movie.created_at.desc()).all()


@router.post("/movies", response_model=MovieOut, status_code=status.HTTP_201_CREATED)
def create_movie(payload: MovieCreate, _: User = Depends(require_admin), db: Session = Depends(get_db)):
    movie = Movie(
        title=payload.title,
        slug=unique_movie_slug(db, payload.title, payload.slug),
        description=payload.description,
        duration_minutes=payload.duration_minutes,
        age_rating=payload.age_rating,
        poster_url=payload.poster_url,
        trailer_url=payload.trailer_url,
        release_date=payload.release_date,
        status=payload.status,
    )
    db.add(movie)
    db.flush()
    _create_default_showtimes(db, movie)
    db.commit()
    db.refresh(movie)
    return movie


@router.patch("/movies/{movie_id}", response_model=MovieOut)
def update_movie(movie_id: int, payload: MovieUpdate, _: User = Depends(require_admin), db: Session = Depends(get_db)):
    movie = db.query(Movie).filter(Movie.id == movie_id).first()
    if not movie:
        raise HTTPException(status_code=404, detail="Movie not found")
    data = payload.model_dump(exclude_unset=True)
    for key, value in data.items():
        setattr(movie, key, value)
    db.commit()
    db.refresh(movie)
    return movie


@router.delete("/movies/{movie_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_movie(movie_id: int, _: User = Depends(require_admin), db: Session = Depends(get_db)):
    movie = db.query(Movie).filter(Movie.id == movie_id).first()
    if not movie:
        raise HTTPException(status_code=404, detail="Movie not found")
    db.delete(movie)
    db.commit()
    return None


@router.get("/cinemas", response_model=list[CinemaOut])
def admin_list_cinemas(_: User = Depends(require_admin), db: Session = Depends(get_db)):
    return db.query(Cinema).order_by(Cinema.city.asc(), Cinema.name.asc()).all()


@router.post("/cinemas", response_model=CinemaOut, status_code=status.HTTP_201_CREATED)
def create_cinema(payload: CinemaCreate, _: User = Depends(require_admin), db: Session = Depends(get_db)):
    cinema = Cinema(name=payload.name, address=payload.address, city=payload.city)
    db.add(cinema)
    db.commit()
    db.refresh(cinema)
    return cinema


@router.get("/auditoriums", response_model=list[AuditoriumAdminOut])
def admin_list_auditoriums(_: User = Depends(require_admin), db: Session = Depends(get_db)):
    rooms = db.query(Auditorium).join(Cinema).order_by(Cinema.name.asc(), Auditorium.name.asc()).all()
    return [
        {
            "id": room.id,
            "cinema_id": room.cinema_id,
            "name": room.name,
            "total_rows": room.total_rows,
            "seats_per_row": room.seats_per_row,
            "cinema_name": room.cinema.name,
            "cinema_city": room.cinema.city,
        }
        for room in rooms
    ]


@router.post("/auditoriums", response_model=AuditoriumOut, status_code=status.HTTP_201_CREATED)
def create_auditorium(payload: AuditoriumCreate, _: User = Depends(require_admin), db: Session = Depends(get_db)):
    cinema = db.query(Cinema).filter(Cinema.id == payload.cinema_id).first()
    if not cinema:
        raise HTTPException(status_code=404, detail="Cinema not found")
    auditorium = Auditorium(
        cinema_id=payload.cinema_id,
        name=payload.name,
        total_rows=payload.total_rows,
        seats_per_row=payload.seats_per_row,
    )
    db.add(auditorium)
    db.flush()
    generate_seats_for_auditorium(db, auditorium)
    db.commit()
    db.refresh(auditorium)
    return auditorium


@router.post("/showtimes", response_model=ShowtimeOut, status_code=status.HTTP_201_CREATED)
def create_showtime(payload: ShowtimeCreate, _: User = Depends(require_admin), db: Session = Depends(get_db)):
    movie = db.query(Movie).filter(Movie.id == payload.movie_id).first()
    auditorium = db.query(Auditorium).filter(Auditorium.id == payload.auditorium_id).first()
    if not movie:
        raise HTTPException(status_code=404, detail="Movie not found")
    if not auditorium:
        raise HTTPException(status_code=404, detail="Auditorium not found")
    showtime = Showtime(
        movie_id=payload.movie_id,
        auditorium_id=payload.auditorium_id,
        start_time=payload.start_time,
        price=payload.price,
        status=payload.status,
    )
    db.add(showtime)
    db.commit()
    db.refresh(showtime)
    return showtime_to_out(showtime)


@router.get("/bookings", response_model=list[BookingOut])
def list_bookings(_: User = Depends(require_admin), db: Session = Depends(get_db)):
    bookings = db.query(Booking).order_by(Booking.created_at.desc()).all()
    return [booking_to_out(item) for item in bookings]
