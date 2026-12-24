import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { LoadingHint } from '@/components/loading-hint';
import { Colors } from '@/constants/theme';
import type { Translation } from '@/i18n/translations';

type Props = {
  t: Translation;
  loading: boolean;
  onOpenCamera: () => void;
  onPickPhoto: () => void;
  onEnterManually: () => void;
};

export const UploadStep = ({ t, loading, onOpenCamera, onPickPhoto, onEnterManually }: Props) => (
  <View style={styles.container}>
    <Button
      label={loading ? t.analyzing : t.scanWithCamera}
      onPress={onOpenCamera}
      disabled={loading}
    />
    <Button
      label={t.uploadFromGallery}
      variant="secondary"
      onPress={onPickPhoto}
      disabled={loading}
    />
    <Button
      label={t.enterManually}
      variant="secondary"
      onPress={onEnterManually}
      disabled={loading}
    />
    {loading && (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={Colors.accent} />
        <LoadingHint message={t.slowServer} />
      </View>
    )}
  </View>
);

const styles = StyleSheet.create({
  container: { width: '85%', alignSelf: 'center', marginTop: 60, gap: 20 },
  loading: { marginTop: 20 },
});
