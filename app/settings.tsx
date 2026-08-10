import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useCallback, useMemo, useState } from 'react';
import { Alert, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackChevron, Card, IconButton, PrimaryButton, SectionLabel, Txt } from '@/components/ui';
import { Chevron, PlanBadge, Row, SettingsSection, Toggle, Value } from '@/components/settings/rows';
import { ACTIVITIES, ACTIVITY_IDS } from '@/domain/activities';
import { daysSince } from '@/domain/dates';
import { archetypeById } from '@/domain/defaults';
import { syncSchedule } from '@/services/notifications';
import { useAppStore } from '@/store/appStore';
import { accent, alpha, border, radius, status, surface, text } from '@/theme/tokens';

const HOURS = Array.from({ length: 24 }, (_, i) => i);

function formatHour(hour: number, minute = 0): string {
  const suffix = hour < 12 ? 'AM' : 'PM';
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h}:${String(minute).padStart(2, '0')} ${suffix}`;
}

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const player = useAppStore((s) => s.player);
  const settings = useAppStore((s) => s.settings);
  const entitlement = useAppStore((s) => s.entitlement);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const resetAll = useAppStore((s) => s.resetAll);
  const clearCoachThread = useAppStore((s) => s.clearCoachThread);

  const [timePicker, setTimePicker] = useState<'daily' | 'endOfDay' | null>(null);
  const [activityPicker, setActivityPicker] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const archetype = archetypeById(player.archetype);
  const day = daysSince(player.journeyStart) + 1;
  const initials = useMemo(
    () =>
      player.name
        .split(/\s+/)
        .map((part) => part.charAt(0))
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'H',
    [player.name]
  );

  const version = (Constants.expoConfig?.version as string) ?? '2.0.0';

  /** Every settings write reschedules notifications so the two never drift apart. */
  const patch = useCallback(
    (next: Partial<typeof settings>) => {
      updateSettings(next);
      void syncSchedule({ ...settings, ...next });
    },
    [settings, updateSettings]
  );

  const confirmWipe = useCallback(() => {
    setConfirmReset(false);
    resetAll();
    router.replace('/onboarding');
  }, [resetAll, router]);

  const enabledCount = settings.enabledActivities.length;

  return (
    <View style={styles.root} testID="settings-screen">
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 40 + insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <IconButton
            accessibilityLabel="Go back"
            testID="settings-back"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
            style={styles.headerButton}
          >
            <BackChevron size={16} color={text.t1} />
          </IconButton>
          <Txt family="geist" weight="bold" size={24} tracking={-0.3} color={text.t1}>
            Settings
          </Txt>
        </View>

        {/* Profile chip */}
        <View style={styles.profileWrap}>
          <Card style={styles.profile}>
            <View style={styles.avatar}>
              <Txt family="mono" weight="bold" size={18} color={accent.soft}>
                {initials}
              </Txt>
            </View>
            <View style={styles.profileText}>
              <Txt family="geist" weight="bold" size={16} color={text.t1}>
                {player.name}
              </Txt>
              <Txt family="mono" size={11} tracking={0.8} color={text.t2} uppercase style={styles.profileSub}>
                {archetype.name} · LV {player.level} · Day {day}
              </Txt>
            </View>
            <PlanBadge label={entitlement.plan === 'free' ? 'FREE' : 'PRO'} gold={entitlement.plan === 'free'} />
          </Card>
        </View>

        {/* The System */}
        <SettingsSection label="The System" sub="The coach that adapts to your behaviour.">
          <Row
            label="Coach"
            hint={
              process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY
                ? 'Claude · connected'
                : 'Local responder · no API key set'
            }
            right={<Chevron />}
            onPress={() => router.push('/(tabs)/coach')}
            testID="settings-coach"
          />
          <Row
            label="Upgrade"
            hint={entitlement.plan === 'free' ? 'Unlock every layer of the System' : 'Manage your plan'}
            right={<Chevron />}
            onPress={() => router.push('/paywall')}
            testID="settings-upgrade"
          />
          <Row
            label="Reset conversation memory"
            hint="The Coach forgets past chats"
            right={<Chevron />}
            danger
            last
            onPress={() => {
              clearCoachThread();
              notify('Conversation cleared', 'The System has forgotten this thread.');
            }}
            testID="settings-clear-coach"
          />
        </SettingsSection>

        {/* Notifications */}
        <SettingsSection label="Notifications">
          <Row
            label="Notifications"
            hint={Platform.OS === 'web' ? 'Not available on web' : undefined}
            right={
              <Toggle
                value={settings.notificationsEnabled}
                onChange={(v) => patch({ notificationsEnabled: v })}
                label="Enable notifications"
                testID="toggle-notifications"
              />
            }
          />
          <Row
            label="Daily reminder"
            right={<Value>{formatHour(settings.dailyReminderHour, settings.dailyReminderMinute)}</Value>}
            onPress={() => setTimePicker('daily')}
            testID="settings-daily-time"
          />
          <Row
            label="Evening reflection"
            right={
              <Toggle
                value={settings.endOfDayReminderEnabled}
                onChange={(v) => patch({ endOfDayReminderEnabled: v })}
                label="Enable evening reflection reminder"
                testID="toggle-end-of-day"
              />
            }
          />
          <Row
            label="Reflection time"
            right={<Value>{formatHour(settings.endOfDayHour)}</Value>}
            onPress={() => setTimePicker('endOfDay')}
            testID="settings-endofday-time"
          />
          <Row
            label="Degradation warnings"
            hint="Warn a day before stats start to slip"
            right={
              <Toggle
                value={settings.degradationWarningsEnabled}
                onChange={(v) => patch({ degradationWarningsEnabled: v })}
                label="Enable degradation warnings"
                testID="toggle-degradation"
              />
            }
            last
          />
        </SettingsSection>

        {/* Experience */}
        <SettingsSection label="Experience">
          <Row
            label="Level-up animations"
            right={
              <Toggle
                value={settings.levelUpAnimationsEnabled}
                onChange={(v) => patch({ levelUpAnimationsEnabled: v })}
                label="Enable level-up animations"
                testID="toggle-animations"
              />
            }
          />
          <Row
            label="Haptics"
            right={
              <Toggle
                value={settings.hapticFeedbackEnabled}
                onChange={(v) => patch({ hapticFeedbackEnabled: v })}
                label="Enable haptic feedback"
                testID="toggle-haptics"
              />
            }
          />
          <Row
            label="Relaxed weekend mode"
            hint="Degradation counts weekdays only"
            right={
              <Toggle
                value={settings.relaxedWeekendMode}
                onChange={(v) => patch({ relaxedWeekendMode: v })}
                label="Enable relaxed weekend mode"
                testID="toggle-weekend"
              />
            }
          />
          <Row
            label="Tracked activities"
            hint={`${enabledCount} of ${ACTIVITY_IDS.length} enabled`}
            right={<Chevron />}
            onPress={() => setActivityPicker(true)}
            testID="settings-activities"
            last
          />
        </SettingsSection>

        {/* Library & records */}
        <SettingsSection label="Your record">
          <Row
            label="Habit library"
            hint="Add or remove tracked practices"
            right={<Chevron />}
            onPress={() => router.push('/habits')}
            testID="settings-habits"
          />
          <Row
            label="Achievements"
            right={<Chevron />}
            onPress={() => router.push('/achievements')}
            testID="settings-achievements"
          />
          <Row
            label="Backup & restore"
            hint={
              settings.lastBackupDate
                ? `Last export ${daysSince(settings.lastBackupDate)}d ago`
                : 'Never exported'
            }
            right={<Chevron />}
            onPress={() => router.push('/backup')}
            testID="settings-backup"
            last
          />
        </SettingsSection>

        {/* Data */}
        <SettingsSection label="Data">
          <Row
            label="Wipe all data"
            hint="Permanent · cannot be reversed"
            right={<Chevron />}
            danger
            last
            onPress={() => setConfirmReset(true)}
            testID="settings-wipe"
          />
        </SettingsSection>

        {/* About */}
        <SettingsSection label="About">
          <Row label="Version" right={<Value>{version}</Value>} />
          <Row
            label="Built on"
            right={<Value>Expo · React Native</Value>}
          />
          <Row
            label="Inspired by"
            hint="Solo Leveling, by Chugong"
            right={<Chevron />}
            last
            onPress={() => void WebBrowser.openBrowserAsync('https://en.wikipedia.org/wiki/Solo_Leveling')}
            testID="settings-inspiration"
          />
        </SettingsSection>

        <Txt family="mono" size={10} tracking={1.8} color={text.t4} center style={styles.footer}>
          THE SYSTEM · {String(version).toUpperCase()}
        </Txt>
      </ScrollView>

      {/* Time picker */}
      <PickerSheet
        visible={timePicker !== null}
        title={timePicker === 'daily' ? 'Daily reminder' : 'Evening reflection'}
        onClose={() => setTimePicker(null)}
        testID="settings-time-sheet"
      >
        <ScrollView style={styles.hourList} showsVerticalScrollIndicator={false}>
          {HOURS.map((hour) => {
            const active =
              timePicker === 'daily' ? settings.dailyReminderHour === hour : settings.endOfDayHour === hour;
            return (
              <Pressable
                key={hour}
                testID={`hour-${hour}`}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
                accessibilityLabel={formatHour(hour)}
                onPress={() => {
                  patch(
                    timePicker === 'daily'
                      ? { dailyReminderHour: hour, dailyReminderMinute: 0 }
                      : { endOfDayHour: hour }
                  );
                  setTimePicker(null);
                }}
                style={({ pressed }) => [
                  styles.hourRow,
                  {
                    backgroundColor: active ? alpha(accent.base, 0.1) : 'transparent',
                    borderColor: active ? alpha(accent.base, 0.4) : border.base,
                    opacity: pressed ? 0.7 : 1,
                  },
                ]}
              >
                <Txt family="mono" size={14} color={active ? accent.soft : text.t2} tabular>
                  {formatHour(hour)}
                </Txt>
              </Pressable>
            );
          })}
        </ScrollView>
      </PickerSheet>

      {/* Activity picker */}
      <PickerSheet
        visible={activityPicker}
        title="Tracked activities"
        onClose={() => setActivityPicker(false)}
        testID="settings-activity-sheet"
      >
        <ScrollView style={styles.hourList} showsVerticalScrollIndicator={false}>
          {ACTIVITY_IDS.map((id) => {
            const on = settings.enabledActivities.includes(id);
            return (
              <Row
                key={id}
                label={ACTIVITIES[id].name}
                hint={ACTIVITIES[id].category}
                right={
                  <Toggle
                    value={on}
                    label={`Track ${ACTIVITIES[id].name}`}
                    testID={`activity-${id}`}
                    onChange={(next) =>
                      patch({
                        enabledActivities: next
                          ? [...settings.enabledActivities, id]
                          : settings.enabledActivities.filter((a) => a !== id),
                      })
                    }
                  />
                }
              />
            );
          })}
        </ScrollView>
      </PickerSheet>

      {/* Wipe confirmation */}
      <PickerSheet
        visible={confirmReset}
        title="Wipe all data"
        onClose={() => setConfirmReset(false)}
        testID="settings-wipe-sheet"
      >
        <Txt family="geist" size={14} color={text.t2} lineHeight={21} style={styles.confirmBody}>
          Every log, quest, habit and achievement will be erased and you will start again at level 1.
          This cannot be undone. Export a backup first if you want to keep your progress.
        </Txt>
        <View style={styles.confirmActions}>
          <PrimaryButton
            testID="settings-wipe-confirm"
            color={status.danger}
            onPress={confirmWipe}
          >
            Wipe everything
          </PrimaryButton>
        </View>
      </PickerSheet>
    </View>
  );
}

/** A bottom sheet built on Modal — the app has no sheet dependency. */
function PickerSheet({
  visible,
  title,
  onClose,
  children,
  testID,
}: {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  testID?: string;
}) {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        <Pressable
          style={styles.modalScrim}
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={onClose}
        />
        <View testID={testID} style={[styles.modalSheet, { paddingBottom: 24 + insets.bottom }]}>
          <View style={styles.grabber} />
          <View style={styles.modalHead}>
            <SectionLabel>{title}</SectionLabel>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              testID={`${testID}-close`}
              hitSlop={10}
              onPress={onClose}
            >
              <Txt family="mono" size={16} color={text.t2}>
                ×
              </Txt>
            </Pressable>
          </View>
          {children}
        </View>
      </View>
    </Modal>
  );
}

/** Alert has no web implementation worth using; fall back to nothing there. */
function notify(title: string, message: string): void {
  if (Platform.OS === 'web') return;
  Alert.alert(title, message);
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: surface.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 20,
  },
  headerButton: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: surface.elev,
    borderWidth: 1,
    borderColor: border.base,
    padding: 0,
  },
  profileWrap: {
    paddingHorizontal: 20,
  },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: alpha(accent.base, 0.15),
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileText: {
    flex: 1,
  },
  profileSub: {
    marginTop: 2,
  },
  footer: {
    marginTop: 24,
  },
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  modalSheet: {
    maxHeight: '80%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: surface.elev,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: 'rgba(255,255,255,0.06)',
    paddingTop: 12,
  },
  grabber: {
    width: 40,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: text.t4,
    alignSelf: 'center',
    marginBottom: 14,
  },
  modalHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  hourList: {
    paddingHorizontal: 20,
  },
  hourRow: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: radius.sm,
    borderWidth: 1,
    marginBottom: 6,
  },
  confirmBody: {
    paddingHorizontal: 20,
  },
  confirmActions: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
});
