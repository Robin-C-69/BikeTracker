import { Pressable, ScrollView, View } from "react-native";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import { useLocalSearchParams, useRouter } from "expo-router";
import { usePieceStore } from "@/stores/pieceStore";
import { useMaintenanceHistoryStore } from "@/stores/historyStore";
import { PieceWithDetails } from "@/database/models/PieceModel";
import { MaintenanceHistoryWithType } from "@/database/models/MaintenanceHistoryModel";
import {
  formatDateToHumanString,
  formatPieceTypeAndCategory,
} from "@/components/utils/stringFormatting";
import CustomHeader from "@/components/common/CustomHeader";
import { DeleteModal } from "@/components/common/DeleteModal";
import { routes } from "@/constants/routes";
import { makeStyles } from "@/hooks/useThemedStyles";
import { Text } from "@/components/common/Text";
import { useMaintenanceHistory } from "@/hooks/useMaintenanceHistory";

const DAY_MS = 86_400_000;

const daysBetween = (from?: string | null, to?: string | null) => {
  if (!from || !to) return null;
  const a = new Date(from).getTime();
  const b = new Date(to).getTime();
  if (Number.isNaN(a) || Number.isNaN(b)) return null;
  return Math.round((b - a) / DAY_MS);
};

export function HistoryDetailsView() {
  const styles = useStyles();
  const { t } = useTranslation();
  const { bikeId, pieceId, historyId } = useLocalSearchParams<{
    bikeId: string;
    pieceId: string;
    historyId: string;
  }>();

  const piece = usePieceStore((state) =>
    state.pieces[Number(bikeId)]?.find((p) => p.id === Number(pieceId)),
  );
  const entry = useMaintenanceHistoryStore((state) =>
    state.historyByPiece[Number(pieceId)]?.find(
      (h) => h.id === Number(historyId),
    ),
  );

  const [lastEntry, setLastEntry] = useState(entry);
  if (entry && entry !== lastEntry) {
    setLastEntry(entry);
  }
  const currentEntry = entry ?? lastEntry;

  if (!piece || !currentEntry) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{t("Maintenance not found")}</Text>
      </View>
    );
  }

  return <HistoryDetailsContent piece={piece} entry={currentEntry} />;
}

type Metric = { km: number | null; days: number | null };

type AgeUnit = "days" | "months" | "years";

const AGE_UNIT_MIN_DAYS = { months: 30, years: 365 } as const;

const availableAgeUnits = (days: number): AgeUnit[] => {
  const units: AgeUnit[] = ["days"];
  if (days >= AGE_UNIT_MIN_DAYS.months) units.push("months");
  if (days >= AGE_UNIT_MIN_DAYS.years) units.push("years");
  return units;
};

const shownAgeUnit = (days: number, chosen: AgeUnit | null): AgeUnit => {
  const units = availableAgeUnits(days);
  return chosen && units.includes(chosen) ? chosen : units[units.length - 1];
};

const nextAgeUnit = (days: number, chosen: AgeUnit | null): AgeUnit => {
  const units = availableAgeUnits(days);
  const index = units.indexOf(shownAgeUnit(days, chosen));
  return units[(index + 1) % units.length];
};

const formatAge = (days: number, chosen: AgeUnit | null, t: TFunction) => {
  const unit = shownAgeUnit(days, chosen);
  if (unit === "years") {
    return t("age.years", { count: Math.round(days / 365.25) });
  }
  if (unit === "months") {
    return t("age.months", { count: Math.round(days / 30.44) });
  }
  return t("age.days", { count: days });
};

