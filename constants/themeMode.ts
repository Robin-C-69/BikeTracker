import { useState } from "react";
import { Appearance } from "react-native";
import Storage from "expo-sqlite/kv-store";
import { create } from "zustand/react";

export type ThemeMode = "light" | "dark" | "system";
const KEY = "theme-mode";

const apply = (mode: ThemeMode) =>
  Appearance.setColorScheme(mode === "system" ? "unspecified" : mode);

const parse = (v: string | null): ThemeMode =>
  v === "light" || v === "dark" ? v : "system";

function read(): ThemeMode {
  // return "light"
  try {
    return parse(Storage.getItemSync(KEY));
  } catch {
    return "system";
  }
}

// call once at startup
export async function loadThemeMode() {
  apply(read());
}

type ThemeModeState = {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
};

// One shared store: every component that calls useThemeMode() stays in sync.
// The initial value is read synchronously from storage when the module loads.
export const useThemeMode = create<ThemeModeState>((set) => ({
  mode: read(),
  setMode: (mode) => {
    apply(mode);
    try {
      Storage.setItemSync(KEY, mode);
    } catch {}
    set({ mode });
  },
}));
