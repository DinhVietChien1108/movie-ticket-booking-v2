import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import Base, engine
from . import models  # noqa: F401
from .routers import admin, auth, bookings, cinemas, movies, showtimes

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Dat Ve Xem Film API",
    description="Backend API cho website dat ve xem film: tai khoan, phim, rap, suat chieu, ghe, booking va admin CRUD.",
    version="2.0.0",
)

frontend_origin = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
allow_origins = [origin.strip() for origin in frontend_origin.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api")
app.include_router(movies.router, prefix="/api")
app.include_router(cinemas.router, prefix="/api")
app.include_router(showtimes.router, prefix="/api")
app.include_router(bookings.router, prefix="/api")
app.include_router(admin.router, prefix="/api")


@app.get("/health", tags=["health"])
def health_check():
    return {"status": "ok", "message": "Dat Ve Xem Film API is running"}
