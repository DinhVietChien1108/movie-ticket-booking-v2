from datetime import date
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Booking, BookingSeat, Seat, Showtime
from ..schemas import SeatOut, ShowtimeOut
from ..utils import showtime_to_out

router = APIRouter(prefix="/showtimes", tags=["showtimes"])


@router.get("", response_model=list[ShowtimeOut])
def list_showtimes(
    movie_id: int | None = Query(default=None),
    city: str | None = Query(default=None),
    show_date: date | None = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(Showtime).order_by(Showtime.start_time.asc())
    if movie_id:
        query = query.filter(Showtime.movie_id == movie_id)
    showtimes = query.all()
    result = []
    for item in showtimes:
        if city and city.lower() not in item.auditorium.cinema.city.lower():
            continue
        if show_date and item.start_time.date() != show_date:
            continue
        result.append(showtime_to_out(item))
    return result


@router.get("/{showtime_id}/seats", response_model=list[SeatOut])
def get_showtime_seats(showtime_id: int, db: Session = Depends(get_db)):
    showtime = db.query(Showtime).filter(Showtime.id == showtime_id).first()
    if not showtime:
        raise HTTPException(status_code=404, detail="Showtime not found")

    booked_seat_ids = {
        row.seat_id
        for row in (
            db.query(BookingSeat.seat_id)
            .join(Booking, Booking.id == BookingSeat.booking_id)
            .filter(Booking.showtime_id == showtime_id, Booking.status.in_(["PENDING", "CONFIRMED"]))
            .all()
        )
    }
    seats = (
        db.query(Seat)
        .filter(Seat.auditorium_id == showtime.auditorium_id)
        .order_by(Seat.row_label.asc(), Seat.seat_number.asc())
        .all()
    )
    return [
        {
            "id": seat.id,
            "row_label": seat.row_label,
            "seat_number": seat.seat_number,
            "seat_type": seat.seat_type,
            "booked": seat.id in booked_seat_ids,
        }
        for seat in seats
    ]
