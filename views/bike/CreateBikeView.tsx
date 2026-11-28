import { ActivityIndicator, View } from "react-native";
import CreateBikeForm from "@/components/forms/CreateBikeForm";
import { makeStyles } from "@/hooks/useThemedStyles";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useBikeContext } from "@/context/BikeContext";
import { Text } from "@/components/common/Text";

export default function CreateBikeView() {
  const styles = useStyles();
  const router = useRouter();
  const { bikes, loading } = useBikeContext();

  const { bikeId } = useLocalSearchParams<{ bikeId?: string }>();
  const isUpdate = bikeId !== undefined;
  const bike = isUpdate
    ? bikes.find((b) => b.id === Number(bikeId))
    : undefined;

  const onBikeSaved = () => {
    router.back();
  };

  if (isUpdate && loading) {
    return (
      <View style={[styles.safe, styles.center]}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (isUpdate && !bike) {
    return (
      <View style={[styles.safe, styles.center]}>
        <Text style={styles.error}>Bike not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.safe}>
      <CreateBikeForm onSuccess={onBikeSaved} bike={bike} />
    </View>
  );
}

const useStyles = makeStyles((theme) => ({
  safe: { flex: 1, backgroundColor: theme.colors.background },
  center: { justifyContent: "center", alignItems: "center" },
  error: { color: theme.colors.error },
}));
