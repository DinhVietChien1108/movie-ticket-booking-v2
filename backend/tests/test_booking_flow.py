def auth_headers(client):
    client.post(
        "/api/auth/register",
        json={"email": "buyer@example.com", "full_name": "Buyer", "password": "secret123"},
    )
    response = client.post(
        "/api/auth/login",
        json={"email": "buyer@example.com", "password": "secret123"},
    )
    token = response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_booking_flow_and_double_booking_prevention(client):
    headers = auth_headers(client)

    movies = client.get("/api/movies").json()
    assert len(movies) == 1

    showtimes = client.get(f"/api/movies/{movies[0]['id']}/showtimes").json()
    assert len(showtimes) == 1
    showtime_id = showtimes[0]["id"]

    seats = client.get(f"/api/showtimes/{showtime_id}/seats").json()
    selected_ids = [seats[0]["id"], seats[1]["id"]]

    booking_response = client.post(
        "/api/bookings",
        headers=headers,
        json={"showtime_id": showtime_id, "seat_ids": selected_ids},
    )
    assert booking_response.status_code == 201
    body = booking_response.json()
    assert body["status"] == "CONFIRMED"
    assert len(body["seats"]) == 2

    conflict_response = client.post(
        "/api/bookings",
        headers=headers,
        json={"showtime_id": showtime_id, "seat_ids": selected_ids},
    )
    assert conflict_response.status_code == 409

    my_bookings = client.get("/api/bookings/me", headers=headers)
    assert my_bookings.status_code == 200
    assert len(my_bookings.json()) == 1
