"""Sanma (three-player) hands: tell norths set aside as kita apart from the rest of the photo."""

from app.melds import parse_melds
from app.tiles import Detection

NORTH = "pei"
MAX_KITA = 4


def _count_melds(names: list[str]) -> int:
    readings = parse_melds(names)
    # Unreadable rows are repaired later; three or four tiles each is close enough here.
    return len(readings[0]) if readings else len(names) // 3


def separate_kita(
    closed: list[Detection], called: list[Detection]
) -> tuple[list[Detection], list[Detection], int]:
    """Return the concealed tiles and the called tiles without any kita, and the kita count.

    Norths beside the melds are nearly always kita. The exception is a called pon or
    kan of norths, which shows as three concealed tiles fewer than there would be.
    """
    norths = [d for d in called if d.name == NORTH]
    others = [d for d in called if d.name != NORTH]
    # A complete hand is 14 tiles with each meld standing for three of them.
    expected = 14 - 3 * _count_melds([d.name for d in others])
    if len(norths) >= 3 and len(closed) == expected - 3:
        return closed, called, 0

    kita = len(norths)
    # Kita lined up with the concealed hand make it too long.
    surplus = min(len(closed) - expected, MAX_KITA - kita)
    kept = []
    for tile in closed:
        if tile.name == NORTH and surplus > 0:
            surplus -= 1
            kita += 1
        else:
            kept.append(tile)
    return kept, others, min(kita, MAX_KITA)
