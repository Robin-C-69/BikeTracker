import { useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { CreateHistoryEntryForm } from "@/components/forms/CreateHistoryEntryForm";
import { makeStyles } from "@/hooks/useThemedStyles";
import { usePieceStore } from "@/stores/pieceStore";
import { useMaintenanceHistoryStore } from "@/stores/historyStore";
import { Text } from "@/components/common/Text";

export const CreateHistoryEntryView = () => {
  const styles = useStyles();
  const router = useRouter();

  const { bikeId, pieceId, historyId } = useLocalSearchParams<{
    bikeId: string;
    pieceId: string;
    historyId?: string;
  }>();

  const bikeIdNum = Number(bikeId);
  const pieceIdNum = Number(pieceId);
  const isUpdate = historyId !== undefined;

  const piece = usePieceStore((state) =>
    state.pieces[bikeIdNum]?.find((p) => p.id === pieceIdNum),
  );
  const piecesLoaded = usePieceStore(
    (state) => state.pieces[bikeIdNum] !== undefined,
  );
  const piecesLoading = usePieceStore(
    (state) => state.loading[bikeIdNum] ?? false,
  );

  const { historyByPiece } = useMaintenanceHistoryStore();
  const history = historyByPiece[pieceIdNum] ?? piece?.maintenanceHistory ?? [];
  const storedEntry = isUpdate
    ? history.find((h) => h.id === Number(historyId))
    : undefined;

  // The form deletes the entry and then calls onSuccess. Keep the last known
  // entry so the screen doesn't flash "not found" before router.back() runs.
  const [lastEntry, setLastEntry] = useState(storedEntry);
  if (storedEntry && storedEntry !== lastEntry) {
    setLastEntry(storedEntry);
  }
  const historyEntry = storedEntry ?? lastEntry;

  if (!piece) {
    if (piecesLoading || !piecesLoaded) {
      return (
        <View style={[styles.container, styles.center]}>
          <ActivityIndicator size="large" />
        </View>
      );
    }
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.error}>Piece not found</Text>
      </View>
    );
  }

  // The form reads defaultValues once and infers update mode from
  // `historyEntry`, so it must not mount in update mode without it.
  if (isUpdate && !historyEntry) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.error}>Maintenance not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CreateHistoryEntryForm
        piece={piece}
        historyEntry={historyEntry}
        onSuccess={() => router.back()}
      />
    </View>
  );
};

const useStyles = makeStyles((theme) => ({
  container: {
    backgroundColor: theme.colors.background,
    flex: 1,
  },
  center: { justifyContent: "center", alignItems: "center" },
  error: { color: theme.colors.error },
}));
