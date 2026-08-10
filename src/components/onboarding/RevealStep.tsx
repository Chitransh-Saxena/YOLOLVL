import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AvatarHero, PrimaryButton, StatChip, SystemMessage, Txt } from '@/components/ui';
import { JOURNEY_LENGTH_DAYS, type ArchetypeDef } from '@/domain/defaults';
import { formatStat, type StatKey } from '@/domain/stats';
import { STAT_KEYS, text } from '@/theme/tokens';
import { Fade } from './parts';

const PAD = 24;

export type RevealStepProps = {
  name: string;
  archetype: ArchetypeDef;
  aura: string;
  /** Assessment points plus the archetype bonus — what the Character sheet will show. */
  stats: Record<StatKey, number>;
  onEnter: () => void;
};

/** Step 5 — the form resolves and the System speaks. */
export function RevealStep({ name, archetype, aura, stats, onEnter }: RevealStepProps) {
  const { width } = useWindowDimensions();
  const avatar = Math.min(width * 0.76, 300);
  const designation = name.trim() || 'Hunter';

  useEffect(() => {
    if (Platform.OS !== 'web') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }, []);

  return (
    <View style={styles.root} testID="onboarding-step-reveal">
      <Fade style={styles.avatar}>
        <AvatarHero size={avatar} tier={3} color={aura} />
      </Fade>

      <Fade delay={350}>
        <View style={styles.stats}>
          {STAT_KEYS.map((stat) => (
            <StatChip key={stat} stat={stat} value={formatStat(stats[stat])} active />
          ))}
        </View>
        <Txt family="mono" size={10} color={text.t3} tracking={1.2} center style={styles.statsCaption}>
          STARTING ATTRIBUTES
        </Txt>
      </Fade>

      <Fade delay={650} style={styles.message}>
        <SystemMessage>
          {`> Form acquired.\n> Designation: ${designation} · ${archetype.name}.\n> Day 1 of ${JOURNEY_LENGTH_DAYS} begins.`}
        </SystemMessage>
      </Fade>

      <Fade delay={950}>
        <PrimaryButton color={aura} onPress={onEnter} testID="reveal-enter">
          Enter the System →
        </PrimaryButton>
      </Fade>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingHorizontal: PAD,
    paddingBottom: 24,
  },
  avatar: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
  },
  statsCaption: {
    marginTop: 10,
  },
  message: {
    marginTop: 24,
    marginBottom: 20,
  },
});
