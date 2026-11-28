// import { Theme } from "expo-router";

export type ColorScheme = "light" | "dark";

const darkColors = {
  primary: "#22b383",
  primaryLight: "#5A189A",
  primaryDark: "#007d51",
  background: "#090b09", //0B1924
  surface: "#121612",
  surfaceVariant: "#00FF660D",
  error: "#ff4444",
  errorDark: "#FF453A1A",
  warning: "#ff9800",
  warningDark: "rgba(255, 193, 7, 0.08)",
  success: "#22c55e",
  greenHint: "rgba(34, 179, 131, 0.08)",

  chip: "#2d333a",
  chipText: "#ffffff",

  text: {
    primary: "#ffffff",
    secondary: "#ececec",
    tertiary: "#888888",
    lighting: "#7B2CBF",
    disabled: "#666666",
    error: "#ff453a",
  },
  border: {
    default: "#233323",
    lighting: "#00ff6630",
    error: "#ff4444",
    disabled: "#888888",
  },
};

const lightColors = {
  primary: "#FFFFFF",
  primaryLight: "#5A189A",
  primaryDark: "#007d51",
  background: "#F2F5F3",
  surface: "#FFFFFF",
  surfaceVariant: "#00FF660D",
  error: "#ff4444",
  errorDark: "#FF453A1A",
  warning: "#ff9800",
  warningDark: "rgba(255, 193, 7, 0.08)",
  success: "#22c55e",
  greenHint: "rgba(123, 44, 191, 0.08)",

  chip: "#2d333a",
  chipText: "#ffffff",

  text: {
    primary: "#121612",
    secondary: "#ececec",
    tertiary: "#8e959c",
    lighting: "#7B2CBF",
    disabled: "#666666",
    error: "#ff453a",
  },
  border: {
    default: "#d9d3e2",
    primary: "#121612",
    lighting: "#5A189A",
    error: "#ff4444",
    disabled: "#888888",
  },
};

const spacing = (value: number) => {
  return value * 8;
};

const typography = {
  sizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 20,
    xl: 24,
    xxl: 32,
  },
  weights: {
    regular: "400" as const,
    medium: "500" as const,
    semibold: "600" as const,
    bold: "700" as const,
  },
  fonts: {
    regular: "DMSans",
  },
};

const borderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
};

const shadows = {
  sm: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  lg: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
};

const base = { spacing, typography, borderRadius, shadows };

const themes = {
  light: { colors: lightColors, ...base },
  dark: { colors: darkColors, ...base },
};

export const getTheme = (scheme: ColorScheme) => themes[scheme];
