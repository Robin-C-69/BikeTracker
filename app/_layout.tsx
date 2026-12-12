import "../i18n";
import { SplashScreen, Stack } from "expo-router";
import { DatabaseProvider } from "@/context/DatabaseContext";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { loadThemeMode } from "@/constants/themeMode";
import { useTheme } from "@/hooks/useThemedStyles";
import SystemBarsTheme from "@/components/common/SystembarsTheme";
import { useFonts } from "expo-font";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { BikeProvider } from "@/context/BikeContext";
import CustomHeader from "@/components/common/CustomHeader";
import { AppDrawerProvider } from "@/components/common/AppDrawer";

SplashScreen.preventAutoHideAsync();
loadThemeMode();

function Navigation() {
  const theme = useTheme();
  const { t } = useTranslation();
  return (
    <BikeProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      >
        <Stack.Screen
          name="bike/create"
          options={{
            headerShown: true,
            header: () => (
              <CustomHeader
                title={t("New bike")}
                subtitle={t("Add your bike to BikeTracker")}
              />
            ),
          }}
        />
        <Stack.Screen
          name="bike/[bikeId]/edit"
          options={{
            headerShown: true,
            header: () => <CustomHeader title={t("Update bike")} />,
          }}
        />
        <Stack.Screen
          name="bike/[bikeId]/piece/create"
          options={{
            headerShown: true,
            header: () => <CustomHeader title={t("New piece")} />,
          }}
        />
        <Stack.Screen
          name="bike/[bikeId]/piece/[pieceId]/edit"
          options={{
            headerShown: true,
            header: () => <CustomHeader title={t("Update piece")} />,
          }}
        />
        <Stack.Screen
          name="bike/[bikeId]/piece/[pieceId]/history/create"
          options={{
            headerShown: true,
            header: () => <CustomHeader title={t("Add a maintenance")} />,
          }}
        />
        <Stack.Screen
          name="bike/[bikeId]/piece/[pieceId]/history/[historyId]/edit"
          options={{
            headerShown: true,
            header: () => <CustomHeader title={t("Update maintenance")} />,
          }}
        />
      </Stack>
    </BikeProvider>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontsError] = useFonts({
    DMSans: require("@/assets/fonts/DMSans.ttf"),
    "DMSans-Italic": require("@/assets/fonts/DMSans-Italic.ttf"),
  });

  useEffect(() => {
    if (fontsLoaded || fontsError) {
      SplashScreen.hideAsync();
    }
  }, [fontsError, fontsLoaded]);

  if (!fontsLoaded && !fontsError) {
    return null;
  }

  return (
    <DatabaseProvider>
      <KeyboardProvider>
        <AppDrawerProvider>
          <SystemBarsTheme />
          <Navigation />
        </AppDrawerProvider>
      </KeyboardProvider>
    </DatabaseProvider>
  );
}
