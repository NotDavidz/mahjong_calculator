import re
from pathlib import Path

import pytest
from mahjong.hand_calculating.yaku_config import YakuConfig

from app.schemas import HandRequest
from app.scoring import score_hand

# 222m 34m + pair and runs: an all-simples hand waiting on 2m.
SIMPLES = dict(
    closed_man="22234", closed_pin="234345", closed_sou="678",
    win_tile_value="2", win_tile_suit="man",
)


def score(**fields):
    return score_hand(HandRequest(**fields))


def yaku_of(result):
    return {y["name"]: y["han"] for y in result["yaku"]}


def test_non_dealer_tsumo_splits_honba():
    result = score(**SIMPLES, is_tsumo=True, seat_wind="south", honba=2)
    assert (result["points"], result["additional_points"]) == (1500, 900)


def test_dealer_tsumo_pays_equally():
    result = score(**SIMPLES, is_tsumo=True, honba=1)
    assert result["points"] == result["additional_points"] == 1400


def test_ron_pays_all_honba():
    base = score(**SIMPLES, seat_wind="south")["points"]
    assert score(**SIMPLES, seat_wind="south", honba=2)["points"] == base + 600


def test_open_tanyao_counts():
    chi = dict(meld_type="chi", suit="pin", tiles="234", is_open=True)
    assert yaku_of(score(**SIMPLES, melds=[chi])) == {"Tanyao": 1}


def test_red_five_and_ura_dora_are_reported_separately():
    hand = {**SIMPLES, "closed_pin": "234340"}
    yaku = yaku_of(score(**hand, is_riichi=True, dora_indicators=["7s"], ura_dora_indicators=["1m"]))
    assert (yaku["Aka Dora"], yaku["Dora"], yaku["Ura Dora"]) == (1, 1, 3)


@pytest.mark.parametrize("digits, red", [("5555", False), ("0555", True)])
def test_kan_of_fives(digits, red):
    result = score(
        closed_man=digits + "22", closed_pin="234345", closed_sou="678",
        win_tile_value="2", win_tile_suit="man",
        melds=[dict(meld_type="kan", suit="man", tiles=digits, is_open=True)],
    )
    assert result["status"] == "success"
    assert ("Aka Dora" in yaku_of(result)) is red


def test_fifth_copy_is_rejected():
    result = score(
        closed_man="2222234", closed_pin="234", closed_sou="6788",
        win_tile_value="2", win_tile_suit="man",
    )
    assert result == {"status": "error", "message": "too_many_copies"}


def test_double_yakuman_han():
    result = score(closed_man="22", closed_honors="111222333444", win_tile_value="1", win_tile_suit="honors")
    assert result["han"] % 13 == 0 and result["han"] >= 26


def test_frontend_table_covers_every_yaku():
    """The app looks yaku up by library name, so a missing key would show untranslated."""
    source = Path(__file__).parents[2] / "frontend/src/i18n/yaku.ts"
    keys = {a or b for a, b in re.findall(r"^  (?:'([^']+)'|(\w+)): \{", source.read_text(encoding="utf-8"), re.M)}
    names = {yaku.name for yaku in vars(YakuConfig()).values()}
    # Kita is added by app.scoring, not by the library.
    assert keys == names | {"Kita"}
