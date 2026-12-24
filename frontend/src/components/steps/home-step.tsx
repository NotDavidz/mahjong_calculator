import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import logo from '@/assets/images/logo.png';
import { Button } from '@/components/button';
import { Notice } from '@/components/notice';
import { LangButton } from '@/components/screen';
import { SlowHint } from '@/components/slow-hint';
import { Colors, Fonts, MAX_CONTENT_WIDTH } from '@/constants/theme';
import type { Translation } from '@/i18n/translations';

type Props = {
  t: Translation;
  loading: boolean;
  notice: string | null;
  langLabel: string;
  onToggleLang: () => void;
  onOpenCamera: () => void;
  onPickPhoto: () => void;
  onEnterManually: () => void;
};

export const HomeStep = ({
  t,
  loading,
  notice,
  langLabel,
  onToggleLang,
  onOpenCamera,
  onPickPhoto,
  onEnterManually,
}: Props) => {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 28 },
      ]}
    >
      <View style={styles.header}>
        <LangButton label={langLabel} onPress={onToggleLang} />
      </View>

      <View style={styles.brand}>
        <Image source={logo} style={styles.logo} />
        <Text style={styles.title}>{t.title}</Text>
      </View>

      <View style={styles.actions}>
        {notice && <Notice message={notice} />}
        <Button
          label={loading ? t.analyzing : t.scanWithCamera}
          icon="camera"
          loading={loading}
          onPress={onOpenCamera}
        />
        <View style={styles.pair}>
          <Button
            label={t.uploadFromGallery}
            variant="quiet"
            disabled={loading}
            onPress={onPickPhoto}
            style={styles.half}
          />
          <Button
            label={t.enterManually}
            variant="quiet"
            disabled={loading}
            onPress={onEnterManually}
            style={styles.half}
          />
        </View>
        {loading ? (
          <SlowHint message={t.slowServer} color={Colors.onFeltMuted} />
        ) : (
          <Text style={styles.hint}>{t.layoutHint}</Text>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.felt },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: 24,
  },
  header: { alignItems: 'flex-end' },
  brand: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    paddingVertical: 32,
  },
  logo: { width: 112, height: 112 },
  title: {
    fontFamily: Fonts.display,
    fontSize: 40,
    lineHeight: 44,
    color: Colors.onFelt,
    textAlign: 'center',
  },
  actions: { gap: 12 },
  pair: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
  hint: {
    fontFamily: Fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.onFeltMuted,
    textAlign: 'center',
    marginTop: 4,
  },
});
