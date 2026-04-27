import os
from datetime import datetime, timedelta
from decimal import Decimal

os.environ["DATABASE_URL"] = "sqlite:///./test_movie_booking.db"
os.environ["JWT_SECRET_KEY"] = "test-secret"

import pytest
from fastapi.testclient import TestClient

from app.database import Base, SessionLocal, engine
from app.main import app
from app.models import Auditorium, Cinema, Movie, Showtime, User
from app.security import hash_password
from app.utils import generate_seats_for_auditorium


@pytest.fixture(autouse=True)
def reset_database():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        admin = User(
            email="admin@example.com",
            full_name="Admin User",
            password_hash=hash_password("Admin@12345"),
            role="ADMIN",
        )
        movie = Movie(
            title="Test Movie",
            slug="test-movie",
            description="Movie for API tests",
            duration_minutes=100,
            age_rating="P",
            status="NOW_SHOWING",
        )
        cinema = Cinema(name="Test Cinema", address="1 Test Street", city="Ha Noi")
        db.add_all([admin, movie, cinema])
        db.flush()
        auditorium = Auditorium(cinema_id=cinema.id, name="Room 1", total_rows=2, seats_per_row=3)
        db.add(auditorium)
        db.flush()
        generate_seats_for_auditorium(db, auditorium)
        db.add(
            Showtime(
                movie_id=movie.id,
                auditorium_id=auditorium.id,
                start_time=datetime.now() + timedelta(days=1),
                price=Decimal("90000"),
                status="OPEN",
            )
        )
        db.commit()
    finally:
        db.close()
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture()
def client():
    return TestClient(app)
