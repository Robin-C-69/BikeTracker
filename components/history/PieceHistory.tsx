import { View } from "react-native";
import { HistoryCard } from "@/components/history/HistoryCard";
import { PieceWithDetails } from "@/database/models/PieceModel";
import { MaintenanceHistoryWithType } from "@/database/models/MaintenanceHistoryModel";
import { makeStyles } from "@/hooks/useThemedStyles";
import { useRouter } from "expo-router";
import { routes } from "@/constants/routes";
import { Text } from "@/components/common/Text";

const yearOf = (entry: MaintenanceHistoryWithType) =>
  new Date(entry.date).getFullYear();

export const PieceHistory = ({
  piece,
  history,
}: {
  piece: PieceWithDetails;
  history: MaintenanceHistoryWithType[];
}) => {
  const styles = useStyles();
  const router = useRouter();

  const onClick = (historyEntry: MaintenanceHistoryWithType) => {
    router.push(routes.historyDetail(piece.bikeId, piece.id, historyEntry.id));
  };

  return (
    <View style={styles.historyContainer}>
      {history.map((pieceHistory, index) => {
        const showYear =
          index === 0 || yearOf(pieceHistory) !== yearOf(history[index - 1]);
        return (
          <View key={pieceHistory.id}>
            {showYear && (
              <View style={styles.yearRow}>
                <View style={styles.yearTimeline}>
                  {index > 0 && <View style={styles.yearLine} />}
                </View>
                <Text style={styles.year}>{yearOf(pieceHistory)}</Text>
              </View>
            )}
            <HistoryCard
              historyEntry={pieceHistory}
              onClick={() => {
                onClick(pieceHistory);
              }}
              isLast={index === history.length - 1}
            />
          </View>
        );
      })}
    </View>
  );
};

const useStyles = makeStyles((theme) => ({
  historyContainer: { paddingLeft: 10, paddingRight: 10 },
  yearRow: {
    flexDirection: "row",
    alignItems: "stretch",
    minHeight: 28,
  },
  yearTimeline: {
    width: 24,
    alignItems: "center",
    marginRight: theme.spacing(2),
  },
  yearLine: {
    width: 2,
    flex: 1,
    backgroundColor: theme.colors.border.default,
  },
  year: {
    alignSelf: "center",
    color: theme.colors.text.tertiary,
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.semibold,
  },
}));
