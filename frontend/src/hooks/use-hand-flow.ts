import * as ImagePicker from 'expo-image-picker';
import { useRef, useState } from 'react';
import { LayoutAnimation } from 'react-native';

import type { Translation } from '@/i18n/translations';
import { calculateScore, InvalidHandError, NoTilesError, scanImage } from '@/lib/api';
import { prepareImage } from '@/lib/prepare-image';
import { savePhoto } from '@/lib/save-photo';
import { buildScoreRequest, DEFAULT_CONTEXT } from '@/lib/scoring';
import { isTile, sortTiles } from '@/lib/tiles';
import type { GameContext, HandTiles, Photo, ScoreResult } from '@/types';
import { useBackButton } from './use-back-button';

export type HandStep = 'camera' | 'edit' | 'context';
/** How the tiles are entered. */
export type HandSource = 'camera' | 'photo' | 'manual';

export type ScoredHand = {
  tiles: HandTiles;
  winIndex: number;
  context: GameContext;
  result: ScoreResult;
};

const NO_TILES: HandTiles = { hand: [], melds: [], kita: 0 };

const pickPhoto = async (): Promise<Photo | null> => {
  const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] });
  return picked.canceled ? null : picked.assets[0];
};

/** From a photo or tile keyboard to a scored hand. Rendered by HandSteps while `step` is set. */
export const useHandFlow = (t: Translation, onScored: (hand: ScoredHand) => void) => {
  const [step, setStep] = useState<HandStep | null>(null);
  const [loading, setLoading] = useState(false);
  // Kept as a lookup so that it follows a change of language.
  const [getNotice, setGetNotice] = useState<((t: Translation) => string) | null>(null);
  const showNotice = (get: (t: Translation) => string) => setGetNotice(() => get);

  const [tiles, setTiles] = useState(NO_TILES);
  const [winIndex, setWinIndex] = useState<number | null>(null);
  const [context, setContext] = useState(DEFAULT_CONTEXT);

  // Counts up when a request starts or is cancelled, so that a late answer can be ignored.
  const latest = useRef(0);
  const start = () => {
    const id = ++latest.current;
    setLoading(true);
    setGetNotice(null);
    return () => id === latest.current;
  };
  const cancel = () => {
    latest.current++;
    setLoading(false);
  };

  const goTo = (next: HandStep | null) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setStep(next);
    setGetNotice(null);
  };

  const changeTiles = (next: HandTiles) => {
    setTiles(next);
    // The index would now point at a different tile, or at none.
    setWinIndex(null);
    setGetNotice(null);
  };

  const scan = async (getPhoto: () => Promise<Photo | null>, isSanma: boolean, keepCopy: boolean) => {
    const isCurrent = start();
    try {
      const photo = await getPhoto();
      if (!photo) return;

      const uri = await prepareImage(photo);
      if (keepCopy) await savePhoto(uri);

      const scanned = await scanImage(uri, isSanma);
      if (!isCurrent()) return;
      changeTiles({
        hand: sortTiles(scanned.closed_hand_raw.filter(isTile)),
        melds: scanned.meld_options[0] ?? [],
        kita: scanned.kita ?? 0,
      });
      goTo('edit');

      if (scanned.bottom_row_raw.length > 0 && scanned.meld_options.length === 0) {
        showNotice(t => t.errors.meldsNotRead);
      } else if (scanned.unread_tiles?.length) {
        showNotice(t => t.hints.unreadTiles);
      } else if (scanned.meld_options[0]?.some(meld => meld.needs_review)) {
        showNotice(t => t.hints.checkMelds);
      }
    } catch (error) {
      if (!isCurrent()) return;
      console.error('Scan failed:', error);
      const key = error instanceof NoTilesError ? 'noTilesFound' : 'scanFailed';
      showNotice(t => t.errors[key]);
    } finally {
      if (isCurrent()) setLoading(false);
    }
  };

  /** Start a new hand. `known` is whatever is already decided about the win. */
  const begin = (source: HandSource, known: Partial<GameContext>) => {
    changeTiles(NO_TILES);
    setContext({ ...DEFAULT_CONTEXT, ...known });
    if (source === 'photo') return void scan(pickPhoto, known.mode === 'sanma', false);
    goTo(source === 'camera' ? 'camera' : 'edit');
  };

  const calculate = async () => {
    if (winIndex === null) return;

    const isCurrent = start();
    try {
      const result = await calculateScore(buildScoreRequest(tiles, tiles.hand[winIndex], context));
      if (!isCurrent()) return;
      goTo(null);
      onScored({ tiles, winIndex, context, result });
    } catch (error) {
      if (!isCurrent()) return;
      if (error instanceof InvalidHandError) {
        const code = error.message in t.errors.codes ? error.message : 'invalid_hand';
        showNotice(t => `${t.errors.invalidHand}: ${t.errors.codes[code]}`);
      } else {
        console.error('Calculation failed:', error);
        showNotice(t => t.errors.calculateFailed);
      }
    } finally {
      if (isCurrent()) setLoading(false);
    }
  };

  const goBack = () => {
    cancel();
    goTo(step === 'context' ? 'edit' : null);
  };
  useBackButton(step ? goBack : null);

  return {
    step,
    loading,
    notice: getNotice?.(t) ?? null,
    tiles,
    winIndex,
    context,
    begin,
    goTo,
    goBack,
    /** Stop waiting for a scan or a score. */
    cancel,
    capture: (takePhoto: () => Promise<Photo>) => scan(takePhoto, context.mode === 'sanma', true),
    changeTiles,
    selectWinTile: setWinIndex,
    changeContext: (changes: Partial<GameContext>) => setContext(prev => ({ ...prev, ...changes })),
    calculate,
  };
};

export type HandFlow = ReturnType<typeof useHandFlow>;
