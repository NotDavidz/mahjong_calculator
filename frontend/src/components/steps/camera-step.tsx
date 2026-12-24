import { CameraView, useCameraPermissions } from 'expo-camera';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';

import { Button } from '@/components/button';
import { LoadingHint } from '@/components/loading-hint';
import { Colors } from '@/constants/theme';
import type { Translation } from '@/i18n/translations';

type Photo = { uri: string; width: number };

type Props = {
  t: Translation;
  loading: boolean;
  onCapture: (takePhoto: () => Promise<Photo>) => void;
  onClose: () => void;
};

const CONTROLS_HEIGHT = 100;

/**
 * The scanner expects the concealed hand above the melds in the photo.
 *
 * The native app is locked to portrait and used with the phone held sideways,
 * so its guide is drawn rotated: melds on the left, concealed hand on the right.
 * A browser photo always matches what is on screen, so there the guide is simply
 * concealed hand on top and melds below.
 */
const isWeb = Platform.OS === 'web';

export const CameraStep = ({ t, loading, onCapture, onClose }: Props) => {
  const camera = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const { height } = useWindowDimensions();

  const granted = permission?.granted;
  const canAsk = permission?.canAskAgain;
  useEffect(() => {
    if (granted === false && canAsk) requestPermission();
  }, [granted, canAsk, requestPermission]);

  const takePhoto = async () => {
    const photo = await camera.current?.takePictureAsync({ quality: 1 });
    if (!photo) throw new Error('The camera returned no photo');
    return photo;
  };

  if (failed || (granted === false && !canAsk)) {
    return (
      <View style={styles.message}>
        <Text style={styles.messageText}>
          {failed ? t.errors.cameraUnavailable : t.errors.cameraPermission}
        </Text>
        <Button label={t.back} variant="secondary" onPress={onClose} />
      </View>
    );
  }

  const disabled = loading || !ready;

  return (
    <View>
      <View style={[styles.container, { height: Math.max(320, Math.min(600, height - 170)) }]}>
        {granted && (
          <CameraView
            ref={camera}
            style={StyleSheet.absoluteFill}
            facing="back"
            autofocus="on"
            onCameraReady={() => setReady(true)}
            onMountError={() => setFailed(true)}
          />
        )}

        <View style={[styles.guide, isWeb && styles.guideWeb]}>
          <View style={styles.guideHalf}>
            <Text style={[styles.guideText, !isWeb && styles.rotated]}>{t.melds}</Text>
          </View>
          <View style={styles.guideDivider} />
          <View style={styles.guideHalf}>
            <Text style={[styles.guideText, !isWeb && styles.rotated]}>{t.concealedHand}</Text>
          </View>
        </View>

        <View style={styles.controls}>
          <Button
            label={t.cancel}
            variant="secondary"
            onPress={onClose}
            disabled={loading}
            style={styles.side}
          />
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={t.scanWithCamera}
            activeOpacity={0.8}
            style={styles.shutter}
            onPress={() => onCapture(takePhoto)}
            disabled={disabled}
          >
            {disabled ? (
              <ActivityIndicator size="small" color={Colors.accent} />
            ) : (
              <View style={styles.shutterInner} />
            )}
          </TouchableOpacity>
          <View style={styles.side} />
        </View>
      </View>
      {loading && <LoadingHint message={t.slowServer} />}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: Colors.border,
    backgroundColor: Colors.black,
  },
  guide: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: CONTROLS_HEIGHT,
    flexDirection: 'row',
  },
  guideWeb: { flexDirection: 'column-reverse' },
  guideHalf: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.overlayLight,
  },
  guideDivider: { flexBasis: 2, backgroundColor: Colors.accent },
  guideText: {
    color: Colors.text,
    fontSize: 28,
    fontWeight: '900',
    opacity: 0.5,
    letterSpacing: 2,
  },
  rotated: { transform: [{ rotate: '90deg' }] },
  controls: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: CONTROLS_HEIGHT,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    backgroundColor: Colors.overlay,
  },
  side: { width: 92 },
  shutter: {
    width: 76,
    height: 76,
    borderRadius: 38,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: Colors.accent,
  },
  shutterInner: { width: 62, height: 62, borderRadius: 31, backgroundColor: Colors.accent },
  message: { gap: 20, marginTop: 60 },
  messageText: { color: Colors.textSoft, fontSize: 16, textAlign: 'center' },
});
