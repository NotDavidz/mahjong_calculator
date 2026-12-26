import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';

import { HandSteps } from '@/components/hand-steps';
import { MODES } from '@/components/mode-list';
import { HomeStep } from '@/components/steps/home-step';
import { ResultStep } from '@/components/steps/result-step';
import { useBackButton } from '@/hooks/use-back-button';
import { useHandFlow, type ScoredHand } from '@/hooks/use-hand-flow';
import { useLocale } from '@/i18n/locale';
import { wakeServer } from '@/lib/api';
import { load, save } from '@/lib/storage';
import type { GameMode } from '@/types';

export { ErrorScreen as ErrorBoundary } from '@/components/error-screen';

/** Home, and the calculator for a single hand. */
export default function IndexScreen() {
  const lang = useLocale();
  const router = useRouter();
  const [mode, setMode] = useState<GameMode>('four');
  const [scored, setScored] = useState<ScoredHand | null>(null);
  const flow = useHandFlow(lang.t, setScored);

  useEffect(() => {
    wakeServer();
    const saved = MODES.find(value => value === load('mode'));
    if (saved) setMode(saved);
  }, []);

  const backToContext = () => {
    setScored(null);
    flow.goTo('context');
  };
  useBackButton(scored ? backToContext : null);

  if (flow.step) return <HandSteps flow={flow} />;
  if (scored) {
    return (
      <ResultStep
        {...lang}
        scored={scored}
        onBack={backToContext}
        onNewHand={() => setScored(null)}
      />
    );
  }
  return (
    <HomeStep
      {...lang}
      mode={mode}
      onChangeMode={next => {
        setMode(next);
        save('mode', next);
      }}
      loading={flow.loading}
      notice={flow.notice}
      onStart={source => flow.begin(source, { mode })}
      onCancel={flow.cancel}
      onOpenGame={() => router.push('/game')}
      onOpenRules={() => router.push('/rules')}
    />
  );
}
