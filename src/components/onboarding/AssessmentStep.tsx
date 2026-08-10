import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { PrimaryButton, SectionLabel, StatIcon, Txt } from '@/components/ui';
import { boxShadow, focusRing } from '@/theme/effects';
import { STAT_META, alpha, border, radius, surface, text } from '@/theme/tokens';
import { QUESTIONS } from './config';
import { CheckBadge, optionStyles, useSelectionScale } from './parts';

const PAD = 24;
const LETTERS = ['A', 'B', 'C', 'D'];

export type AssessmentStepProps = {
  index: number;
  answer: number | undefined;
  onAnswer: (option: number) => void;
  onContinue: () => void;
};

/** Step 4 — six questions, one per stat, each worth up to 12 starting points. */
export function AssessmentStep({ index, answer, onAnswer, onContinue }: AssessmentStepProps) {
  const question = QUESTIONS[index];
  const meta = STAT_META[question.stat];

  return (
    <View style={styles.root} testID="onboarding-step-assessment">
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.glyph, { backgroundColor: alpha(meta.color, 0.1) }, boxShadow(`0px 0px 44px ${alpha(meta.color, 0.35)}`)]}>
          <StatIcon stat={question.stat} size={56} />
        </View>

        <SectionLabel color={meta.color} style={styles.eyebrow}>
          {`${String(index + 1).padStart(2, '0')} · ${meta.name}`}
        </SectionLabel>

        <Txt size={26} weight="bold" tracking={-0.5} lineHeight={31} center style={styles.prompt}>
          {question.prompt}
        </Txt>
        <Txt size={13} color={text.t3} center>
          Honest answers calibrate the System.
        </Txt>

        <View style={styles.options}>
          {question.options.map((option, i) => (
            <Option
              key={option}
              label={option}
              letter={LETTERS[i]}
              color={meta.color}
              picked={answer === i}
              onPress={() => onAnswer(i)}
              testID={`assessment-option-${i}`}
            />
          ))}
        </View>
      </ScrollView>

      <View style={styles.cta}>
        <PrimaryButton
          color={meta.color}
          disabled={answer === undefined}
          onPress={onContinue}
          testID="assessment-continue"
        >
          {index === QUESTIONS.length - 1 ? 'Complete calibration →' : 'Continue →'}
        </PrimaryButton>
      </View>
    </View>
  );
}

function Option({
  label,
  letter,
  color,
  picked,
  onPress,
  testID,
}: {
  label: string;
  letter: string;
  color: string;
  picked: boolean;
  onPress: () => void;
  testID: string;
}) {
  const scale = useSelectionScale(picked, 1.01);

  return (
    <Pressable
      testID={testID}
      accessibilityRole="radio"
      accessibilityState={{ selected: picked }}
      accessibilityLabel={label}
      onPress={onPress}
    >
      <Animated.View
        style={[
          optionStyles.row,
          {
            backgroundColor: picked ? alpha(color, 0.1) : surface.card,
            borderColor: picked ? alpha(color, 0.7) : border.base,
          },
          picked && focusRing(alpha(color, 0.1)),
          scale,
        ]}
      >
        <View style={styles.optionLabel}>
          <Txt family="mono" size={10} color={text.t3} tracking={1.2} style={optionStyles.letter}>
            {letter}
          </Txt>
          <Txt size={16} weight="semibold">
            {label}
          </Txt>
        </View>
        {picked && <CheckBadge color={color} />}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: PAD,
    paddingVertical: 20,
  },
  glyph: {
    alignSelf: 'center',
    width: 96,
    height: 96,
    borderRadius: radius.xl + 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: {
    marginTop: 28,
    letterSpacing: 2,
    textAlign: 'center',
  },
  prompt: {
    marginTop: 12,
    marginBottom: 8,
  },
  options: {
    marginTop: 32,
    gap: 10,
  },
  optionLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
  },
  cta: {
    paddingHorizontal: PAD,
    paddingBottom: 8,
  },
});
