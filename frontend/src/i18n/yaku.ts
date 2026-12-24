import type { Locale } from './translations';

/**
 * Display names for every yaku, keyed by the exact name the backend's `mahjong`
 * library returns. backend/tests/test_scoring.py checks that none are missing.
 *
 * Format: English is "Meaning (Romaji)", Chinese is the standard term.
 */
export const YAKU_NAMES: Record<string, Record<Locale, string>> = {
  // 1 han
  Riichi: { en: 'Ready Hand (Riichi)', zh: '立直' },
  Ippatsu: { en: 'One Shot (Ippatsu)', zh: '一发' },
  'Menzen Tsumo': { en: 'Concealed Self-Draw (Menzen Tsumo)', zh: '门前清自摸和' },
  Pinfu: { en: 'All Sequences (Pinfu)', zh: '平和' },
  Tanyao: { en: 'All Simples (Tanyao)', zh: '断幺九' },
  Iipeiko: { en: 'Pure Double Sequence (Iipeikou)', zh: '一杯口' },
  'Haitei Raoyue': { en: 'Under the Sea (Haitei)', zh: '海底捞月' },
  'Houtei Raoyui': { en: 'Under the River (Houtei)', zh: '河底摸鱼' },
  'Rinshan Kaihou': { en: 'After a Kan (Rinshan)', zh: '岭上开花' },
  Chankan: { en: 'Robbing a Kan (Chankan)', zh: '枪杠' },
  'Yakuhai (haku)': { en: 'White Dragon (Haku)', zh: '役牌：白' },
  'Yakuhai (hatsu)': { en: 'Green Dragon (Hatsu)', zh: '役牌：发' },
  'Yakuhai (chun)': { en: 'Red Dragon (Chun)', zh: '役牌：中' },
  'Yakuhai (seat wind east)': { en: 'East Seat Wind (Ton)', zh: '役牌：自风东' },
  'Yakuhai (seat wind south)': { en: 'South Seat Wind (Nan)', zh: '役牌：自风南' },
  'Yakuhai (seat wind west)': { en: 'West Seat Wind (Shaa)', zh: '役牌：自风西' },
  'Yakuhai (seat wind north)': { en: 'North Seat Wind (Pei)', zh: '役牌：自风北' },
  'Yakuhai (round wind east)': { en: 'East Round Wind (Ton)', zh: '役牌：场风东' },
  'Yakuhai (round wind south)': { en: 'South Round Wind (Nan)', zh: '役牌：场风南' },
  'Yakuhai (round wind west)': { en: 'West Round Wind (Shaa)', zh: '役牌：场风西' },
  'Yakuhai (round wind north)': { en: 'North Round Wind (Pei)', zh: '役牌：场风北' },

  // 2 han
  'Double Riichi': { en: 'Double Ready (Double Riichi)', zh: '两立直' },
  'Open Riichi': { en: 'Open Ready Hand (Open Riichi)', zh: '开立直' },
  Chiitoitsu: { en: 'Seven Pairs (Chiitoitsu)', zh: '七对子' },
  Ittsu: { en: 'Pure Straight (Ittsuu)', zh: '一气贯通' },
  'Sanshoku Doujun': { en: 'Mixed Triple Sequence (Sanshoku Doujun)', zh: '三色同顺' },
  'Sanshoku Doukou': { en: 'Triple Triplets (Sanshoku Doukou)', zh: '三色同刻' },
  Chantai: { en: 'Half Outside Hand (Chanta)', zh: '混全带幺九' },
  Toitoi: { en: 'All Triplets (Toitoi)', zh: '对对和' },
  'San Ankou': { en: 'Three Concealed Triplets (Sanankou)', zh: '三暗刻' },
  'San Kantsu': { en: 'Three Kans (Sankantsu)', zh: '三杠子' },
  'Shou Sangen': { en: 'Little Three Dragons (Shousangen)', zh: '小三元' },
  Honroutou: { en: 'All Terminals and Honors (Honroutou)', zh: '混老头' },

  // 3 han and up
  'Double Open Riichi': { en: 'Double Open Ready (Double Open Riichi)', zh: '两开立直' },
  Ryanpeikou: { en: 'Twice Pure Double Sequence (Ryanpeikou)', zh: '二杯口' },
  Junchan: { en: 'Fully Outside Hand (Junchan)', zh: '纯全带幺九' },
  Honitsu: { en: 'Half Flush (Honitsu)', zh: '混一色' },
  Chinitsu: { en: 'Full Flush (Chinitsu)', zh: '清一色' },
  Renhou: { en: 'Blessing of Man (Renhou)', zh: '人和' },
  'Nagashi Mangan': { en: 'Mangan at Draw (Nagashi Mangan)', zh: '流局满贯' },

  // Yakuman
  'Kokushi Musou': { en: 'Thirteen Orphans (Kokushi Musou)', zh: '国士无双' },
  'Suu Ankou': { en: 'Four Concealed Triplets (Suuankou)', zh: '四暗刻' },
  Daisangen: { en: 'Big Three Dragons (Daisangen)', zh: '大三元' },
  Shousuushii: { en: 'Little Four Winds (Shousuushii)', zh: '小四喜' },
  'Tsuu Iisou': { en: 'All Honors (Tsuuiisou)', zh: '字一色' },
  Chinroutou: { en: 'All Terminals (Chinroutou)', zh: '清老头' },
  Ryuuiisou: { en: 'All Green (Ryuuiisou)', zh: '绿一色' },
  'Chuuren Poutou': { en: 'Nine Gates (Chuuren Poutou)', zh: '九莲宝灯' },
  'Suu Kantsu': { en: 'Four Kans (Suukantsu)', zh: '四杠子' },
  Tenhou: { en: 'Blessing of Heaven (Tenhou)', zh: '天和' },
  Chiihou: { en: 'Blessing of Earth (Chiihou)', zh: '地和' },
  'Renhou (yakuman)': { en: 'Blessing of Man (Renhou)', zh: '人和' },
  Daisharin: { en: 'Big Wheels (Daisharin)', zh: '大车轮' },
  Daichisei: { en: 'Big Seven Stars (Daichisei)', zh: '大七星' },
  Sashikomi: { en: 'Deal-In to Open Riichi (Sashikomi)', zh: '开立直放铳' },
  Paarenchan: { en: 'Eight Consecutive Wins (Paarenchan)', zh: '八连庄' },

  // Double yakuman
  'Kokushi Musou Juusanmen Matchi': {
    en: 'Thirteen-Wait Thirteen Orphans (Kokushi Musou Juusanmen)',
    zh: '国士无双十三面',
  },
  'Suu Ankou Tanki': { en: 'Single-Wait Four Concealed Triplets (Suuankou Tanki)', zh: '四暗刻单骑' },
  'Dai Suushii': { en: 'Big Four Winds (Daisuushii)', zh: '大四喜' },
  'Daburu Chuuren Poutou': { en: 'True Nine Gates (Junsei Chuuren Poutou)', zh: '纯正九莲宝灯' },

  // Bonus tiles
  Dora: { en: 'Bonus Tile (Dora)', zh: '宝牌' },
  'Aka Dora': { en: 'Red Five (Aka Dora)', zh: '赤宝牌' },
  // Not from the library: the backend adds it for three players.
  Kita: { en: 'North Dora (Kita)', zh: '拔北宝牌' },
  'Ura Dora': { en: 'Hidden Bonus Tile (Ura Dora)', zh: '里宝牌' },
};

export const getYakuName = (name: string, locale: Locale): string =>
  YAKU_NAMES[name]?.[locale] ?? name;
