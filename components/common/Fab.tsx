import {Pressable, PressableProps} from "react-native";
import {Ionicons} from "@expo/vector-icons";
import {makeStyles} from "@/hooks/useThemedStyles";
import React from "react";
import {useSafeAreaInsets} from "react-native-safe-area-context";

export const FAB_HEIGHT = 56;
export const FAB_OFFSET = 16; // distance from the screen edges (above the nav bar)

type Props = Omit<PressableProps, "children" | "style"> & {
  icon: React.ComponentProps<typeof Ionicons>["name"];
};

export default function Fab({ icon, ...rest }: Props) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();

  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.fab,
        { bottom: insets.bottom + FAB_OFFSET },
        pressed && styles.fabPressed,
      ]}
      {...rest}
    >
      {({ pressed }) => (
        <Ionicons
          name={icon}
          size={24}
          style={[styles.icon, pressed && styles.iconPressed]}
        />
      )}
    </Pressable>
  );
}

const useStyles = makeStyles((theme) => ({
  fab: {
    position: "absolute",
    right: FAB_OFFSET,
    height: FAB_HEIGHT,
    paddingHorizontal: theme.spacing(2),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: theme.spacing(1),
    borderRadius: theme.spacing(2.5),
    backgroundColor: theme.colors.text.lighting,
  },
  fabPressed: {
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: theme.colors.primaryLight,
  },
  icon: {
    color: theme.colors.primary,
  },
  iconPressed: {
    color: theme.colors.primaryLight,
  },
}));
