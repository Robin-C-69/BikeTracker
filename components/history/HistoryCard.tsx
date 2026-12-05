import { Pressable, View } from "react-native";
import { MaintenanceHistoryWithType } from "@/database/models/MaintenanceHistoryModel";
import { Divider } from "@/components/common/Divider";
import { useTranslation } from "react-i18next";
import React, { useCallback } from "react";
import { formatDateToHumanString } from "@/components/utils/stringFormatting";
import { makeStyles, useTheme } from "@/hooks/useThemedStyles";
import { Text } from "@/components/common/Text";
import { Ionicons } from "@expo/vector-icons";

type HistoryCardProps = {
  historyEntry: MaintenanceHistoryWithType;
  onClick?: () => void;
  isLast?: boolean;
};

export const HistoryCard = ({
  historyEntry,
  onClick,
  isLast = false,
}: HistoryCardProps) => {
  const styles = useStyles();
  const theme = useTheme();
  const { t } = useTranslation();

  const dateDone = useCallback(() => {
    return formatDateToHumanString(historyEntry.date);
  }, [historyEntry.date]);

  // const formatBikeKm = useCallback(() => {
  //   return `${t("Bike km")} : ${historyEntry.kmAtMaintenance} km`;
  // }, [historyEntry.kmAtMaintenance, t]);

  return (
    <View style={styles.container}>
      <View style={styles.timelineContainer}>
        <View style={styles.dotContainer}>
          <View style={styles.dot}>
            <Text style={styles.checkmark}>✓</Text>
          </View>
        </View>
        {!isLast && <View style={styles.verticalLine} />}
      </View>
      <Pressable
        style={styles.cardContainer}
        android_ripple={{ color: theme.colors.border.default }}
        onPress={onClick}
      >
        <View style={styles.cardHeader}>
          <View style={styles.headerInfos}>
            <Text style={styles.name}>
              {t(`maintenance_type.${historyEntry.maintenanceType.name}`)}
            </Text>
            {historyEntry.notes && (
              <Text style={styles.notes}>{historyEntry.notes}</Text>
            )}
          </View>
          <Ionicons name="chevron-forward" size={18} style={styles.chevron} />
        </View>
        <Divider />
        <View style={styles.infosContainer}>
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>{t("Date")}</Text>
            <Text style={styles.infoValue}>{dateDone()}</Text>
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>{t("Bike km")}</Text>
            <Text
              style={styles.infoValue}
            >{`${historyEntry.kmAtMaintenance} km`}</Text>
          </View>
        </View>
      </Pressable>
    </View>
  );
};

const useStyles = makeStyles((theme) => ({
  container: {
    flexDirection: "row",
  },
  timelineContainer: {
    alignItems: "center",
    marginRight: theme.spacing(2),
  },
  dotContainer: {
    width: 24,
    height: 24,
    zIndex: 2,
  },
  dot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.colors.background,
    borderWidth: 2,
    borderColor: theme.colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    ...theme.shadows.sm,
  },
  checkmark: {
    color: theme.colors.primaryLight,
    fontSize: 12,
    fontWeight: "700",
  },
  verticalLine: {
    width: 2,
    flex: 1,
    backgroundColor: theme.colors.border.default,
    marginTop: -2,
  },
  cardContainer: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderRadius: theme.spacing(0.5),
    padding: theme.spacing(1.5),
    borderColor: theme.colors.border.default,
    marginBottom: theme.spacing(1.5),
    boxShadow: "0px 1px 3px 0px rgba(0,0,0,0.12)",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: theme.spacing(1),
  },
  headerInfos: {
    gap: theme.spacing(0.5),
    flex: 1,
  },
  name: {
    color: theme.colors.text.primary,
    fontWeight: theme.typography.weights.semibold,
    fontSize: theme.typography.sizes.lg,
  },
  notes: {
    color: theme.colors.text.tertiary,
    fontSize: theme.typography.sizes.md,
  },
  chevron: {
    color: theme.colors.text.tertiary,
  },
  infosContainer: {
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
  },
  infoContent: { flexGrow: 1 },
  bikeKm: {
    display: "flex",
  },
  infoLabel: {
    color: theme.colors.text.tertiary,
  },
  infoValue: {
    color: theme.colors.text.primary,
    fontWeight: theme.typography.weights.semibold,
  },
}));
