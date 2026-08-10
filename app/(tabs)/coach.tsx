/**
 * Coach — the thread with the System.
 *
 * Ported from `new-design/screens/Coach.jsx`. The mockup's back chevron becomes the
 * player's sigil (this is a tab root, there is nothing to go back to) and the mic is
 * dropped — there is no speech-to-text in this build and a painted mic would be a dead
 * control. `Screen` is not used here: it is a scroll shell, and this layout is a fixed
 * header + flexible thread + pinned composer.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { AvatarSigil, PulseDot, Txt } from '@/components/ui';
import {
  DayDivider,
  PlayerBubble,
  RetryButton,
  SystemBubble,
  TypingIndicator,
} from '@/components/coach/Thread';
import { addDays, clockTime, dayKey } from '@/domain/dates';
import { avatarTierForLevel } from '@/domain/progression';
import type { CoachMessage } from '@/domain/types';
import {
  QUICK_REPLIES,
  buildCoachContext,
  coachErrorMessage,
  coachMessageId,
  generateReply,
  openingTransmission,
} from '@/services/coach';
import { useAppStore } from '@/store/appStore';
import { boxShadow, buttonGlow } from '@/theme/effects';
import { accent, alpha, border, font, layout, radius, space, surface, text } from '@/theme/tokens';

export default function Coach() {
  const insets = useSafeAreaInsets();
  const keyboardShown = useKeyboardShown();
  const scrollRef = useRef<ScrollView>(null);

  const messages = useAppStore((s) => s.coachMessages);
  const level = useAppStore((s) => s.player.level);
  const sigilColor = useAppStore((s) => s.player.sigilColor);
  const onboarded = useAppStore((s) => s.player.hasCompletedOnboarding);
  const appendCoachMessage = useAppStore((s) => s.appendCoachMessage);
  const updateCoachMessage = useAppStore((s) => s.updateCoachMessage);
  const clearCoachThread = useAppStore((s) => s.clearCoachThread);

  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [focused, setFocused] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  // An empty thread reads as broken, so the System opens it — once per mount, and never
  // again after the player deliberately clears the log.
  const seeded = useRef(false);
  useEffect(() => {
    if (seeded.current) return;
    seeded.current = true;
    if (!onboarded || useAppStore.getState().coachMessages.length > 0) return;
    appendCoachMessage({
      id: coachMessageId(),
      role: 'system',
      text: openingTransmission(buildCoachContext(useAppStore.getState())),
      timestamp: new Date().toISOString(),
    });
  }, [onboarded, appendCoachMessage]);

  const groups = useMemo(() => groupByDay(messages), [messages]);

  const ask = useCallback(
    async (pendingId: string, prompt: string) => {
      setBusy(true);
      try {
        const reply = await generateReply(buildCoachContext(useAppStore.getState()), prompt);
        updateCoachMessage(pendingId, {
          text: reply,
          pending: false,
          error: undefined,
          timestamp: new Date().toISOString(),
        });
      } catch (error) {
        updateCoachMessage(pendingId, { pending: false, error: coachErrorMessage(error) });
      } finally {
        setBusy(false);
      }
    },
    [updateCoachMessage]
  );

  const send = useCallback(
    (raw: string) => {
      const prompt = raw.trim();
      if (!prompt || busy) return;

      const now = new Date();
      const pendingId = coachMessageId();
      appendCoachMessage({
        id: coachMessageId(),
        role: 'player',
        text: prompt,
        timestamp: now.toISOString(),
      });
      appendCoachMessage({
        id: pendingId,
        role: 'system',
        text: '',
        // One ms later so the thread never reorders on equal timestamps.
        timestamp: new Date(now.getTime() + 1).toISOString(),
        pending: true,
      });
      setDraft('');
      void ask(pendingId, prompt);
    },
    [busy, appendCoachMessage, ask]
  );

  const retry = useCallback(
    (index: number) => {
      const target = messages[index];
      if (!target || busy) return;
      const prompt = messages
        .slice(0, index)
        .reverse()
        .find((m) => m.role === 'player')?.text;
      if (!prompt) return;
      updateCoachMessage(target.id, { pending: true, error: undefined });
      void ask(target.id, prompt);
    },
    [messages, busy, updateCoachMessage, ask]
  );

  const canSend = draft.trim().length > 0 && !busy;

  return (
    <View style={styles.root} testID="coach-screen">
      <KeyboardAvoidingView
        style={styles.fill}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + space.xl }]}>
          <View style={styles.sigil} testID="coach-avatar">
            <AvatarSigil
              size={34}
              tier={Math.min(4, avatarTierForLevel(level))}
              color={sigilColor}
              particles={false}
            />
          </View>

          <View style={styles.headerTitle}>
            <View style={styles.presence}>
              <PulseDot size={6} />
              <Txt family="mono" weight="semibold" size={11} tracking={1.6} color={accent.base}>
                THE SYSTEM
              </Txt>
            </View>
            <Txt size={12} color={text.t3} style={styles.presenceSub}>
              Online · Adaptive Mode
            </Txt>
          </View>

          <Pressable
            testID="coach-history"
            accessibilityRole="button"
            accessibilityLabel="Transmission log"
            onPress={() => setConfirmClear((v) => !v)}
            style={({ pressed }) => [styles.headerButton, { opacity: pressed ? 0.6 : 1 }]}
          >
            <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
              <Circle cx={12} cy={12} r={9} stroke={text.t2} strokeWidth={1.8} />
              <Path d="M12 8v4l3 2" stroke={text.t2} strokeWidth={1.8} strokeLinecap="round" />
            </Svg>
          </Pressable>
        </View>

        {confirmClear && (
          <View style={styles.confirmBar} testID="coach-clear-bar">
            <Txt family="mono" size={11} tracking={1.2} color={text.t2} style={styles.confirmLabel}>
              {messages.length} TRANSMISSIONS ON RECORD
            </Txt>
            <Pressable
              testID="coach-clear-cancel"
              accessibilityRole="button"
              accessibilityLabel="Keep the transmission log"
              onPress={() => setConfirmClear(false)}
              style={({ pressed }) => [styles.confirmAction, { opacity: pressed ? 0.6 : 1 }]}
            >
              <Txt family="geist" weight="semibold" size={12} color={text.t2}>
                Keep
              </Txt>
            </Pressable>
            <Pressable
              testID="coach-clear-confirm"
              accessibilityRole="button"
              accessibilityLabel="Clear the transmission log"
              disabled={messages.length === 0}
              onPress={() => {
                clearCoachThread();
                setConfirmClear(false);
              }}
              style={({ pressed }) => [
                styles.confirmAction,
                styles.confirmDestructive,
                { opacity: messages.length === 0 ? 0.4 : pressed ? 0.6 : 1 },
              ]}
            >
              <Txt family="geist" weight="semibold" size={12} color={accent.soft}>
                Clear
              </Txt>
            </Pressable>
          </View>
        )}

        {/* Thread */}
        <ScrollView
          ref={scrollRef}
          testID="coach-thread"
          style={styles.fill}
          contentContainerStyle={styles.threadContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
        >
          {groups.length === 0 && (
            <SystemBubble
              testID="coach-empty"
              body={'> Awaiting first contact.\n\nSpeak, and the record begins.'}
            />
          )}

          {groups.map((group) => (
            <View key={group.key} style={styles.group}>
              <DayDivider label={group.label} testID={`coach-divider-${group.key}`} />
              {group.items.map(({ message, index }) =>
                renderMessage(message, index, () => retry(index))
              )}
            </View>
          ))}
        </ScrollView>

        {/* Quick replies */}
        <ScrollView
          horizontal
          testID="coach-quick-replies"
          style={styles.rail}
          contentContainerStyle={styles.railContent}
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="always"
        >
          {QUICK_REPLIES.map((reply, i) => (
            <Pressable
              key={reply}
              testID={`coach-quick-reply-${i}`}
              accessibilityRole="button"
              accessibilityLabel={reply}
              accessibilityState={{ disabled: busy }}
              disabled={busy}
              onPress={() => send(reply)}
              style={({ pressed }) => [
                styles.quickReply,
                { opacity: busy ? 0.45 : pressed ? 0.7 : 1 },
              ]}
            >
              <Txt family="geist" weight="medium" size={12} color={accent.soft}>
                {reply}
              </Txt>
            </Pressable>
          ))}
        </ScrollView>

        {/* Composer */}
        <View
          style={[
            styles.composer,
            {
              paddingBottom: keyboardShown
                ? space['3xl']
                : layout.bottomNavHeight + insets.bottom,
            },
          ]}
        >
          <TextInput
            testID="coach-input"
            accessibilityLabel="Speak to the System"
            style={[styles.input, focused && styles.inputFocused]}
            value={draft}
            onChangeText={setDraft}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder="Speak to the System..."
            placeholderTextColor={text.t3}
            returnKeyType="send"
            submitBehavior="submit"
            onSubmitEditing={() => send(draft)}
          />
          <Pressable
            testID="coach-send"
            accessibilityRole="button"
            accessibilityLabel="Send transmission"
            accessibilityState={{ disabled: !canSend }}
            disabled={!canSend}
            onPress={() => send(draft)}
            style={({ pressed }) => [
              styles.send,
              canSend
                ? [{ backgroundColor: accent.base }, buttonGlow(accent.base)]
                : { backgroundColor: border.base },
              { opacity: pressed && canSend ? 0.85 : 1 },
            ]}
          >
            <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
              <Path
                d="M5 12l14-7-5 14-3-6-6-1z"
                stroke={canSend ? '#fff' : text.t3}
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

function renderMessage(message: CoachMessage, index: number, onRetry: () => void) {
  if (message.role === 'player') {
    return <PlayerBubble key={message.id} body={message.text} testID={`coach-message-${index}`} />;
  }
  if (message.pending) {
    return <TypingIndicator key={message.id} testID="coach-typing" />;
  }
  if (message.error) {
    return (
      <SystemBubble
        key={message.id}
        testID={`coach-message-${index}`}
        tone="error"
        body={`> Transmission failed.\n\n${message.error}`}
        action={<RetryButton onPress={onRetry} testID={`coach-retry-${index}`} />}
      />
    );
  }
  return <SystemBubble key={message.id} body={message.text} testID={`coach-message-${index}`} />;
}

// ─────────────────────────────────────────────────────────────
// Day grouping — `TODAY · 9:41 AM` headers, uppercase.
// ─────────────────────────────────────────────────────────────

type Group = { key: string; label: string; items: { message: CoachMessage; index: number }[] };

function groupByDay(messages: CoachMessage[], now: Date = new Date()): Group[] {
  const groups: Group[] = [];
  messages.forEach((message, index) => {
    const key = dayKey(message.timestamp);
    const current = groups[groups.length - 1];
    if (current?.key === key) current.items.push({ message, index });
    else groups.push({ key, label: dayLabel(message.timestamp, now), items: [{ message, index }] });
  });
  return groups;
}

function dayLabel(iso: string, now: Date): string {
  const key = dayKey(iso);
  const stamp = clockTime(iso).toUpperCase();
  if (key === dayKey(now)) return `TODAY · ${stamp}`;
  if (key === dayKey(addDays(now, -1))) return `YESTERDAY · ${stamp}`;
  const date = new Date(iso)
    .toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    .toUpperCase();
  return `${date} · ${stamp}`;
}

/** Drops the tab-bar gap under the composer while the keyboard covers the tab bar. */
function useKeyboardShown(): boolean {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const ios = Platform.OS === 'ios';
    const show = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', () =>
      setShown(true)
    );
    const hide = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', () =>
      setShown(false)
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  return shown;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: surface.bg,
  },
  fill: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xl,
    paddingHorizontal: layout.screenPadding,
    paddingBottom: space['2xl'],
    borderBottomWidth: 1,
    borderBottomColor: border.base,
  },
  sigil: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: surface.elev,
    borderWidth: 1,
    borderColor: border.base,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  headerTitle: {
    flex: 1,
  },
  presence: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  presenceSub: {
    marginTop: space.xxs,
  },
  headerButton: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: surface.elev,
    borderWidth: 1,
    borderColor: border.base,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: space.lg,
    backgroundColor: surface.elev,
    borderBottomWidth: 1,
    borderBottomColor: border.base,
  },
  confirmLabel: {
    flex: 1,
  },
  confirmAction: {
    height: 28,
    paddingHorizontal: space.xl,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: border.base,
    justifyContent: 'center',
  },
  confirmDestructive: {
    borderColor: alpha(accent.base, 0.5),
    backgroundColor: alpha(accent.base, 0.08),
  },
  threadContent: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: layout.screenPadding,
    paddingBottom: space.md,
    gap: space['3xl'],
  },
  group: {
    gap: space['3xl'],
  },
  rail: {
    // Fixed so the rail never steals height from the thread above it.
    height: 40,
    flexGrow: 0,
    paddingTop: space.md,
  },
  railContent: {
    paddingHorizontal: layout.screenPadding,
    gap: space.md,
  },
  quickReply: {
    flexShrink: 0,
    height: 32,
    paddingHorizontal: space.xl,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: alpha(accent.base, 0.3),
    backgroundColor: alpha(accent.base, 0.08),
    justifyContent: 'center',
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    paddingHorizontal: layout.screenPadding,
    paddingTop: space.xl,
  },
  input: {
    flex: 1,
    height: 40,
    paddingHorizontal: space['2xl'],
    borderRadius: radius.md,
    backgroundColor: surface.elev,
    borderWidth: 1,
    borderColor: border.base,
    fontFamily: font.geist.regular,
    fontSize: 14,
    color: text.t1,
  },
  inputFocused: {
    borderColor: border.active,
    ...boxShadow('0px 0px 0px 3px rgba(179,65,255,0.12)'),
  },
  send: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
