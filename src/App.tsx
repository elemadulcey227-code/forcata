import { AnimatePresence, MotionConfig } from 'motion/react';
import { useEffect, useState, type ReactNode } from 'react';
import { notifier, type DeliveryStatus } from './application/notifier';
import { LetterModal } from './components/LetterModal';
import { TrainingPromptModal } from './components/TrainingPromptModal';
import { ConfirmScreen } from './components/screens/ConfirmScreen';
import { FinalScreen } from './components/screens/FinalScreen';
import { FoodScreen } from './components/screens/FoodScreen';
import { InviteScreen } from './components/screens/InviteScreen';
import { RoutinePickerScreen } from './components/screens/RoutinePickerScreen';
import { RoutineScreen } from './components/screens/RoutineScreen';
import { ScheduleScreen } from './components/screens/ScheduleScreen';
import { BackgroundDecor } from './components/ui/BackgroundDecor';
import { BrandFooterMark, Logo } from './components/ui/Logo';
import {
  AppointmentResponse,
  type AppointmentSummary,
  type DateAnswers,
} from './domain/appointment';
import {
  routineCatalog,
  type FoodId,
  type RoutineId,
} from './domain/catalog';

type Screen = 'invite' | 'confirm' | 'schedule' | 'food' | 'routinePicker' | 'routine' | 'final';

interface Draft {
  readonly confirmed: boolean;
  readonly date: string;
  readonly time: string;
  readonly food: FoodId | null;
  readonly training: boolean | null;
  readonly routine: RoutineId | null;
}

const INITIAL_DRAFT: Draft = {
  confirmed: false,
  date: '',
  time: '',
  food: null,
  training: null,
  routine: null,
};

function buildValidAnswers(
  draft: Draft,
  training: boolean,
  routine: RoutineId | null,
): DateAnswers | null {
  const response = AppointmentResponse.tryFrom({
    confirmed: draft.confirmed,
    date: draft.date,
    time: draft.time,
    food: draft.food,
    training,
    routine: training ? routine : null,
  });
  return response ? response.answers : null;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('invite');
  const [draft, setDraft] = useState<Draft>(INITIAL_DRAFT);
  const [letterOpen, setLetterOpen] = useState(true);
  const [trainingPromptOpen, setTrainingPromptOpen] = useState(false);
  const [summary, setSummary] = useState<AppointmentSummary | null>(null);
  const [deliveryStatus, setDeliveryStatus] = useState<DeliveryStatus>('idle');

  useEffect(() => {
    const flush = () => {
      void notifier.flush().catch(() => undefined);
    };

    flush();
    window.addEventListener('online', flush);
    return () => window.removeEventListener('online', flush);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [screen]);

  const handleInviteYes = () => {
    setDraft((previous) => ({ ...previous, confirmed: true }));
    setScreen('confirm');
  };

  const handleConfirm = () => {
    setScreen('schedule');
  };

  const handleScheduleContinue = (date: string, time: string) => {
    setDraft((previous) => ({ ...previous, date, time }));
    setScreen('food');
  };

  const handleFoodSelect = (food: FoodId) => {
    setDraft((previous) => ({ ...previous, food }));
  };

  const handleFoodContinue = () => {
    setTrainingPromptOpen(true);
  };

  const finish = (training: boolean, routine: RoutineId | null) => {
    const answers = buildValidAnswers(draft, training, routine);
    if (!answers) {
      return;
    }

    const response = AppointmentResponse.from(answers);
    setDraft((previous) => ({
      ...previous,
      training,
      routine: training ? (routine ?? null) : null,
    }));
    setSummary(response.summary);
    setScreen('final');
    setDeliveryStatus('sending');

    void notifier
      .notify(answers)
      .then((outcome) => setDeliveryStatus(outcome))
      .catch(() => setDeliveryStatus('queued'));
  };

  const handleTrainingYes = () => {
    setDraft((previous) => ({ ...previous, training: true, routine: null }));
    setTrainingPromptOpen(false);
    setScreen('routinePicker');
  };

  const handleTrainingNo = () => {
    setTrainingPromptOpen(false);
    finish(false, null);
  };

  const handleTrainingClose = () => {
    setTrainingPromptOpen(false);
  };

  const handleChooseRoutine = (routineId: RoutineId) => {
    setDraft((previous) => ({ ...previous, training: true, routine: routineId }));
    setScreen('routine');
  };

  const handleRoutineBack = () => {
    setDraft((previous) => ({ ...previous, routine: null }));
    setScreen('routinePicker');
  };

  const handlePickerBack = () => {
    setDraft((previous) => ({ ...previous, training: null, routine: null }));
    setScreen('food');
  };

  const activeRoutine =
    screen === 'routine' && draft.routine ? routineCatalog.get(draft.routine) : null;

  const handleRoutineComplete = () => {
    finish(true, activeRoutine?.id ?? null);
  };

  let content: ReactNode;
  switch (screen) {
    case 'invite':
      content = (
        <InviteScreen key="invite" onYes={handleInviteYes} evaderActive={!letterOpen} />
      );
      break;
    case 'confirm':
      content = <ConfirmScreen key="confirm" onContinue={handleConfirm} />;
      break;
    case 'schedule':
      content = (
        <ScheduleScreen
          key="schedule"
          initialDate={draft.date}
          initialTime={draft.time}
          onContinue={handleScheduleContinue}
        />
      );
      break;
    case 'food':
      content = (
        <FoodScreen
          key="food"
          selected={draft.food}
          onSelect={handleFoodSelect}
          onContinue={handleFoodContinue}
        />
      );
      break;
    case 'routinePicker':
      content = (
        <RoutinePickerScreen
          key="routinePicker"
          onChoose={handleChooseRoutine}
          onBack={handlePickerBack}
        />
      );
      break;
    case 'routine':
      content = activeRoutine ? (
        <RoutineScreen
          key={`routine-${activeRoutine.id}`}
          routine={activeRoutine}
          onBack={handleRoutineBack}
          onComplete={handleRoutineComplete}
        />
      ) : (
        <RoutinePickerScreen
          key="routinePicker"
          onChoose={handleChooseRoutine}
          onBack={handlePickerBack}
        />
      );
      break;
    case 'final':
      content = summary ? (
        <FinalScreen key="final" summary={summary} deliveryStatus={deliveryStatus} />
      ) : (
        <InviteScreen key="invite" onYes={handleInviteYes} />
      );
      break;
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative isolate flex min-h-dvh flex-col overflow-x-clip">
        <BackgroundDecor />

        <header className="relative z-20 mx-auto flex w-full max-w-6xl items-center px-5 pt-4 sm:px-7 sm:pt-5">
          <Logo />
        </header>

        <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-5 sm:px-6 sm:py-6">
          <AnimatePresence mode="wait" initial={false}>
            {content}
          </AnimatePresence>
        </main>

        <footer className="relative z-10 px-4 pb-4 pt-1 text-center text-[10px] font-semibold text-muted sm:pb-5 sm:text-[11px]">
          <BrandFooterMark />
        </footer>

        <LetterModal open={letterOpen} onClose={() => setLetterOpen(false)} />

        <TrainingPromptModal
          open={trainingPromptOpen}
          onYes={handleTrainingYes}
          onNo={handleTrainingNo}
          onClose={handleTrainingClose}
        />
      </div>
    </MotionConfig>
  );
}
