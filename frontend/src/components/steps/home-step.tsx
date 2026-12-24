import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import logo from '@/assets/images/logo.png';
import { Button } from '@/components/button';
import { Notice } from '@/components/notice';
import { LangButton } from '@/components/screen';
import { SlowHint } from '@/components/slow-hint';
import { Tile } from '@/components/tile';
import { Colors, Fonts, GUTTER, MAX_CONTENT_WIDTH } from '@/constants/theme';
import type { Translation } from '@/i18n/translations';

const TABLE_ROWS = [
  ['9p', 'hatsu', '1s', '7m', '0p', '3s', 'ton', '2p', '8m'],
  ['5m', '1p', 'chun', '8s', '1m', 'haku', '6p', '0s', 'pei'],
  ['2s', 'nan', '7p', '0m', '9s', '4p', '3m', 'chun', '6s'],
];
const EXAMPLE_HAND = ['2m', '3m', '4m', '3p', '4p', '0p', '6s', '7s', '8s', '8p', '8p'];
const EXAMPLE_MELD = ['chun', 'chun', 'chun'];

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
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={[styles.felt, { paddingTop: insets.top + 12 }]}>
        <View style={[styles.column, styles.header]}>
          <Image source={logo} style={styles.logo} />
          <LangButton label={langLabel} onPress={onToggleLang} />
        </View>
        <View style={styles.table} aria-hidden>
          {TABLE_ROWS.map((row, index) => (
            <View key={index} style={[styles.tableRow, { marginLeft: index % 2 ? 36 : 0 }]}>
              {/* Repeated so the rows also fill wide screens. */}
              {[...row, ...row, ...row].map((tile, i) => (
                <Tile key={i} name={tile} width={62} />
              ))}
            </View>
          ))}
        </View>
        <View style={[styles.column, styles.intro]}>
          <Text style={styles.title}>{t.title}</Text>
          <Text style={styles.subtitle}>{t.subtitle}</Text>
        </View>
      </View>

      <View style={[styles.column, styles.actions, { paddingBottom: insets.bottom + 20 }]}>
        {notice && <Notice message={notice} />}
        <Button
          label={loading ? t.analyzing : t.scanWithCamera}
          icon="camera"
          loading={loading}
          onPress={onOpenCamera}
        />
        {loading && <SlowHint message={t.slowServer} />}
        <View style={styles.pair}>
          <Button
            label={t.uploadFromGallery}
            icon="photo"
            variant="secondary"
            disabled={loading}
            onPress={onPickPhoto}
            style={styles.half}
          />
          <Button
            label={t.enterManually}
            icon="tiles"
            variant="secondary"
            disabled={loading}
            onPress={onEnterManually}
            style={styles.half}
          />
        </View>

        <View style={styles.guide}>
          <Text style={styles.guideTitle}>{t.layoutTitle}</Text>
          <Text style={styles.guideText}>{t.layoutHint}</Text>
          <View style={styles.guidePhoto} aria-hidden>
            <View style={styles.guideRow}>
              {EXAMPLE_HAND.map((tile, index) => (
                <Tile key={index} name={tile} width={22} />
              ))}
            </View>
            <View style={styles.guideRow}>
              {EXAMPLE_MELD.map((tile, index) => (
                <Tile key={index} name={tile} width={22} />
              ))}
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.page },
  content: { flexGrow: 1 },
  column: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: GUTTER,
  },
  felt: { backgroundColor: Colors.felt, overflow: 'hidden', paddingBottom: 24 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', zIndex: 1 },
  logo: { width: 48, height: 48 },
  table: {
    alignItems: 'center',
    gap: 8,
    marginTop: 30,
    marginBottom: 14,
    transform: [{ rotate: '-7deg' }],
  },
  tableRow: { flexDirection: 'row', gap: 6 },
  intro: { gap: 4, marginTop: 14 },
  title: { fontFamily: Fonts.display, fontSize: 44, lineHeight: 46, color: Colors.onFelt },
  subtitle: { fontFamily: Fonts.body, fontSize: 17, lineHeight: 23, color: Colors.onFeltMuted },
  actions: { gap: 12, paddingTop: 20 },
  pair: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
  guide: { marginTop: 12, gap: 6 },
  guideTitle: { fontFamily: Fonts.display, fontSize: 21, color: Colors.ink },
  guideText: { fontFamily: Fonts.body, fontSize: 15, lineHeight: 21, color: Colors.inkMuted },
  guidePhoto: {
    marginTop: 8,
    backgroundColor: Colors.felt,
    borderRadius: 14,
    paddingVertical: 18,
    gap: 18,
    alignItems: 'center',
  },
  guideRow: { flexDirection: 'row', gap: 2 },
});
