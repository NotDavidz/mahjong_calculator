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
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { Notice } from '@/components/notice';
import { SlowHint } from '@/components/slow-hint';
import { Colors, Fonts, GUTTER } from '@/constants/theme';
import type { Translation } from '@/i18n/translations';
import type { Photo } from '@/types';


type Props = {
  t: Translation;
  loading: boolean;
  notice: string | null;
  onCapture: (takePhoto: () => Promise<Photo>) => void;
  onClose: () => void;
};

/**
 * A hand is one long row, so it is photographed with the phone held sideways.
 * The scanner needs the concealed hand above the melds in the final photo.
 *
 * - Portrait screen: the guide is drawn turned, to be read with the phone rotated
 *   to the left. The right edge of the screen is then the top of the photo.
 * - Landscape screen (a browser that has rotated, or a computer): the guide is
 *   upright.
 */
const needsTurning = (sideways: boolean, photo: { width: number; height: number }) =>
  // A browser photo always matches the screen. A native one may already have been
  // turned using the motion sensor, which is unreliable when held over a table.
  sideways && (Platform.OS === 'web' || photo.height > photo.width);

/** On the web, the event is the browser's own error, though its type leaves out the name. */
const isRefusal = (event: object) => 'name' in event && event.name === 'NotAllowedError';

export const CameraStep = ({ t, loading, notice, onCapture, onClose }: Props) => {
  const camera = useRef<CameraView>(null);
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const [ready, setReady] = useState(false);
  const [problem, setProblem] = useState<'cameraPermission' | 'cameraUnavailable' | null>(null);

  const { width, height } = useWindowDimensions();
  const sideways = height > width;

  // A browser asks when the camera starts. Asking beforehand as well can prompt twice.
  const granted = Platform.OS === 'web' || permission?.granted;
  useEffect(() => {
    if (granted !== false) return;
    requestPermission()
      .then(result => {
        if (!result.granted) setProblem('cameraPermission');
      })
      .catch(() => setProblem('cameraUnavailable'));
  }, [granted, requestPermission]);

  const takePhoto = async (): Promise<Photo> => {
    const photo = await camera.current?.takePictureAsync({ quality: 1 });
    if (!photo) throw new Error('The camera returned no photo');
    return { uri: photo.uri, width: photo.width, turnLeft: needsTurning(sideways, photo) };
  };

  const message = problem ? t.errors[problem] : notice;
  const labelStyle = [styles.frameLabel, sideways && styles.turned];

  return (
    <View style={[styles.screen, !sideways && styles.screenLandscape]}>
      {granted && !problem && (
        <CameraView
          ref={camera}
          style={StyleSheet.absoluteFill}
          facing="back"
          autofocus="on"
          onCameraReady={() => setReady(true)}
          onMountError={event => setProblem(isRefusal(event) ? 'cameraPermission' : 'cameraUnavailable')}
        />
      )}

      <View style={[styles.top, { paddingTop: insets.top + 8, paddingLeft: insets.left + 8 }]}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={t.cancel}
          disabled={loading}
          onPress={onClose}
          style={styles.close}
        >
          <Icon name="close" color={Colors.onFelt} size={26} />
        </TouchableOpacity>
        {sideways && !problem && <Text style={styles.instruction}>{t.turnPhone}</Text>}
      </View>

      <View style={styles.stage}>
        <View style={[styles.frames, !sideways && styles.framesLandscape]}>
          {!problem && (
            <>
              <View style={styles.frame}>
                <Text style={labelStyle}>{t.melds}</Text>
              </View>
              <View style={styles.frame}>
                <Text style={labelStyle}>{t.concealedHand}</Text>
              </View>
            </>
          )}
        </View>
        {message && <Notice message={message} />}
      </View>

      <View
        style={[
          styles.controls,
          { paddingBottom: insets.bottom + 20, paddingRight: insets.right + GUTTER },
        ]}
      >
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
  screenLandscape: { flexDirection: 'row' },
  top: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.overlay,
    paddingHorizontal: 8,
    paddingBottom: 8,
  },
  instruction: {
    flex: 1,
    alignSelf: 'center',
    marginRight: 44,
    fontFamily: Fonts.strong,
    fontSize: 16,
    color: Colors.onFelt,
    textAlign: 'center',
  },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  stage: { flex: 1, padding: GUTTER, gap: 14 },
  frames: { flex: 1, flexDirection: 'row', gap: 14 },
  framesLandscape: { flexDirection: 'column-reverse' },
  frame: {
    flex: 1,
    borderWidth: 3,
    borderColor: Colors.onFelt,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  frameLabel: {
    fontFamily: Fonts.display,
    fontSize: 22,
    color: Colors.onFelt,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowRadius: 6,
  },
  turned: { width: 220, textAlign: 'center', transform: [{ rotate: '90deg' }] },
  controls: {
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    minWidth: 120,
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
