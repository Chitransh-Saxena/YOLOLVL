import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import {
  AvatarHero,
  CloseGlyph,
  ParticleField,
  PrimaryButton,
  PulseDot,
  Txt,
} from '@/components/ui';
import type { PlanId } from '@/domain/types';
import { useAppStore } from '@/store/appStore';
import { accent, alpha, border, radius, status, surface, text } from '@/theme/tokens';
import { focusRing } from '@/theme/effects';

type Plan = {
  id: Exclude<PlanId, 'free'>;
  name: string;
  price: string;
  cycle: string;
  subline: string;
  tag?: string;
  urgent?: boolean;
};

const PLANS: Plan[] = [
  { id: 'monthly', name: 'Monthly', price: '₹299', cycle: '/mo', subline: 'Cancel anytime' },
  {
    id: 'annual',
    name: 'Yearly',
    price: '₹1,999',
    cycle: '/yr',
    subline: '₹166/mo · Save 45%',
    tag: 'MOST POPULAR',
  },
  {
    id: 'lifetime',
    name: 'Lifetime',
    price: '₹4,999',
    cycle: 'once',
    subline: 'Founders price · First 1,000 hunters',
    tag: 'ENDING SOON',
    urgent: true,
  },
];

const FEATURES = [
  'Unlimited AI Coach conversations',
  'Adaptive quest generation',
  'Voice journaling',
  'Cloud sync across devices',
  'Premium character cosmetics',
  'Priority support',
];

/**
 * The purchase seam.
 *
 * No IAP SDK is installed, and adding one requires a dev build plus store
 * configuration. This resolves locally so the flow is complete end to end;
 * swap the body for RevenueCat's `purchasePackage` (or expo-in-app-purchases)
 * and the rest of the screen needs no changes.
 */
async function purchase(plan: Plan['id']): Promise<{ ok: boolean; error?: string }> {
  return { ok: true };
}

export default function Paywall() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const entitlement = useAppStore((s) => s.entitlement);
  const setEntitlement = useAppStore((s) => s.setEntitlement);
  const sigilColor = useAppStore((s) => s.player.sigilColor);

  const [picked, setPicked] = useState<Plan['id']>('annual');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dismiss = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  }, [router]);

  const buy = useCallback(async () => {
    setBusy(true);
    setError(null);
    const result = await purchase(picked);
    setBusy(false);

    if (!result.ok) {
      setError(result.error ?? 'That purchase did not go through.');
      return;
    }
    setEntitlement(picked);
    dismiss();
  }, [picked, setEntitlement, dismiss]);

  const owned = entitlement.plan !== 'free';

  return (
    <View style={styles.root} testID="paywall">
      {/* Hero */}
      <View style={styles.hero} pointerEvents="none">
        <ParticleField density={24} color={alpha(accent.soft, 0.5)} />
        <View style={styles.heroAvatar}>
          <AvatarHero size={Math.min(300, width * 0.8)} tier={5} color={sigilColor} particles={false} />
        </View>
        <LinearGradient
          colors={['rgba(10,10,15,0.15)', 'rgba(10,10,15,0.5)', surface.bg]}
          locations={[0, 0.6, 1]}
          style={styles.veil}
        />
      </View>

      <View style={[styles.closeRow, { paddingTop: insets.top + 12 }]}>
        <Pressable
          testID="paywall-close"
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={dismiss}
          style={({ pressed }) => [styles.closeButton, { opacity: pressed ? 0.7 : 1 }]}
        >
          <CloseGlyph size={14} color={text.t1} />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 140 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        <Txt family="mono" weight="semibold" size={10} tracking={1.8} color={accent.base} center uppercase>
          The full System
        </Txt>
        <Txt
          family="geist"
          weight="bold"
          size={30}
          tracking={-0.8}
          lineHeight={35}
          color={text.t1}
          center
          style={styles.headline}
        >
          Unlock every layer{'\n'}of the System.
        </Txt>
        <Txt family="geist" size={14} color={text.t2} lineHeight={21} center style={styles.sub}>
          Adaptive coaching, deeper data, voice journaling — the full Hunter toolkit.
        </Txt>

        {owned && (
          <View style={styles.owned} testID="paywall-owned">
            <Txt family="mono" weight="semibold" size={11} tracking={1.2} color={status.success} uppercase>
              {entitlement.plan} active
            </Txt>
          </View>
        )}

        <View style={styles.plans}>
          {PLANS.map((plan) => (
            <PlanRow
              key={plan.id}
              plan={plan}
              picked={picked === plan.id}
              onPick={() => setPicked(plan.id)}
            />
          ))}
        </View>

        <View style={styles.features}>
          {FEATURES.map((feature, i) => (
            <View key={feature} style={[styles.feature, i === FEATURES.length - 1 && styles.featureLast]}>
              <View style={styles.tick}>
                <Svg width={10} height={10} viewBox="0 0 24 24" fill="none">
                  <Path
                    d="M4 12l5 5L20 6"
                    stroke={accent.soft}
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
              </View>
              <Txt family="geist" size={13} color={text.t1}>
                {feature}
              </Txt>
            </View>
          ))}
        </View>

        {error && (
          <Txt family="geist" size={13} color={status.danger} center style={styles.error} testID="paywall-error">
            {error}
          </Txt>
        )}
      </ScrollView>

      {/* CTA */}
      <LinearGradient
        colors={['transparent', surface.bg]}
        locations={[0, 0.3]}
        style={[styles.cta, { paddingBottom: 22 + insets.bottom }]}
      >
        <PrimaryButton testID="paywall-buy" disabled={busy} onPress={buy}>
          {busy ? 'Processing…' : owned ? 'Switch plan' : 'Begin 7-day free trial'}
        </PrimaryButton>
        <Txt family="geist" size={11} color={text.t3} center style={styles.fineprint}>
          Cancel anytime in Settings. No charge until the trial ends.
        </Txt>
      </LinearGradient>
    </View>
  );
}

