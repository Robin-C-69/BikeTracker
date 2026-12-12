import { ScrollView, View } from "react-native";
import React, { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { PieceHistory } from "@/components/history/PieceHistory";
import { usePieceMutations } from "@/hooks/usePieceMutations";
import { PieceWithDetails } from "@/database/models/PieceModel";
import { useBikeContext } from "@/context/BikeContext";
import {
  formatDateToHumanString,
  formatPieceTypeAndCategory,
} from "@/components/utils/stringFormatting";
import { useMaintenanceHistoryStore } from "@/stores/historyStore";
import CustomHeader from "@/components/common/CustomHeader";
import { Bike } from "@/database/models/BikeModel";
import { usePieceStore } from "@/stores/pieceStore";
import { DeleteModal } from "@/components/common/DeleteModal";
import { makeStyles } from "@/hooks/useThemedStyles";
import Fab from "@/components/common/Fab";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { routes } from "@/constants/routes";
import { Text } from "@/components/common/Text";
import {useSafeAreaInsets} from "react-native-safe-area-context";

export function PieceDetailsView() {
  const styles = useStyles();
  const { pieceId, bikeId } = useLocalSearchParams<{
    pieceId: string;
    bikeId: string;
  }>();

  const storedPiece = usePieceStore((state) =>
    state.pieces[Number(bikeId)]?.find((p) => p.id === Number(pieceId)),
  );

  // Keep the last known piece, so the screen doesn't flash "not found"
  // between deletePiece() and the navigation back.
  const [lastPiece, setLastPiece] = useState(storedPiece);
  if (storedPiece && storedPiece !== lastPiece) {
    setLastPiece(storedPiece);
  }
  const piece = storedPiece ?? lastPiece;

  if (!piece) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Piece not found</Text>
      </View>
    );
  }

  return <PieceDetailsContent piece={piece} />;
}

export const PieceDetailsContent = ({ piece }: { piece: PieceWithDetails }) => {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { t } = useTranslation();

  const { deletePiece } = usePieceMutations();

  const { bikes } = useBikeContext();
  const currentBike = bikes.find((bike) => bike.id === piece.bikeId);
  const bikeKm = currentBike?.totalKm;

  const { historyByPiece } = useMaintenanceHistoryStore();
  const maintenanceHistory = useMemo(() => {
    return historyByPiece[piece.id] ?? [];
  }, [historyByPiece, piece.id]);

  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const nameAndCategory = useMemo(() => {
    return formatPieceTypeAndCategory(piece.category, t);
  }, [piece.category, t]);

  const pieceInstalledDate = useMemo(() => {
    return formatDateToHumanString(piece.installDate) ?? "-";
  }, [piece.installDate]);

  const kmWithPiece =
    bikeKm == null || piece.installKm == null
      ? null
      : Math.max(0, bikeKm - piece.installKm);

  const navigateToCreateHistoryEntry = () => {
    router.push(routes.createHistory(piece.bikeId, piece.id));
  };

  const onEditPiece = () => {
    piece &&
      currentBike &&
      router.push(routes.editPiece(piece.bikeId, piece.id));
  };

  const onDeletePiece = useCallback(
    async (bike: Bike | undefined, piece: PieceWithDetails) => {
      if (bike) {
        await deletePiece(bike.id, piece.id);
      }
      setShowDeleteModal(false);
      router.back();
    },
    [deletePiece, router],
  );

  return (
    <View style={[styles.container, {paddingBottom: insets.bottom}]}>
      <CustomHeader
        title={t("Piece details")}
        subtitle={currentBike?.name}
        menuItems={[
          {
            label: t("Edit piece"),
            icon: "create-outline",
            onPress: onEditPiece,
          },
          {
            label: t("Delete piece"),
            icon: "trash-bin-outline",
            onPress: () => setShowDeleteModal(true),
            destructive: true,
          },
        ]}
      />
      <View style={styles.headerContainer}>
        <View style={styles.headerNames}>
          <Text style={styles.pieceName}>{piece.name}</Text>
          {!!nameAndCategory && (
            <Text style={styles.modelCategory}>{nameAndCategory}</Text>
          )}
          {!!piece.description && (
            <Text style={styles.pieceDescription}>{piece.description}</Text>
          )}
        </View>
        <View style={styles.headerDetails}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{pieceInstalledDate}</Text>
            <Text style={styles.statName}>{t("Installed date")}</Text>
          </View>
          <View style={[styles.stat, styles.statDivider]}>
            <Text style={styles.statValue}>
              {kmWithPiece != null ? `${kmWithPiece}${t(" km")}` : "-"}
            </Text>
            <Text style={styles.statName}>{t("With this piece")}</Text>
          </View>
        </View>
      </View>
      <ScrollView>
        {maintenanceHistory.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons
              name="construct-outline"
              size={32}
              style={styles.emptyIcon}
            />
            <Text style={styles.emptyTitle}>{t("No maintenances yet")}</Text>
            <Text style={styles.emptyText}>
              {t("Add the first maintenance to start tracking history")}
            </Text>
          </View>
        ) : (
          <>
            <View style={styles.historyContainer}>
                <Text style={styles.historyLabel}>{t("History")}</Text>
                <Text style={styles.historySubLabel}>
                  {maintenanceHistory.length} {t("Interventions")}
                </Text>
            </View>
            <PieceHistory piece={piece} history={maintenanceHistory} />
          </>
        )}
      </ScrollView>
      <Fab
        icon="add"
        onPress={navigateToCreateHistoryEntry}
        accessibilityLabel={t("Add piece")}
      />
      <DeleteModal
        text={t("delete_piece_confirmation", { piece: piece.name })}
        onClick={() => onDeletePiece(currentBike, piece)}
        showDeleteModal={showDeleteModal}
        setShowDeleteModal={setShowDeleteModal}
      />
    </View>
  );
};

const useStyles = makeStyles((theme) => ({
  container: {
    backgroundColor: theme.colors.background,
    height: "100%",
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
  pieceName: {
    color: theme.colors.text.lighting,
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.bold,
  },
  modelCategory: {
    color: theme.colors.text.primary,
    fontSize: theme.typography.sizes.md,
  },
  pieceDescription: {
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
  empty: {
    alignItems: "center",
    paddingVertical: theme.spacing(6),
    paddingHorizontal: theme.spacing(4),
    gap: theme.spacing(1),
  },
  emptyIcon: {
    color: theme.colors.text.tertiary,
  },
  emptyTitle: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.primary,
  },
  emptyText: {
    fontSize: theme.typography.sizes.md,
    color: theme.colors.text.tertiary,
    textAlign: "center",
  },
  historyContainer: {
    padding: theme.spacing(1),
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  historyLabel: {
    color: theme.colors.text.primary,
    fontWeight: theme.typography.weights.bold,
    fontSize: theme.typography.sizes.lg,
  },
  historySubLabel: {
    color: theme.colors.text.tertiary,
    fontSize: theme.typography.sizes.md,
  },
  center: { alignItems: "center", justifyContent: "center" },
  error: { color: theme.colors.error },
}));
