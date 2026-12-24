import pytest

from app.melds import parse_melds


@pytest.mark.parametrize(
    "row, expected",
    [
        ("chun chun chun", ("pon", "honors", "777", True)),
        ("3s 1s 2s", ("chi", "sou", "123", True)),
        ("4m 0m 6m", ("chi", "man", "406", True)),
        ("5p 0p 5p", ("pon", "pin", "055", True)),
        ("5p 0p 5p 5p", ("kan", "pin", "0555", True)),
        ("back 9m 9m back", ("kan", "man", "9999", False)),
        ("back 5s 0s back", ("kan", "sou", "0555", False)),
        ("back back back back", ("kan", "honors", "5555", False)),
    ],
)
def test_single_meld(row, expected):
    [[meld]] = parse_melds(row.split())
    assert (meld["meld_type"], meld["suit"], meld["tiles"], meld["is_open"]) == expected


def test_several_melds_keep_their_order():
    [reading] = parse_melds("1m 2m 3m back ton ton back 7p 7p 7p".split())
    assert [m["meld_type"] for m in reading] == ["chi", "kan", "pon"]


def test_no_called_tiles():
    assert parse_melds([]) == [[]]


@pytest.mark.parametrize("row", ["1m 2m", "1m 2m 4m", "ton nan shaa", "1m 2p 3s", "back back 1m"])
def test_unreadable_row(row):
    assert parse_melds(row.split()) == []
