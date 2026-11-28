import { Text as RNText, TextProps } from "react-native";
import { useTheme } from "@/hooks/useThemedStyles";

export function Text({ style, ...rest }: TextProps) {
  const theme = useTheme();
  return (
    <RNText
      {...rest}
      style={[
        {
          fontFamily: theme.typography.fonts.regular,
          color: theme.colors.text.primary,
        },
        style,
      ]}
    />
  );
}
