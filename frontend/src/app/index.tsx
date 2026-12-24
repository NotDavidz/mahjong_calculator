import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
import { LayoutAnimation } from 'react-native';

import { CameraStep } from '@/components/steps/camera-step';
import { ContextStep } from '@/components/steps/context-step';
import { EditStep } from '@/components/steps/edit-step';
import { HomeStep } from '@/components/steps/home-step';
import { ResultStep } from '@/components/steps/result-step';
import { TRANSLATIONS, type Locale, type Translation } from '@/i18n/translations';
import {
  calculateScore,
  InvalidHandError,
  NoTilesError,
  scanImage,
  wakeServer,
} from '@/lib/api';
import { prepareImage } from '@/lib/prepare-image';
import { savePhoto } from '@/lib/save-photo';
import { buildScoreRequest, DEFAULT_CONTEXT } from '@/lib/scoring';
import { sortTiles } from '@/lib/tiles';
import type { GameContext, Meld, ScoreResult } from '@/types';

type Step = 'home' | 'camera' | 'edit' | 'context' | 'result';
type Photo = { uri: string; width: number };

export default function IndexScreen() {
  const [locale, setLocale] = useState<Locale>('en');
  const t = TRANSLATIONS[locale];

  const [step, setStep] = useState<Step>('home');
  const [loading, setLoading] = useState(false);
  // Kept as a lookup so that it follows a change of language.
  const [getNotice, setGetNotice] = useState<((t: Translation) => string) | null>(null);
  const notice = getNotice?.(t) ?? null;
  const showNotice = (get: (t: Translation) => string) => setGetNotice(() => get);

  const [hand, setHand] = useState<string[]>([]);
  const [melds, setMelds] = useState<Meld[]>([]);
  const [winTileIndex, setWinTileIndex] = useState<number | null>(null);
  const [context, setContext] = useState<GameContext>(DEFAULT_CONTEXT);
  const [result, setResult] = useState<ScoreResult | null>(null);

  useEffect(wakeServer, []);

  const changeStep = (next: Step) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setStep(next);
    setGetNotice(null);
  };

  const changeHand = (next: string[]) => {
    setHand(next);
    // The index would now point at a different tile, or at none.
    setWinTileIndex(null);
  };

  const reset = () => {
    changeHand([]);
    setMelds([]);
    setContext(DEFAULT_CONTEXT);
    setResult(null);
    changeStep('home');
  };

  const scan = async (getPhoto: () => Promise<Photo | null>, keepCopy: boolean) => {
    setLoading(true);
    setGetNotice(null);
    try {
      const photo = await getPhoto();
      if (!photo) return;

      const uri = await prepareImage(photo.uri, photo.width);
      if (keepCopy) await savePhoto(uri);

      const scanned = await scanImage(uri);
      changeHand(sortTiles(scanned.closed_hand_raw));
      setMelds(scanned.meld_options[0] ?? []);
      changeStep('edit');

      if (scanned.bottom_row_raw.length > 0 && scanned.meld_options.length === 0) {
        showNotice(t => t.errors.meldsNotRead);
      } else if (scanned.unread_tiles?.length) {
        showNotice(t => t.hints.unreadTiles);
      } else if (scanned.meld_options[0]?.some(meld => meld.needs_review)) {
        showNotice(t => t.hints.checkMelds);
      }
    } catch (error) {
      console.error('Scan failed:', error);
      const key = error instanceof NoTilesError ? 'noTilesFound' : 'scanFailed';
      showNotice(t => t.errors[key]);
    } finally {
      setLoading(false);
    }
  };

  const pickPhoto = async (): Promise<Photo | null> => {
    const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] });
    return picked.canceled ? null : picked.assets[0];
  };

  const calculate = async () => {
    if (winTileIndex === null) return;

    setLoading(true);
    setGetNotice(null);
    try {
      setResult(
        await calculateScore(buildScoreRequest(hand, hand[winTileIndex], melds, context))
      );
      changeStep('result');
    } catch (error) {
      if (error instanceof InvalidHandError) {
        const code = error.message in t.errors.codes ? error.message : 'invalid_hand';
        showNotice(t => `${t.errors.invalidHand}: ${t.errors.codes[code]}`);
      } else {
        console.error('Calculation failed:', error);
        showNotice(t => t.errors.calculateFailed);
      }
    } finally {
      setLoading(false);
    }
  };

  const lang = {
    langLabel: locale === 'en' ? '中文' : 'EN',
    onToggleLang: () => setLocale(locale === 'en' ? 'zh' : 'en'),
  };

  switch (step) {
    case 'home':
      return (
        <HomeStep
          t={t}
          {...lang}
          loading={loading}
          notice={notice}
          onOpenCamera={() => changeStep('camera')}
          onPickPhoto={() => scan(pickPhoto, false)}
          onEnterManually={() => changeStep('edit')}
        />
      );
    case 'camera':
      return (
        <CameraStep
          t={t}
          loading={loading}
          notice={notice}
          onCapture={takePhoto => scan(takePhoto, true)}
          onClose={() => changeStep('home')}
        />
      );
    case 'edit':
      return (
        <EditStep
          t={t}
          {...lang}
          notice={notice}
          hand={hand}
          melds={melds}
          onChange={next => {
            changeHand(next.hand);
            setMelds(next.melds);
            setGetNotice(null);
          }}
          onBack={reset}
          onNext={() => changeStep('context')}
        />
      );
    case 'context':
      return (
        <ContextStep
          t={t}
          {...lang}
          locale={locale}
          loading={loading}
          notice={notice}
          hand={hand}
          melds={melds}
          winTileIndex={winTileIndex}
          context={context}
          onSelectWinTile={setWinTileIndex}
          onChangeContext={changes => setContext(prev => ({ ...prev, ...changes }))}
          onBack={() => changeStep('edit')}
          onCalculate={calculate}
        />
      );
    case 'result':
      return (
        result && (
          <ResultStep
            t={t}
            {...lang}
            locale={locale}
            result={result}
            hand={hand}
            melds={melds}
            winTileIndex={winTileIndex}
            context={context}
            onBack={() => changeStep('context')}
            onScanAnother={reset}
          />
        )
      );
  }
}
