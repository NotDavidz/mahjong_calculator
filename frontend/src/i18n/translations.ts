export type Locale = 'en' | 'zh';

const en = {
  title: 'Mahjong Calculator',
  back: 'Back',
  cancel: 'Cancel',

  // Scan
  scanWithCamera: 'Scan Hand with Camera',
  uploadFromGallery: 'Upload from Gallery',
  enterManually: 'Enter Tiles Manually',
  analyzing: 'Analyzing...',
  slowServer: 'The server may be waking up. This can take up to a minute.',
  melds: 'Melds',
  concealedHand: 'Concealed Hand',

  // Edit
  confirmHand: 'Confirm Concealed Hand',
  tapTileToDelete: 'Tap a tile to delete it.',
  confirmMelds: 'Confirm Melds',
  tapMeldToDelete: 'Tap a meld to delete it.',
  confirmButton: 'Confirm Hand',
  selectTile: 'Select Tile to Add',
  selectMeld: 'Select Meld Type and First Tile',
  selectRedFiveChi: 'Select the Sequence with the Red Five',

  // Context
  winningTilePrompt: 'Tap Your Winning Tile',
  tsumo: 'Tsumo',
  ron: 'Ron',
  honba: 'Honba (Counters)',
  riichi: 'Riichi',
  doubleRiichi: 'Double Riichi',
  none: 'None',
  doraIndicators: 'Dora Indicators',
  uraDoraIndicators: 'Ura Dora Indicators',
  seatWind: 'Seat Wind',
  roundWind: 'Round Wind',
  calculateButton: 'Calculate Score',
  calculating: 'Calculating...',

  // Result
  scanAnother: 'Scan Another Hand',
  points: 'pts',
  all: 'ALL',
  han: 'Han',
  fu: 'Fu',
  tiers: {
    mangan: 'Mangan',
    haneman: 'Haneman',
    baiman: 'Baiman',
    sanbaiman: 'Sanbaiman',
    yakuman: 'Yakuman',
    countedYakuman: 'Counted Yakuman',
  },
  yakumanMultiples: ['Double', 'Triple', 'Quadruple', 'Quintuple', 'Sextuple'].map(
    multiple => `${multiple} Yakuman`
  ),

  winds: { east: 'East', south: 'South', west: 'West', north: 'North' },
  meldTypes: { pon: 'Pon', chi: 'Chi', kan: 'Kan', ankan: 'Ankan' },

  errors: {
    invalidHand: 'Invalid Hand',
    noWinningTile: 'Please tap your winning tile before calculating.',
    cameraPermission: 'Camera permission is required to scan a hand.',
    cameraUnavailable: 'The camera could not be started. Try uploading a photo instead.',
    scanFailed: 'The scan failed. Check your connection and try again.',
    calculateFailed: 'The calculation failed. Check your connection and try again.',
    noTilesFound: 'No tiles were found. Try a clearer photo.',
    meldsNotRead: 'Your melds could not be read. Please add them by hand.',
    honorChi: 'Honor tiles cannot form a Chi.',
    chiStart: 'A Chi must start on a tile from 1 to 7.',
    // Codes returned by the backend.
    codes: {
      no_yaku: 'This hand has no yaku.',
      hand_not_winning: 'These tiles do not form a complete hand.',
      winning_tile_not_in_hand: 'The winning tile is not in the hand.',
      too_many_copies: 'The hand has more than four copies of a tile.',
      invalid_hand: 'This combination of tiles and options is not possible.',
    } as Record<string, string>,
  },
};

export type Translation = typeof en;

const zh: Translation = {
  title: '日麻计分器',
  back: '返回',
  cancel: '取消',

  scanWithCamera: '拍照扫描手牌',
  uploadFromGallery: '从相册上传',
  enterManually: '手动输入',
  analyzing: '分析中...',
  slowServer: '服务器可能正在启动，最多需要一分钟。',
  melds: '副露',
  concealedHand: '门前手牌',

  confirmHand: '确认门前手牌',
  tapTileToDelete: '点击牌即可删除。',
  confirmMelds: '确认副露',
  tapMeldToDelete: '点击副露即可删除。',
  confirmButton: '确认手牌',
  selectTile: '选择要添加的牌',
  selectMeld: '选择副露类型和起始牌',
  selectRedFiveChi: '选择包含赤五的顺子',

  winningTilePrompt: '请点击你的和牌',
  tsumo: '自摸',
  ron: '荣和',
  honba: '本场',
  riichi: '立直',
  doubleRiichi: '两立直',
  none: '无',
  doraIndicators: '宝牌指示牌',
  uraDoraIndicators: '里宝牌指示牌',
  seatWind: '自风',
  roundWind: '场风',
  calculateButton: '计算得分',
  calculating: '计算中...',

  scanAnother: '扫描下一手牌',
  points: '点',
  all: 'ALL',
  han: '番',
  fu: '符',
  tiers: {
    mangan: '满贯',
    haneman: '跳满',
    baiman: '倍满',
    sanbaiman: '三倍满',
    yakuman: '役满',
    countedYakuman: '累计役满',
  },
  yakumanMultiples: ['两倍役满', '三倍役满', '四倍役满', '五倍役满', '六倍役满'],

  winds: { east: '东', south: '南', west: '西', north: '北' },
  meldTypes: { pon: '碰', chi: '吃', kan: '明杠', ankan: '暗杠' },

  errors: {
    invalidHand: '无效手牌',
    noWinningTile: '计算前请先点击你的和牌。',
    cameraPermission: '需要相机权限才能扫描手牌。',
    cameraUnavailable: '无法启动相机，请改为上传照片。',
    scanFailed: '扫描失败，请检查网络后重试。',
    calculateFailed: '计算失败，请检查网络后重试。',
    noTilesFound: '未识别到牌，请换一张更清晰的照片。',
    meldsNotRead: '无法识别副露，请手动添加。',
    honorChi: '字牌不能吃。',
    chiStart: '吃的起始牌必须是 1 到 7。',
    codes: {
      no_yaku: '此手牌无役。',
      hand_not_winning: '这些牌没有构成和牌。',
      winning_tile_not_in_hand: '和牌不在手牌中。',
      too_many_copies: '同一种牌超过四张。',
      invalid_hand: '牌与选项的组合不成立。',
    },
  },
};

export const TRANSLATIONS: Record<Locale, Translation> = { en, zh };
