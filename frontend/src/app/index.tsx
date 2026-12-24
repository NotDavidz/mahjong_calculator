import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
import {
  LayoutAnimation,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { CameraStep } from '@/components/steps/camera-step';
import { ContextStep } from '@/components/steps/context-step';
import { EditStep } from '@/components/steps/edit-step';
import { ResultStep } from '@/components/steps/result-step';
import { UploadStep } from '@/components/steps/upload-step';
import { Colors, MAX_CONTENT_WIDTH } from '@/constants/theme';
import { TRANSLATIONS, type Locale } from '@/i18n/translations';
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
import type { GameContext, Meld, ScoreResult } from '@/types';

type Step = 'upload' | 'camera' | 'edit' | 'context' | 'result';
type Photo = { uri: string; width: number };

export default function IndexScreen() {
  const [locale, setLocale] = useState<Locale>('en');
  const t = TRANSLATIONS[locale];

  const [step, setStep] = useState<Step>('upload');
  const [loading, setLoading] = useState(false);

  const [hand, setHand] = useState<string[]>([]);
  const [melds, setMelds] = useState<Meld[]>([]);
  const [winTileIndex, setWinTileIndex] = useState<number | null>(null);
  const [context, setContext] = useState<GameContext>(DEFAULT_CONTEXT);
  const [result, setResult] = useState<ScoreResult | null>(null);

  useEffect(wakeServer, []);

  const changeStep = (next: Step) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setStep(next);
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
    changeStep('upload');
  };

  const scan = async (getPhoto: () => Promise<Photo | null>, keepCopy: boolean) => {
    setLoading(true);
    try {
      const photo = await getPhoto();
      if (!photo) return;

      const uri = await prepareImage(photo.uri, photo.width);
      if (keepCopy) await savePhoto(uri);

      const scanned = await scanImage(uri);
      changeHand(scanned.closed_hand_raw);
      setMelds(scanned.meld_options[0] ?? []);
      changeStep('edit');

      if (scanned.bottom_row_raw.length > 0 && scanned.meld_options.length === 0) {
        alert(t.errors.meldsNotRead);
      }
    } catch (error) {
      console.error('Scan failed:', error);
      alert(error instanceof NoTilesError ? t.errors.noTilesFound : t.errors.scanFailed);
    } finally {
      setLoading(false);
    }
  };

  const pickPhoto = async (): Promise<Photo | null> => {
    const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] });
    return picked.canceled ? null : picked.assets[0];
  };

  const calculate = async () => {
    if (winTileIndex === null) {
      alert(t.errors.noWinningTile);
      return;
    }

    setLoading(true);
    try {
      setResult(
        await calculateScore(buildScoreRequest(hand, hand[winTileIndex], melds, context))
      );
      changeStep('result');
    } catch (error) {
      if (error instanceof InvalidHandError) {
        const reason = t.errors.codes[error.message] ?? t.errors.codes.invalid_hand;
        alert(`${t.errors.invalidHand}: ${reason}`);
      } else {
        console.error('Calculation failed:', error);
        alert(t.errors.calculateFailed);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>{t.title}</Text>
          <TouchableOpacity
            accessibilityRole="button"
            style={styles.langButton}
            onPress={() => setLocale(locale === 'en' ? 'zh' : 'en')}
          >
            <Text style={styles.langButtonText}>{locale === 'en' ? '中文' : 'EN'}</Text>
          </TouchableOpacity>
        </View>

        {step === 'upload' && (
          <UploadStep
            t={t}
            loading={loading}
            onOpenCamera={() => changeStep('camera')}
            onPickPhoto={() => scan(pickPhoto, false)}
            onEnterManually={() => changeStep('edit')}
          />
        )}
        {step === 'camera' && (
          <CameraStep
            t={t}
            loading={loading}
            onCapture={takePhoto => scan(takePhoto, true)}
            onClose={() => changeStep('upload')}
          />
        )}
        {step === 'edit' && (
          <EditStep
            t={t}
            hand={hand}
            melds={melds}
            onChangeHand={changeHand}
            onChangeMelds={setMelds}
            onBack={reset}
            onNext={() => changeStep('context')}
          />
        )}
        {step === 'context' && (
          <ContextStep
            t={t}
            locale={locale}
            loading={loading}
            hand={hand}
            melds={melds}
            winTileIndex={winTileIndex}
            context={context}
            onSelectWinTile={setWinTileIndex}
            onChangeContext={changes => setContext(prev => ({ ...prev, ...changes }))}
            onBack={() => changeStep('edit')}
            onCalculate={calculate}
          />
        )}
        {step === 'result' && result && (
          <ResultStep
            t={t}
            locale={locale}
            result={result}
            context={context}
            onBack={() => changeStep('context')}
            onScanAnother={reset}
          />
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: Colors.background },
  container: {
    flexGrow: 1,
    alignItems: 'center',
    paddingTop: 70,
    paddingHorizontal: 20,
    paddingBottom: 50,
  },
  content: { width: '100%', maxWidth: MAX_CONTENT_WIDTH },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },
  title: { flexShrink: 1, fontSize: 30, fontWeight: '800', color: Colors.text, letterSpacing: -0.5 },
  langButton: {
    backgroundColor: Colors.surface,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  langButtonText: { color: Colors.textSoft, fontSize: 13, fontWeight: '700', letterSpacing: 0.5 },
});
