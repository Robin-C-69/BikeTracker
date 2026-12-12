import { useDatabase } from "@/context/DatabaseContext";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ActivityIndicator, Alert, View } from "react-native";
import FormField from "@/components/forms/fields/FormField";
import { useCallback, useEffect, useState } from "react";
import { MaintenanceType } from "@/database/models/MaintenanceTypeModel";
import { MaintenanceTypeRepository } from "@/database/repositories/MaintenanceTypeRepository";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  CreateMaintenanceHistory,
  MaintenanceHistoryWithType,
} from "@/database/models/MaintenanceHistoryModel";
import { useMaintenanceHistory } from "@/hooks/useMaintenanceHistory";
import { PieceWithDetails } from "@/database/models/PieceModel";
import { initialCategoryMaintenanceLinks } from "@/database/seeds/initialData";
import ChipField from "@/components/forms/fields/ChipField";
import Button from "@/components/common/Button";
import { makeStyles } from "@/hooks/useThemedStyles";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { Text } from "@/components/common/Text";
import { useBikeContext } from "@/context/BikeContext";

type Props = {
  piece: PieceWithDetails;
  historyEntry: MaintenanceHistoryWithType | undefined;
  onSuccess: () => void;
};

export const CreateHistoryEntryForm = ({
  piece,
  historyEntry,
  onSuccess,
}: Props) => {
  const styles = useStyles();
  const { id: pieceId, name: pieceName, categoryId: pieceCategoryId } = piece;
  const { db } = useDatabase();
  const { t } = useTranslation();
  const { createHistoryEntry, updateHistoryEntry } = useMaintenanceHistory();
  const { bikes } = useBikeContext();
  const bikeKm = bikes.find((bike) => bike.id === piece.bikeId)?.totalKm;

  const [maintenanceTypes, setMaintenanceTypes] = useState<MaintenanceType[]>(
    [],
  );
  const [isLoading, setIsLoading] = useState(true);

  const isUpdate = !!historyEntry;

  const formSchema = z.object({
    maintenanceTypeId: z.number({ error: t("Category is required") }).int(),
    date: z
      .string()
      .min(1, t("date_required"))
      .refine(
        (date) =>
          !piece.installDate ||
          date.slice(0, 10) >= piece.installDate.slice(0, 10),
        { error: t("date_before_install_date") },
      ),
    kmAtMaintenance: z
      .number({ error: t("mileage_required") })
      .refine(
        (km) =>
          (bikeKm == null || km <= bikeKm) &&
          (piece.installKm == null || km > piece.installKm),
        {
          error: t("mileage_outside_piece_range"),
        },
      ),
    notes: z.string().optional(),
  });

  const { control, handleSubmit } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      maintenanceTypeId: historyEntry?.maintenanceTypeId ?? undefined,
      date: historyEntry?.date ?? "",
      kmAtMaintenance: historyEntry?.kmAtMaintenance ?? undefined,
      notes: historyEntry?.notes ?? "",
    },
  });

  const filterTypesForPiece = useCallback(
    (types: MaintenanceType[], pieceCategoryId: number) => {
      const maintenanceLinks = initialCategoryMaintenanceLinks.filter(
        (link) => link.categoryId === pieceCategoryId,
      );
      const linkedTypeIds = maintenanceLinks.map(
        (link) => link.maintenanceTypeId,
      );
      return types.filter((type) => linkedTypeIds.includes(type.id));
    },
    [],
  );

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    if (!db) return;

    try {
      const historyData: CreateMaintenanceHistory = {
        pieceId: pieceId,
        maintenanceTypeId: data.maintenanceTypeId,
        date: data.date,
        kmAtMaintenance: data.kmAtMaintenance,
        notes: data.notes,
      };
      if (isUpdate) {
        await updateHistoryEntry(historyEntry.id, historyData);
      } else {
        await createHistoryEntry(historyData);
      }
      onSuccess?.();
    } catch (e) {
      Alert.alert("Error", `Failed to add history entry: ${e}`);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        if (!db) return;
        const typeRepo = new MaintenanceTypeRepository(db);
        const typeData = await typeRepo.findAll();
        const typesForPiece = filterTypesForPiece(typeData, pieceCategoryId);
        setMaintenanceTypes(typesForPiece);
      } catch (e) {
        console.error("Failed to load types or categories", e);
        Alert.alert("Error", "Failed to load types or categories");
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [db, filterTypesForPiece, pieceCategoryId]);

  if (isLoading) {
    return (
      <SafeAreaView>
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <KeyboardAwareScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.form}>
          <View style={styles.infoHeader}>
            <Text style={styles.addTo}>{t("Add to")}</Text>
            <Text style={styles.pieceName}>{pieceName}</Text>
          </View>
          <ChipField
            control={control}
            name={"maintenanceTypeId"}
            label={t("Maintenance type")}
            isRequired={true}
            options={maintenanceTypes.map((type) => ({
              value: type.id,
              label: t(`maintenance_type.${type.name}`, {
                defaultValue: type.name,
              }),
            }))}
          />
          <FormField
            control={control}
            name={"date"}
            label={t("Maintenance date")}
            type={"date"}
            isRequired={true}
          />
          <FormField
            control={control}
            name={"kmAtMaintenance"}
            label={t("bike_mileage_at_maintenance")}
            type={"numeric"}
            isRequired={true}
            placeholder={"Eg: 0, 1500, 30000..."}
            endText={"km"}
          />
          <FormField control={control} name={"notes"} label={t("Notes")} />
        </View>
      </KeyboardAwareScrollView>
      <View style={styles.buttonsWrapper}>
        <View style={styles.actionButtons}>
          <Button
            title={isUpdate ? t("Update") : t("Create")}
            onPress={handleSubmit(onSubmit)}
            style={styles.saveButton}
          />
        </View>
      </View>
    </View>
  );
};

const useStyles = makeStyles((theme) => ({
  container: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  form: { margin: 25, gap: theme.spacing(2) },
  infoHeader: {
    display: "flex",
    backgroundColor: theme.colors.surfaceVariant,
    borderColor: theme.colors.border.lighting,
    padding: 10,
    borderRadius: 14,
    borderLeftWidth: 5,
  },
  addTo: {
    color: theme.colors.text.tertiary,
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.semibold,
  },
  pieceName: {
    color: theme.colors.text.primary,
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
  },
  buttonsWrapper: { gap: 12, padding: 16 },
  actionButtons: { flexDirection: "row", gap: theme.spacing(1) },
  saveButton: { flex: 2 },
  deleteButton: { flex: 1 },
}));
