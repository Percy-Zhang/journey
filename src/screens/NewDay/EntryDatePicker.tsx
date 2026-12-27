import React, { useContext, useMemo, useRef, useState } from "react";
import {
  Button,
  Modal,
  Keyboard,
  Platform,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
  requireNativeComponent,
  type NativeSyntheticEvent,
  type ViewProps,
} from "react-native";
import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { SafeAreaView } from "react-native-safe-area-context";
import MyContext, { theme } from "../../components/MyContext";
import type { EntryDate } from "../../types/NativeStackParamsList";
import { entryOn, toEntryDate, toLocalDate } from "../../helpers";
import { describeDate } from "./functions";

const Calendar =
  Platform.OS === "ios" && Number.parseInt(Platform.Version, 10) >= 16
    ? requireNativeComponent<
        ViewProps & {
          initialDate: EntryDate;
          entries: Record<string, boolean>;
          onDateSelected: (event: NativeSyntheticEvent<EntryDate>) => void;
          onHeightChange: (event: NativeSyntheticEvent<{ height: number }>) => void;
        }
      >("JourneyCalendar")
    : null;

function calendarEntries(journal: Journal) {
  const entries: Record<string, boolean> = {};
  for (const year in journal) {
    for (const month in journal[year]) {
      for (const day in journal[year][month]) {
        entries[`${year}-${month}-${day}`] = journal[year][month][day].important;
      }
    }
  }
  return entries;
}

const styles = StyleSheet.create({
  heading: { fontSize: 17, fontWeight: "600", color: theme.primaryDarker },
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    padding: 12,
  },
  card: {
    width: "100%",
    maxWidth: 410,
    flexShrink: 1,
    borderRadius: 20,
    backgroundColor: theme.primaryLighter,
  },
  content: { padding: 12 },
  wideCard: { maxWidth: 760 },
  row: { flexDirection: "row" },
  preview: { padding: 8, gap: 6 },
  side: { flex: 1, marginLeft: 12, padding: 8, justifyContent: "space-between" },
  date: { color: theme.primaryDarker, fontSize: 15 },
  body: { fontSize: 16, lineHeight: 22, color: "#25334b" },
  actions: { flexDirection: "row", justifyContent: "space-between" },
});

export function dateHeading(heading: string, onPress?: () => void) {
  return () => (
    <Pressable
      disabled={!onPress}
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityLabel={onPress ? `Change date, ${heading}` : undefined}
      hitSlop={8}
      onPress={onPress}>
      <Text style={styles.heading} numberOfLines={1}>
        {heading}
      </Text>
    </Pressable>
  );
}

export function openDatePicker(
  date: EntryDate,
  onSelect: (date: EntryDate) => void,
  showModal: () => void,
) {
  Keyboard.dismiss();
  if (Platform.OS !== "android") {
    showModal();
    return;
  }
  DateTimePickerAndroid.open({
    value: toLocalDate(date),
    mode: "date",
    onValueChange: (_, value) => onSelect(toEntryDate(value)),
  });
}

export default function EntryDatePicker({
  date,
  moving,
  onClose,
  onSelect,
}: {
  date: EntryDate;
  moving: boolean;
  onClose: () => void;
  onSelect: (date: EntryDate) => void;
}) {
  const { width, height } = useWindowDimensions();
  const wide = width >= 660 && width > height;
  const columnWidth = width >= 760 ? 322 : 260;
  const { journal } = useContext(MyContext);
  const entries = useMemo(() => calendarEntries(journal), [journal]);
  const [pending, setPending] = useState(date);
  const [calendarHeight, setCalendarHeight] = useState(390);
  const entry = entryOn(journal, pending);
  const action = moving ? "Move entry" : entry ? "View entry" : "Use this date";
  const [visible, setVisible] = useState(true);
  const selection = useRef<EntryDate | undefined>(undefined);
  const cancel = () => setVisible(false);

  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      onRequestClose={cancel}
      onDismiss={() => {
        onClose();
        if (selection.current) onSelect(selection.current);
      }}
      supportedOrientations={["portrait", "landscape"]}>
      <SafeAreaView style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={cancel} accessible={false} />
        <View style={[styles.card, wide && styles.wideCard]} accessibilityViewIsModal>
          <ScrollView bounces={false} contentContainerStyle={[styles.content, wide && styles.row]}>
            <View style={wide && { width: columnWidth }}>
              {Calendar ? (
                <Calendar
                  style={{ height: wide ? Math.max(calendarHeight, 356) : calendarHeight }}
                  onHeightChange={({ nativeEvent }) => setCalendarHeight(nativeEvent.height)}
                  initialDate={date}
                  entries={entries}
                  onDateSelected={({ nativeEvent }) => {
                    const { year, month, day } = nativeEvent;
                    setPending({ year, month, day });
                  }}
                />
              ) : (
                <DateTimePicker
                  value={toLocalDate(pending)}
                  mode="date"
                  display={width < 350 ? "spinner" : "inline"}
                  themeVariant="light"
                  onValueChange={(_, value) => setPending(toEntryDate(value))}
                />
              )}
            </View>
            <View style={wide && styles.side}>
              <View style={styles.preview}>
                {wide && <Text style={styles.date}>{describeDate(pending)}</Text>}
                {entry ? (
                  <>
                    <Text style={styles.heading} numberOfLines={2}>
                      {entry.important && "★ "}
                      {entry.title || "Untitled"}
                    </Text>
                    {wide && (
                      <Text style={styles.body} numberOfLines={wide ? 8 : 2}>
                        {entry.body}
                      </Text>
                    )}
                  </>
                ) : (
                  <Text style={styles.body}>No entry yet</Text>
                )}
              </View>
              <View style={styles.actions}>
                <Button title="Cancel" color={theme.primaryDarker} onPress={cancel} />
                <Button
                  title={action}
                  disabled={moving && !!entry}
                  color={theme.primaryDarker}
                  onPress={() => {
                    selection.current = pending;
                    setVisible(false);
                  }}
                />
              </View>
            </View>
          </ScrollView>
        </View>
      </SafeAreaView>
    </Modal>
  );
}
