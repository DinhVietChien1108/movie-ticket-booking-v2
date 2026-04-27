from datetime import date, datetime, timedelta
from decimal import Decimal

from .database import Base, SessionLocal, engine
from .models import Auditorium, Cinema, Movie, Showtime
from .utils import generate_seats_for_auditorium, unique_movie_slug


MOVIES = [
    {
        "title": "Mai",
        "description": "Tam ly, tinh cam va nhung lua chon kho khan trong cuoc song hien dai.",
        "duration_minutes": 131,
        "age_rating": "T18",
        "poster_url": "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=900&auto=format&fit=crop",
        "release_date": date.today(),
        "status": "NOW_SHOWING",
    },
    {
        "title": "Mua Do Ruc Ro",
        "description": "Mot cau chuyen tuoi tre day nang luong, tinh ban va nhung giac mo thanh xuan.",
        "duration_minutes": 118,
        "age_rating": "T13",
        "poster_url": "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=900&auto=format&fit=crop",
        "release_date": date.today(),
        "status": "NOW_SHOWING",
    },
    {
        "title": "Lat Mat 7",
        "description": "Hanh dong, gia dinh va nhung bi mat bat ngo tren hanh trinh tim lai su that.",
        "duration_minutes": 124,
        "age_rating": "T16",
        "poster_url": "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?q=80&w=900&auto=format&fit=crop",
        "release_date": date.today(),
        "status": "NOW_SHOWING",
    },
    {
        "title": "Gap Lai Chi Bau",
        "description": "Hai huoc, am ap va nhieu cam xuc ve tinh than gia dinh.",
        "duration_minutes": 114,
        "age_rating": "P",
        "poster_url": "https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?q=80&w=900&auto=format&fit=crop",
        "release_date": date.today(),
        "status": "NOW_SHOWING",
    },
    {
        "title": "Khi Ta Hai Lam",
        "description": "Mot bo phim lang man ve tinh yeu, su tiec nuoi va co hoi thu hai.",
        "duration_minutes": 107,
        "age_rating": "T13",
        "poster_url": "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?q=80&w=900&auto=format&fit=crop",
        "release_date": date.today() + timedelta(days=1),
        "status": "NOW_SHOWING",
    },
    {
        "title": "Dem Sai Gon",
        "description": "Mot thanh pho khong ngu, mot vu an bi an va mot nhom ban tre bat dac di.",
        "duration_minutes": 126,
        "age_rating": "T16",
        "poster_url": "https://images.unsplash.com/photo-1493246507139-91e8fad9978e?q=80&w=900&auto=format&fit=crop",
        "release_date": date.today() + timedelta(days=2),
        "status": "NOW_SHOWING",
    },
    {
        "title": "Robot Cuoi Cung",
        "description": "Phieu luu vien tuong ve mot robot nho di tim y nghia cua cam xuc con nguoi.",
        "duration_minutes": 110,
        "age_rating": "P",
        "poster_url": "https://images.unsplash.com/photo-1518709268805-4e9042af2176?q=80&w=900&auto=format&fit=crop",
        "release_date": date.today() + timedelta(days=3),
        "status": "NOW_SHOWING",
    },
    {
        "title": "Thanh Pho Anh Sang",
        "description": "Am nhac, uoc mo va san khau lon cua nhung nguoi tre dam theo duoi dam me.",
        "duration_minutes": 120,
        "age_rating": "P",
        "poster_url": "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=900&auto=format&fit=crop",
        "release_date": date.today() + timedelta(days=7),
        "status": "COMING_SOON",
    },
    {
        "title": "Bien Nho Sau Mua",
        "description": "Cau chuyen tinh cam nhe nhang o mot thi tran ven bien sau mua he cuoi cung.",
        "duration_minutes": 116,
        "age_rating": "T13",
        "poster_url": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=900&auto=format&fit=crop",
        "release_date": date.today() + timedelta(days=9),
        "status": "COMING_SOON",
    },
    {
        "title": "Doi Bong Trong Mo",
        "description": "Mot doi bong sinh vien chien dau voi niem tin, tinh ban va khat vong chien thang.",
        "duration_minutes": 105,
        "age_rating": "P",
        "poster_url": "https://images.unsplash.com/photo-1486286701208-1d58e9338013?q=80&w=900&auto=format&fit=crop",
        "release_date": date.today(),
        "status": "NOW_SHOWING",
    },
]


def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if db.query(Movie).count() > 0:
            print("Seed data already exists. Delete backend/movie_booking.db if you want to recreate sample data.")
            return

        movie_objects = []
        for item in MOVIES:
            movie = Movie(slug=unique_movie_slug(db, item["title"]), **item)
            db.add(movie)
            movie_objects.append(movie)

        cinema_1 = Cinema(name="PTIT Cinema", address="Km10 Nguyen Trai, Ha Dong", city="Ha Noi")
        cinema_2 = Cinema(name="Galaxy Nguyen Trai", address="456 Nguyen Trai, Thanh Xuan", city="Ha Noi")
        cinema_3 = Cinema(name="CGV Vincom", address="191 Ba Trieu, Hai Ba Trung", city="Ha Noi")
        db.add_all([cinema_1, cinema_2, cinema_3])
        db.flush()

        rooms = [
            Auditorium(cinema_id=cinema_1.id, name="Room A1", total_rows=7, seats_per_row=10),
            Auditorium(cinema_id=cinema_1.id, name="Room A2", total_rows=6, seats_per_row=9),
            Auditorium(cinema_id=cinema_2.id, name="Room B1", total_rows=7, seats_per_row=10),
            Auditorium(cinema_id=cinema_3.id, name="Room C1", total_rows=6, seats_per_row=8),
        ]
        db.add_all(rooms)
        db.flush()
        for room in rooms:
            generate_seats_for_auditorium(db, room)

        start_base = datetime.now().replace(hour=9, minute=0, second=0, microsecond=0) + timedelta(days=1)
        open_movies = [movie for movie in movie_objects if movie.status == "NOW_SHOWING"]
        for day in range(5):
            for index, movie in enumerate(open_movies):
                for slot, hour_offset in enumerate([0, 4, 8, 11]):
                    room = rooms[(index + slot + day) % len(rooms)]
                    db.add(
                        Showtime(
                            movie_id=movie.id,
                            auditorium_id=room.id,
                            start_time=start_base + timedelta(days=day, hours=hour_offset),
                            price=Decimal("85000") if slot < 2 else Decimal("105000"),
                            status="OPEN",
                        )
                    )

        db.commit()
        print("Seed data created: movies, cinemas, auditoriums, seats and showtimes.")
        print("No default login is required. Register any account on the website.")
        print("If you want admin access, choose role ADMIN when registering.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
