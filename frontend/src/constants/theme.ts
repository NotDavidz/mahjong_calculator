export const Colors = {
  background: '#0F172A',
  surface: '#1E293B',
  border: '#334155',
  handle: '#475569',

  text: '#F8FAFC',
  textSoft: '#CBD5E1',
  textMuted: '#94A3B8',
  textFaint: '#64748B',

  accent: '#10B981',
  highlight: '#F59E0B',
  danger: '#EF4444',
  white: '#FFFFFF',
  black: '#000000',

  overlay: 'rgba(15, 23, 42, 0.85)',
  overlayLight: 'rgba(15, 23, 42, 0.4)',
} as const;

export const TierColors = {
  normal: '#EBC481',
  mangan: '#8AB446',
  haneman: '#61C58E',
  baiman: '#2DA5C9',
  sanbaiman: '#7C4DD3',
  yakuman: '#CF3838',
  countedYakuman: '#CF3838',
} as const;

/** Keeps the layout readable on tablets and desktop browsers. */
export const MAX_CONTENT_WIDTH = 720;
