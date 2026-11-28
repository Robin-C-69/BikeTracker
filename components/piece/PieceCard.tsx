import React, { memo, useEffect, useMemo } from "react";
import { Pressable, View } from "react-native";
import { Piece } from "@/database/models/PieceModel";
import { useTranslation } from "react-i18next";
import {
  capitalized,
  formatDateToHumanString,
} from "@/components/utils/stringFormatting";
import { useMaintenanceHistoryStore } from "@/stores/historyStore";
import { MaintenanceHistoryService } from "@/database/services/MaintenanceHistoryService";
import { useDatabase } from "@/context/DatabaseContext";
import { usePieceCategory } from "@/hooks/usePieceCategory";
import { getCategoryNameById } from "@/components/utils/typesCategoriesFunctions";
import { makeStyles, useTheme } from "@/hooks/useThemedStyles";
import { Ionicons } from "@expo/vector-icons";
import { Text } from "@/components/common/Text";

type PieceCardProps = {
  piece: Piece;
  onPress?: () => void;
};

export const PieceCard = memo(function PieceCard({
  piece,
  onPress,
}: PieceCardProps) {
  const styles = useStyles();
  const theme = useTheme();
  const { t } = useTranslation();
  const { db } = useDatabase();
  // const { historyByPiece, setHistoryForPiece } = useMaintenanceHistoryStore();
  const { pieceCategories } = usePieceCategory();

  const currentPieceHistory = useMaintenanceHistoryStore(
    (s) => s.historyByPiece[piece.id],
  );
  const setHistoryForPiece = useMaintenanceHistoryStore(
    (s) => s.setHistoryForPiece,
  );

  const maintenanceHistoryService = useMemo(() => {
    if (!db) return null;
    return new MaintenanceHistoryService(db);
  }, [db]);

  // const nextAction = useMemo(() => {
  //   if (!currentPieceHistory) return null;
  //   return nextMaintenanceAction(currentPieceHistory, piece);
  // }, [currentPieceHistory, piece]);

  const categoryName = useMemo(() => {
    const name = getCategoryNameById(piece.categoryId, pieceCategories);
    return t(`categories.${capitalized(name)}`);
  }, [piece.categoryId, pieceCategories, t]);

  // const nextActionName = nextAction?.maintenanceName
  //   ? `maintenance_type.${nextAction?.maintenanceName}`
  //   : "-";

  const lastMaintenanceDate = useMemo(() => {
    const lastHistory = currentPieceHistory?.[0] ?? null;
    if (lastHistory) {
      return formatDateToHumanString(lastHistory.date);
    }
    return "-";
  }, [currentPieceHistory]);

  const pieceInstalledDate = useMemo(() => {
    return formatDateToHumanString(piece.installDate) ?? "-";
  }, [piece.installDate]);

  useEffect(() => {
    const loadHistory = async () => {
      if (!maintenanceHistoryService) return;
      const { data, error } = await maintenanceHistoryService.getHistoryByPiece(
        piece.id,
      );
      if (!error && data) {
        setHistoryForPiece(piece.id, data);
      }
    };
    loadHistory();
  }, [maintenanceHistoryService, piece.id, setHistoryForPiece]);

  return (
    <Pressable
      accessibilityRole="button"
      android_ripple={{ color: theme.colors.border.default }}
      onPress={onPress}
      style={styles.card}
    >
      <View style={styles.topRow}>
        <View style={styles.titleBlock}>
          <Text style={styles.name} numberOfLines={2}>
            {piece.name}
          </Text>
          <Text style={styles.category} numberOfLines={1}>
            {categoryName}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} style={styles.chevron} />
      </View>
      {!!piece.description && (
        <Text style={styles.description} numberOfLines={2}>
          {piece.description}
        </Text>
      )}
      <View style={styles.dataRow}>
        <View style={styles.data}>
          <Text style={styles.dataLabel}>{t("Last Maintenance")}</Text>
          <Text style={styles.dataValue}>{lastMaintenanceDate}</Text>
        </View>
        <View style={styles.data}>
          <Text style={styles.dataLabel}>{t("Installed")}</Text>
          <Text style={styles.dataValue}>{pieceInstalledDate}</Text>
        </View>
      </View>
    </Pressable>
  );
});

const useStyles = makeStyles((theme) => ({
  card: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    borderRadius: theme.spacing(1),
    padding: theme.spacing(1.5),
    gap: theme.spacing(1),
    overflow: "hidden",
    boxShadow: "0px 1px 3px 0px rgba(0,0,0,0.12)",
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing(1),
  },
  titleBlock: {
    flex: 1,
  },
  name: {
    color: theme.colors.text.primary,
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.bold,
  },
  category: {
    color: theme.colors.text.tertiary,
    fontSize: theme.typography.sizes.md,
  },
  chevron: {
    color: theme.colors.text.tertiary,
  },
  description: {
    color: theme.colors.text.primary,
  },
  dataRow: {
    flexDirection: "row",
    gap: theme.spacing(2),
    paddingTop: theme.spacing(1),
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.default,
  },
  data: {
    flex: 1,
  },
  dataLabel: {
    color: theme.colors.text.tertiary,
    fontSize: theme.typography.sizes.xs,
  },
  dataValue: {
    color: theme.colors.text.primary,
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.semibold,
  },
}));
