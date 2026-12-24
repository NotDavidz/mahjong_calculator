import pytest

from app.meld_repair import repair_melds
from app.melds import parse_melds
from app.tiles import Detection

# Concealed tiles for a hand with one, two or three melds.
CLOSED = {1: "2m 3m 4m 3p 4p 5p 6s 7s 8s 8p 8p".split(), 2: "2m 3m 4m 3p 4p 5p 8p 8p".split(), 3: "2m 3m 4m 8p 8p".split()}


def lay_out(text, alternatives=None):
    """Tiles 30 wide in a row; "|" leaves a gap between melds."""
    row, x = [], 0
    for name in text.split():
        if name == "|":
            x += 15
            continue
        row.append(Detection(name, 0.9, x, 0, 30, 40, alternatives={name: 0.9}))
        x += 31
    for index, extra in (alternatives or {}).items():
        row[index].alternatives.update(extra)
    return row


def summary(melds):
    return [(m["meld_type"], m["suit"], m["tiles"], m.get("needs_review", False)) for m in melds]


@pytest.mark.parametrize(
    "row, count, expected",
    [
        # One bad tile no longer spoils its neighbours.
        ("chun chun hatsu | 1m 2m 3m", 2, [("pon", "honors", "777", True), ("chi", "man", "123", False)]),
        ("1m 2m 3m | 7s 7s 9s | 5p 0p 5p", 3,
         [("chi", "man", "123", False), ("pon", "sou", "777", True), ("pon", "pin", "055", False)]),
        ("4s 9p 6s", 1, [("chi", "sou", "456", True)]),
        # A misread tile in a closed or open kan.
        ("back 9m 9m haku", 1, [("kan", "man", "9999", True)]),
        ("2s 2s 3s 2s", 1, [("kan", "sou", "2222", True)]),
        # A tile that was not detected at all.
        ("ton ton | 1m 2m 3m", 2, [("pon", "honors", "111", True), ("chi", "man", "123", False)]),
        ("4p 6p | 9s 9s 9s", 2, [("chi", "pin", "456", True), ("pon", "sou", "999", False)]),
    ],
)
def test_repairs_one_mistake_per_meld(row, count, expected):
    assert parse_melds([n for n in row.split() if n != "|"]) == []
    melds, ignored = repair_melds(lay_out(row), CLOSED[count])
    assert (summary(melds), ignored) == (expected, [])


def test_stray_detection_is_left_out():
    melds, ignored = repair_melds(lay_out("1m 2m 3m | pei | 9s 9s 9s"), CLOSED[2])
    assert summary(melds) == [("chi", "man", "123", False), ("pon", "sou", "999", False)]
    assert ignored == ["pei"]


def test_second_guess_of_the_model_decides():
    # 3m 4m plus an unknown tile could be 234 or 345.
    row = "3m 4m pei"
    low, _ = repair_melds(lay_out(row, {2: {"2m": 0.4}}), CLOSED[1])
    high, _ = repair_melds(lay_out(row, {2: {"5m": 0.4}}), CLOSED[1])
    assert (low[0]["tiles"], high[0]["tiles"]) == ("234", "345")


def test_never_uses_a_fifth_copy():
    closed = "8p 8p 1s 1s 1s 5m 6m 7m 2p 3p 4p".split()
    # A pon of 1s would need six of them, so this has to be the run.
    melds, _ = repair_melds(lay_out("1s 1s 2s"), closed)
    assert summary(melds) == [("chi", "sou", "123", True)]


def test_unrelated_tiles_are_not_forced_into_melds():
    assert repair_melds(lay_out("1m 5p 9s"), CLOSED[1]) == ([], ["1m", "5p", "9s"])


def test_empty_row():
    assert repair_melds([], CLOSED[1]) == ([], [])


@pytest.mark.parametrize("position", range(9))
@pytest.mark.parametrize("wrong", ["pei", "9p", "2s", "back"])
def test_other_melds_survive_any_single_misread(position, wrong):
    names = "chun chun chun 4m 5m 6m 7s 7s 7s".split()
    names[position] = wrong
    text = " ".join(names[:3]) + " | " + " ".join(names[3:6]) + " | " + " ".join(names[6:])
    melds, _ = repair_melds(lay_out(text), CLOSED[3])
    expected = [("pon", "honors", "777"), ("chi", "man", "456"), ("pon", "sou", "777")]
    actual = [(m["meld_type"], m["suit"], m["tiles"]) for m in melds]
    damaged = position // 3
    assert len(actual) == 3
    assert [m for i, m in enumerate(actual) if i != damaged] == [
        m for i, m in enumerate(expected) if i != damaged
    ]
    if damaged != 1:  # A run missing one tile can have more than one answer.
        assert actual[damaged] == expected[damaged]
    assert melds[damaged]["needs_review"]
