import { Tabs } from 'expo-router';
import { View } from 'react-native';

import { AchievementToast } from '@/components/AchievementToast';
import { TabBar } from '@/components/ui/TabBar';
import { useAppStore } from '@/store/appStore';
import { surface } from '@/theme/tokens';

export default function TabsLayout() {
  // The Coach tab shows a pip whenever the System has spoken last.
  const messages = useAppStore((s) => s.coachMessages);
  const hasUnread = messages.length > 0 && messages[messages.length - 1].role === 'system';

  return (
    // The toast sits above the navigator so an unlock is announced whichever
    // tab the player happens to be on when it fires.
    <View style={{ flex: 1 }}>
      <Tabs
        tabBar={(props) => <TabBar {...props} />}
        screenOptions={{
          headerShown: false,
          sceneStyle: { backgroundColor: surface.bg },
        }}
      >
        <Tabs.Screen name="index" options={{ title: 'Home' }} />
        <Tabs.Screen name="progress" options={{ title: 'Progress' }} />
        <Tabs.Screen name="coach" options={{ title: 'Coach', tabBarBadge: hasUnread ? '' : undefined }} />
        <Tabs.Screen name="character" options={{ title: 'Profile' }} />
      </Tabs>
      <AchievementToast />
    </View>
  );
}
