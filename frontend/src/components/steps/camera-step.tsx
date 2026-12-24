import { CameraView, useCameraPermissions } from 'expo-camera';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { Notice } from '@/components/notice';
import { SlowHint } from '@/components/slow-hint';
import { Colors, Fonts, GUTTER } from '@/constants/theme';
import type { Translation } from '@/i18n/translations';

type Photo = { uri: string; width: number };

type Props = {
  t: Translation;
  loading: boolean;
  notice: string | null;
  onCapture: (takePhoto: () => Promise<Photo>) => void;
  onClose: () => void;
};

/**
 * The scanner expects the concealed hand above the melds in the photo.
 *
 * The native app is locked to portrait and used with the phone held sideways,
 * so its guide is drawn rotated: melds on the left, concealed hand on the right.
 * A browser photo always matches what is on screen, so there the guide is simply
 * concealed hand on top and melds below.
 */
const isWeb = Platform.OS === 'web';

export const CameraStep = ({ t, loading, notice, onCapture, onClose }: Props) => {
  const camera = useRef<CameraView>(null);
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const [ready, setReady] = useState(false);
  const [problem, setProblem] = useState<'cameraPermission' | 'cameraUnavailable' | null>(null);

  const granted = permission?.granted;
  useEffect(() => {
    if (granted !== false) return;
    requestPermission()
      .then(result => {
        if (!result.granted) setProblem('cameraPermission');
      })
      .catch(() => setProblem('cameraUnavailable'));
  }, [granted, requestPermission]);

  const takePhoto = async () => {
    const photo = await camera.current?.takePictureAsync({ quality: 1 });
    if (!photo) throw new Error('The camera returned no photo');
    return photo;
  };

  const message = problem ? t.errors[problem] : notice;
  const labelStyle = [styles.frameLabel, !isWeb && styles.rotated];

  return (
    <View style={styles.screen}>
      {granted && !problem && (
        <CameraView
          ref={camera}
          style={StyleSheet.absoluteFill}
          facing="back"
          autofocus="on"
          onCameraReady={() => setReady(true)}
          onMountError={() => setProblem('cameraUnavailable')}
        />
      )}

      <View style={[styles.top, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={t.cancel}
          disabled={loading}
          onPress={onClose}
          style={styles.close}
        >
          <Icon name="close" color={Colors.onFelt} size={26} />
        </TouchableOpacity>
      </View>

      {problem ? (
        <View style={styles.problem} />
      ) : (
        <View style={[styles.frames, isWeb && styles.framesWeb]}>
          <View style={[styles.frame, styles.meldFrame]}>
            <Text style={labelStyle}>{t.melds}</Text>
          </View>
          <View style={[styles.frame, styles.handFrame]}>
            <Text style={labelStyle}>{t.concealedHand}</Text>
          </View>
        </View>
      )}

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 20 }]}>
        {message && <Notice message={message} />}
        {problem ? (
          <Button label={t.back} variant="secondary" onPress={onClose} />
        ) : (
          <>
            {loading && (
              <>
                <Text style={styles.status}>{t.analyzing}</Text>
                <SlowHint message={t.slowServer} color={Colors.onFeltMuted} />
              </>
            )}
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={t.scanWithCamera}
              activeOpacity={0.8}
              disabled={loading || !ready}
              onPress={() => onCapture(takePhoto)}
              style={styles.shutter}
            >
              {loading || !ready ? (
                <ActivityIndicator color={Colors.onFelt} />
              ) : (
                <View style={styles.shutterInner} />
              )}
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.black },
  top: { backgroundColor: Colors.overlay, paddingHorizontal: 8, paddingBottom: 8 },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  problem: { flex: 1 },
  frames: { flex: 1, flexDirection: 'row', gap: 14, padding: GUTTER },
  framesWeb: { flexDirection: 'column-reverse' },
  frame: {
    borderWidth: 3,
    borderColor: Colors.onFelt,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  handFrame: { flex: 3 },
  meldFrame: { flex: 2, borderStyle: 'dashed' },
  frameLabel: {
    fontFamily: Fonts.display,
    fontSize: 22,
    color: Colors.onFelt,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowRadius: 6,
  },
  rotated: { width: 220, textAlign: 'center', transform: [{ rotate: '90deg' }] },
  bottom: {
    backgroundColor: Colors.overlay,
    paddingTop: 16,
    paddingHorizontal: GUTTER,
    gap: 12,
  },
  status: { fontFamily: Fonts.strong, fontSize: 17, color: Colors.onFelt, textAlign: 'center' },
  shutter: {
    alignSelf: 'center',
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 4,
    borderColor: Colors.onFelt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInner: { width: 60, height: 60, borderRadius: 30, backgroundColor: Colors.red },
});
