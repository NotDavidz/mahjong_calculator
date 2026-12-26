import { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import logo from '@/assets/images/logo.png';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { ModeList } from '@/components/mode-list';
import { Notice } from '@/components/notice';
import { LangButton } from '@/components/screen';
import { PhotoGuide } from '@/components/photo-guide';
import { Sheet } from '@/components/sheet';
import { SlowHint } from '@/components/slow-hint';
import { Colors, Fonts, MAX_CONTENT_WIDTH } from '@/constants/theme';
import type { HandSource } from '@/hooks/use-hand-flow';
import type { Translation } from '@/i18n/translations';
import type { GameMode } from '@/types';

type Props = {
  t: Translation;
  loading: boolean;
  notice: string | null;
  langLabel: string;
  onToggleLang: () => void;
  mode: GameMode;
  onChangeMode: (mode: GameMode) => void;
  onStart: (source: HandSource) => void;
  onCancel: () => void;
  onOpenGame: () => void;
  onOpenRules: () => void;
};

export const HomeStep = ({
  t,
  loading,
  notice,
  langLabel,
  onToggleLang,
  mode,
  onChangeMode,
  onStart,
  onCancel,
  onOpenGame,
  onOpenRules,
}: Props) => {
  const insets = useSafeAreaInsets();
  const [choosingMode, setChoosingMode] = useState(false);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 28 },
      ]}
    >
      <View style={styles.header}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityHint={t.changeMode}
          disabled={loading}
          onPress={() => setChoosingMode(true)}
          style={styles.mode}
        >
          <Icon name="players" color={Colors.onFelt} size={18} />
          <Text style={styles.modeText}>{t.modes[mode].name}</Text>
          <Icon name="expand" color={Colors.onFeltMuted} size={16} />
        </TouchableOpacity>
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
          onPress={() => onStart('camera')}
        />
        <View style={styles.pair}>
          <Button
            label={t.uploadFromGallery}
            icon="photo"
            variant="quiet"
            disabled={loading}
            onPress={() => onStart('photo')}
            style={styles.half}
          />
          <Button
            label={t.enterManually}
            icon="tiles"
            variant="quiet"
            disabled={loading}
            onPress={() => onStart('manual')}
            style={styles.half}
          />
        </View>
        <View style={styles.pair}>
          <Button
            label={t.fullGame}
            icon="game"
            variant="outline"
            disabled={loading}
            onPress={onOpenGame}
            style={styles.half}
          />
          <Button
            label={t.guide.title}
            icon="rules"
            variant="outline"
            disabled={loading}
            onPress={onOpenRules}
            style={styles.half}
          />
        </View>
        {loading ? (
          <>
            <SlowHint message={t.slowServer} color={Colors.onFeltMuted} />
            <Button label={t.cancel} variant="quiet" onPress={onCancel} />
          </>
        ) : (
          <PhotoGuide t={t} />
        )}
      </View>

      {choosingMode && (
        <Sheet title={t.changeMode} onClose={() => setChoosingMode(false)}>
          <ModeList
            t={t}
            value={mode}
            onChange={next => {
              onChangeMode(next);
              setChoosingMode(false);
            }}
          />
        </Sheet>
      )}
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
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  mode: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 40, flexShrink: 1 },
  modeText: { fontFamily: Fonts.strong, fontSize: 15, color: Colors.onFelt, flexShrink: 1 },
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
});
