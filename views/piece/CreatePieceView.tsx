import { ActivityIndicator, View } from "react-native";
import CreatePieceForm from "@/components/forms/CreatePieceForm";
import { makeStyles } from "@/hooks/useThemedStyles";
import { useLocalSearchParams, useRouter } from "expo-router";
import { usePieceStore } from "@/stores/pieceStore";
import { useBikeContext } from "@/context/BikeContext";
import { Text } from "@/components/common/Text";

export const CreatePieceView = () => {
  const styles = useStyles();
  const router = useRouter();
  const { bikes } = useBikeContext();

  const { bikeId, pieceId } = useLocalSearchParams<{
    bikeId: string;
    pieceId?: string;
  }>();

  const bikeIdNum = Number(bikeId);
  const isUpdate = pieceId !== undefined;
  const bike = bikes.find((b) => b.id === bikeIdNum);

  const piece = usePieceStore((state) =>
    isUpdate
      ? state.pieces[bikeIdNum]?.find((p) => p.id === Number(pieceId))
      : undefined,
  );
  const isLoading = usePieceStore((state) => state.loading[bikeIdNum] ?? false);
  const hasLoaded = usePieceStore(
    (state) => state.pieces[bikeIdNum] !== undefined,
  );

  // The form reads defaultValues once and infers update mode from `piece`,
  // so it must not mount in update mode before the piece is available.
  if (isUpdate && !piece) {
    if (isLoading || !hasLoaded) {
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

  return (
    <View style={styles.container}>
      <CreatePieceForm
        bikeId={bikeIdNum}
        bikeName={bike?.name}
        piece={piece}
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
