"""Tile naming shared by the detector, the meld parser and the scorer.

Detected tiles use the model's class names: ``"1m"``-``"9m"`` / ``p`` / ``s``,
``"0m"`` / ``"0p"`` / ``"0s"`` for red fives, romaji for honors, and ``"back"``
for a face-down tile. The scoring API uses suit names plus digit strings.
"""

from dataclasses import dataclass, field

BACK = "back"

# Order matters: it is the class order the ONNX model was trained with.
CLASS_NAMES = [
    "0m", "0p", "0s", "1m", "1p", "1s", "2m", "2p", "2s", "3m", "3p", "3s",
    "4m", "4p", "4s", "5m", "5p", "5s", "6m", "6p", "6s", "7m", "7p", "7s",
    "8m", "8p", "8s", "9m", "9p", "9s", "back", "chun", "haku", "hatsu",
    "nan", "pei", "shaa", "ton",
]

HONOR_DIGITS = {
    "ton": "1", "nan": "2", "shaa": "3", "pei": "4",
    "haku": "5", "hatsu": "6", "chun": "7",
}

SUIT_NAMES = {"m": "man", "p": "pin", "s": "sou", "z": "honors"}


@dataclass
class Detection:
    """One tile found in a photo. Coordinates are in the photo's pixels."""

    name: str
    confidence: float
    x_center: float
    y_center: float
    width: float
    height: float
    # What else the model saw in the same spot, as {class name: score}.
    alternatives: dict[str, float] = field(default_factory=dict)


def tile_face(name: str) -> str:
    """Tile identity with red fives treated as ordinary fives."""
    return "5" + name[1] if name[0] == "0" else name


def split_tile(name: str) -> tuple[str, str]:
    """Split a face-up tile into (digit, suit letter): "0p" -> ("0", "p"), "chun" -> ("7", "z")."""
    if name in HONOR_DIGITS:
        return HONOR_DIGITS[name], "z"
    return name[0], name[1]


def digit_value(digit: str) -> int:
    """Numeric value of a digit, counting a red five ("0") as 5."""
    return 5 if digit == "0" else int(digit)


def sort_digits(digits: str) -> str:
    """Sort digits by tile value, so a red five sits where a five belongs ("406" stays "406")."""
    return "".join(sorted(digits, key=lambda d: (digit_value(d), d)))


def group_by_suit(names: list[str]) -> dict[str, str]:
    """Collect face-up tiles into one digit string per suit letter."""
    suits = {"m": "", "p": "", "s": "", "z": ""}
    for name in names:
        if name == BACK:
            continue
        digit, suit = split_tile(name)
        suits[suit] += digit
    return {suit: sort_digits(digits) for suit, digits in suits.items()}
