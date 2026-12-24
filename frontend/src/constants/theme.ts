import { Platform } from 'react-native';

/** The look is a mahjong table: green felt, white tiles, and the red of the chun tile. */
export const Colors = {
  felt: '#14503F',
  feltDark: '#0E3D30',
  feltLight: '#1D6350',
  feltLine: '#3A7966',
  onFelt: '#FFFFFF',
  onFeltMuted: '#BFD6CD',

  page: '#EEF1EC',
  card: '#FFFFFF',
  control: '#E3E8E1',
  line: '#D5DCD3',
  ink: '#17211D',
  inkMuted: '#56635D',

  red: '#C4301C',
  redDark: '#93200F',
  selected: '#F7C948',
  tileEdge: '#D9D3C4',
  stick: '#FBFAF5',
  tileBack: '#D98A1F',
  black: '#000000',
  overlay: 'rgba(8, 28, 22, 0.72)',
} as const;

export const TierColors = {
  normal: Colors.felt,
  mangan: '#1C4766',
  haneman: '#3B3A70',
  baiman: '#5A2F69',
  sanbaiman: '#742850',
  yakuman: '#7E1F18',
  countedYakuman: '#7E1F18',
} as const;

/** Browsers need fallbacks spelled out, or Chinese text drops to the default serif. */
const font = (name: string) =>
  Platform.OS === 'web'
    ? `${name}, system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif`
    : name;

export const Fonts = {
  body: font('Barlow_500Medium'),
  strong: font('Barlow_600SemiBold'),
  display: font('BarlowCondensed_700Bold'),
} as const;

/** The app is designed for phones; wider screens get a centred column. */
export const MAX_CONTENT_WIDTH = 560;
export const GUTTER = 16;
