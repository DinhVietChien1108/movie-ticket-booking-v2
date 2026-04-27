from datetime import datetime
from decimal import Decimal
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..deps import get_current_user
from ..models import Booking, BookingSeat, Seat, Showtime, User
from ..schemas import BookingCreate, BookingOut
from ..utils import booking_to_out, generate_booking_code

router = APIRouter(prefix="/bookings", tags=["bookings"])


def _booked_seat_ids(db: Session, showtime_id: int) -> set[int]:
    rows = (
        db.query(BookingSeat.seat_id)
        .join(Booking, Booking.id == BookingSeat.booking_id)
        .filter(Booking.showtime_id == showtime_id, Booking.status.in_(["PENDING", "CONFIRMED"]))
        .all()
    )
    return {row.seat_id for row in rows}


@router.post("", response_model=BookingOut, status_code=status.HTTP_201_CREATED)
def create_booking(
    payload: BookingCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    showtime = db.query(Showtime).filter(Showtime.id == payload.showtime_id).first()
    if not showtime:
        raise HTTPException(status_code=404, detail="Showtime not found")
    if showtime.status != "OPEN":
        raise HTTPException(status_code=400, detail="Showtime is not open for booking")

    requested_ids = sorted(set(payload.seat_ids))
    if len(requested_ids) != len(payload.seat_ids):
        raise HTTPException(status_code=400, detail="Duplicate seat ids are not allowed")

    seats = db.query(Seat).filter(Seat.id.in_(requested_ids)).all()
    if len(seats) != len(requested_ids):
        raise HTTPException(status_code=400, detail="One or more seats do not exist")
    invalid_seats = [seat.id for seat in seats if seat.auditorium_id != showtime.auditorium_id]
    if invalid_seats:
        raise HTTPException(status_code=400, detail="Seat does not belong to this showtime auditorium")

    already_booked = _booked_seat_ids(db, showtime.id).intersection(requested_ids)
    if already_booked:
        raise HTTPException(status_code=409, detail=f"Seats already booked: {sorted(already_booked)}")

    total_amount = Decimal(showtime.price) * len(seats)
    code = generate_booking_code()
    while db.query(Booking).filter(Booking.code == code).first():
        code = generate_booking_code()

    booking = Booking(
        code=code,
        user_id=current_user.id,
        showtime_id=showtime.id,
        status="CONFIRMED",
        total_amount=total_amount,
    )
    db.add(booking)
    db.flush()
    for seat in seats:
        db.add(BookingSeat(booking_id=booking.id, seat_id=seat.id, price=showtime.price))
    db.commit()
    db.refresh(booking)
    return booking_to_out(booking)


@router.get("/me", response_model=list[BookingOut])
def my_bookings(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    bookings = (
        db.query(Booking)
        .filter(Booking.user_id == current_user.id)
        .order_by(Booking.created_at.desc())
        .all()
    )
    return [booking_to_out(item) for item in bookings]


@router.get("/{code}", response_model=BookingOut)
def get_booking_by_code(code: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    booking = db.query(Booking).filter(Booking.code == code).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    if booking.user_id != current_user.id and current_user.role != "ADMIN":
        raise HTTPException(status_code=403, detail="You do not have permission to view this booking")
    return booking_to_out(booking)


@router.patch("/{booking_id}/cancel", response_model=BookingOut)
def cancel_booking(
    booking_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    if booking.user_id != current_user.id and current_user.role != "ADMIN":
        raise HTTPException(status_code=403, detail="You do not have permission to cancel this booking")
    if booking.status == "CANCELLED":
        return booking_to_out(booking)
    now = datetime.now(booking.showtime.start_time.tzinfo) if booking.showtime.start_time.tzinfo else datetime.now()
    if booking.showtime.start_time <= now:
        raise HTTPException(status_code=400, detail="Cannot cancel after showtime has started")
    booking.status = "CANCELLED"
    db.commit()
    db.refresh(booking)
    return booking_to_out(booking)
