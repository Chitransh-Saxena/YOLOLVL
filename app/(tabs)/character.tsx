import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { CosmeticsTab } from '@/components/character/CosmeticsTab';
import { HistoryTab } from '@/components/character/HistoryTab';
import { StatCard } from '@/components/character/StatCard';
import { statTrends } from '@/components/character/derive';
import { OverflowMenu, RenameDialog } from '@/components/character/dialogs';
import { AccentPlus } from '@/components/character/glyphs';
import {
  AvatarHero,
  BackChevron,
  IconButton,
  Screen,
  SectionLabel,
  SmallButton,
  Txt,
} from '@/components/ui';
import { archetypeById } from '@/domain/defaults';
import { avatarTierForLevel, tierForLevel } from '@/domain/progression';
import type { StatKey } from '@/domain/stats';
import { useAppStore } from '@/store/appStore';
import { glassSurface } from '@/theme/effects';
import { accent, alpha, border, layout, radius, surface, text } from '@/theme/tokens';

const TABS = [
  { id: 'stats', label: 'Stats' },
  { id: 'history', label: 'History' },
  { id: 'cosmetics', label: 'Cosmetics' },
] as const;

type TabId = (typeof TABS)[number]['id'];

const HERO_HEIGHT = 420;
const AVATAR_SIZE = 340;
const GRID_GAP = 10;

