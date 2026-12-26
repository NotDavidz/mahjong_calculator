import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ScoreTable } from '@/components/score-table';
import { Screen, Section } from '@/components/screen';
import { SegmentedControl } from '@/components/segmented-control';
import { SmallHand, TileRow } from '@/components/small-hand';
import { Colors, Fonts } from '@/constants/theme';
import guide from '@/data/yaku-guide.json';
import { useLocale } from '@/i18n/locale';
import { RULES } from '@/i18n/rules';
import type { Translation } from '@/i18n/translations';
import { getYakuName } from '@/i18n/yaku';
import { parseMeld, parseTiles, type YakuGuideEntry } from '@/lib/yaku-guide';

export { ErrorScreen as ErrorBoundary } from '@/components/error-screen';

type Tab = 'yaku' | 'scoring' | 'rules';

const GROUPS = ['1', '2', '3', 'yakuman'] as const;
type Group = (typeof GROUPS)[number];

const groupOf = ({ closed }: YakuGuideEntry): Group =>
  closed === 'Yakuman' ? 'yakuman' : closed >= 3 ? '3' : closed === 2 ? '2' : '1';

/** Reference for every yaku, how points are counted, and the rules. */
export default function RulesScreen() {
  const lang = useLocale();
  const { t, locale } = lang;
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('yaku');
  const [group, setGroup] = useState<Group>('1');
  const { rules, fu, fuSets, fuNotes } = RULES[locale];

  return (
    <Screen
      {...lang}
      title={t.guide.title}
      backLabel={t.back}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))}
    >
      <SegmentedControl<Tab>
        label={t.guide.title}
        options={[
          { value: 'yaku', label: t.yaku },
          { value: 'scoring', label: t.guide.scoring },
          { value: 'rules', label: t.guide.rules },
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === 'yaku' && (
        <>
          <SegmentedControl<Group>
            label={t.han}
            options={GROUPS.map(value => ({
              value,
              label: value === 'yakuman' ? t.tiers.yakuman : `${value}${value === '3' ? '+' : ''} ${t.han}`,
            }))}
            value={group}
            onChange={setGroup}
          />
          {(guide as YakuGuideEntry[])
            .filter(entry => groupOf(entry) === group)
            .map(entry => (
              <Section
                key={entry.yaku}
                title={entry.title?.[locale] ?? getYakuName(entry.yaku, locale)}
              >
                <View style={styles.badges}>
                  <Text style={styles.badge}>{worth(entry, t)}</Text>
                  <Text style={[styles.badge, styles.quietBadge]}>
                    {entry.open === null
                      ? t.guide.closedOnly
                      : entry.open === entry.closed
                        ? t.guide.openOrClosed
                        : t.guide.openWorth(entry.open)}
                  </Text>
                </View>
                <Text style={styles.text}>{entry.text[locale]}</Text>
                {entry.example && <Example example={entry.example} />}
              </Section>
            ))}
        </>
      )}

      {tab === 'scoring' && (
        <>
          <ScoreTable t={t} />
          <Section title={t.guide.countingFu}>
            <View>
              {fu.map((row, index) => (
                <View key={row.label} style={[styles.row, index > 0 && styles.divider]}>
                  <Text style={[styles.text, styles.rowLabel]}>{row.label}</Text>
                  <Text style={styles.value}>{row.fu}</Text>
                </View>
              ))}
            </View>
            <View>
              {[fuSets.headers, ...fuSets.rows].map((cells, index) => (
                <View key={index} style={[styles.row, index > 0 && styles.divider]}>
                  {cells.map((cell, column) => (
                    <Text
                      key={column}
                      style={
                        column === 0
                          ? [styles.text, styles.rowLabel]
                          : [styles.value, styles.setCell, index === 0 && styles.header]
                      }
                    >
                      {cell}
                    </Text>
                  ))}
                </View>
              ))}
            </View>
            {fuNotes.map(note => (
              <Text key={note} style={styles.text}>
                {note}
              </Text>
            ))}
          </Section>
        </>
      )}

      {tab === 'rules' &&
        rules.map(section => (
          <Section key={section.title} title={section.title}>
            {section.blocks.map((block, index) =>
              'text' in block ? (
                <Text key={index} style={styles.text}>
                  {block.text}
                </Text>
              ) : (
                <View key={index} style={styles.tiles}>
                  <View style={styles.groups}>
                    {block.tiles.split(' ').map((tiles, i) => (
                      <TileRow
                        key={i}
                        size={block.caption ? undefined : WHOLE_HAND_TILE}
                        tiles={parseTiles(tiles)}
                      />
                    ))}
                  </View>
                  {block.caption && <Text style={styles.caption}>{block.caption}</Text>}
                </View>
              )
            )}
          </Section>
        ))}
    </Screen>
  );
}

/** Small enough for a whole hand in groups to fit across a narrow phone. */
const WHOLE_HAND_TILE = 16;

const worth = ({ closed, double }: YakuGuideEntry, t: Translation) =>
  closed === 'Yakuman' ? (double ? t.yakumanMultiples[0] : t.tiers.yakuman) : `${closed} ${t.han}`;

const Example = ({ example }: { example: NonNullable<YakuGuideEntry['example']> }) => {
  const hand = parseTiles(example.hand);
  return (
    <SmallHand
      hand={hand}
      winIndex={hand.lastIndexOf(parseTiles(example.win)[0])}
      melds={(example.melds ?? []).map(parseMeld)}
    />
  );
};

const styles = StyleSheet.create({
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: -4 },
  badge: {
    fontFamily: Fonts.strong,
    fontSize: 14,
    color: Colors.onFelt,
    backgroundColor: Colors.red,
    borderRadius: 8,
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  quietBadge: { color: Colors.ink, backgroundColor: Colors.control },
  text: { fontFamily: Fonts.body, fontSize: 16, lineHeight: 22, color: Colors.ink },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 42, paddingVertical: 8 },
  divider: { borderTopWidth: 1, borderTopColor: Colors.line },
  rowLabel: { flex: 1 },
  value: { fontFamily: Fonts.strong, fontSize: 16, color: Colors.ink },
  setCell: { width: 84, textAlign: 'right' },
  header: { fontFamily: Fonts.body, fontSize: 14, color: Colors.inkMuted },
  tiles: { backgroundColor: Colors.felt, borderRadius: 14, padding: 12, gap: 10 },
  groups: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  caption: { fontFamily: Fonts.body, fontSize: 14, color: Colors.onFeltMuted },
});
