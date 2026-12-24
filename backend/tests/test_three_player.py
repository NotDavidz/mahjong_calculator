import pytest

from app.kita import separate_kita
from app.schemas import HandRequest
from app.scoring import score_hand
from app.tiles import Detection

# 999m 234p 456p 678s 22s, waiting on 2s.
HAND = dict(
    closed_man="999", closed_pin="234456", closed_sou="22678",
    win_tile_value="2", win_tile_suit="sou", seat_wind="south", players=3, full_tile_set=False,
)


def score(**fields):
    return score_hand(HandRequest(**{**HAND, **fields}))


def yaku_of(result):
    return {y["name"]: y["han"] for y in result["yaku"]}


def row(*names):
    return [
        Detection(name=n, confidence=0.9, x_center=i * 30, y_center=0, width=30, height=40)
        for i, n in enumerate(names)
    ]


def test_each_kita_is_one_han():
    plain, kita = score(is_riichi=True), score(is_riichi=True, kita=2)
    assert kita["han"] == plain["han"] + 2
    assert yaku_of(kita)["Kita"] == 2
    assert kita["points"] > plain["points"]


def test_kita_can_also_be_dora():
    yaku = yaku_of(score(is_riichi=True, kita=2, dora_indicators=["3z"], ura_dora_indicators=["3z"]))
    assert (yaku["Kita"], yaku["Dora"], yaku["Ura Dora"]) == (2, 2, 2)


def test_kita_is_not_a_yaku():
    assert score(kita=3)["message"] == "no_yaku"


def test_kita_adds_nothing_to_a_yakuman():
    result = score(
        closed_man="", closed_pin="", closed_sou="", closed_honors="11122255566677",
        win_tile_value="7", win_tile_suit="honors", kita=1,
    )
    assert result["points"] % 32000 == 0
    assert "Kita" not in yaku_of(result)


def test_man_indicators_skip_the_missing_tiles():
    assert yaku_of(score(is_riichi=True, dora_indicators=["1m"]))["Dora"] == 3


def test_honba_is_paid_by_two_players():
    base = score(is_riichi=True)["points"]
    assert score(is_riichi=True, honba=2)["points"] == base + 400


@pytest.mark.parametrize(
    "fields, message",
    [
        (dict(closed_man="555"), "not_in_sanma"),
        (
            dict(melds=[dict(meld_type="chi", suit="pin", tiles="234", is_open=True)]),
            "not_in_sanma",
        ),
        (dict(closed_man="", closed_honors="444", kita=2), "too_many_copies"),
    ],
)
def test_impossible_hands(fields, message):
    assert score(**fields)["message"] == message


def test_three_players_with_the_full_tile_set():
    """Ordinary rules, except that only two players pay for honba."""
    full = dict(full_tile_set=True, is_riichi=True)
    base = score(**full)
    assert score(**full, honba=1)["points"] == base["points"] + 200
    assert score(**full, kita=2)["han"] == base["han"]
    assert "Dora" not in yaku_of(score(**full, dora_indicators=["1m"]))
    chi = dict(meld_type="chi", suit="man", tiles="234", is_open=True)
    assert score(full_tile_set=True, closed_man="234", closed_honors="555", closed_pin="234",
                 closed_sou="22678", melds=[chi])["status"] == "success"


@pytest.mark.parametrize(
    "closed, called, expected",
    [
        # Kita on their own, and beside a meld.
        (14, ["pei"], (14, [], 1)),
        (11, ["chun"] * 3 + ["pei"] * 2, (11, ["chun"] * 3, 2)),
        (14, ["pei"] * 3, (14, [], 3)),
        # Three concealed tiles short: the norths are a called pon or kan.
        (11, ["pei"] * 3, (11, ["pei"] * 3, 0)),
        (8, ["chun"] * 3 + ["pei"] * 4, (8, ["chun"] * 3 + ["pei"] * 4, 0)),
    ],
)
def test_kita_beside_the_melds(closed, called, expected):
    top, bottom, kita = separate_kita(row(*["1p"] * closed), row(*called))
    assert (len(top), [d.name for d in bottom], kita) == expected


def test_kita_in_line_with_the_hand():
    top, _, kita = separate_kita(row(*["1p"] * 14, "pei", "pei"), [])
    assert (len(top), kita) == (14, 2)
    # A pair of norths that belongs to the hand stays there.
    top, _, kita = separate_kita(row(*["1p"] * 12, "pei", "pei"), [])
    assert (len(top), kita) == (14, 0)
