"""Score a hand with the ``mahjong`` library."""

from mahjong.constants import EAST, NORTH, SOUTH, WEST
from mahjong.hand_calculating.hand import HandCalculator
from mahjong.hand_calculating.hand_config import HandConfig, OptionalRules
from mahjong.meld import Meld
from mahjong.tile import TilesConverter

from app.schemas import HandRequest, MeldModel
from app.tiles import SUIT_NAMES, digit_value

WINDS = {"east": EAST, "south": SOUTH, "west": WEST, "north": NORTH}
MELD_TYPES = {
    "pon": Meld.PON,
    "chi": Meld.CHI,
    "kan": Meld.KAN,
    "shouminkan": Meld.SHOUMINKAN,
}


def _to_136(suit: str, digits: str) -> list[int]:
    tiles = TilesConverter.string_to_136_array(**{suit: digits}, has_aka_dora=True)
    if suit != "honors" and digits.count("5") == 4:
        # The library reserves one of the four fives for the red five, so a fourth
        # ordinary five spills over into the next tile up. Pull it back.
        tiles[digits.rindex("5")] -= 1
    return tiles


def _to_meld(meld: MeldModel) -> Meld:
    return Meld(
        meld_type=MELD_TYPES[meld.meld_type],
        tiles=_to_136(meld.suit, meld.tiles),
        opened=meld.is_open,
    )


def _dora_to_136(indicators: list[str]) -> list[int]:
    return [_to_136(SUIT_NAMES[suit], digit)[0] for digit, suit in indicators]


def _has_too_many_copies(req: HandRequest) -> bool:
    """The library reads a fifth copy of a tile as the next tile up, so reject it here."""
    for digits in (req.closed_man, req.closed_pin, req.closed_sou, req.closed_honors):
        values = [digit_value(d) for d in digits]
        if any(values.count(v) > 4 for v in values):
            return True
    return False


def _build_config(req: HandRequest) -> HandConfig:
    is_dealer = req.seat_wind == "east"
    return HandConfig(
        is_tsumo=req.is_tsumo,
        is_riichi=req.is_riichi,
        is_daburu_riichi=req.is_double_riichi,
        is_ippatsu=req.is_ippatsu,
        is_haitei=req.is_under_the_sea and req.is_tsumo,
        is_houtei=req.is_under_the_sea and not req.is_tsumo,
        is_rinshan=req.is_kan_win and req.is_tsumo,
        is_chankan=req.is_kan_win and not req.is_tsumo,
        is_tenhou=req.is_first_turn_win and req.is_tsumo and is_dealer,
        is_chiihou=req.is_first_turn_win and req.is_tsumo and not is_dealer,
        is_renhou=req.is_first_turn_win and not req.is_tsumo,
        player_wind=WINDS[req.seat_wind],
        round_wind=WINDS[req.round_wind],
        tsumi_number=req.honba,
        options=OptionalRules(has_aka_dora=True, has_open_tanyao=True),
    )


def score_hand(req: HandRequest) -> dict:
    if _has_too_many_copies(req):
        return {"status": "error", "message": "too_many_copies"}

    result = HandCalculator().estimate_hand_value(
        tiles=(
            _to_136("man", req.closed_man)
            + _to_136("pin", req.closed_pin)
            + _to_136("sou", req.closed_sou)
            + _to_136("honors", req.closed_honors)
        ),
        win_tile=_to_136(req.win_tile_suit, req.win_tile_value)[0],
        melds=[_to_meld(m) for m in req.melds],
        dora_indicators=_dora_to_136(req.dora_indicators),
        ura_dora_indicators=_dora_to_136(req.ura_dora_indicators),
        config=_build_config(req),
    )
    if result.error:
        return {"status": "error", "message": result.error}

    is_open = any(m.is_open for m in req.melds)
    cost = result.cost
    return {
        "status": "success",
        "han": result.han,
        "fu": result.fu,
        "points": cost["main"] + cost["main_bonus"],
        "additional_points": cost["additional"] + cost["additional_bonus"],
        "yaku": [
            {
                "name": yaku.name,
                "han": "Yakuman" if yaku.is_yakuman else (yaku.han_open if is_open else yaku.han_closed),
            }
            for yaku in result.yaku
        ],
    }
