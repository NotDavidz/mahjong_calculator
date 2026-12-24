"""HTTP API: scan a photo of a hand, and score a hand."""

import logging
import sys
from pathlib import Path

# Lets both `uvicorn app.main:app` (from backend/) and `uvicorn main:app`
# (from backend/app/) find the `app` package.
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import cv2
import numpy as np
from fastapi import FastAPI, File, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from app.detector import detect_tiles, split_rows
from app.kita import separate_kita
from app.meld_repair import repair_melds
from app.melds import parse_melds
from app.schemas import HandRequest
from app.scoring import score_hand
from app.tiles import group_by_suit

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s",
)
logger = logging.getLogger("mahjong-api")

app = FastAPI(title="Mahjong Point Calculator API")
# The API is public and uses no cookies, so any origin may call it.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    """Cheap endpoint clients can call to wake a sleeping server."""
    return {"status": "ok"}


@app.post("/calculate")
def calculate(req: HandRequest):
    try:
        return score_hand(req)
    except Exception:
        logger.exception("Unhandled error in /calculate")
        return {"status": "error", "message": "invalid_hand"}


# A plain function, so FastAPI runs the slow inference off the event loop.
@app.post("/analyze-image")
def analyze_image(file: UploadFile = File(...), sanma: bool = Query(False)):
    contents = file.file.read()
    img = cv2.imdecode(np.frombuffer(contents, np.uint8), cv2.IMREAD_COLOR) if contents else None
    if img is None:
        raise HTTPException(status_code=400, detail="Could not decode uploaded image.")

    try:
        detections = detect_tiles(img)
        top_row, bottom_row, split_y = split_rows(detections)
        kita = 0
        if sanma:
            top_row, bottom_row, kita = separate_kita(top_row, bottom_row)
        closed_hand = [d.name for d in top_row]
        called_tiles = [d.name for d in bottom_row]
        meld_options = parse_melds(called_tiles)
        unread_tiles = []
        if not meld_options:
            repaired, unread_tiles = repair_melds(bottom_row, closed_hand)
            meld_options = [repaired] if repaired else []
            logger.info("Repaired melds: %s | Unread: %s", repaired, unread_tiles)
    except Exception:
        logger.exception("Unhandled error in /analyze-image")
        raise HTTPException(status_code=500, detail="Internal image processing error.")

    if not detections:
        raise HTTPException(status_code=400, detail="No tiles detected.")

    logger.info("Closed hand: %s | Called tiles: %s", closed_hand, called_tiles)
    return {
        "status": "success",
        "closed_hand_raw": closed_hand,
        "closed_hand_parsed": group_by_suit(closed_hand),
        "bottom_row_raw": called_tiles,
        "meld_options": meld_options,
        # Called tiles that fit no meld. Guessed melds are marked "needs_review".
        "unread_tiles": unread_tiles,
        "kita": kita,
        "requires_user_disambiguation": len(meld_options) > 1,
        "debug_y_axis_split": split_y,
        "debug_raw_detections": [
            {
                "name": d.name,
                "confidence": round(d.confidence, 3),
                "x": round(d.x_center, 1),
                "y": round(d.y_center, 1),
                "width": round(d.width, 1),
                "height": round(d.height, 1),
            }
            for d in detections
        ],
    }
