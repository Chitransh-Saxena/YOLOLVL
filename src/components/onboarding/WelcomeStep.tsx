import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { PrimaryButton, PulseDot, SectionLabel, Txt } from '@/components/ui';
import { accent, text } from '@/theme/tokens';
import { Fade, GradientHeadline, YLLogo } from './parts';

const PAD = 24;

/** Step 1 — brand reveal. */
export function WelcomeStep({ onBegin }: { onBegin: () => void }) {
  const { width } = useWindowDimensions();

  return (
    <View style={styles.root} testID="onboarding-step-welcome">
      <View style={styles.copy}>
        <Fade>
          <View style={styles.badge}>
            <PulseDot />
            <SectionLabel color={accent.base} style={styles.badgeLabel}>
              SYSTEM · v2.0
            </SectionLabel>
          </View>
        </Fade>

        <Fade delay={120}>
          <Txt size={40} weight="bold" tracking={-1} lineHeight={42}>
            {'This is not\nan app.'}
          </Txt>
        </Fade>

        <Fade delay={260}>
          <GradientHeadline maxWidth={width - PAD * 2} style={styles.gradientLine}>
            This is a system.
          </GradientHeadline>
        </Fade>

        <Fade delay={420}>
          <Txt size={15} color={text.t2} lineHeight={23} style={styles.lede}>
            {'Track your real life like an RPG.\nBuild the character you want to become.'}
          </Txt>
        </Fade>
      </View>

      <Fade delay={520} style={styles.logo}>
        <YLLogo size={72} />
      </Fade>

      <PrimaryButton onPress={onBegin} testID="onboarding-begin">
        Begin Awakening →
      </PrimaryButton>
      <Txt family="mono" size={10} color={text.t3} tracking={1.2} center style={styles.kicker}>
        AWAKEN · LEVEL UP · REPEAT
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingHorizontal: PAD,
    paddingBottom: 24,
  },
  copy: {
    flex: 1,
    justifyContent: 'center',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 36,
  },
  badgeLabel: {
    letterSpacing: 2,
  },
  gradientLine: {
    marginTop: 10,
  },
  lede: {
    marginTop: 32,
    maxWidth: 320,
  },
  logo: {
    alignItems: 'center',
    marginBottom: 36,
  },
  kicker: {
    marginTop: 12,
  },
});
