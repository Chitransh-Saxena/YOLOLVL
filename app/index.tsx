import { Redirect } from 'expo-router';
import { useAppStore } from '@/store/appStore';

/** Boot gate: straight to the tabs once onboarding is done, otherwise to onboarding. */
export default function Boot() {
  const hasCompletedOnboarding = useAppStore((s) => s.player.hasCompletedOnboarding);
  return <Redirect href={hasCompletedOnboarding ? '/(tabs)' : '/onboarding'} />;
}
