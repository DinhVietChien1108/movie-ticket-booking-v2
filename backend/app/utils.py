import random
import re
import string
import unicodedata
from decimal import Decimal
from sqlalchemy.orm import Session

from .models import Auditorium, Booking, Seat, Showtime


def slugify(value: str) -> str:
    value = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode("ascii")
    value = re.sub(r"[^a-zA-Z0-9]+", "-", value).strip("-").lower()
    return value or "item"


def unique_movie_slug(db: Session, title: str, preferred_slug: str | None = None) -> str:
    from .models import Movie

    base_slug = slugify(preferred_slug or title)
    slug = base_slug
    counter = 2
    while db.query(Movie).filter(Movie.slug == slug).first():
        slug = f"{base_slug}-{counter}"
        counter += 1
    return slug


def generate_booking_code() -> str:
    return "BK" + "".join(random.choices(string.ascii_uppercase + string.digits, k=8))


def generate_seats_for_auditorium(db: Session, auditorium: Auditorium) -> None:
    existing = db.query(Seat).filter(Seat.auditorium_id == auditorium.id).count()
    if existing:
        return
    for row_index in range(auditorium.total_rows):
        row_label = chr(ord("A") + row_index)
        for number in range(1, auditorium.seats_per_row + 1):
            seat_type = "VIP" if row_index >= max(auditorium.total_rows - 2, 0) else "STANDARD"
            db.add(
                Seat(
                    auditorium_id=auditorium.id,
                    row_label=row_label,
                    seat_number=number,
                    seat_type=seat_type,
                )
            )


def showtime_to_out(showtime: Showtime) -> dict:
    auditorium = showtime.auditorium
    cinema = auditorium.cinema
    movie = showtime.movie
    return {
        "id": showtime.id,
        "movie_id": showtime.movie_id,
        "auditorium_id": showtime.auditorium_id,
        "start_time": showtime.start_time,
        "price": Decimal(showtime.price),
        "status": showtime.status,
        "movie_title": movie.title,
        "movie_slug": movie.slug,
        "cinema_name": cinema.name,
        "cinema_city": cinema.city,
        "auditorium_name": auditorium.name,
    }


def booking_to_out(booking: Booking) -> dict:
    showtime = booking.showtime
    movie = showtime.movie
    auditorium = showtime.auditorium
    cinema = auditorium.cinema
    return {
        "id": booking.id,
        "code": booking.code,
        "status": booking.status,
        "total_amount": Decimal(booking.total_amount),
        "created_at": booking.created_at,
        "showtime_id": showtime.id,
        "start_time": showtime.start_time,
        "movie_title": movie.title,
        "movie_slug": movie.slug,
        "cinema_name": cinema.name,
        "cinema_city": cinema.city,
        "auditorium_name": auditorium.name,
        "seats": [
            {
                "seat_id": item.seat.id,
                "row_label": item.seat.row_label,
                "seat_number": item.seat.seat_number,
                "seat_type": item.seat.seat_type,
                "price": Decimal(item.price),
            }
            for item in sorted(booking.seats, key=lambda bs: (bs.seat.row_label, bs.seat.seat_number))
        ],
    }