function PlanRow({ plan, picked, onPick }: { plan: Plan; picked: boolean; onPick: () => void }) {
  const tagColor = plan.urgent ? status.warning : accent.soft;

  return (
    <Pressable
      testID={`paywall-plan-${plan.id}`}
      accessibilityRole="radio"
      accessibilityState={{ selected: picked }}
      accessibilityLabel={`${plan.name}, ${plan.price} ${plan.cycle}. ${plan.subline}`}
      onPress={onPick}
      style={({ pressed }) => [
        styles.plan,
        {
          backgroundColor: picked ? alpha(accent.base, 0.08) : surface.card,
          borderColor: picked ? alpha(accent.base, 0.7) : border.base,
          borderWidth: picked ? 1.5 : 1,
          opacity: pressed ? 0.9 : 1,
        },
        picked && focusRing(),
      ]}
    >
      <View
        style={[
          styles.radio,
          {
            borderColor: picked ? accent.base : text.t4,
            backgroundColor: picked ? accent.base : 'transparent',
          },
        ]}
      >
        {picked && <View style={styles.radioDot} />}
      </View>

      <View style={styles.planBody}>
        <View style={styles.planTitleRow}>
          <Txt family="geist" weight="bold" size={15} color={text.t1}>
            {plan.name}
          </Txt>
          {plan.tag && (
            <View style={[styles.tag, { backgroundColor: alpha(tagColor, 0.12), borderColor: alpha(tagColor, 0.5) }]}>
              {plan.urgent && <PulseDot size={5} color={status.warning} />}
              <Txt family="mono" weight="semibold" size={9} tracking={1} color={tagColor}>
                {plan.tag}
              </Txt>
            </View>
          )}
        </View>
        <Txt family="geist" size={12} color={text.t2} style={styles.planSub}>
          {plan.subline}
        </Txt>
      </View>

      <View style={styles.planPrice}>
        <Txt family="mono" weight="bold" size={18} tracking={-0.5} color={text.t1}>
          {plan.price}
        </Txt>
        <Txt family="mono" size={11} color={text.t3}>
          {plan.cycle}
        </Txt>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: surface.bg,
  },
  hero: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 360,
    overflow: 'hidden',
  },
  heroAvatar: {
    position: 'absolute',
    top: 40,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  veil: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  closeRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingBottom: 12,
    zIndex: 5,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(20,20,28,0.7)',
    borderWidth: 1,
    borderColor: border.base,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 200,
    paddingHorizontal: 20,
  },
  headline: {
    marginTop: 8,
    marginBottom: 6,
  },
  sub: {
    marginHorizontal: 12,
    marginBottom: 24,
  },
  owned: {
    alignSelf: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.xs,
    borderWidth: 1,
    borderColor: alpha(status.success, 0.4),
    marginBottom: 16,
  },
  plans: {
    gap: 10,
  },
  plan: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: radius.md,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#fff',
  },
  planBody: {
    flex: 1,
    minWidth: 0,
  },
  planTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  planSub: {
    marginTop: 3,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.xs,
    borderWidth: 1,
  },
  planPrice: {
    alignItems: 'flex-end',
  },
  features: {
    marginTop: 24,
    padding: 16,
    borderRadius: radius.md,
    backgroundColor: surface.card,
    borderWidth: 1,
    borderColor: border.base,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: border.base,
  },
  featureLast: {
    borderBottomWidth: 0,
  },
  tick: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: alpha(accent.base, 0.18),
    borderWidth: 1,
    borderColor: alpha(accent.base, 0.5),
    alignItems: 'center',
    justifyContent: 'center',
  },
  error: {
    marginTop: 16,
  },
  cta: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
    paddingTop: 14,
  },
  fineprint: {
    marginTop: 8,
  },
});