export const HistoryDetailsContent = ({
  piece,
  entry,
}: {
  piece: PieceWithDetails;
  entry: MaintenanceHistoryWithType;
}) => {
  const styles = useStyles();
  const router = useRouter();
  const { t } = useTranslation();
  const { deleteHistoryEntry } = useMaintenanceHistory();
  const history = useMaintenanceHistoryStore(
    (state) => state.historyByPiece[piece.id],
  );

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [previousUnit, setPreviousUnit] = useState<AgeUnit | null>(null);
  const [installUnit, setInstallUnit] = useState<AgeUnit | null>(null);

  const typeLabel = t(`maintenance_type.${entry.maintenanceType.name}`, {
    defaultValue: entry.maintenanceType.name,
  });
  const nameAndCategory = formatPieceTypeAndCategory(piece.category, t);
  const dateDone = formatDateToHumanString(entry.date) ?? "-";

  const entryTime = new Date(entry.date).getTime();
  const previous = (history ?? [])
    .filter(
      (h) =>
        h.maintenanceTypeId === entry.maintenanceTypeId &&
        new Date(h.date).getTime() < entryTime,
    )
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];

  const previousMetric: Metric | null = previous
    ? {
        km:
          entry.kmAtMaintenance != null && previous.kmAtMaintenance != null
            ? entry.kmAtMaintenance - previous.kmAtMaintenance
            : null,
        days: daysBetween(previous.date, entry.date),
      }
    : null;
  const installMetric: Metric = {
    km:
      entry.kmAtMaintenance != null && piece.installKm != null
        ? entry.kmAtMaintenance - piece.installKm
        : null,
    days: daysBetween(piece.installDate, entry.date),
  };

  const previousDays = previousMetric?.days ?? null;
  const installDays = installMetric.days;

  const previousKmText =
    previousMetric?.km != null
      ? `${previousMetric.km > 0 ? "+" : ""}${previousMetric.km}${t(" km")}`
      : null;
  const previousAgeText =
    previousDays != null ? formatAge(previousDays, previousUnit, t) : null;
  const installKmText =
    installMetric.km != null
      ? `${installMetric.km > 0 ? "+" : ""}${installMetric.km}${t(" km")}`
      : null;
  const installAgeText =
    installDays != null ? formatAge(installDays, installUnit, t) : null;

  const hasPreviousLine = !!previousKmText || !!previousAgeText;
  const hasInstallLine = !!installKmText || !!installAgeText;
  const canCyclePrevious =
    previousDays != null && availableAgeUnits(previousDays).length > 1;
  const canCycleInstall =
    installDays != null && availableAgeUnits(installDays).length > 1;

  const onEdit = () => {
    router.push(routes.editHistory(piece.bikeId, piece.id, entry.id));
  };

  const onDelete = async () => {
    await deleteHistoryEntry(piece.id, entry.id);
    setShowDeleteModal(false);
    router.back();
  };

  return (
    <View style={styles.container}>
      <CustomHeader
        title={t("Maintenance")}
        subtitle={piece.name}
        menuItems={[
          {
            label: t("Edit maintenance"),
            icon: "create-outline",
            onPress: onEdit,
          },
          {
            label: t("Delete maintenance"),
            icon: "trash-bin-outline",
            onPress: () => setShowDeleteModal(true),
            destructive: true,
          },
        ]}
      />

      <View style={styles.headerContainer}>
        <View style={styles.headerNames}>
          <View style={styles.titleRow}>
            <Text style={styles.typeName}>{typeLabel}</Text>
          </View>
          <Text style={styles.pieceName}>{piece.name}</Text>
          {!!nameAndCategory && (
            <Text style={styles.pieceCategory}>{nameAndCategory}</Text>
          )}
        </View>
        <View style={styles.headerDetails}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{dateDone}</Text>
            <Text style={styles.statName}>{t("Date")}</Text>
          </View>
          <View style={[styles.stat, styles.statDivider]}>
            <Text style={styles.statValue}>
              {entry.kmAtMaintenance != null
                ? `${entry.kmAtMaintenance}${t(" km")}`
                : "-"}
            </Text>
            <Text style={styles.statName}>{t("Bike km")}</Text>
          </View>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {(hasPreviousLine || hasInstallLine) && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>{t("Context")}</Text>
            <View style={styles.card}>
              {hasPreviousLine && (
                <Pressable
                  accessibilityRole={canCyclePrevious ? "button" : undefined}
                  accessibilityHint={
                    canCyclePrevious
                      ? t("Tap to change the time unit")
                      : undefined
                  }
                  disabled={!canCyclePrevious}
                  onPress={() =>
                    previousDays != null &&
                    setPreviousUnit(nextAgeUnit(previousDays, previousUnit))
                  }
                  style={({ pressed }) => [
                    styles.infoRow,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.infoLabel}>
                    {t("Since previous {{type}}", { type: typeLabel })}
                  </Text>
                  <Text style={styles.infoValue}>
                    {[previousKmText, previousAgeText]
                      .filter(Boolean)
                      .join(" · ")}
                  </Text>
                </Pressable>
              )}
              {hasInstallLine && (
                <Pressable
                  accessibilityRole={canCycleInstall ? "button" : undefined}
                  accessibilityHint={
                    canCycleInstall
                      ? t("Tap to change the time unit")
                      : undefined
                  }
                  disabled={!canCycleInstall}
                  onPress={() =>
                    installDays != null &&
                    setInstallUnit(nextAgeUnit(installDays, installUnit))
                  }
                  style={({ pressed }) => [
                    styles.infoRow,
                    hasPreviousLine && styles.infoRowBorder,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.infoLabel}>
                    {t("Since installation")}
                  </Text>
                  <Text style={styles.infoValue}>
                    {[installKmText, installAgeText]
                      .filter(Boolean)
                      .join(" · ")}
                  </Text>
                </Pressable>
              )}
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>{t("Notes")}</Text>
          <View style={styles.card}>
            {entry.notes ? (
              <Text style={styles.notes}>{entry.notes}</Text>
            ) : (
              <Text style={styles.noNotes}>{t("No notes")}</Text>
            )}
          </View>
        </View>
      </ScrollView>

      <DeleteModal
        text={t("delete_maintenance_confirmation", { type: typeLabel })}
        onClick={onDelete}
        showDeleteModal={showDeleteModal}
        setShowDeleteModal={setShowDeleteModal}
      />
    </View>
  );
};

const useStyles = makeStyles((theme) => ({
  container: {
    backgroundColor: theme.colors.background,
    flex: 1,
  },
  headerContainer: {
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.default,
    paddingHorizontal: theme.spacing(2),
    paddingVertical: theme.spacing(2),
    gap: theme.spacing(2),
    zIndex: 1,
    boxShadow: "0px 1px 2px 0px rgba(0,0,0,0.1)",
  },
  headerNames: {
    flexDirection: "column",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.spacing(1),
  },
  typeName: {
    flex: 1,
    color: theme.colors.text.lighting,
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.bold,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: theme.spacing(1),
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: theme.colors.warning,
    borderRadius: theme.spacing(0.5),
  },
  badgeIcon: { color: theme.colors.warning },
  badgeText: {
    color: theme.colors.text.primary,
    fontSize: theme.typography.sizes.xs,
  },
  pieceName: {
    color: theme.colors.text.primary,
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
  },
  pieceCategory: {
    color: theme.colors.text.tertiary,
  },
  headerDetails: {
    flexDirection: "row",
  },
  stat: {
    flex: 1,
  },
  statValue: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text.primary,
  },
  statName: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.tertiary,
  },
  statDivider: {
    borderLeftWidth: 1,
    borderLeftColor: theme.colors.border.default,
    paddingLeft: theme.spacing(2),
  },

  scrollContent: {
    padding: theme.spacing(2),
    gap: theme.spacing(3),
  },
  section: { gap: theme.spacing(1) },
  sectionLabel: {
    color: theme.colors.text.primary,
    fontWeight: theme.typography.weights.bold,
    fontSize: theme.typography.sizes.lg,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    borderRadius: theme.spacing(1),
    paddingHorizontal: theme.spacing(1.5),
    boxShadow: "0px 1px 3px 0px rgba(0,0,0,0.12)",
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.spacing(2),
    paddingVertical: theme.spacing(1.5),
  },
  infoRowBorder: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.default,
  },
  infoLabel: {
    flex: 1,
    color: theme.colors.text.tertiary,
    fontSize: theme.typography.sizes.sm,
  },
  infoValue: {
    color: theme.colors.text.primary,
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.semibold,
  },
  pressed: { opacity: 0.7 },
  notes: {
    color: theme.colors.text.primary,
    fontSize: theme.typography.sizes.md,
    paddingVertical: theme.spacing(1.5),
  },
  noNotes: {
    color: theme.colors.text.tertiary,
    fontSize: theme.typography.sizes.md,
    paddingVertical: theme.spacing(1.5),
  },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  error: { color: theme.colors.error },
}));
