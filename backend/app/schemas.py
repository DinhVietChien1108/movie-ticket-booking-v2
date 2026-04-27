from datetime import date, datetime
from decimal import Decimal
from typing import Literal
from pydantic import BaseModel, ConfigDict, EmailStr, Field


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserCreate(BaseModel):
    email: EmailStr
    full_name: str = Field(min_length=2, max_length=255)
    password: str = Field(min_length=6, max_length=120)
    role: Literal["CUSTOMER", "ADMIN"] = "CUSTOMER"
    admin_code: str | None = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    full_name: str
    role: str
    created_at: datetime


class MovieCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    slug: str | None = None
    description: str = Field(min_length=1)
    duration_minutes: int = Field(gt=0)
    age_rating: str = "P"
    poster_url: str | None = None
    trailer_url: str | None = None
    release_date: date | None = None
    status: str = "NOW_SHOWING"


class MovieUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    duration_minutes: int | None = Field(default=None, gt=0)
    age_rating: str | None = None
    poster_url: str | None = None
    trailer_url: str | None = None
    release_date: date | None = None
    status: str | None = None


class MovieOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    slug: str
    description: str
    duration_minutes: int
    age_rating: str
    poster_url: str | None
    trailer_url: str | None
    release_date: date | None
    status: str
    created_at: datetime


class CinemaCreate(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    address: str = Field(min_length=1, max_length=500)
    city: str = Field(min_length=1, max_length=120)


class CinemaOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    address: str
    city: str


class AuditoriumCreate(BaseModel):
    cinema_id: int
    name: str = Field(min_length=1, max_length=120)
    total_rows: int = Field(ge=1, le=26)
    seats_per_row: int = Field(ge=1, le=30)


class AuditoriumOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    cinema_id: int
    name: str
    total_rows: int
    seats_per_row: int


class AuditoriumAdminOut(AuditoriumOut):
    cinema_name: str
    cinema_city: str


class ShowtimeCreate(BaseModel):
    movie_id: int
    auditorium_id: int
    start_time: datetime
    price: Decimal = Field(gt=0)
    status: str = "OPEN"


class ShowtimeOut(BaseModel):
    id: int
    movie_id: int
    auditorium_id: int
    start_time: datetime
    price: Decimal
    status: str
    movie_title: str
    movie_slug: str
    cinema_name: str
    cinema_city: str
    auditorium_name: str


class SeatOut(BaseModel):
    id: int
    row_label: str
    seat_number: int
    seat_type: str
    booked: bool


class BookingCreate(BaseModel):
    showtime_id: int
    seat_ids: list[int] = Field(min_length=1, max_length=10)


class BookingSeatOut(BaseModel):
    seat_id: int
    row_label: str
    seat_number: int
    seat_type: str
    price: Decimal


class BookingOut(BaseModel):
    id: int
    code: str
    status: str
    total_amount: Decimal
    created_at: datetime
    showtime_id: int
    start_time: datetime
    movie_title: str
    movie_slug: str
    cinema_name: str
    cinema_city: str
    auditorium_name: str
    seats: list[BookingSeatOut]
