"""Score a hand with the ``mahjong`` library."""

from mahjong.constants import EAST, NORTH, SOUTH, WEST
from mahjong.hand_calculating.hand import HandCalculator
from mahjong.hand_calculating.hand_config import HandConfig, OptionalRules
from mahjong.hand_calculating.scores import ScoresCalculator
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


def _dora_to_136(indicators: list[str], full_tile_set: bool) -> list[int]:
    if not full_tile_set:
        # Without 2m to 8m, 1m points at 9m, as 8m usually does.
        indicators = ["8m" if indicator == "1m" else indicator for indicator in indicators]
    return [_to_136(SUIT_NAMES[suit], digit)[0] for digit, suit in indicators]


def _has_too_many_copies(req: HandRequest) -> bool:
    """The library reads a fifth copy of a tile as the next tile up, so reject it here."""
    for digits in (req.closed_man, req.closed_pin, req.closed_sou, req.closed_honors):
        values = [digit_value(d) for d in digits]
        if any(values.count(v) > 4 for v in values):
            return True
    return req.closed_honors.count("4") + _kita_count(req) > 4


def _is_impossible_in_sanma(req: HandRequest) -> bool:
    return bool(set(req.closed_man) - set("19")) or any(m.meld_type == "chi" for m in req.melds)


def _kita_count(req: HandRequest) -> int:
    return 0 if req.full_tile_set else req.kita


def _kita_han(req: HandRequest) -> dict[str, int]:
    """Han from kita: one each, and one more for every indicator that makes north dora."""
    kita = _kita_count(req)
    has_riichi = req.is_riichi or req.is_double_riichi
    return {
        "Kita": kita,
        "Dora": kita * req.dora_indicators.count("3z"),
        "Ura Dora": kita * req.ura_dora_indicators.count("3z") if has_riichi else 0,
    }


def _scores_with_extra_han(extra: int) -> type[ScoresCalculator]:
    """The library knows nothing of kita, so add their han just before points are worked out."""

    class Scores(ScoresCalculator):
        @staticmethod
        def calculate_scores(han, fu, config, is_yakuman=False):
            total = han if is_yakuman else han + extra
            return ScoresCalculator.calculate_scores(total, fu, config, is_yakuman)

    return Scores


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

    if not req.full_tile_set and _is_impossible_in_sanma(req):
        return {"status": "error", "message": "not_in_sanma"}

    kita_han = _kita_han(req)
    result = HandCalculator().estimate_hand_value(
        tiles=(
            _to_136("man", req.closed_man)
            + _to_136("pin", req.closed_pin)
            + _to_136("sou", req.closed_sou)
            + _to_136("honors", req.closed_honors)
        ),
        win_tile=_to_136(req.win_tile_suit, req.win_tile_value)[0],
        melds=[_to_meld(m) for m in req.melds],
        dora_indicators=_dora_to_136(req.dora_indicators, req.full_tile_set),
        ura_dora_indicators=_dora_to_136(req.ura_dora_indicators, req.full_tile_set),
        config=_build_config(req),
        scores_calculator_factory=_scores_with_extra_han(sum(kita_han.values())),
    )
    if result.error:
        return {"status": "error", "message": result.error}

    is_open = any(m.is_open for m in req.melds)
    cost = result.cost
    yaku = {
        y.name: "Yakuman" if y.is_yakuman else (y.han_open if is_open else y.han_closed)
        for y in result.yaku
    }
    han = result.han
    if "Yakuman" not in yaku.values():
        han += sum(kita_han.values())
        for name, value in kita_han.items():
            if value:
                yaku[name] = yaku.get(name, 0) + value

    # Each honba is worth 100 from every player who could have paid for a tsumo.
    honba_bonus = cost["main_bonus"]
    if not req.is_tsumo:
        honba_bonus = req.honba * 100 * (req.players - 1)
    return {
        "status": "success",
        "han": han,
        "fu": result.fu,
        "points": cost["main"] + honba_bonus,
        "additional_points": cost["additional"] + cost["additional_bonus"],
        "yaku": [{"name": name, "han": value} for name, value in yaku.items()],
    }
