import { Modal, Pressable, View } from "react-native";
import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { makeStyles, useTheme } from "@/hooks/useThemedStyles";
import { Text } from "@/components/common/Text";

type Props = {
  text: string;
  onClick: () => void;
  showDeleteModal: boolean;
  setShowDeleteModal: (show: boolean) => void;
};

export const DeleteModal = ({
  text,
  onClick,
  showDeleteModal,
  setShowDeleteModal,
}: Props) => {
  const styles = useStyles();
  const theme = useTheme();
  const { t } = useTranslation();

  const close = () => setShowDeleteModal(false);

  return (
    <Modal
      transparent
      statusBarTranslucent
      visible={showDeleteModal}
      onRequestClose={close}
    >
      <View style={styles.modalWrapper}>
        <Pressable
          accessibilityLabel={t("Cancel")}
          style={styles.backdrop}
          onPress={close}
        />
        <View accessibilityViewIsModal style={styles.modalContainer}>
          <View style={styles.iconCircle}>
            <Ionicons name="trash-bin-outline" size={24} style={styles.icon} />
          </View>
          <View style={styles.textWrapper}>
            <Text style={styles.deleteText}>{text}</Text>
            <Text style={styles.irreversibleText}>
              {t("irreversible_action")}
            </Text>
          </View>
          <View style={styles.buttonsWrapper}>
            <Pressable
              accessibilityRole="button"
              android_ripple={{ color: theme.colors.border.default }}
              style={({ pressed }) => [
                styles.button,
                styles.cancelButton,
                pressed && styles.pressed,
              ]}
              onPress={close}
            >
              <Text style={styles.cancelText}>{t("Cancel")}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.button,
                styles.deleteButton,
                pressed && styles.pressed,
              ]}
              onPress={onClick}
            >
              <Ionicons
                name="trash-bin-outline"
                size={18}
                style={styles.deleteIcon}
              />
              <Text style={styles.deleteButtonText}>{t("Delete")}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const useStyles = makeStyles((theme) => ({
  modalWrapper: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: theme.spacing(3),
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  backdrop: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  modalContainer: {
    width: "100%",
    maxWidth: 400,
    alignItems: "center",
    gap: theme.spacing(2),
    padding: theme.spacing(3),
    backgroundColor: theme.colors.surface,
    borderRadius: theme.spacing(1),
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    boxShadow: "0px 8px 24px 0px rgba(0,0,0,0.25)",
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.errorDark,
    borderWidth: 1,
    borderColor: theme.colors.border.error,
  },
  icon: {
    color: theme.colors.error,
  },
  textWrapper: {
    gap: theme.spacing(1),
    alignItems: "center",
  },
  deleteText: {
    color: theme.colors.text.primary,
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
    textAlign: "center",
  },
  irreversibleText: {
    color: theme.colors.text.primary,
    fontSize: theme.typography.sizes.sm,
    textAlign: "center",
  },
  buttonsWrapper: {
    flexDirection: "row",
    gap: theme.spacing(1.5),
    marginTop: theme.spacing(1),
  },
  button: {
    flex: 1,
    minHeight: 48,
    flexDirection: "row",
    gap: theme.spacing(1),
    borderRadius: theme.spacing(0.5),
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { opacity: 0.7 },
  cancelButton: {
    backgroundColor: "transparent",
    borderColor: theme.colors.border.disabled,
  },
  cancelText: {
    color: theme.colors.text.primary,
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
  },
  deleteButton: {
    backgroundColor: theme.colors.errorDark,
    borderColor: theme.colors.border.error,
  },
  deleteIcon: {
    color: theme.colors.error,
  },
  deleteButtonText: {
    color: theme.colors.text.error,
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.bold,
  },
}));
