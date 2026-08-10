import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { Card, Screen, ScreenHeader, SectionHeading, Txt, XpBar } from '@/components/ui';
import {
  RARITY_COLORS,
  RARITY_NAMES,
  achievementProgress,
  type AchievementProgress,
} from '@/domain/achievements';
import { useAppStore } from '@/store/appStore';
import { alpha, border, layout, radius, status, surface, text } from '@/theme/tokens';

export default function Achievements() {
  const router = useRouter();

  const level = useAppStore((s) => s.player.level);
  const logs = useAppStore((s) => s.logs);
  const unlocked = useAppStore((s) => s.achievements);

  const rows = useMemo(
    () => achievementProgress({ level, logs }, unlocked),
    [level, logs, unlocked]
  );

  const unlockedCount = rows.filter((r) => r.isUnlocked).length;
  const completion = Math.round((unlockedCount / rows.length) * 100);

  const earned = rows.filter((r) => r.isUnlocked);
  const locked = rows.filter((r) => !r.isUnlocked);

  return (
    <Screen glow particles={8} tabBarPadding={false} contentStyle={styles.content} testID="achievements-screen">
      <ScreenHeader title="Achievements" onBack={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/character'))} />

      <Card style={styles.summary}>
        <View style={styles.summaryHead}>
          <View>
            <Txt family="mono" weight="extrabold" size={34} color={text.t1} tabular lineHeight={36}>
              {unlockedCount}
              <Txt family="mono" weight="semibold" size={16} color={text.t3} tabular>
                {' '}
                / {rows.length}
              </Txt>
            </Txt>
            <Txt family="geist" size={12} color={text.t2} style={styles.summarySub}>
              unlocked
            </Txt>
          </View>
          <Txt family="mono" weight="bold" size={24} color={completion === 100 ? status.success : text.t2} tabular>
            {completion}%
          </Txt>
        </View>
        <XpBar value={unlockedCount / rows.length} height={6} />
      </Card>

      {earned.length > 0 && (
        <>
          <SectionHeading label="Earned" trailing={String(earned.length)} style={styles.heading} />
          <View style={styles.grid}>
            {earned.map((row) => (
              <AchievementCard key={row.def.id} row={row} />
            ))}
          </View>
        </>
      )}

      <SectionHeading label="In progress" trailing={String(locked.length)} style={styles.heading} />
      {locked.length > 0 ? (
        <View style={styles.grid}>
          {locked.map((row) => (
            <AchievementCard key={row.def.id} row={row} />
          ))}
        </View>
      ) : (
        <Card style={styles.allDone}>
          <Txt family="geist" size={13} color={text.t2} center>
            Every achievement claimed. The System has nothing left to withhold.
          </Txt>
        </Card>
      )}
    </Screen>
  );
}

function AchievementCard({ row }: { row: AchievementProgress }) {
  const { def, isUnlocked, currentValue, progress, unlockedAt } = row;
  const rarity = RARITY_COLORS[def.rarity];

  return (
    <View
      testID={`achievement-${def.id}`}
      accessibilityLabel={`${def.title}. ${def.description}. ${
        isUnlocked ? 'Unlocked' : `${Math.round(progress * 100)} percent complete`
      }`}
      style={[
        styles.card,
        {
          borderColor: isUnlocked ? alpha(rarity, 0.45) : border.base,
          backgroundColor: isUnlocked ? alpha(rarity, 0.05) : surface.card,
          opacity: isUnlocked ? 1 : 0.72,
        },
      ]}
    >
      <View style={styles.cardHead}>
        <View
          style={[
            styles.icon,
            {
              backgroundColor: isUnlocked ? alpha(rarity, 0.14) : surface.bg,
              borderColor: isUnlocked ? alpha(rarity, 0.35) : border.base,
            },
          ]}
        >
          <Txt size={16}>{isUnlocked ? def.icon : '🔒'}</Txt>
        </View>
        <View style={styles.rarity}>
          <Txt family="mono" weight="semibold" size={9} tracking={1} color={rarity} uppercase>
            {RARITY_NAMES[def.rarity]}
          </Txt>
        </View>
      </View>

      <Txt family="geist" weight="semibold" size={14} color={text.t1} style={styles.cardTitle}>
        {def.title}
      </Txt>
      <Txt family="geist" size={12} color={text.t3} lineHeight={17} style={styles.cardDesc}>
        {def.description}
      </Txt>

      {isUnlocked ? (
        <Txt family="mono" size={10} tracking={0.6} color={rarity} style={styles.cardFooter}>
          {unlockedAt ? new Date(unlockedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Unlocked'}
        </Txt>
      ) : (
        <View style={styles.cardFooter}>
          <XpBar value={progress} height={3} glow={false} color={rarity} />
          <Txt family="mono" size={10} color={text.t3} tabular style={styles.cardProgress}>
            {Math.min(currentValue, def.target)} / {def.target}
          </Txt>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: layout.screenPadding,
    paddingBottom: 40,
  },
  summary: {
    marginTop: 12,
  },
  summaryHead: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summarySub: {
    marginTop: 2,
  },
  heading: {
    marginTop: 28,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 12,
  },
  card: {
    flexGrow: 1,
    flexBasis: '46%',
    minWidth: 150,
    borderRadius: radius.md,
    borderWidth: 1,
    padding: 14,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  icon: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rarity: {
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  cardTitle: {
    marginBottom: 3,
  },
  cardDesc: {
    minHeight: 34,
  },
  cardFooter: {
    marginTop: 10,
  },
  cardProgress: {
    marginTop: 5,
  },
  allDone: {
    marginTop: 12,
  },
});
