import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { useColorScheme } from 'react-native';
import { usePathname } from 'expo-router';

import { Colors } from '@/constants/theme';

export default function AppTabs() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];
  const pathname = usePathname();

  // Hide bottom tab bar on authentication, onboarding, and splash screens
  const checkSplashLoading = (obj: unknown): boolean => {
    if (typeof obj === "object" && obj !== null) {
      return Reflect.get(obj, "__splashLoading") === true;
    }
    return false;
  };

  const isSplashLoading =
    checkSplashLoading(typeof window !== "undefined" ? window : null) ||
    checkSplashLoading(typeof globalThis !== "undefined" ? globalThis : null);

  const showTabs = (pathname === '/' || pathname === '/explore') && !isSplashLoading;
  if (!showTabs) return null;

  return (
    <NativeTabs
      backgroundColor={colors.background}
      indicatorColor={colors.backgroundElement}
      labelStyle={{ selected: { color: colors.text } }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require('@/assets/images/tabIcons/home.png')}
          renderingMode="template"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="explore">
        <NativeTabs.Trigger.Label>Explore</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require('@/assets/images/tabIcons/explore.png')}
          renderingMode="template"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
