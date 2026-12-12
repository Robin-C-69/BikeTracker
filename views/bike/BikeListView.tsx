import BikeCard from "@/components/bike/BikeCard";
import { ActivityIndicator, Dimensions, ScrollView, View } from "react-native";
import { useBikeContext } from "@/context/BikeContext";
import CustomHeader from "@/components/common/CustomHeader";
import { useTranslation } from "react-i18next";
import { makeStyles } from "@/hooks/useThemedStyles";
import Fab from "@/components/common/Fab";
import { useRouter } from "expo-router";
import { routes } from "@/constants/routes";
import { Text } from "@/components/common/Text";
import {useSafeAreaInsets} from "react-native-safe-area-context";

export default function BikeListView() {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { bikes, loading, error } = useBikeContext();
  const { t } = useTranslation();
  const router = useRouter();

  if (loading) {
    return (
      <View style={[styles.container, styles.loading]}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>Error: {error}</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, {paddingBottom: insets.bottom}]}>
      <CustomHeader showDrawer={true}>
        <Text style={styles.title}>{t("My bikes")}</Text>
      </CustomHeader>
      <ScrollView
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {bikes.map((bike) => (
          <BikeCard
            key={bike.id}
            bike={bike}
            onPress={() => router.push(routes.bikeDetail(bike.id))}
          />
        ))}
      </ScrollView>
      <Fab
        icon={"add"}
        onPress={() => router.push(routes.createBike())}
        accessibilityLabel={t("Add bike")}
      />
    </View>
  );
}

const useStyles = makeStyles((theme) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  logo: { width: 40, height: 40, marginRight: theme.spacing(1) },
  title: {
    color: theme.colors.text.lighting,
    fontSize: 34,
    fontWeight: "bold",
  },
  subTitle: {
    fontSize: 15,
    color: theme.colors.text.secondary,
  },
  scrollContent: {
    alignItems: "center",
    paddingHorizontal: 20,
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
