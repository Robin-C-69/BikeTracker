import { Dimensions, StyleSheet, View } from "react-native";
import { ComponentRef, useRef } from "react";
import { Bike } from "@/database/models/BikeModel";
import { useTranslation } from "react-i18next";
import { usePieceCount } from "@/hooks/usePieceCount";
import { makeStyles } from "@/hooks/useThemedStyles";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { BlurTargetView, BlurView } from "expo-blur";
import { MaskedView } from "@/components/common/MaskedView";
import { Text } from "@/components/common/Text";

const PlaceholderImage = require("@/assets/images/bike.png");

const { width: SCREEN_WIDTH } = Dimensions.get("window");

interface BikeCardProps {
  bike: Bike;
  onPress?: () => void;
}

export default function BikeCard({ bike, onPress }: BikeCardProps) {
  const styles = useStyles();
  const { t } = useTranslation();
  const pieceCount = usePieceCount(bike.id);
  const blurTargetRef = useRef<ComponentRef<typeof BlurTargetView>>(null);

  const brandAndModel = (bike: Bike) => {
    if (bike.brand && bike.model) return `${bike.brand} • ${bike.model}`;
    return bike.brand || bike.model || "";
  };

  return (
    <View style={styles.card} onTouchEnd={onPress}>
      <BlurTargetView ref={blurTargetRef} style={StyleSheet.absoluteFill}>
        <Image
          source={bike.imageUri ? { uri: bike.imageUri } : PlaceholderImage}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={200}
        />
      </BlurTargetView>
      <MaskedView
        style={styles.footerLayer}
        pointerEvents="none"
        maskElement={
          <LinearGradient
            colors={["transparent", "#000", "#000"]}
            locations={[0, 0.6, 1]}
            style={StyleSheet.absoluteFill}
          />
        }
      >
        <BlurView
          blurTarget={blurTargetRef}
          intensity={60}
          tint="dark"
          blurMethod="dimezisBlurViewSdk31Plus"
          style={StyleSheet.absoluteFill}
        />
      </MaskedView>
      <LinearGradient
        colors={["transparent", "rgba(0,0,0,0.55)"]}
        style={styles.footerLayer}
        pointerEvents="none"
      />
      <View style={styles.content}>
        <View style={styles.nameBanner}>
          <Text style={styles.name}>{bike.name}</Text>
          {(bike.brand || bike.model) && (
            <Text style={styles.modelBrand}>{brandAndModel(bike)}</Text>
          )}
        </View>
        <View style={styles.detailsBanner}>
          <View>
            <Text style={styles.detailsName}>{t("Traveled distance")}</Text>
            <Text style={styles.detailsValue}>
              {bike.totalKm}
              {t(" km")}
            </Text>
          </View>
          <View>
            <Text style={styles.detailsName}>{t("Pieces")}</Text>
            <Text style={styles.detailsValue}>{pieceCount}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const useStyles = makeStyles((theme) => ({
  card: {
    width: SCREEN_WIDTH * 0.9,
    height: SCREEN_WIDTH * 0.75,
    marginBottom: theme.spacing(1.5),
    marginTop: theme.spacing(1.5),
    borderRadius: theme.spacing(2),
    overflow: "hidden",
    ...theme.shadows.md,
  },
  footerLayer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "55%",
  },
  content: {
    flex: 1,
    justifyContent: "flex-end",
    padding: theme.spacing(0.5),
    gap: theme.spacing(1),
  },
  nameBanner: {
    marginTop: theme.spacing(-7.5),
    marginLeft: theme.spacing(1.5),
  },
  name: {
    color: theme.colors.text.secondary,
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.bold,
  },
  modelBrand: {
    display: "flex",
    flexDirection: "row",
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
  },
  detailsBanner: {
    marginBottom: theme.spacing(1.5),
    marginLeft: theme.spacing(1.5),
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing(5),
  },
  detailsName: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.tertiary,
  },
  detailsValue: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.secondary,
  },
}));
