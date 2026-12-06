import React, { useEffect, useState } from "react";
import { Animated, Pressable, StyleProp, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { makeStyles } from "@/hooks/useThemedStyles";

const TRACK_WIDTH = 52;
const TRACK_HEIGHT = 32;
const THUMB_SIZE = 24;
const PADDING = (TRACK_HEIGHT - THUMB_SIZE) / 2;
const TRAVEL = TRACK_WIDTH - THUMB_SIZE - PADDING * 2;

type SwitchProps = {
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

export function Switch({
  value,
  onValueChange,
  disabled = false,
  accessibilityLabel,
  style,
}: SwitchProps) {
  const styles = useStyles();
  const [progress] = useState(() => new Animated.Value(value ? 1 : 0));

  useEffect(() => {
    Animated.timing(progress, {
      toValue: value ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [value, progress]);

  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, TRAVEL],
  });

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
      onPress={() => onValueChange(!value)}
      style={[styles.track, disabled && styles.disabled, style]}
    >
      <Animated.View style={[styles.trackOn, { opacity: progress }]} />
      <Animated.View style={[styles.thumb, { transform: [{ translateX }] }]}>
        <Animated.View style={{ opacity: progress }}>
          <Ionicons name="checkmark" size={14} style={styles.check} />
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

const useStyles = makeStyles((theme) => ({
  track: {
    width: TRACK_WIDTH,
    height: TRACK_HEIGHT,
    borderRadius: TRACK_HEIGHT / 2,
    padding: PADDING,
    justifyContent: "center",
    backgroundColor: theme.colors.border.disabled,
  },
  trackOn: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: TRACK_HEIGHT / 2,
    backgroundColor: theme.colors.primaryLight,
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.text.secondary,
    boxShadow: "0px 1px 3px 0px rgba(0,0,0,0.3)",
  },
  check: { color: theme.colors.primaryLight },
  disabled: { opacity: 0.5 },
}));
