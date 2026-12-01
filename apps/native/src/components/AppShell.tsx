import Ionicons from '@expo/vector-icons/Ionicons';
import { Text, useBreakpoint, useTheme } from '@repo/ui';
import Constants from 'expo-constants';
import { usePathname } from 'expo-router';
import {
  TabList,
  type TabListProps,
  TabSlot,
  Tabs,
  TabTrigger,
  type TabTriggerSlotProps,
} from 'expo-router/ui';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type IconName = ComponentProps<typeof Ionicons>['name'];

/** Add a route here to put it in the tab bar / sidebar. */
const destinations: {
  name: string;
  href: '/' | '/settings' | '/about';
  label: string;
  icon: IconName;
  activeIcon: IconName;
}[] = [
  { name: 'index', href: '/', label: 'Counter', icon: 'grid-outline', activeIcon: 'grid' },
  {
    name: 'settings',
    href: '/settings',
    label: 'Settings',
    icon: 'settings-outline',
    activeIcon: 'settings',
  },
  {
    name: 'about',
    href: '/about',
    label: 'About',
    icon: 'information-circle-outline',
    activeIcon: 'information-circle',
  },
];

/**
 * Navigation shell: bottom tab bar on narrow screens, sidebar on wide
 * ones (md+). One headless navigator, so switching layouts on resize
 * (tablets, desktop windows) never loses screen state.
 */
export function AppShell() {
  const { up } = useBreakpoint();
  const wide = up('md');
  const { colors } = useTheme();
  // Derive the active tab from the URL so it is correct on every platform,
  // including deep links and web refreshes.
  const pathname = usePathname();

  // Note: <TabList> must be a direct child of <Tabs> — that's how Expo Router
  // discovers the TabTriggers (routes). Its position is flipped with flexDirection.
  return (
    <Tabs
      style={[
        styles.root,
        { flexDirection: wide ? 'row' : 'column-reverse', backgroundColor: colors.background },
      ]}
    >
      <TabList asChild>
        <NavContainer wide={wide}>
          {destinations.map((d) => (
            <TabTrigger key={d.name} name={d.name} href={d.href} asChild>
              <NavButton
                wide={wide}
                active={isActive(pathname, d.href)}
                label={d.label}
                icon={d.icon}
                activeIcon={d.activeIcon}
              />
            </TabTrigger>
          ))}
        </NavContainer>
      </TabList>
      <TabSlot style={styles.slot} />
    </Tabs>
  );
}

const isActive = (pathname: string, href: string) =>
  href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

function NavContainer({ wide, children, style, ...rest }: TabListProps & { wide: boolean }) {
  const { colors, spacing, layout } = useTheme();
  const insets = useSafeAreaInsets();

  if (wide) {
    return (
      <View
        {...rest}
        accessibilityRole="tablist"
        style={[
          styles.sidebar,
          {
            width: layout.sidebarWidth,
            paddingTop: insets.top + spacing[6],
            paddingLeft: insets.left + spacing[3],
            paddingRight: spacing[3],
            paddingBottom: insets.bottom + spacing[4],
            backgroundColor: colors.surface,
            borderRightColor: colors.border,
            gap: spacing[1],
          },
        ]}
      >
        <View style={{ paddingHorizontal: spacing[3], paddingBottom: spacing[5] }}>
          <Text variant="heading">{Constants.expoConfig?.name ?? 'App'}</Text>
          <Text variant="caption" color="textMuted">
            Expo template
          </Text>
        </View>
        {children}
      </View>
    );
  }

  return (
    <View
      {...rest}
      accessibilityRole="tablist"
      style={[
        styles.bottomBar,
        {
          paddingBottom: Math.max(insets.bottom, spacing[2]),
          paddingLeft: insets.left,
          paddingRight: insets.right,
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
      ]}
    >
      {children}
    </View>
  );
}

function NavButton({
  wide,
  label,
  icon,
  activeIcon,
  active: isFocused,
  isFocused: _isFocused,
  ref,
  ...rest
}: TabTriggerSlotProps & {
  wide: boolean;
  active: boolean;
  label: string;
  icon: IconName;
  activeIcon: IconName;
}) {
  const { colors, radius, spacing, layout } = useTheme();
  const color = isFocused ? colors.text : colors.textSubtle;

  return (
    <Pressable
      {...rest}
      ref={ref as never}
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!isFocused }}
      style={({ pressed }) =>
        wide
          ? [
              styles.sideItem,
              {
                minHeight: layout.minHitSize,
                paddingHorizontal: spacing[3],
                borderRadius: radius.md,
                gap: spacing[3],
                backgroundColor: isFocused
                  ? colors.surfacePressed
                  : pressed
                    ? colors.surfacePressed
                    : 'transparent',
              },
            ]
          : [styles.tabItem, { minHeight: layout.minHitSize + 8, opacity: pressed ? 0.6 : 1 }]
      }
    >
      <Ionicons name={isFocused ? activeIcon : icon} size={wide ? 20 : 24} color={color} />
      <Text variant={wide ? 'label' : 'caption'} style={{ color, textDecorationLine: 'none' }}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  slot: { flex: 1 },
  sidebar: { borderRightWidth: StyleSheet.hairlineWidth },
  sideItem: { flexDirection: 'row', alignItems: 'center', textDecorationLine: 'none' },
  bottomBar: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 6,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    textDecorationLine: 'none',
  },
});
