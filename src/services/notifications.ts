import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { DecayWarning } from '@/domain/degradation';
import type { Settings } from '@/domain/types';

/**
 * Local notifications. Every entry point is a no-op on web (expo-notifications
 * has no scheduler there) and swallows its own errors — a denied permission or a
 * missing channel must never surface as a crash in the settings screen.
 */

const SUPPORTED = Platform.OS === 'ios' || Platform.OS === 'android';

/** Stable identifiers so rescheduling replaces rather than duplicates. */
const DAILY_REMINDER = 'daily-reminder';
const END_OF_DAY = 'end-of-day';
const DECAY_WARNING = 'decay-warning';

let handlerInstalled = false;

function installHandler(): void {
  if (handlerInstalled || !SUPPORTED) return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
  handlerInstalled = true;
}

export async function requestPermissions(): Promise<boolean> {
  if (!SUPPORTED) return false;
  try {
    installHandler();
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return true;
    const asked = await Notifications.requestPermissionsAsync();
    return asked.granted;
  } catch {
    return false;
  }
}

async function cancel(identifier: string): Promise<void> {
  if (!SUPPORTED) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(identifier);
  } catch {
    // Nothing scheduled under that id — nothing to do.
  }
}

async function scheduleDaily(
  identifier: string,
  hour: number,
  minute: number,
  title: string,
  body: string
): Promise<void> {
  if (!SUPPORTED) return;
  await cancel(identifier);
  try {
    await Notifications.scheduleNotificationAsync({
      identifier,
      content: { title, body },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
    });
  } catch {
    // Permission denied or scheduling unavailable; the app works without it.
  }
}

/**
 * Brings every scheduled notification in line with the current settings.
 * Safe to call on every settings change — it cancels before it schedules.
 */
export async function syncSchedule(settings: Settings): Promise<void> {
  if (!SUPPORTED) return;

  if (!settings.notificationsEnabled) {
    await Promise.all([cancel(DAILY_REMINDER), cancel(END_OF_DAY)]);
    return;
  }

  const granted = await requestPermissions();
  if (!granted) return;

  await scheduleDaily(
    DAILY_REMINDER,
    settings.dailyReminderHour,
    settings.dailyReminderMinute,
    'The System is watching',
    'Quests remain. Log what you have done today.'
  );

  if (settings.endOfDayReminderEnabled) {
    await scheduleDaily(
      END_OF_DAY,
      settings.endOfDayHour,
      0,
      'The day closes',
      'Reflect before it is sealed.'
    );
  } else {
    await cancel(END_OF_DAY);
  }
}

/** Fires immediately when decay is due, matching v1's warning copy. */
export async function sendDecayWarning(
  warning: DecayWarning,
  settings: Settings
): Promise<void> {
  if (!SUPPORTED) return;
  if (!settings.notificationsEnabled || !settings.degradationWarningsEnabled) return;

  const granted = await requestPermissions();
  if (!granted) return;

  try {
    await Notifications.scheduleNotificationAsync({
      identifier: `${DECAY_WARNING}-${warning.category}`,
      content: {
        title: warning.isActive ? '⚠️ Stats degrading' : '⏰ Degradation warning',
        body: warning.message,
      },
      trigger: null,
    });
  } catch {
    // Non-fatal.
  }
}

export async function cancelAll(): Promise<void> {
  if (!SUPPORTED) return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {
    // Non-fatal.
  }
}
