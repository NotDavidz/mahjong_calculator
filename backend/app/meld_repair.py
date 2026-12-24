"""Fallback for a row of called tiles that ``parse_melds`` cannot read.

One misread, missed or invented tile makes the strict reading fail for the whole
row. This finds the cheapest set of melds that explains the row while allowing at
most one such mistake per meld, and marks every meld it had to guess at.
"""

from collections import Counter
from functools import cache
from itertools import permutations
from statistics import median

from app.melds import make_meld
from app.tiles import BACK, HONOR_DIGITS, Detection, tile_face

# Costs are relative to one unexplained misread tile, which costs 1.
MISSED_TILE = 1.2
IGNORED_TILE = 1.5
# How much of a misread's cost is waived when the model also saw the right tile.
ALTERNATIVE_DISCOUNT = 0.6
# A gap as wide as a tile inside a meld suggests it is really two melds.
GAP_WEIGHT = 0.6
# Hand-wide checks: 14 tiles in total, and no more than four of any tile.
WRONG_MELD_COUNT = 0.8
EXTRA_COPY = 2.0
# Breaks ties: a set needs two matching tiles, a run only two nearby ones.
RUN = 0.1
# Open kans are rare; without this, a stray tile beside a pon would read as one.
OPEN_KAN = 0.3

BEAM_WIDTH = 30

FACES = [f"{n}{suit}" for suit in "mps" for n in range(1, 10)] + list(HONOR_DIGITS)
RUNS = [[f"{n + i}{suit}" for i in range(3)] for suit in "mps" for n in range(1, 8)]

# (meld type, tiles as laid out, is_open, cost of preferring this shape)
SHAPES = (
    [("pon", [face] * 3, True, 0.0) for face in FACES]
    + [("chi", list(order), True, RUN) for run in RUNS for order in permutations(run)]
    + [("kan", [face] * 4, True, OPEN_KAN) for face in FACES]
    + [("kan", [BACK, face, face, BACK], False, 0.0) for face in FACES]
)


def _mismatch_cost(tile: Detection, face: str) -> float:
    if tile_face(tile.name) == face:
        return 0.0
    support = max(
        (score for name, score in tile.alternatives.items() if tile_face(name) == face), default=0.0
    )
    return 1.0 - ALTERNATIVE_DISCOUNT * min(1.0, support / tile.confidence)


def _gap_cost(tiles: list[Detection], tile_size: float) -> float:
    """Penalty for holes between neighbouring tiles of one meld."""
    cost = 0.0
    for left, right in zip(tiles, tiles[1:]):
        gap = (right.x_center - right.width / 2) - (left.x_center + left.width / 2)
        cost += GAP_WEIGHT * min(1.0, max(0.0, gap / tile_size))
    return cost


def _read_as_meld(tiles: list[Detection]) -> list[tuple[float, dict]]:
    """Every meld these neighbouring tiles could be, with at most one mistake."""
    found = []
    for meld_type, layout, is_open, shape_cost in SHAPES:
        if len(layout) == len(tiles):
            costs = [_mismatch_cost(tile, face) for tile, face in zip(tiles, layout)]
            misread = sum(cost > 0 for cost in costs)
            if misread > 1:
                continue
            cost = sum(costs)
            # Keep the detected name where it fits, so red fives survive.
            names = [tile.name if c == 0 else face for tile, face, c in zip(tiles, layout, costs)]
        elif len(layout) == len(tiles) + 1:
            # One tile was not detected: the rest must match exactly.
            hole = next(
                (
                    i
                    for i in range(len(layout))
                    if all(
                        tile_face(tile.name) == face
                        for tile, face in zip(tiles, layout[:i] + layout[i + 1 :])
                    )
                ),
                None,
            )
            # Three of a kind is a pon, not a kan with a tile missing.
            if hole is None or (meld_type == "kan" and is_open):
                continue
            misread, cost = 1, MISSED_TILE
            names = [tile.name for tile in tiles]
            names.insert(hole, layout[hole])
        else:
            continue

        meld = make_meld(meld_type, names, is_open)
        if misread:
            meld["needs_review"] = True
        found.append((cost + shape_cost, meld))
    return found


def _tile_counts(meld: dict) -> Counter:
    return Counter((meld["suit"], "5" if digit == "0" else digit) for digit in meld["tiles"])


def repair_melds(row: list[Detection], closed_hand: list[str]) -> tuple[list[dict], list[str]]:
    """Best guess at the melds in a left-to-right row, and the names of tiles left out."""
    if not row:
        return [], []
    tile_size = median(min(tile.width, tile.height) for tile in row)

    @cache
    def best_from(start: int) -> list[tuple[float, list[dict], list[str]]]:
        """Cheapest readings of the row from `start` on, as (cost, melds, ignored tiles)."""
        if start == len(row):
            return [(0.0, [], [])]
        readings = [
            (IGNORED_TILE + cost, melds, [row[start].name, *ignored])
            for cost, melds, ignored in best_from(start + 1)
        ]
        for size in (2, 3, 4):
            tiles = row[start : start + size]
            if len(tiles) < size:
                break
            gap_cost = _gap_cost(tiles, tile_size)
            for meld_cost, meld in _read_as_meld(tiles):
                readings += [
                    (meld_cost + gap_cost + cost, [meld, *melds], ignored)
                    for cost, melds, ignored in best_from(start + size)
                ]
        return sorted(readings, key=lambda reading: reading[0])[:BEAM_WIDTH]

    closed_counts = Counter()
    for name in closed_hand:
        if name != BACK:
            single = make_meld("pon", [name], True)
            closed_counts += _tile_counts(single)
    # A complete hand is 14 tiles with each meld standing for three of them.
    expected = (14 - len(closed_hand)) // 3 if len(closed_hand) % 3 == 2 else None

    def total_cost(reading: tuple[float, list[dict], list[str]]) -> float:
        cost, melds, _ = reading
        if expected is not None:
            cost += WRONG_MELD_COUNT * abs(len(melds) - expected)
        counts = sum((_tile_counts(meld) for meld in melds), closed_counts)
        return cost + EXTRA_COPY * sum(max(0, count - 4) for count in counts.values())

    _, melds, ignored = min(best_from(0), key=total_cost)
    return melds, ignored