export default function Character() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const name = useAppStore((s) => s.player.name);
  const level = useAppStore((s) => s.player.level);
  const stats = useAppStore((s) => s.player.stats);
  const unallocated = useAppStore((s) => s.player.unallocatedPoints);
  const sigilColor = useAppStore((s) => s.player.sigilColor);
  const archetype = useAppStore((s) => s.player.archetype);
  const logs = useAppStore((s) => s.logs);
  const habits = useAppStore((s) => s.habits);
  const plan = useAppStore((s) => s.entitlement.plan);
  const allocatePoint = useAppStore((s) => s.allocatePoint);
  const setSigilColor = useAppStore((s) => s.setSigilColor);
  const renamePlayer = useAppStore((s) => s.renamePlayer);

  const [tab, setTab] = useState<TabId>('stats');
  const [menuOpen, setMenuOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);

  const scrollRef = useRef<ScrollView | null>(null);
  const tabsY = useRef(0);

  const trends = useMemo(() => statTrends(stats, logs), [stats, logs]);
  const tier = tierForLevel(level);
  const archetypeName = archetypeById(archetype).name;

  const contentWidth = width - layout.screenPadding * 2;
  const cardWidth = (contentWidth - GRID_GAP) / 2;

  const buzz = (style: Haptics.ImpactFeedbackStyle) => {
    if (Platform.OS !== 'web') void Haptics.impactAsync(style);
  };

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.navigate('/(tabs)');
  };

  const openFromMenu = (go: () => void) => {
    setMenuOpen(false);
    go();
  };

  /** The banner's CTA: reveal the grid the points are spent on. */
  const jumpToStats = () => {
    setTab('stats');
    scrollRef.current?.scrollTo({ y: Math.max(0, tabsY.current - 12), animated: true });
  };

  const allocate = (stat: StatKey) => {
    buzz(Haptics.ImpactFeedbackStyle.Light);
    allocatePoint(stat);
  };

  const chooseAura = (color: string) => {
    buzz(Haptics.ImpactFeedbackStyle.Light);
    setSigilColor(color);
  };

  return (
    <Screen scroll={false} glow particles={20} tabBarPadding={false} testID="character-screen">
      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.chrome}>
          <IconButton
            onPress={goBack}
            accessibilityLabel="Go back"
            testID="character-back"
            style={styles.chromeButton}
          >
            <BackChevron size={18} />
          </IconButton>
          <Txt family="geist" weight="medium" size={11} tracking={1.6} uppercase color={text.t3}>
            Character
          </Txt>
          <IconButton
            onPress={() => setMenuOpen(true)}
            accessibilityLabel="More options"
            testID="character-menu"
            style={styles.chromeButton}
          >
            <DotsGlyph />
          </IconButton>
        </View>

        <View style={styles.hero}>
          {/* Held at the design size except on phones too narrow to hold it. */}
          <AvatarHero
            size={Math.min(AVATAR_SIZE, width - 20)}
            tier={avatarTierForLevel(level)}
            color={sigilColor}
          />

          <View style={styles.levelBlock} pointerEvents="none">
            <SectionLabel>LEVEL</SectionLabel>
            <Txt
              family="mono"
              weight="extrabold"
              size={56}
              lineHeight={58}
              tracking={-2}
              color={text.t1}
              tabular
              style={styles.levelNumeral}
            >
              {level}
            </Txt>
          </View>

          <View style={styles.tierBlock} pointerEvents="none">
            <SectionLabel>TIER</SectionLabel>
            <Txt family="geist" weight="bold" size={17} color={accent.soft} style={styles.tierName}>
              {tier.name}
            </Txt>
          </View>

          {unallocated > 0 && <AllocationBanner points={unallocated} onPress={jumpToStats} />}
        </View>

        <View style={styles.identity}>
          <Pressable
            testID="character-name"
            accessibilityRole="button"
            accessibilityLabel={`Rename ${name}`}
            accessibilityHint="Opens the rename dialog"
            onPress={() => setRenaming(true)}
            hitSlop={8}
            style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
          >
            <Txt family="geist" weight="bold" size={24} tracking={-0.3} color={text.t1} center>
              {name}
            </Txt>
          </Pressable>
          <Txt
            family="mono"
            size={12}
            tracking={1.2}
            uppercase
            color={text.t2}
            center
            style={styles.identitySub}
          >
            {archetypeName} · {tier.name}
          </Txt>
        </View>

        <View
          style={styles.segmentWrap}
          onLayout={(e: LayoutChangeEvent) => {
            tabsY.current = e.nativeEvent.layout.y;
          }}
        >
          <View style={styles.segment} accessibilityRole="tablist">
            {TABS.map((t) => {
              const active = tab === t.id;
              return (
                <Pressable
                  key={t.id}
                  testID={`character-tab-${t.id}`}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={t.label}
                  onPress={() => setTab(t.id)}
                  style={[styles.segmentButton, active && styles.segmentButtonActive]}
                >
                  <Txt family="geist" weight="semibold" size={13} color={active ? text.t1 : text.t3}>
                    {t.label}
                  </Txt>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.tabContent}>
          {tab === 'stats' && (
            <View>
              <View style={styles.grid}>
                {trends.map((trend) => (
                  <StatCard
                    key={trend.key}
                    trend={trend}
                    width={cardWidth}
                    canAllocate={unallocated > 0}
                    onAllocate={() => allocate(trend.key)}
                  />
                ))}
              </View>
              {logs.length === 0 && (
                <Txt family="geist" size={12} color={text.t3} center style={styles.gridHint}>
                  Log an activity and these lines start moving.
                </Txt>
              )}
            </View>
          )}

          {tab === 'history' && (
            <HistoryTab
              logs={logs}
              habits={habits}
              width={contentWidth}
              onOpenQuests={() => router.navigate('/(tabs)')}
              onOpenHistory={() => router.push('/history')}
            />
          )}

          {tab === 'cosmetics' && (
            <CosmeticsTab
              level={level}
              plan={plan}
              selected={sigilColor}
              width={cardWidth}
              onSelect={chooseAura}
              onLocked={() => router.push('/paywall')}
            />
          )}
        </View>
      </ScrollView>

      <OverflowMenu
        visible={menuOpen}
        top={insets.top + 54}
        onClose={() => setMenuOpen(false)}
        items={[
          { key: 'settings', label: 'Settings', onPress: () => openFromMenu(() => router.push('/settings')) },
          {
            key: 'achievements',
            label: 'Achievements',
            onPress: () => openFromMenu(() => router.push('/achievements')),
          },
          { key: 'backup', label: 'Backup', onPress: () => openFromMenu(() => router.push('/backup')) },
        ]}
      />

      <RenameDialog
        visible={renaming}
        initialName={name}
        onCancel={() => setRenaming(false)}
        onSubmit={(next) => {
          renamePlayer(next);
          setRenaming(false);
        }}
      />
    </Screen>
  );
}

/** Pinned to the bottom of the hero; frosted so the sigil reads through it. */
function AllocationBanner({ points, onPress }: { points: number; onPress: () => void }) {
  return (
    <View testID="character-allocate-banner" style={styles.banner}>
      {Platform.OS !== 'web' && (
        <BlurView intensity={glassSurface.blurIntensity} tint="dark" style={StyleSheet.absoluteFill} />
      )}
      <View style={[StyleSheet.absoluteFill, styles.bannerTint]} />
      <View style={styles.bannerIcon}>
        <AccentPlus size={14} />
      </View>
      <View style={styles.bannerCopy}>
        <Txt family="geist" weight="semibold" size={13} color={text.t1}>
          {points} unallocated point{points === 1 ? '' : 's'}
        </Txt>
        <Txt family="geist" size={11} color={text.t2} style={styles.bannerSub}>
          Distribute to grow
        </Txt>
      </View>
      <SmallButton variant="primary" onPress={onPress} testID="character-allocate-cta">
        Allocate
      </SmallButton>
    </View>
  );
}

function DotsGlyph() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24">
      <Circle cx={5} cy={12} r={1.7} fill={text.t1} />
      <Circle cx={12} cy={12} r={1.7} fill={text.t1} />
      <Circle cx={19} cy={12} r={1.7} fill={text.t1} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: layout.bottomNavClearance,
  },
  chrome: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: layout.screenPadding,
    paddingTop: 10,
  },
  chromeButton: {
    width: 36,
    height: 36,
    padding: 0,
    borderRadius: radius.md,
    backgroundColor: 'rgba(20,20,28,0.7)',
    borderWidth: 1,
    borderColor: border.base,
  },
  hero: {
    height: HERO_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelBlock: {
    position: 'absolute',
    top: 20,
    left: layout.screenPadding,
    zIndex: 4,
  },
  levelNumeral: {
    textShadowColor: alpha(accent.base, 0.5),
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  tierBlock: {
    position: 'absolute',
    top: 20,
    right: layout.screenPadding,
    alignItems: 'flex-end',
    zIndex: 4,
  },
  tierName: {
    marginTop: 2,
  },
  banner: {
    position: 'absolute',
    left: layout.screenPadding,
    right: layout.screenPadding,
    bottom: 12,
    zIndex: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: alpha(accent.base, 0.4),
    overflow: 'hidden',
  },
  bannerTint: {
    backgroundColor: Platform.OS === 'web' ? 'rgba(20,20,28,0.92)' : 'rgba(28,28,40,0.7)',
  },
  bannerIcon: {
    width: 28,
    height: 28,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: alpha(accent.base, 0.15),
  },
  bannerCopy: {
    flex: 1,
  },
  bannerSub: {
    marginTop: 1,
  },
  identity: {
    paddingHorizontal: layout.screenPadding,
  },
  identitySub: {
    marginTop: 4,
  },
  segmentWrap: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: 20,
  },
  segment: {
    flexDirection: 'row',
    gap: 4,
    padding: 4,
    borderRadius: radius.md,
    backgroundColor: surface.elev,
    borderWidth: 1,
    borderColor: border.base,
  },
  segmentButton: {
    flex: 1,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  segmentButtonActive: {
    backgroundColor: surface.card,
    borderColor: border.base,
  },
  tabContent: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GRID_GAP,
  },
  gridHint: {
    marginTop: 14,
  },
});
