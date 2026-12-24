import type { Locale } from './translations';

/** `tiles` uses the notation of src/lib/yaku-guide.ts, with groups split by spaces. */
type Block = { text: string } | { tiles: string; caption?: string };
export type RuleSection = { title: string; blocks: Block[] };
export type FuRow = { label: string; fu: string };

type RulesText = {
  rules: RuleSection[];
  /** How fu are counted, from the base to the extras. */
  fu: FuRow[];
  fuSets: { headers: string[]; rows: string[][] };
  fuNotes: string[];
};

const en: RulesText = {
  rules: [
    {
      title: 'Winning',
      blocks: [
        { text: 'You win with four sets and a pair: 14 tiles in all. A set is a sequence (123) or a triplet (777).' },
        { tiles: '234m 678p 345s 777z 99p' },
        { text: 'The hand also needs at least one yaku. Dora add han but are not yaku, so they are not enough on their own.' },
        { text: 'Drawing the winning tile yourself is a tsumo. Winning off a discard is a ron.' },
      ],
    },
    {
      title: 'Calling Tiles',
      blocks: [
        { text: 'Chi: take the previous player\'s discard to finish a sequence.' },
        { text: 'Pon: take anyone\'s discard to finish a triplet.' },
        { text: 'Kan: four of the same tile. You draw a replacement tile, and one more dora indicator is turned over.' },
        { text: 'Any of these opens your hand, so riichi is no longer possible and some yaku lose han or stop counting. A kan of four tiles you drew yourself (ankan) keeps the hand closed.' },
      ],
    },
    {
      title: 'Riichi',
      blocks: [
        { text: 'With a closed hand that is one tile from winning, you may declare riichi. You need 1,000 points for the stick, and there must be at least four tiles left to draw.' },
        { text: 'Riichi is worth 1 han, gives a chance at ippatsu, and lets you count the ura dora under the indicators. After it you may not change your hand.' },
        { text: 'The next player to win takes all riichi sticks on the table.' },
      ],
    },
    {
      title: 'Furiten',
      blocks: [
        { text: 'You cannot win by ron if any tile that would complete your hand is among your own discards. You can still win by tsumo.' },
        { text: 'If you let a winning tile pass, you cannot ron until after your next draw. If you had declared riichi, not until the round ends.' },
      ],
    },
    {
      title: 'Dora',
      blocks: [
        { text: 'The dora is the tile after the indicator. Each one in your hand adds 1 han.' },
        { tiles: '4p 5p', caption: 'Indicator, then dora' },
        { text: 'A 9 is followed by the 1 of its suit. Honors go round in these orders:' },
        { tiles: '1234z', caption: 'East, South, West, North, then East again' },
        { tiles: '567z', caption: 'White, green, red, then white again' },
        { text: 'Red fives are always worth 1 han each.' },
        { tiles: '0m 0p 0s', caption: 'Red fives' },
      ],
    },
    {
      title: 'Rounds and Dealer',
      blocks: [
        { text: 'East is the dealer, who wins about 1.5 times as much, but pays a double share when someone else wins by tsumo. A game is usually an east round and a south round, in which everyone deals once.' },
        { text: 'The dealer stays if they win, or if they are tenpai when the round is drawn. Otherwise the deal passes on.' },
        { text: 'Honba goes up by one after a dealer win or any draw, and back to zero when someone else wins. Each honba adds 300 points to a win, or 200 with three players.' },
      ],
    },
    {
      title: 'Draws',
      blocks: [
        { text: 'If the tiles run out, players who are not tenpai pay those who are: 3,000 points in total, or 2,000 with three players.' },
        { text: 'Some special cases end a round early, such as nine different 1s, 9s and honors in a starting hand, or four kans by different players. The dealer stays and honba goes up.' },
      ],
    },
    {
      title: 'Three Players (Sanma)',
      blocks: [
        { text: 'The 2 to 8 of characters are left out, and chi is not allowed. A 1 of characters as indicator makes the 9 of characters dora.' },
        { tiles: '1m 9m', caption: 'Indicator, then dora' },
        { text: 'Kita: set aside a north from your hand and draw a replacement. Each is worth 1 han, and more if north is also dora. It does not open your hand.' },
        { tiles: '4z', caption: 'North, set aside as kita' },
        { text: 'On a tsumo, nobody pays the missing player\'s share.' },
      ],
    },
    {
      title: 'Three Players, All Tiles',
      blocks: [
        { text: 'The four-player rules with one player fewer: every tile is used, chi is allowed and there is no kita. Payments work as in sanma.' },
      ],
    },
  ],
  fu: [
    { label: 'Every hand', fu: '20' },
    { label: 'Closed hand won by ron', fu: '+10' },
    { label: 'Tsumo (except with Pinfu)', fu: '+2' },
    { label: 'Waiting on one tile only: the middle of a sequence, the 3 of 123, the 7 of 789, or the pair', fu: '+2' },
    { label: 'Pair of dragons, seat wind or round wind', fu: '+2' },
    { label: 'Pair that is both seat and round wind', fu: '+4' },
  ],
  fuSets: {
    headers: ['', '2 to 8', '1, 9, honors'],
    rows: [
      ['Called triplet', '2', '4'],
      ['Concealed triplet', '4', '8'],
      ['Open kan', '8', '16'],
      ['Closed kan', '16', '32'],
    ],
  },
  fuNotes: [
    'Add everything up and round up to the next 10. Sequences are worth nothing.',
    'Seven Pairs is always 25 fu, Pinfu by tsumo is always 20, and an open hand is never below 30.',
    'A triplet finished by ron counts as called.',
  ],
};

