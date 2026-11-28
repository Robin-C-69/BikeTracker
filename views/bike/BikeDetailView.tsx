import { ActivityIndicator, Image, ScrollView, View } from "react-native";
import { PieceCard } from "@/components/piece/PieceCard";
import { usePiecesByBike } from "@/hooks/usePiecesByBike";
import { Ionicons } from "@expo/vector-icons";
import React, { useCallback, useMemo, useState } from "react";
import { Bike } from "@/database/models/BikeModel";
import { useTranslation } from "react-i18next";
import { useBikeContext } from "@/context/BikeContext";
import CustomHeader from "@/components/common/CustomHeader";
import { PieceWithDetails } from "@/database/models/PieceModel";
import { PieceCategoryWithType } from "@/database/models/PieceCategoryModel";
import {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionTitleText,
  AccordionTrigger,
} from "@/components/common/Accordion";
import { DeleteModal } from "@/components/common/DeleteModal";
import { makeStyles } from "@/hooks/useThemedStyles";
import Fab from "@/components/common/Fab";
import { useLocalSearchParams, useRouter } from "expo-router";
import { routes } from "@/constants/routes";
import { Text } from "@/components/common/Text";

const PlaceholderImage = require("@/assets/images/bike.png");

type PieceGroup = {
  typeId: number;
  category: PieceCategoryWithType;
  pieces: PieceWithDetails[];
};

const EXPAND_ALL_THRESHOLD = 6;

const groupByType = (pieces: PieceWithDetails[]): PieceGroup[] => {
  const groups = new Map<number, PieceGroup>();
  for (const piece of pieces) {
    const typeId = piece.category.typeId;
    const group = groups.get(typeId);
    if (group) {
      group.pieces.push(piece);
    } else {
      groups.set(typeId, { typeId, category: piece.category, pieces: [piece] });
    }
  }
  return [...groups.values()].sort((a, b) => a.typeId - b.typeId);
};

