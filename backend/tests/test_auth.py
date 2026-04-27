def test_register_login_and_me(client):
    register_response = client.post(
        "/api/auth/register",
        json={"email": "newuser@example.com", "full_name": "New User", "password": "secret123"},
    )
    assert register_response.status_code == 201
    assert register_response.json()["email"] == "newuser@example.com"

    login_response = client.post(
        "/api/auth/login",
        json={"email": "newuser@example.com", "password": "secret123"},
    )
    assert login_response.status_code == 200
    token = login_response.json()["access_token"]

    me_response = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_response.status_code == 200
    assert me_response.json()["role"] == "CUSTOMER"