const zh: RulesText = {
  rules: [
    {
      title: '和牌',
      blocks: [
        { text: '四组面子加一组雀头，共 14 张即可和牌。面子是顺子（123）或刻子（777）。' },
        { tiles: '234m 678p 345s 777z 99p' },
        { text: '手牌还必须至少有一个役。宝牌只增加番数，不是役，只有宝牌不能和牌。' },
        { text: '自己摸到和牌称为自摸，以他家弃牌和牌称为荣和。' },
      ],
    },
    {
      title: '鸣牌',
      blocks: [
        { text: '吃：用上家的弃牌组成顺子。' },
        { text: '碰：用任意一家的弃牌组成刻子。' },
        { text: '杠：四张相同的牌。需摸一张岭上牌，并多翻开一张宝牌指示牌。' },
        { text: '以上都会使手牌变为副露，不能再立直，部分役会减番或不成立。用自己摸到的四张牌开暗杠，仍算门前清。' },
      ],
    },
    {
      title: '立直',
      blocks: [
        { text: '门前清且听牌时可以宣告立直。需要有 1,000 点放置立直棒，且牌山至少还剩四张牌可摸。' },
        { text: '立直计一番，有机会一发，和牌时还可以翻开里宝牌。立直后不能再换牌。' },
        { text: '下一位和牌的玩家获得场上所有立直棒。' },
      ],
    },
    {
      title: '振听',
      blocks: [
        { text: '如果自己的弃牌中有任何一张能和的牌，就不能荣和，但仍可自摸。' },
        { text: '放过能和的牌后，到自己下次摸牌之前不能荣和。立直后放过，则整局都不能荣和。' },
      ],
    },
    {
      title: '宝牌',
      blocks: [
        { text: '宝牌是指示牌的下一张。手中每有一张加一番。' },
        { tiles: '4p 5p', caption: '指示牌与宝牌' },
        { text: '9 的下一张是同花色的 1。字牌按以下顺序循环：' },
        { tiles: '1234z', caption: '东、南、西、北，再回到东' },
        { tiles: '567z', caption: '白、发、中，再回到白' },
        { text: '赤五每张固定加一番。' },
        { tiles: '0m 0p 0s', caption: '赤五' },
      ],
    },
    {
      title: '局与庄家',
      blocks: [
        { text: '东家是庄家，和牌点数约为 1.5 倍，但他家自摸时要支付双倍份额。一场通常包括东场和南场，每人各坐庄一次。' },
        { text: '庄家和牌，或流局时庄家听牌，则连庄；否则轮到下一家坐庄。' },
        { text: '庄家和牌或流局后，本场数加一；闲家和牌后归零。每个本场使和牌增加 300 点，三人时增加 200 点。' },
      ],
    },
    {
      title: '流局',
      blocks: [
        { text: '牌摸完时，未听牌的玩家向听牌的玩家支付点数，合计 3,000 点，三人时合计 2,000 点。' },
        { text: '某些情况会途中流局，例如起手有九种不同的幺九牌，或不同玩家共开四杠。此时连庄，本场数加一。' },
      ],
    },
    {
      title: '三人麻将',
      blocks: [
        { text: '去掉二万至八万，且不能吃。指示牌为一万时，宝牌是九万。' },
        { tiles: '1m 9m', caption: '指示牌与宝牌' },
        { text: '拔北：将手中的北放在一旁，并补摸一张牌。每张计一番，若北同时是宝牌则更多。拔北不算副露。' },
        { tiles: '4z', caption: '拔出的北' },
        { text: '自摸时，缺少的那一家的份额无人支付。' },
      ],
    },
    {
      title: '三人麻将（全牌）',
      blocks: [{ text: '只少一人的四人规则：使用全部牌，可以吃，没有拔北。支付方式与三人麻将相同。' }],
    },
  ],
  fu: [
    { label: '基本符', fu: '20' },
    { label: '门前清荣和', fu: '+10' },
    { label: '自摸（平和除外）', fu: '+2' },
    { label: '只听一种牌：嵌张、边张或单骑', fu: '+2' },
    { label: '三元牌、自风或场风的雀头', fu: '+2' },
    { label: '既是自风又是场风的雀头', fu: '+4' },
  ],
  fuSets: {
    headers: ['', '2 至 8', '幺九牌'],
    rows: [
      ['明刻', '2', '4'],
      ['暗刻', '4', '8'],
      ['明杠', '8', '16'],
      ['暗杠', '16', '32'],
    ],
  },
  fuNotes: [
    '全部相加后，向上取整到十位。顺子不计符。',
    '七对子固定 25 符，平和自摸固定 20 符，副露手牌最低 30 符。',
    '荣和时完成的刻子按明刻计算。',
  ],
};

export const RULES: Record<Locale, RulesText> = { en, zh };
