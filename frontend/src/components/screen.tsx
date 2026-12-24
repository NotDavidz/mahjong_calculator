import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Fonts, GUTTER, MAX_CONTENT_WIDTH } from '@/constants/theme';
import { Icon } from './icon';

type Props = {
  title: string;
  backLabel: string;
  onBack: () => void;
  /** Position in the flow, from 1 to 3. */
  step?: number;
  langLabel: string;
  onToggleLang: () => void;
  /** Sits on the felt at the top. */
  hero?: ReactNode;
  heroColor?: string;
  /** Stays within thumb reach at the bottom. */
  footer?: ReactNode;
  children?: ReactNode;
};

/** Shared frame for every step after the home screen. */
export const Screen = ({
  title,
  backLabel,
  onBack,
  step,
  langLabel,
  onToggleLang,
  hero,
  heroColor = Colors.felt,
  footer,
  children,
}: Props) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <View style={{ backgroundColor: heroColor, paddingTop: insets.top }}>
        <View style={[styles.column, styles.header]}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={backLabel}
            onPress={onBack}
            style={styles.back}
          >
            <Icon name="back" color={Colors.onFelt} size={26} />
          </TouchableOpacity>
          <View style={styles.heading}>
            <Text style={styles.title}>{title}</Text>
            {step && (
              <View style={styles.steps}>
                {[1, 2, 3].map(n => (
                  <View key={n} style={[styles.step, n <= step && styles.stepDone]} />
                ))}
              </View>
            )}
          </View>
          <LangButton label={langLabel} onPress={onToggleLang} />
        </View>
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        style={[styles.scroll, !children && { backgroundColor: heroColor }]}
        contentContainerStyle={styles.scrollContent}
      >
        {hero && (
          <View style={[styles.hero, { backgroundColor: heroColor }]}>
            <View style={styles.column}>{hero}</View>
          </View>
        )}
        {children && <View style={[styles.column, styles.body]}>{children}</View>}
      </ScrollView>

      {footer && (
        <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
          <View style={[styles.column, styles.footerContent]}>{footer}</View>
        </View>
      )}
    </View>
  );
};

export const LangButton = ({ label, onPress }: { label: string; onPress: () => void }) => (
  <TouchableOpacity accessibilityRole="button" onPress={onPress} style={styles.lang}>
    <Text style={styles.langText}>{label}</Text>
  </TouchableOpacity>
);

type SectionProps = { title?: string; aside?: string; children: ReactNode };

/** A white panel in a screen's body. */
export const Section = ({ title, aside, children }: SectionProps) => (
  <View style={styles.section}>
    {title && (
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {aside && <Text style={styles.aside}>{aside}</Text>}
      </View>
    )}
    {children}
  </View>
);

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.page },
  column: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: GUTTER,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10 },
  back: { width: 44, height: 44, marginLeft: -10, alignItems: 'center', justifyContent: 'center' },
  heading: { flex: 1, gap: 6 },
  title: { fontFamily: Fonts.display, fontSize: 26, lineHeight: 28, color: Colors.onFelt },
  steps: { flexDirection: 'row', gap: 4 },
  step: { width: 26, height: 4, borderRadius: 2, backgroundColor: 'rgba(255, 255, 255, 0.25)' },
  stepDone: { backgroundColor: Colors.onFelt },
  lang: {
    minHeight: 40,
    minWidth: 52,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  langText: { fontFamily: Fonts.strong, fontSize: 14, color: Colors.onFelt },
  scroll: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  hero: { paddingTop: 14, paddingBottom: 26, overflow: 'hidden' },
  body: { gap: 14, paddingVertical: 16 },
  footer: { backgroundColor: Colors.card, borderTopWidth: 1, borderTopColor: Colors.line, paddingTop: 12 },
  footerContent: { gap: 10 },
  section: { backgroundColor: Colors.card, borderRadius: 18, padding: 16, gap: 14 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  sectionTitle: { fontFamily: Fonts.display, fontSize: 21, color: Colors.ink },
  aside: { fontFamily: Fonts.body, fontSize: 14, color: Colors.inkMuted },
});
