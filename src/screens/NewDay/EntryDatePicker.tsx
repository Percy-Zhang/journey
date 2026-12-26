import React, { useRef, useState } from "react";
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
} from "react-native";
import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { SafeAreaView } from "react-native-safe-area-context";
import { theme } from "../../components/MyContext";
import type { EntryDate } from "../../types/NativeStackParamsList";
import { toEntryDate, toLocalDate } from "../../helpers";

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
    maxWidth: 380,
    flexShrink: 1,
    borderRadius: 20,
    backgroundColor: theme.primaryLighter,
  },
  content: { padding: 12 },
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
  onClose,
  onSelect,
}: {
  date: EntryDate;
  onClose: () => void;
  onSelect: (date: EntryDate) => void;
}) {
  const { width } = useWindowDimensions();
  const [pending, setPending] = useState(() => toLocalDate(date));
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
        <View style={styles.card} accessibilityViewIsModal>
          <ScrollView bounces={false} contentContainerStyle={styles.content}>
            <DateTimePicker
              value={pending}
              mode="date"
              display={width < 350 ? "spinner" : "inline"}
              themeVariant="light"
              onValueChange={(_, value) => setPending(value)}
            />
            <View style={styles.actions}>
              <Button title="Cancel" color={theme.primaryDarker} onPress={cancel} />
              <Button
                title="Use this date"
                color={theme.primaryDarker}
                onPress={() => {
                  selection.current = toEntryDate(pending);
                  setVisible(false);
                }}
              />
            </View>
          </ScrollView>
        </View>
      </SafeAreaView>
    </Modal>
  );
}
