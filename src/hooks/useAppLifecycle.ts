import { useEffect, useRef } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { useAppStore } from '@/store/appStore';

/**
 * Re-runs the daily checks when the app comes back to the foreground: apply any
 * decay that fell due while it was away, and materialise today's quests if the
 * date rolled over. `applyPendingDecay` is idempotent per calendar day, so a
 * player who backgrounds and resumes repeatedly is not charged twice — v1's
 * equivalent re-applied on every resume.
 */
export function useAppLifecycle(): void {
  const bootstrap = useAppStore((s) => s.bootstrap);
  const previous = useRef<AppStateStatus>(AppState.currentState);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (next) => {
      const wasBackgrounded = previous.current.match(/inactive|background/) !== null;
      previous.current = next;
      if (next === 'active' && wasBackgrounded) bootstrap();
    });

    return () => sub.remove();
  }, [bootstrap]);
}
