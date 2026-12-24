import type { HandFlow } from '@/hooks/use-hand-flow';
import { useLocale } from '@/i18n/locale';
import { CameraStep } from './steps/camera-step';
import { ContextStep, type GameFacts } from './steps/context-step';
import { EditStep } from './steps/edit-step';

type Props = {
  flow: HandFlow;
  /** Set when the hand belongs to a tracked game, which already knows part of the context. */
  game?: GameFacts;
};

/** The screens of a hand in progress. */
export const HandSteps = ({ flow, game }: Props) => {
  const lang = useLocale();

  switch (flow.step) {
    case 'camera':
      return (
        <CameraStep
          t={lang.t}
          loading={flow.loading}
          notice={flow.notice}
          onCapture={flow.capture}
          onClose={flow.goBack}
        />
      );
    case 'edit':
      return (
        <EditStep
          {...lang}
          notice={flow.notice}
          mode={flow.context.mode}
          tiles={flow.tiles}
          onChange={flow.changeTiles}
          onBack={flow.goBack}
          onNext={() => flow.goTo('context')}
        />
      );
    case 'context':
      return (
        <ContextStep
          {...lang}
          game={game}
          loading={flow.loading}
          notice={flow.notice}
          tiles={flow.tiles}
          winTileIndex={flow.winIndex}
          context={flow.context}
          onSelectWinTile={flow.selectWinTile}
          onChangeContext={flow.changeContext}
          onBack={flow.goBack}
          onCalculate={flow.calculate}
        />
      );
    default:
      return null;
  }
};