export default function BikeDetailView() {
  const styles = useStyles();
  const router = useRouter();
  const { bikeId: bikeIdStr } = useLocalSearchParams<{ bikeId: string }>();
  const bikeId = Number(bikeIdStr);
  const { bikes, loading, error, deleteBike } = useBikeContext();

  const bike = bikes.find((b) => b.id === bikeId);
  const {
    pieces,
    loading: piecesLoading,
    error: piecesError,
  } = usePiecesByBike(bikeId);
  const { t } = useTranslation();

  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const groups = useMemo(() => (pieces ? groupByType(pieces) : null), [pieces]);

  const defaultOpen = useMemo(() => {
    if (!groups || !pieces) return [];
    const open =
      pieces.length <= EXPAND_ALL_THRESHOLD ? groups : groups.slice(0, 1);
    return open.map((g) => String(g.typeId));
  }, [groups, pieces]);

  // const sortedPieces = useMemo(
  //   () => (pieces ? sortedByType(pieces) : null),
  //   [pieces],
  // );

  const brandAndModel = useCallback((bike: Bike) => {
    if (bike.brand && bike.model) {
      return `${bike.brand} • ${bike.model}`;
    } else if (bike.brand) {
      return bike.brand;
    } else if (bike.model) {
      return bike.model;
    } else {
      return "";
    }
  }, []);

  const onAddPiece = () => {
    router.push(routes.createPiece(bikeId));
  };

  const onEditBike = () => {
    bike && router.push(routes.editBike(bikeId));
  };

  const navigateToPieceDetails = (pieceId: number) => {
    const selectedPiece = pieces.find((piece) => piece.id === pieceId);
    if (!selectedPiece) return;
    router.push(routes.pieceDetail(bikeId, pieceId));
  };

  const onDeleteBike = useCallback(
    async (bike: Bike) => {
      await deleteBike(bike.id);
      if (!error) {
        setShowDeleteModal(false);
        router.back();
      }
    },
    [deleteBike, error, router, setShowDeleteModal],
  );

  if (loading || piecesLoading || !groups) {
    return (
      <View style={[styles.container, styles.loading]}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error || !bike || piecesError) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>{error || "Bike not found"}</Text>
      </View>
    );
  }

  const subtitle = brandAndModel(bike);

  return (
    <View style={styles.container}>
      <CustomHeader
        title={t("Bike details")}
        menuItems={[
          {
            label: t("Edit bike"),
            icon: "create-outline",
            onPress: onEditBike,
          },
          {
            label: t("Delete bike"),
            icon: "trash-bin-outline",
            onPress: () => setShowDeleteModal(true),
            destructive: true,
          },
        ]}
      />
      <View style={styles.headerContainer}>
        <View style={styles.bikeLabel}>
          <Image
            source={bike.imageUri ? { uri: bike.imageUri } : PlaceholderImage}
            style={styles.bikeImage}
          />
          <View style={styles.identityText}>
            <Text style={styles.bikeName} numberOfLines={2}>
              {bike.name}
            </Text>
            {subtitle ? (
              <Text style={styles.bikeModel} numberOfLines={1}>
                {subtitle}
              </Text>
            ) : null}
          </View>
        </View>
        <View style={styles.bikeInfos}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>
              {bike.totalKm}
              {t(" km")}
            </Text>
            <Text style={styles.statName}>{t("Traveled distance")}</Text>
          </View>
          <View style={[styles.stat, styles.statDivider]}>
            <Text style={styles.statValue}>{pieces.length}</Text>
            <Text style={styles.statName}>{t("Pieces")}</Text>
          </View>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {groups.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons
              name="construct-outline"
              size={32}
              style={styles.emptyIcon}
            />
            <Text style={styles.emptyTitle}>{t("No pieces yet")}</Text>
            <Text style={styles.emptyText}>
              {t("Add the first piece to start tracking maintenance")}
            </Text>
          </View>
        ) : (
          <Accordion
            key={groups.map((group) => group.typeId).join("-")}
            type="multiple"
            defaultValue={defaultOpen}
          >
            {groups.map((group) => (
              <AccordionItem key={group.typeId} value={String(group.typeId)}>
                <AccordionHeader>
                  <AccordionTrigger style={styles.groupTrigger}>
                    <View style={styles.groupTitleRow}>
                      <AccordionTitleText style={styles.groupTitle}>
                        {t(`types.${group.category.type.name}`)}
                      </AccordionTitleText>
                      <Text style={styles.groupCount}>
                        {group.pieces.length}
                      </Text>
                    </View>
                  </AccordionTrigger>
                </AccordionHeader>
                <AccordionContent style={styles.groupContent}>
                  {group.pieces.map((piece) => (
                    <PieceCard
                      key={piece.id}
                      piece={piece}
                      onPress={() => navigateToPieceDetails(piece.id)}
                    />
                  ))}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )}
      </ScrollView>
      <Fab
        icon="add"
        onPress={onAddPiece}
        accessibilityLabel={t("Add piece")}
      />
      <DeleteModal
        text={t("delete_bike_confirmation", { bike: bike.name })}
        onClick={() => onDeleteBike(bike)}
        showDeleteModal={showDeleteModal}
        setShowDeleteModal={setShowDeleteModal}
      />
    </View>
  );
}

const useStyles = makeStyles((theme) => ({
  container: {
    backgroundColor: theme.colors.background,
    flex: 1,
  },
  headerContainer: {
    backgroundColor: theme.colors.surface,
    borderBottomColor: theme.colors.border.default,
    borderBottomWidth: 1,
    paddingHorizontal: theme.spacing(2),
    paddingVertical: theme.spacing(2),
    gap: theme.spacing(2),
    zIndex: 1,
    boxShadow: "0px 1px 2px 0px rgba(0,0,0,0.1)",
  },
  bikeLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing(2),
  },
  bikeImage: {
    width: 64,
    height: 64,
    borderRadius: theme.spacing(0.5),
    resizeMode: "cover",
  },
  identityText: {
    flex: 1,
  },
  stat: {
    flex: 1,
  },
  statValue: {
    fontSize: theme.typography.sizes.lg,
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
    paddingHorizontal: theme.spacing(1),
    paddingTop: theme.spacing(1),
  },
  bikeInfos: {
    flexDirection: "row",
  },
  bikeLabels: {
    marginBottom: theme.spacing(1),
  },
  bikeName: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.lighting,
  },
  bikeModel: {
    fontSize: theme.typography.sizes.md,
    color: theme.colors.text.tertiary,
  },
  bikeStats: {
    flexDirection: "row",
    gap: theme.spacing(1),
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
  groupTrigger: {
    minHeight: 48,
    paddingHorizontal: theme.spacing(1),
  },
  groupTitleRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: theme.spacing(1),
  },
  groupTitle: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.medium,
    color: theme.colors.text.primary,
  },
  groupCount: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.tertiary,
  },
  groupContent: {
    gap: theme.spacing(1),
    paddingTop: theme.spacing(1),
    paddingBottom: theme.spacing(2),
    paddingHorizontal: theme.spacing(1),
  },
  loading: {
    justifyContent: "center",
  },
  error: {
    color: theme.colors.error,
    textAlign: "center",
    marginTop: 20,
  },
}));
