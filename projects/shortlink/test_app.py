from fastapi.testclient import TestClient

from app import create_app


def test_shorten_follow_stats(tmp_path):
    client = TestClient(create_app(tmp_path / "t.db"))
    made = client.post("/links", json={"url": "https://example.com/page"})
    assert made.status_code == 201
    code = made.json()["code"]
    response = client.get(f"/{code}", follow_redirects=False)
    assert response.status_code == 307
    assert response.headers["location"] == "https://example.com/page"
    assert client.get(f"/links/{code}").json()["clicks"] == 1


def test_errors(tmp_path):
    client = TestClient(create_app(tmp_path / "t.db"))
    assert client.post("/links", json={"url": "javascript:alert(1)"}).status_code == 422
    assert client.get("/nothing").status_code == 404
    assert client.get("/links/nothing").status_code == 404
