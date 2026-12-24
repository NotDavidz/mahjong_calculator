"""Split the row of called tiles into melds."""

from app.tiles import BACK, SUIT_NAMES, digit_value, sort_digits, split_tile


def _face(name: str) -> str:
    """Tile identity with red fives treated as ordinary fives."""
    return "5" + name[1] if name[0] == "0" else name


def _is_set(names: list[str]) -> bool:
    return BACK not in names and len({_face(n) for n in names}) == 1


def _is_run(names: list[str]) -> bool:
    if BACK in names:
        return False
    digits, suits = zip(*(split_tile(n) for n in names))
    if len(set(suits)) != 1 or suits[0] == "z":
        return False
    low, mid, high = sorted(digit_value(d) for d in digits)
    return low + 1 == mid and mid + 1 == high


def _is_closed_kan(names: list[str]) -> bool:
    """Two face-down tiles around a pair. A blank white dragon can itself read as "back"."""
    first, *inner, last = names
    return first == last == BACK and (inner == [BACK, BACK] or _is_set(inner))


def _to_meld(meld_type: str, names: list[str], is_open: bool) -> dict:
    visible = [n for n in names if n != BACK] or ["haku", "haku"]
    pairs = [split_tile(n) for n in visible]
    digits = "".join(digit for digit, _ in pairs)
    suit = pairs[0][1]
    if len(names) == 4 and len(digits) < 4:
        # Fill in a closed kan's hidden tiles with ordinary (non-red) copies.
        digits += str(digit_value(digits[0])) * (4 - len(digits))
    return {
        "meld_type": meld_type,
        "suit": SUIT_NAMES[suit],
        "tiles": sort_digits(digits),
        "is_open": is_open,
    }


def parse_melds(names: list[str]) -> list[list[dict]]:
    """Return every way to read a left-to-right row of tiles as consecutive melds.

    An empty list means the row could not be read; an empty row has one reading
    with no melds.
    """
    if not names:
        return [[]]

    candidates = []
    if len(names) >= 4:
        four = names[:4]
        if _is_closed_kan(four):
            candidates.append(_to_meld("kan", four, is_open=False))
        elif _is_set(four):
            candidates.append(_to_meld("kan", four, is_open=True))
    if len(names) >= 3:
        three = names[:3]
        if _is_set(three):
            candidates.append(_to_meld("pon", three, is_open=True))
        elif _is_run(three):
            candidates.append(_to_meld("chi", three, is_open=True))

    readings = []
    for meld in candidates:
        size = 4 if meld["meld_type"] == "kan" else 3
        readings += [[meld, *rest] for rest in parse_melds(names[size:])]
    return readings
