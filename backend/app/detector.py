"""Find tiles in a photo with the YOLO ONNX model and sort them into rows."""

import logging
from pathlib import Path

import cv2
import numpy as np
import onnxruntime as ort

from app.tiles import CLASS_NAMES, Detection

logger = logging.getLogger("mahjong-api")

MODEL_PATH = Path(__file__).with_name("best.onnx")
INPUT_SIZE = 640
CONFIDENCE_THRESHOLD = 0.30
NMS_IOU_THRESHOLD = 0.5
# Weaker readings are not detections, but they help repair a misread meld.
ALTERNATIVE_THRESHOLD = 0.02
# Rows count as separate when the gap between them exceeds this share of a tile's height.
ROW_GAP_RATIO = 0.75


def _load_session() -> ort.InferenceSession:
    # A single thread avoids CPU throttling on small hosts such as Render.
    options = ort.SessionOptions()
    options.intra_op_num_threads = 1
    options.inter_op_num_threads = 1
    options.execution_mode = ort.ExecutionMode.ORT_SEQUENTIAL
    return ort.InferenceSession(str(MODEL_PATH), sess_options=options)


_session = _load_session()
_input_name = _session.get_inputs()[0].name


def _letterbox(img: np.ndarray) -> tuple[np.ndarray, float, float, float]:
    """Fit the image into a square, keeping its aspect ratio and padding with grey."""
    height, width = img.shape[:2]
    ratio = min(INPUT_SIZE / height, INPUT_SIZE / width)
    new_width, new_height = round(width * ratio), round(height * ratio)
    pad_x = (INPUT_SIZE - new_width) / 2
    pad_y = (INPUT_SIZE - new_height) / 2

    if (width, height) != (new_width, new_height):
        img = cv2.resize(img, (new_width, new_height), interpolation=cv2.INTER_LINEAR)

    img = cv2.copyMakeBorder(
        img,
        round(pad_y - 0.1), round(pad_y + 0.1),
        round(pad_x - 0.1), round(pad_x + 0.1),
        cv2.BORDER_CONSTANT,
        value=(114, 114, 114),
    )
    return img, ratio, pad_x, pad_y


def _alternatives(corner_box: np.ndarray, all_boxes: np.ndarray, all_scores: np.ndarray) -> dict[str, float]:
    """Best score per class among every candidate box covering the same spot."""
    top_left = np.maximum(corner_box[:2], all_boxes[:, :2])
    bottom_right = np.minimum(corner_box[:2] + corner_box[2:], all_boxes[:, :2] + all_boxes[:, 2:])
    overlap = np.clip(bottom_right - top_left, 0, None).prod(axis=1)
    union = corner_box[2:].prod() + all_boxes[:, 2:].prod(axis=1) - overlap
    best = all_scores[overlap > union * NMS_IOU_THRESHOLD].max(axis=0)
    return {CLASS_NAMES[i]: float(best[i]) for i in np.flatnonzero(best > ALTERNATIVE_THRESHOLD)}


def detect_tiles(img: np.ndarray) -> list[Detection]:
    """Detect tiles in a BGR image. Coordinates are in the original image's pixels."""
    padded, ratio, pad_x, pad_y = _letterbox(cv2.cvtColor(img, cv2.COLOR_BGR2RGB))
    blob = np.transpose(padded.astype(np.float32) / 255.0, (2, 0, 1))[np.newaxis]

    # Model output is (1, 4 box values + 38 classes, 8400 candidates).
    predictions = _session.run(None, {_input_name: blob})[0][0].T
    scores = predictions[:, 4:].max(axis=1)
    keep = scores > CONFIDENCE_THRESHOLD
    boxes, scores = predictions[keep, :4], scores[keep]
    class_ids = predictions[keep, 4:].argmax(axis=1)
    if len(boxes) == 0:
        return []

    corner_boxes = np.column_stack([boxes[:, :2] - boxes[:, 2:] / 2, boxes[:, 2:]])
    # Compare boxes across classes: two tiles cannot share one spot, so overlapping
    # boxes are the same tile and only the most confident reading is kept.
    kept = cv2.dnn.NMSBoxes(
        corner_boxes.tolist(), scores.tolist(), CONFIDENCE_THRESHOLD, NMS_IOU_THRESHOLD
    )

    all_boxes = np.column_stack(
        [predictions[:, :2] - predictions[:, 2:4] / 2, predictions[:, 2:4]]
    )
    detections = [
        Detection(
            name=CLASS_NAMES[class_ids[i]],
            confidence=float(scores[i]),
            x_center=float((boxes[i, 0] - pad_x) / ratio),
            y_center=float((boxes[i, 1] - pad_y) / ratio),
            width=float(boxes[i, 2] / ratio),
            height=float(boxes[i, 3] / ratio),
            alternatives=_alternatives(corner_boxes[i], all_boxes, predictions[:, 4:]),
        )
        for i in np.array(kept).flatten()
    ]
    logger.info("Detected: %s", [f"{d.name}@{d.confidence:.2f}" for d in detections])
    return detections


def split_rows(
    detections: list[Detection],
) -> tuple[list[Detection], list[Detection], float | None]:
    """Split tiles into (top row, bottom row, dividing y) at the largest vertical gap.

    Each row is ordered left to right. With only one row, the bottom row is empty
    and the dividing y is None.
    """
    by_y = sorted(detections, key=lambda d: d.y_center)
    top, bottom, split_y = by_y, [], None

    if len(by_y) >= 2:
        gaps = [b.y_center - a.y_center for a, b in zip(by_y, by_y[1:])]
        index = int(np.argmax(gaps))
        mean_height = sum(d.height for d in by_y) / len(by_y)
        if gaps[index] >= mean_height * ROW_GAP_RATIO:
            top, bottom = by_y[: index + 1], by_y[index + 1 :]
            split_y = (top[-1].y_center + bottom[0].y_center) / 2

    def left_to_right(row: list[Detection]) -> list[Detection]:
        return sorted(row, key=lambda d: d.x_center)

    return left_to_right(top), left_to_right(bottom), split_y
