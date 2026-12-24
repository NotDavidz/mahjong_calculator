"""Request models for the HTTP API."""

from typing import Annotated, Literal

from pydantic import BaseModel, Field

Suit = Literal["man", "pin", "sou", "honors"]
Wind = Literal["east", "south", "west", "north"]
Digits = Annotated[str, Field(pattern=r"^[0-9]*$")]
# Digit plus suit letter, e.g. "1m", "5p", "3z".
DoraIndicator = Annotated[str, Field(pattern=r"^([0-9][mps]|[1-7]z)$")]


class MeldModel(BaseModel):
    meld_type: Literal["pon", "chi", "kan", "shouminkan"]
    suit: Suit
    tiles: Digits
    is_open: bool  # A closed "kan" is an ankan.


class HandRequest(BaseModel):
    # Despite the name, closed_* holds every tile in the hand, melds included.
    closed_man: Digits = ""
    closed_pin: Digits = ""
    closed_sou: Digits = ""
    closed_honors: Digits = ""
    win_tile_value: Annotated[str, Field(pattern=r"^[0-9]$")]
    win_tile_suit: Suit
    is_tsumo: bool = False
    is_riichi: bool = False
    is_double_riichi: bool = False
    is_ippatsu: bool = False
    is_under_the_sea: bool = False
    is_kan_win: bool = False
    is_first_turn_win: bool = False
    seat_wind: Wind = "east"
    round_wind: Wind = "east"
    honba: Annotated[int, Field(ge=0)] = 0
    dora_indicators: list[DoraIndicator] = []
    ura_dora_indicators: list[DoraIndicator] = []
    melds: list[MeldModel] = []
    players: Literal[3, 4] = 4
    # False for sanma, which plays without 2m to 8m and chi, and sets norths aside as kita.
    full_tile_set: bool = True
    kita: Annotated[int, Field(ge=0, le=4)] = 0
