# Movie Ticket Booking

A cinema booking app with a React and TypeScript seat map, a FastAPI backend and a SQLite database managed through SQLAlchemy. The API checks each seat against the selected screening before it creates a booking.

## Explore the booking flow

| Step | Request | What to inspect |
| --- | --- | --- |
| Find a film | `GET /api/movies?status=NOW_SHOWING` | A movie ID to use in the next request |
| Pick a session | `GET /api/movies/{movie_id}/showtimes` | Cinema, room and starting time |
| Check the room | `GET /api/showtimes/{showtime_id}/seats` | Available seat IDs for that room |
| Reserve seats | `POST /api/bookings` | Submit `showtime_id` and `seat_ids` while signed in |
| Review or cancel | `GET /api/bookings/me`, `PATCH /api/bookings/{booking_id}/cancel` | Booking history and status before the session starts |

Try submitting the same reservation twice. The second request should return **409 Conflict**. A repeated seat ID within one request or a seat from a different room produces **400 Bad Request**. See [the booking handler](backend/app/routers/bookings.py) for the validation order.

## Start the API

Use Python 3.12 and a fresh virtual environment. Run from the repository root in a POSIX shell.

```sh
cd backend
python -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
python -m app.seed
python -m uvicorn app.main:app --reload
```

Open [Swagger UI](http://localhost:8000/docs) or check [API health](http://localhost:8000/health). On an empty database, [the seed script](backend/app/seed.py) creates 10 movies and 160 screenings across three cinemas over five days. It skips a database that already contains films.

## Start the frontend

Use Node.js 24 and npm in another terminal. The checked-in lockfile contains registry URLs specific to the original environment. For a public npm installation, the following step rewrites only those download URLs in your local lockfile and keeps the pinned versions and integrity hashes.

```sh
cd frontend
node - <<'JS'
const fs = require('node:fs')
const lock = require('./package-lock.json')
for (const pkg of Object.values(lock.packages)) {
  if (pkg.resolved?.includes('/npm-public/')) {
    pkg.resolved = 'https://registry.npmjs.org/' + pkg.resolved.split('/npm-public/').pop()
  }
}
fs.writeFileSync('package-lock.json', JSON.stringify(lock, null, 2) + '\n')
JS
npm ci --ignore-scripts
npm run dev
```

Open [localhost:5173](http://localhost:5173). If you change ports, set `VITE_API_BASE_URL` for the frontend and `FRONTEND_ORIGIN` for the API. The backend reads `DATABASE_URL` and defaults to a local SQLite file.

## Verification and scope

- Run `python -m pytest -q` in the activated backend environment and `npm run build` in the frontend.
- Try [HTTP requests](api-tests/requests.http) or import the [Postman collection](api-tests/movie-ticket-booking.postman_collection.json).
- Review the [architecture notes](docs/architecture.md) for the data model. Payment and QR flows are simulations. Keep sample accounts local and configure your own `JWT_SECRET_KEY` and `ADMIN_REGISTER_CODE` before sharing an instance.
