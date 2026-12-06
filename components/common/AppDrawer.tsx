import React, { createContext, useContext, useMemo, useState } from "react";
import { Image, Pressable, View } from "react-native";
import { Drawer } from "react-native-drawer-layout";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { usePathname, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { makeStyles } from "@/hooks/useThemedStyles";
import { Text } from "@/components/common/Text";
import { routes } from "@/constants/routes";
import { ThemeMode, useThemeMode } from "@/constants/themeMode";

const Logo = require("@/assets/images/logo.png");

type IconName = React.ComponentProps<typeof Ionicons>["name"];

type AppDrawerContextValue = { open: () => void; close: () => void };

const AppDrawerContext = createContext<AppDrawerContextValue | null>(null);

export const useAppDrawer = () => {
  const ctx = useContext(AppDrawerContext);
  if (!ctx) {
    throw new Error("useAppDrawer must be used inside <AppDrawerProvider>");
  }
  return ctx;
};

const DrawerContent = () => {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useTranslation();
  const { close } = useAppDrawer();
  const { mode, setMode } = useThemeMode();

  const items: {
    key: string;
    label: string;
    icon: IconName;
    iconActive: IconName;
    href?: ReturnType<typeof routes.bikeList>;
  }[] = [
    {
      key: "home",
      label: t("Home"),
      icon: "home-outline",
      iconActive: "home",
      href: routes.bikeList(),
    },
    // {
    //   key: "settings",
    //   label: t("Settings"),
    //   icon: "settings-outline",
    //   iconActive: "settings",
    // },
  ];

  const themeOptions: { value: ThemeMode; label: string; icon: IconName }[] = [
    {
      value: "system",
      label: t("theme.system"),
      icon: "phone-portrait-outline",
    },
    { value: "light", label: t("theme.light"), icon: "sunny-outline" },
    { value: "dark", label: t("theme.dark"), icon: "moon-outline" },
  ];

  return (
    <View style={styles.content}>
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <View style={styles.brandRow}>
            <Image source={Logo} style={styles.logo} resizeMode="contain" />
          <Text style={styles.brandName}>BikeTracker</Text>
        </View>
      </View>

      <View style={styles.menu}>
        {items.map((item) => {
          const isActive = !!item.href && pathname === String(item.href);
          return (
            <Pressable
              key={item.key}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              onPress={() => {
                if (item.href && !isActive) router.push(item.href);
                close();
              }}
              style={({ pressed }) => [
                styles.menuItem,
                isActive && styles.menuItemActive,
                pressed && styles.pressed,
              ]}
            >
              {isActive && <View style={styles.activeBar} />}
              <View style={[styles.iconBox, isActive && styles.iconBoxActive]}>
                <Ionicons
                  name={isActive ? item.iconActive : item.icon}
                  size={20}
                  style={isActive ? styles.iconActive : styles.icon}
                />
              </View>
              <Text
                style={[styles.menuLabel, isActive && styles.menuLabelActive]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <Text style={styles.themeLabel}>{t("Theme")}</Text>
        <View accessibilityRole="radiogroup" style={styles.segmented}>
          {themeOptions.map((option) => {
            const selected = mode === option.value;
            return (
              <Pressable
                key={option.value}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={option.label}
                onPress={() => setMode(option.value)}
                style={({ pressed }) => [
                  styles.segment,
                  selected && styles.segmentSelected,
                  pressed && !selected && styles.pressed,
                ]}
              >
                <Ionicons
                  name={option.icon}
                  size={16}
                  style={
                    selected ? styles.segmentIconSelected : styles.segmentIcon
                  }
                />
                <Text
                  numberOfLines={1}
                  style={[
                    styles.segmentText,
                    selected && styles.segmentTextSelected,
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
};

export function AppDrawerProvider({ children }: { children: React.ReactNode }) {
  const styles = useStyles();
  const [isOpen, setIsOpen] = useState(false);

  const value = useMemo(
    () => ({ open: () => setIsOpen(true), close: () => setIsOpen(false) }),
    [],
  );

  return (
    <AppDrawerContext.Provider value={value}>
      <Drawer
        open={isOpen}
        onOpen={() => setIsOpen(true)}
        onClose={() => setIsOpen(false)}
        renderDrawerContent={() => <DrawerContent />}
        drawerStyle={styles.drawer}
      >
        {children}
      </Drawer>
    </AppDrawerContext.Provider>
  );
}

const useStyles = makeStyles((theme) => ({
  drawer: {
    width: 300,
    maxWidth: "85%",
    backgroundColor: theme.colors.surface,
    borderRightWidth: 1,
    borderRightColor: theme.colors.border.default,
  },
  content: { flex: 1 },
  header: {
    backgroundColor: theme.colors.surfaceVariant,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.default,
    paddingHorizontal: theme.spacing(2),
    paddingBottom: theme.spacing(2),
    gap: theme.spacing(2),
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing(1.5),
  },
  logo: { width: 32, height: 32 },
  brandName: {
    color: theme.colors.text.lighting,
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.bold,
  },
  menu: {
    flex: 1,
    padding: theme.spacing(1.5),
    gap: theme.spacing(0.5),
  },
  menuItem: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing(1.5),
    paddingHorizontal: theme.spacing(1.5),
    borderRadius: theme.spacing(1),
    overflow: "hidden",
  },
  menuItemActive: { backgroundColor: theme.colors.surfaceVariant },
  pressed: { opacity: 0.7 },
  activeBar: {
    position: "absolute",
    left: 0,
    top: theme.spacing(1.25),
    bottom: theme.spacing(1.25),
    width: 3,
    borderRadius: 2,
    backgroundColor: theme.colors.primaryLight,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: theme.spacing(1.25),
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.background,
  },
  iconBoxActive: { backgroundColor: theme.colors.primaryLight },
  icon: { color: theme.colors.text.tertiary },
  iconActive: { color: theme.colors.text.secondary },
  menuLabel: {
    color: theme.colors.text.primary,
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.medium,
  },
  menuLabelActive: { fontWeight: theme.typography.weights.bold },
  footer: {
    paddingHorizontal: theme.spacing(2),
    paddingTop: theme.spacing(1.5),
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.default,
    gap: theme.spacing(1),
  },
  themeLabel: {
    color: theme.colors.text.tertiary,
    fontSize: theme.typography.sizes.xs,
    fontWeight: theme.typography.weights.semibold,
  },
  segmented: {
    flexDirection: "row",
    padding: 3,
    gap: 3,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    borderRadius: theme.spacing(1.25),
  },
  segment: {
    flex: 1,
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: theme.spacing(0.75),
    borderRadius: theme.spacing(1),
  },
  segmentSelected: { backgroundColor: theme.colors.primaryLight },
  segmentIcon: { color: theme.colors.text.tertiary },
  // On the brand color: text.secondary, like your buttons.
  segmentIconSelected: { color: theme.colors.text.secondary },
  segmentText: {
    color: theme.colors.text.tertiary,
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.medium,
  },
  segmentTextSelected: {
    color: theme.colors.text.secondary,
    fontWeight: theme.typography.weights.bold,
  },
}));
