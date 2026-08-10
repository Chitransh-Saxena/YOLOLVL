import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PrimaryButton, SectionLabel, SmallButton, Txt } from '@/components/ui';
import { ArchetypeStep } from '@/components/onboarding/ArchetypeStep';
import { AssessmentStep } from '@/components/onboarding/AssessmentStep';
import { GoalsStep } from '@/components/onboarding/GoalsStep';
import { RevealStep } from '@/components/onboarding/RevealStep';
import { WelcomeStep } from '@/components/onboarding/WelcomeStep';
import {
  DEFAULT_GOALS,
  QUESTIONS,
  habitsForGoals,
  startingStatsFromAnswers,
  type Answers,
} from '@/components/onboarding/config';
import { ProgressTrack, StepTransition, type TrackSegment } from '@/components/onboarding/parts';
import { archetypeById } from '@/domain/defaults';
import { STAT_KEYS, createBaseStats, type StatKey, type Stats } from '@/domain/stats';
import type { ArchetypeId } from '@/domain/types';
import { useAppStore } from '@/store/appStore';
import { accent, border, radius, surface, text } from '@/theme/tokens';

/**
 * The five-beat intake: brand reveal → goals → archetype → assessment → reveal.
 * The assessment is six sub-steps, one per stat, so the track has 4 + 6 segments.
 */
type Stage = 'welcome' | 'goals' | 'archetype' | 'assessment' | 'reveal';

const STAGES: Stage[] = ['welcome', 'goals', 'archetype', 'assessment', 'reveal'];

