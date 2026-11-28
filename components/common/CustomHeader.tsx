import React, { useState } from "react";
import { Modal, Pressable,  TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "expo-router";
import { makeStyles } from "@/hooks/useThemedStyles";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { Text } from "@/components/common/Text";

interface ActionButtonProps {
  label: string;
  onPress: () => void;
  visible?: boolean;
}

interface HeaderMenuItem {
  label: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
  onPress: () => void;
  destructive?: boolean;
}

interface CustomHeaderProps {
  title?: string;
  subtitle?: string;
  showBackButton?: boolean;
  onBackButtonClick?: () => void;
  actionButton?: ActionButtonProps;
  menuItems?: HeaderMenuItem[];
  children?: React.ReactNode;
}

export default function CustomHeader({
  title,
  subtitle,
  onBackButtonClick,
  children,
  actionButton,
  menuItems,
}: CustomHeaderProps) {
  const styles = useStyles();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);

  const navigateBack = () => {
    if (onBackButtonClick) {
      onBackButtonClick();
    } else {
      navigation.goBack();
    }
  };

  const onSelect = (item: HeaderMenuItem) => {
    setMenuOpen(false);
    item.onPress();
  };

  return (
    <View style={[styles.header, { paddingTop: insets.top }]}>
      {children ?? (
        <View style={styles.wrapper}>
          <TouchableOpacity onPress={navigateBack} accessibilityLabel="Go Back">
            <Ionicons
              name={"arrow-back-outline"}
              size={20}
              style={styles.backButton}
            />
          </TouchableOpacity>
          <View>
            {title && <Text style={styles.title}>{title}</Text>}
            {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
          </View>
        </View>
      )}
      {actionButton && actionButton.visible && (
        <TouchableOpacity
          style={styles.actionButton}
          onPress={actionButton.onPress}
        >
          <Text style={styles.actionButtonText}>{actionButton.label}</Text>
        </TouchableOpacity>
      )}
      {!!menuItems?.length && (
        <>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={t("More options")}
            accessibilityState={{ expanded: menuOpen }}
            onPress={() => setMenuOpen(true)}
            style={styles.iconTarget}
          >
            <Ionicons
              name={"ellipsis-vertical"}
              size={22}
              style={styles.icon}
            />
          </TouchableOpacity>
          <Modal
            transparent
            visible={menuOpen}
            animationType="none"
            onRequestClose={() => setMenuOpen(false)}
          >
            <Pressable
              accessibilityLabel={t("Close menu")}
              style={styles.backdrop}
              onPress={() => setMenuOpen(false)}
            >
              <View style={[styles.menu, { top: insets.top + 52 }]}>
                {menuItems.map((item, i) => (
                  <TouchableOpacity
                    key={i}
                    accessibilityRole="menuitem"
                    style={styles.menuItem}
                    onPress={() => onSelect(item)}
                  >
                    <Ionicons
                      name={item.icon}
                      size={20}
                      style={
                        item.destructive ? styles.menuIconDanger : styles.icon
                      }
                    />
                    <Text
                      style={[
                        styles.menuText,
                        item.destructive && styles.menuTextDanger,
                      ]}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Pressable>
          </Modal>
        </>
      )}
    </View>
  );
}

const useStyles = makeStyles((theme) => ({
  header: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    padding: theme.spacing(2),
    paddingBottom: 10,
    gap: 5,
  },
  wrapper: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  title: {
    color: theme.colors.text.lighting,
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.bold,
  },
  subtitle: {
    color: theme.colors.text.tertiary,
    fontSize: theme.typography.sizes.sm,
  },
  backButton: {
    width: 40,
    height: 40,
    color: theme.colors.text.tertiary,
    verticalAlign: "middle",
  },
  actionButton: {
    paddingVertical: theme.spacing(0.5),
    paddingHorizontal: theme.spacing(2),
    backgroundColor: theme.colors.surfaceVariant,
    borderWidth: 1,
    borderColor: theme.colors.border.lighting,
  },
  actionButtonText: {
    color: theme.colors.text.lighting,
    fontSize: theme.typography.sizes.md,
  },
  iconTarget: {
    height: 46,
    alignItems: "center",
    justifyContent: "center",
  },
  icon: { color: theme.colors.text.tertiary },
  backdrop: { flex: 1 },
  menu: {
    position: "absolute",
    right: theme.spacing(1),
    minWidth: 220,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    borderRadius: theme.spacing(0.5),
    paddingVertical: theme.spacing(0.5),
    elevation: 8,
  },
  menuItem: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing(1.5),
    paddingHorizontal: theme.spacing(2),
  },
  menuText: {
    color: theme.colors.text.primary,
    fontSize: theme.typography.sizes.md,
  },
  menuTextDanger: { color: theme.colors.text.error },
  menuIconDanger: { color: theme.colors.error },
}));
