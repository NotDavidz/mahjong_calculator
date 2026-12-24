"""The app's yaku reference: every example has to be worth what the page says."""

import json
import re
from pathlib import Path

import pytest

from app.schemas import HandRequest
from app.scoring import score_hand

GUIDE = Path(__file__).parents[2] / "frontend/src/data/yaku-guide.json"
ENTRIES = json.loads(GUIDE.read_text(encoding="utf-8"))
SUITS = {"m": "man", "p": "pin", "s": "sou", "z": "honors"}


def parse(text):
    """ "234m55z" -> {"man": "234", "honors": "55"} """
    return {SUITS[suit]: digits for digits, suit in re.findall(r"(\d+)([mpsz])", text)}


def score_example(example):
    melds = []
    tiles = {name: parse(example["hand"]).get(name, "") for name in SUITS.values()}
    for meld in example.get("melds", []):
        kind, text = meld.split()
        [(suit, digits)] = parse(text).items()
        tiles[suit] += digits
        melds.append(dict(
            meld_type="kan" if kind == "ankan" else kind, suit=suit, tiles=digits, is_open=kind != "ankan",
        ))
    [(win_suit, win_digit)] = parse(example["win"]).items()
    # West is neither the seat wind nor the round wind, so it adds nothing by accident.
    return score_hand(HandRequest(
        **{f"closed_{suit}": "".join(sorted(digits)) for suit, digits in tiles.items()},
        win_tile_value=win_digit, win_tile_suit=win_suit, melds=melds,
        is_tsumo=example.get("tsumo", False), seat_wind="south",
    )), any(meld["is_open"] for meld in melds)


@pytest.mark.parametrize(
    "entry", [e for e in ENTRIES if "example" in e], ids=lambda entry: entry["yaku"]
)
def test_example_scores_its_yaku(entry):
    result, is_open = score_example(entry["example"])
    assert result["status"] == "success", result
    yaku = {y["name"]: y["han"] for y in result["yaku"]}
    assert yaku.get(entry["yaku"]) == entry["open" if is_open else "closed"]
    if yaku[entry["yaku"]] == "Yakuman":
        assert result["han"] >= (26 if entry.get("double") else 13)


def test_han_match_the_library():
    from mahjong.hand_calculating.yaku_config import YakuConfig

    for yaku in vars(YakuConfig()).values():
        for entry in (e for e in ENTRIES if e["yaku"] == yaku.name):
            if yaku.is_yakuman:
                assert entry["closed"] == "Yakuman"
                assert bool(entry.get("double")) == (yaku.han_closed == 26), yaku.name
                assert (entry["open"] is None) == (not yaku.han_open), yaku.name
            else:
                assert (entry["closed"], entry["open"]) == (yaku.han_closed, yaku.han_open or None), yaku.name
