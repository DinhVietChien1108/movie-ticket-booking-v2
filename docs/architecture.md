# Architecture

## Overview

CineBook is a fullstack movie ticket booking application.

- Frontend: React + Vite + TypeScript
- Backend: FastAPI + SQLAlchemy
- Database: SQLite by default, PostgreSQL-compatible structure
- Auth: JWT bearer token with role-based access control
- API docs: Swagger at `/docs`
- Tests: Pytest API tests

## Main modules

### Auth

Customers can register and login. The backend returns a JWT access token. Protected routes use the `Authorization: Bearer <token>` header.

### Movies

Public APIs expose movie listing, movie detail and showtimes.

### Showtimes and seats

Each showtime belongs to a movie and an auditorium. Each auditorium has generated seats. The seat map endpoint marks seats as booked if a confirmed or pending booking already contains that seat.

### Bookings

A customer can select seats and create a booking. The backend prevents double booking by checking active bookings for the same showtime and seats.

### Admin

Admin users can create movies, cinemas, auditoriums and showtimes. Admins can also view all bookings.

## Database entities

- users
- movies
- cinemas
- auditoriums
- seats
- showtimes
- bookings
- booking_seats

## Business rules

- A seat must belong to the showtime auditorium.
- Duplicate seat IDs are not allowed in a booking request.
- A seat cannot be booked twice for the same showtime while existing booking status is `PENDING` or `CONFIRMED`.
- Customers can only view and cancel their own bookings.
- Admins can view all bookings.
