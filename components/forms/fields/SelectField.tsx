import { useEffect, useMemo, useState } from "react";
import { Control, Controller, FieldValues, Path } from "react-hook-form";
import {
  Animated,
  Modal,
  PanResponder,
  Pressable,
  SectionList,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { makeStyles, useTheme } from "@/hooks/useThemedStyles";
import FieldShell, { useInputStyles } from "./FieldShell";
import { Text } from "@/components/common/Text";

export type SelectOption = {
  value: number;
  label: string;
  group?: string;
};

// Le Modal Android est une fenêtre à part : les insets (barre de navigation)
// doivent être lus DANS le Modal, sous son propre SafeAreaProvider.
const BottomSpacer = () => {
  const insets = useSafeAreaInsets();
  return <View style={{ height: insets.bottom + 16 }} />;
};

const DISMISS_DISTANCE = 120;
const DISMISS_VELOCITY = 0.8;

const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

type PickerProps = {
  label: string;
  placeholder: string;
  searchPlaceholder?: string;
  options: SelectOption[];
  value?: number;
  isSearchable?: boolean;
  onChange: (value: number) => void;
  hasError: boolean;
};

function SelectPicker({
  label,
  placeholder,
  searchPlaceholder,
  options,
  value,
  isSearchable,
  onChange,
  hasError,
}: PickerProps) {
  const styles = useStyles();
  const input = useInputStyles();
  const theme = useTheme();
  const { t } = useTranslation();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const { height: windowHeight } = useWindowDimensions();
  const [dragY] = useState(() => new Animated.Value(0));
  const [panResponder] = useState(() => {
    const springBack = () =>
      Animated.spring(dragY, {
        toValue: 0,
        bounciness: 0,
        useNativeDriver: true,
      }).start();

    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, g) => {
        if (g.dy > 0) dragY.setValue(g.dy);
      },
      onPanResponderRelease: (_, g) => {
        if (g.dy > DISMISS_DISTANCE || g.vy > DISMISS_VELOCITY) {
          Animated.timing(dragY, {
            toValue: windowHeight,
            duration: 200,
            useNativeDriver: true,
          }).start(() => {
            setOpen(false);
            setQuery("");
          });
        } else {
          springBack();
        }
      },
      onPanResponderTerminate: springBack,
    });
  });

  const selected = options.find((o) => o.value === value);

  const sections = useMemo(() => {
    const q = normalize(query.trim());
    const groups = new Map<string, SelectOption[]>();
    for (const option of options) {
      if (q && !normalize(option.label).includes(q)) continue;
      const key = option.group ?? "";
      const list = groups.get(key);
      if (list) list.push(option);
      else groups.set(key, [option]);
    }
    return [...groups].map(([title, data]) => ({ title, data }));
  }, [options, query]);

  const close = () => {
    Animated.timing(dragY, {
      toValue: windowHeight,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setOpen(false);
      setQuery("");
    });
  };

  useEffect(() => {
    if (!open) return;
    Animated.timing(dragY, {
      toValue: 0,
      duration: 250,
      useNativeDriver: true,
    }).start();
  }, [open, dragY]);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${selected?.label ?? placeholder}`}
        onPress={() => {
          dragY.setValue(windowHeight); // la feuille repart de sa position normale
          setOpen(true);
        }}
        style={[
          input.container,
          styles.field,
          open && input.focused,
          hasError && input.error,
        ]}
      >
        <View style={styles.fieldText}>
          {selected ? (
            <>
              <Text style={styles.value} numberOfLines={1}>
                {selected.label}
              </Text>
              {!!selected.group && (
                <Text style={styles.group} numberOfLines={1}>
                  {selected.group}
                </Text>
              )}
            </>
          ) : (
            <Text style={styles.placeholder} numberOfLines={1}>
              {placeholder}
            </Text>
          )}
        </View>
        <Ionicons name="chevron-down" size={20} style={styles.icon} />
      </Pressable>

      <Modal
        visible={open}
        transparent
        statusBarTranslucent
        onRequestClose={close}
      >
        <SafeAreaProvider>
          <View style={styles.overlay}>
            <Animated.View pointerEvents="none" style={styles.scrim} />
            <Pressable
              accessibilityLabel={t("Close")}
              style={styles.backdrop}
              onPress={close}
            />
            <Animated.View
              accessibilityViewIsModal
              style={[styles.sheet, { transform: [{ translateY: dragY }] }]}
            >
              {/* Zone de glisser : poignée + titre (le bouton fermer reste cliquable) */}
              <View {...panResponder.panHandlers}>
                <View style={styles.handleZone}>
                  <View style={styles.handle} />
                </View>
                <View style={styles.sheetHeader}>
                  <Text accessibilityRole="header" style={styles.sheetTitle}>
                    {label}
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t("Close")}
                    onPress={close}
                    style={styles.iconButton}
                  >
                    <Ionicons name="close" size={24} style={styles.icon} />
                  </Pressable>
                </View>
              </View>

              {isSearchable && (
                <View style={[input.container, styles.search]}>
                  <Ionicons name="search" size={18} style={styles.icon} />
                  <TextInput
                    value={query}
                    onChangeText={setQuery}
                    placeholder={searchPlaceholder ?? t("Search")}
                    placeholderTextColor={theme.colors.text.tertiary}
                    autoCorrect={false}
                    returnKeyType="search"
                    style={input.textField}
                  />
                  {!!query && (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={t("Clear")}
                      onPress={() => setQuery("")}
                      style={styles.iconButton}
                    >
                      <Ionicons
                        name="close-circle"
                        size={18}
                        style={styles.icon}
                      />
                    </Pressable>
                  )}
                </View>
              )}

              <SectionList
                sections={sections}
                keyExtractor={(option) => String(option.value)}
                keyboardShouldPersistTaps="handled"
                stickySectionHeadersEnabled
                ListFooterComponent={<BottomSpacer />}
                renderSectionHeader={({ section }) =>
                  section.title ? (
                    <View style={styles.sectionHeader}>
                      <Text style={styles.sectionTitle}>{section.title}</Text>
                      <Text style={styles.sectionCount}>
                        {section.data.length}
                      </Text>
                    </View>
                  ) : null
                }
                renderItem={({ item }) => {
                  const isSelected = item.value === value;
                  return (
                    <Pressable
                      accessibilityRole="radio"
                      accessibilityState={{ selected: isSelected }}
                      android_ripple={{ color: theme.colors.border.default }}
                      onPress={() => {
                        onChange(item.value);
                        close();
                      }}
                      style={[styles.row, isSelected && styles.rowSelected]}
                    >
                      <Text
                        style={[
                          styles.rowText,
                          isSelected && styles.rowTextSelected,
                        ]}
                      >
                        {item.label}
                      </Text>
                      {isSelected && (
                        <Ionicons
                          name="checkmark"
                          size={20}
                          style={styles.check}
                        />
                      )}
                    </Pressable>
                  );
                }}
                ListEmptyComponent={
                  <Text style={styles.empty}>{t("No results")}</Text>
                }
              />
            </Animated.View>
          </View>
        </SafeAreaProvider>
      </Modal>
    </>
  );
}

type Props<T extends FieldValues> = {
  control: Control<T>;
  name: Path<T>;
  label: string;
  placeholder: string;
  options: SelectOption[];
  searchPlaceholder?: string;
  isRequired?: boolean;
  isSearchable?: boolean;
  helperText?: string;
  error?: string;
};

export default function SelectField<T extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  options,
  searchPlaceholder,
  isRequired,
  isSearchable,
  helperText,
  error,
}: Props<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value }, fieldState }) => {
        const message = error ?? fieldState.error?.message;
        return (
          <FieldShell
            label={label}
            helperText={helperText}
            isRequired={isRequired}
            error={message}
          >
            <SelectPicker
              label={label}
              placeholder={placeholder}
              searchPlaceholder={searchPlaceholder}
              options={options}
              value={value}
              isSearchable={isSearchable}
              onChange={onChange}
              hasError={!!message}
            />
          </FieldShell>
        );
      }}
    />
  );
}

const useStyles = makeStyles((theme) => ({
  // Champ fermé (le cadre vient de useInputStyles, comme FormField)
  field: { minHeight: 56, paddingVertical: theme.spacing(1) },
  fieldText: { flex: 1 },
  value: {
    color: theme.colors.text.primary,
    fontSize: theme.typography.sizes.md,
  },
  group: {
    color: theme.colors.text.tertiary,
    fontSize: theme.typography.sizes.xs,
  },
  placeholder: {
    color: theme.colors.text.tertiary,
    fontSize: theme.typography.sizes.md,
  },
  icon: { color: theme.colors.text.tertiary },

  // Feuille
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  scrim: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(0,0,0,0.6)", // identique en clair et en sombre
  },
  backdrop: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 },
  sheet: {
    height: "80%",
    backgroundColor: theme.colors.background,
    borderTopLeftRadius: theme.spacing(2),
    borderTopRightRadius: theme.spacing(2),
    borderTopWidth: 1,
    borderColor: theme.colors.border.default,
    paddingTop: theme.spacing(1),
  },
  handleZone: {
    alignItems: "center",
    paddingVertical: theme.spacing(1),
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: theme.colors.border.disabled,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: theme.spacing(2),
    paddingRight: theme.spacing(0.5),
  },
  sheetTitle: {
    color: theme.colors.text.primary,
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.semibold,
  },
  iconButton: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  search: {
    marginHorizontal: theme.spacing(2),
    marginBottom: theme.spacing(1),
    gap: theme.spacing(1),
  },

  // Liste
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: theme.spacing(2),
    paddingVertical: theme.spacing(1),
    backgroundColor: theme.colors.background,
  },
  sectionTitle: {
    color: theme.colors.text.tertiary,
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.semibold,
  },
  sectionCount: {
    color: theme.colors.text.tertiary,
    fontSize: theme.typography.sizes.sm,
  },
  row: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: theme.spacing(2),
  },
  rowSelected: { backgroundColor: theme.colors.surfaceVariant },
  rowText: {
    flex: 1,
    color: theme.colors.text.primary,
    fontSize: theme.typography.sizes.md,
  },
  rowTextSelected: { fontWeight: theme.typography.weights.bold },
  check: { color: theme.colors.text.lighting },
  empty: {
    color: theme.colors.text.tertiary,
    fontSize: theme.typography.sizes.md,
    textAlign: "center",
    paddingVertical: theme.spacing(4),
  },
}));
