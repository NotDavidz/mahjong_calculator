import { useEffect } from 'react';
import { BackHandler, Platform } from 'react-native';

/** Make Android's back button do `onBack` instead of leaving the page. Null restores it. */
export const useBackButton = (onBack: (() => void) | null) => {
  useEffect(() => {
    if (!onBack || Platform.OS === 'web') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack();
      return true;
    });
    return () => subscription.remove();
  }, [onBack]);
};
