import { useMemo } from "react";
import {
  ImageStyle,
  StyleSheet,
  TextStyle,
  useColorScheme,
  ViewStyle,
} from "react-native";
import { getTheme } from "@/constants/theme";

type Style = ViewStyle | TextStyle | ImageStyle;

export function useTheme() {
  const scheme = useColorScheme();
  return getTheme(scheme === "light" ? "light" : "dark");
}

export function makeStyles<T extends Record<string, Style>>(
  factory: (theme: ReturnType<typeof useTheme>) => T,
) {
  return function useStyles() {
    const theme = useTheme();
    return useMemo(() => StyleSheet.create(factory(theme)), [theme]);
  };
}