export default function Onboarding() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const skipOnboarding = useAppStore((s) => s.skipOnboarding);

  const [stage, setStage] = useState<Stage>('welcome');
  const [confirmSkip, setConfirmSkip] = useState(false);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [question, setQuestion] = useState(0);

  const [name, setName] = useState('');
  const [goals, setGoals] = useState<string[]>(DEFAULT_GOALS);
  const [habitIds, setHabitIds] = useState<string[]>(() => habitsForGoals(DEFAULT_GOALS));
  const [archetype, setArchetype] = useState<ArchetypeId>('monarch');
  const [aura, setAura] = useState<string>(accent.base);
  const [answers, setAnswers] = useState<Answers>({});

  const archetypeDef = archetypeById(archetype);

  /** What the Character sheet will show once the store applies the archetype bonus. */
  const previewStats = useMemo<Stats>(() => {
    const starting = startingStatsFromAnswers(answers);
    const out = createBaseStats();
    for (const key of STAT_KEYS) {
      out[key] = (starting[key] ?? 0) + (archetypeDef.bonus[key] ?? 0);
    }
    return out;
  }, [answers, archetypeDef]);

  const go = useCallback((next: Stage, dir: 1 | -1 = 1) => {
    setDirection(dir);
    setStage(next);
  }, []);

  const back = useCallback(() => {
    if (stage === 'assessment' && question > 0) {
      setDirection(-1);
      setQuestion((q) => q - 1);
      return;
    }
    const index = STAGES.indexOf(stage);
    if (index > 0) go(STAGES[index - 1], -1);
  }, [stage, question, go]);

  const toggleGoal = useCallback((id: string) => {
    setGoals((current) => {
      const next = current.includes(id) ? current.filter((g) => g !== id) : [...current, id];
      // Keep the proposed habits in step with the paths, without dropping any the
      // player explicitly added from another path.
      setHabitIds((chosen) => {
        const proposed = habitsForGoals(next);
        const removed = habitsForGoals(current).filter((h) => !proposed.includes(h));
        return [...chosen.filter((h) => !removed.includes(h)), ...proposed.filter((h) => !chosen.includes(h))];
      });
      return next;
    });
  }, []);

  const toggleHabit = useCallback((id: string) => {
    setHabitIds((current) =>
      current.includes(id) ? current.filter((h) => h !== id) : [...current, id]
    );
  }, []);

  const answerQuestion = useCallback(
    (option: number) => {
      setAnswers((current) => ({ ...current, [QUESTIONS[question].stat as StatKey]: option }));
    },
    [question]
  );

  const advanceAssessment = useCallback(() => {
    setDirection(1);
    if (question < QUESTIONS.length - 1) {
      setQuestion((q) => q + 1);
    } else {
      go('reveal');
    }
  }, [question, go]);

  const finish = useCallback(() => {
    completeOnboarding({
      name,
      archetype,
      startingStats: startingStatsFromAnswers(answers),
      habitIds,
    });
    // The aura is a cosmetic override of the archetype's default colour.
    useAppStore.getState().setSigilColor(aura);
    router.replace('/(tabs)');
  }, [completeOnboarding, name, archetype, answers, habitIds, aura, router]);

  const skip = useCallback(() => {
    setConfirmSkip(false);
    skipOnboarding();
    router.replace('/(tabs)');
  }, [skipOnboarding, router]);

  const segments = useMemo<TrackSegment[]>(() => {
    const stageIndex = STAGES.indexOf(stage);
    // welcome + goals + archetype, then one segment per question, then reveal.
    const before: TrackSegment[] = ['goals', 'archetype'].map((s, i) => ({
      color: aura,
      filled: stageIndex > i + 1,
      active: stage === s,
    }));
    const quiz: TrackSegment[] = QUESTIONS.map((_, i) => ({
      color: aura,
      filled: stageIndex > 3 || (stage === 'assessment' && question > i),
      active: stage === 'assessment' && question === i,
    }));
    return [...before, ...quiz, { color: aura, filled: false, active: stage === 'reveal' }];
  }, [stage, question, aura]);

  const showChrome = stage !== 'welcome' && stage !== 'reveal';
  const stepId = stage === 'assessment' ? `assessment-${question}` : stage;

  return (
    <View style={[styles.root, { paddingTop: insets.top }]} testID="onboarding">
      {showChrome && (
        <View style={styles.chrome}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            testID="onboarding-back"
            hitSlop={10}
            onPress={back}
            style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}
          >
            <Txt family="mono" size={12} tracking={1.2} color={text.t3}>
              ←
            </Txt>
          </Pressable>

          <ProgressTrack segments={segments} testID="onboarding-progress" />

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Skip onboarding"
            testID="onboarding-skip"
            hitSlop={10}
            onPress={() => setConfirmSkip(true)}
            style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}
          >
            <Txt family="geist" weight="medium" size={13} color={text.t3}>
              Skip
            </Txt>
          </Pressable>
        </View>
      )}

      <StepTransition id={stepId} direction={direction} style={styles.body}>
        {stage === 'welcome' && <WelcomeStep onBegin={() => go('goals')} />}

        {stage === 'goals' && (
          <GoalsStep
            goals={goals}
            habitIds={habitIds}
            onToggleGoal={toggleGoal}
            onToggleHabit={toggleHabit}
            onContinue={() => go('archetype')}
          />
        )}

        {stage === 'archetype' && (
          <ArchetypeStep
            archetype={archetype}
            aura={aura}
            name={name}
            onPickArchetype={setArchetype}
            onPickAura={setAura}
            onChangeName={setName}
            onContinue={() => go('assessment')}
          />
        )}

        {stage === 'assessment' && (
          <AssessmentStep
            index={question}
            answer={answers[QUESTIONS[question].stat]}
            onAnswer={answerQuestion}
            onContinue={advanceAssessment}
          />
        )}

        {stage === 'reveal' && (
          <RevealStep
            name={name}
            archetype={archetypeDef}
            aura={aura}
            stats={previewStats}
            onEnter={finish}
          />
        )}
      </StepTransition>

      {/* Skipping forfeits the calibration, so it is confirmed — as in v1. */}
      <Modal
        visible={confirmSkip}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmSkip(false)}
      >
        <Pressable
          testID="skip-backdrop"
          accessibilityRole="button"
          accessibilityLabel="Dismiss"
          onPress={() => setConfirmSkip(false)}
          style={styles.scrim}
        />
        <View style={styles.dialogWrap} pointerEvents="box-none">
          <View style={styles.dialog} testID="skip-dialog">
            <SectionLabel>Skip calibration</SectionLabel>
            <Txt family="geist" size={14} color={text.t2} lineHeight={21}>
              The System will start you at zero across all six attributes with a default set of
              quests. You can add habits and allocate points later, but the intake is not offered
              again.
            </Txt>
            <View style={styles.dialogActions}>
              <SmallButton onPress={() => setConfirmSkip(false)} testID="skip-cancel">
                Continue setup
              </SmallButton>
              <PrimaryButton full={false} height={44} onPress={skip} testID="skip-confirm">
                Skip
              </PrimaryButton>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: surface.bg,
  },
  chrome: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
    minHeight: 44,
  },
  body: {
    flex: 1,
  },
  scrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  dialogWrap: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  dialog: {
    gap: 12,
    padding: 20,
    borderRadius: radius.lg,
    backgroundColor: surface.card,
    borderWidth: 1,
    borderColor: border.base,
  },
  dialogActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 4,
  },
});
