import cv2
import numpy as np
from fastapi.testclient import TestClient

from app.detector import split_rows
from app.main import app
from app.tiles import Detection

client = TestClient(app)


def upload(contents):
    return client.post("/analyze-image", files={"file": ("hand.jpg", contents, "image/jpeg")})


def tile(name, x, y):
    return Detection(name=name, confidence=0.9, x_center=x, y_center=y, width=30, height=40)


def test_health():
    assert client.get("/health").json() == {"status": "ok"}


def test_upload_that_is_not_an_image():
    assert upload(b"nope").status_code == 400
    assert upload(b"").status_code == 400


def test_image_without_tiles():
    _, jpg = cv2.imencode(".jpg", np.zeros((200, 200, 3), np.uint8))
    response = upload(jpg.tobytes())
    assert response.status_code == 400
    assert response.json()["detail"] == "No tiles detected."


def test_bad_request_is_rejected():
    assert client.post("/calculate", json={"win_tile_value": "x", "win_tile_suit": "man"}).status_code == 422


def test_split_rows_orders_left_to_right():
    top, bottom, split_y = split_rows([tile("2m", 50, 12), tile("chun", 10, 100), tile("1m", 10, 10)])
    assert [d.name for d in top] == ["1m", "2m"]
    assert [d.name for d in bottom] == ["chun"]
    assert split_y == 56


def test_slightly_uneven_tiles_are_one_row():
    top, bottom, split_y = split_rows([tile("1m", 10, 10), tile("2m", 50, 25)])
    assert len(top) == 2 and bottom == [] and split_y is None
