import { useNavigation, usePreventRemove, useRoute } from "@react-navigation/native";
import React, { useCallback, useContext, useLayoutEffect, useRef, useState } from "react";
import {
  Alert,
  Keyboard,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import type {
  DayScreenRouteProps,
  EntryDate,
  NewDayScreenNavigationProps,
  NewDayScreenRouteProps,
} from "../../types/NativeStackParamsList";

import MyContext from "../../components/MyContext";
import HeaderScreen, { backAction, rightAction } from "../../components/HeaderScreen";
import ToolbarAction from "../../components/ToolbarAction";
import { supportsGlass } from "../../components/glass";
import EntryDatePicker, { dateHeading, openDatePicker } from "./EntryDatePicker";
import { entryOn, toEntryDate } from "../../helpers";
import {
  canSaveEntry,
  confirmMove,
  describeDate,
  moveEntry,
  saveEntry,
  viewOccupiedDate,
} from "./functions";

const emptyEntry: Entry = { title: "", body: "", important: false };
type Mode = "new" | "view" | "edit" | "finishing";

const styles = StyleSheet.create({
  textContainer: { padding: 20 },
  title: { fontSize: 20, fontWeight: "bold", paddingVertical: 5 },
  body: { fontSize: 16, lineHeight: 28, paddingVertical: 5 },
  readOnlyBody: { paddingTop: Platform.OS === "ios" ? 9.5 : 5 },
  footer: { height: 200 },
});

export default function NewDay() {
  const navigation = useNavigation<NewDayScreenNavigationProps>();
  const route = useRoute<DayScreenRouteProps | NewDayScreenRouteProps>();
  const { journal, setJournal } = useContext(MyContext);
  const [date, setDate] = useState(() => route.params ?? toEntryDate(new Date()));
  const [mode, setMode] = useState<Mode>(route.name === "Day" ? "view" : "new");
  const [draft, setDraft] = useState(emptyEntry);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [popRequested, setPopRequested] = useState(false);
  const saving = useRef(false);
  const latestJournal = useRef(journal);
  useLayoutEffect(() => {
    latestJournal.current = journal;
  }, [journal]);

  const viewing = mode === "view";
  const saved = entryOn(journal, date);
  const important = draft.important;
  const favoriteLabel = important ? "Remove from favorites" : "Add to favorites";
  const favoriteSymbol = important ? "star.fill" : "star";
  const toggleFavorite = useCallback(
    () => setDraft(value => ({ ...value, important: !value.important })),
    [],
  );
  const closeNewEntry = useCallback(() => {
    if (supportsGlass) setPopRequested(true);
    else navigation.goBack();
  }, [navigation]);

  function finishEditing() {
    Keyboard.dismiss();
    setMode(supportsGlass && navigation.isFocused() ? "finishing" : "view");
  }

  usePreventRemove(mode === "edit" || mode === "finishing", () => {
    if (!saving.current && mode === "edit") finishEditing();
  });

  const dirty = draft.title !== "" || draft.body !== "" || important;
  const chooseDate = useCallback(
    (next: EntryDate) => {
      if (saving.current) return;
      const current = latestJournal.current;
      if (mode === "new") {
        if (entryOn(current, next)) viewOccupiedDate(navigation, next, dirty);
        else setDate(next);
        return;
      }
      if (mode !== "view") return;
      confirmMove(current, date, next, async () => {
        if (saving.current) return;
        saving.current = true;
        try {
          const moved = await moveEntry(latestJournal.current, date, next);
          if (!moved) {
            Alert.alert(
              "Couldn’t move entry",
              "The source or destination changed. Nothing was moved.",
            );
            return;
          }
          setJournal(moved);
          setDate(next);
          navigation.setParams(next);
        } catch {
          Alert.alert("Couldn’t move entry", "Please try again.");
        } finally {
          saving.current = false;
        }
      });
    },
    [date, dirty, mode, navigation, setJournal],
  );

  useLayoutEffect(() => {
    const title = describeDate(date);
    const heading = title + (mode === "view" && saved?.important ? " ★" : "");
    const canPick = mode === "new" || (mode === "view" && !!saved);
    const openPicker = () => {
      if (!saving.current) openDatePicker(date, chooseDate, () => setPickerOpen(true));
    };
    const showFavorite = mode === "new" || (Platform.OS !== "ios" && mode === "edit");
    navigation.setOptions({
      title,
      headerTitle: dateHeading(heading, canPick ? openPicker : undefined),
      ...(mode === "new" &&
        supportsGlass &&
        backAction(() => {
          if (!saving.current) closeNewEntry();
        })),
      ...(showFavorite
        ? rightAction(favoriteLabel, favoriteSymbol, toggleFavorite)
        : { headerRight: undefined }),
    });
  }, [
    chooseDate,
    closeNewEntry,
    date,
    favoriteLabel,
    favoriteSymbol,
    mode,
    navigation,
    saved,
    toggleFavorite,
  ]);

  const handleSave = async () => {
    if (saving.current || mode === "finishing" || popRequested) return;
    const current = latestJournal.current;
    if (!canSaveEntry(current, date, draft, mode === "new", navigation)) return;
    saving.current = true;
    try {
      setJournal(await saveEntry(current, date, draft));
      if (mode === "edit") finishEditing();
      else {
        Keyboard.dismiss();
        if (navigation.isFocused()) closeNewEntry();
      }
    } catch {
      Alert.alert("Couldn’t save entry", "Your draft is still here. Please try again.");
    } finally {
      saving.current = false;
    }
  };

  const startEditing = () => {
    if (saving.current || !saved) return;
    setDraft(saved);
    setMode("edit");
  };

  return (
    <HeaderScreen
      action={
        viewing ? (
          saved && <ToolbarAction label="Edit" symbol="pencil" onPress={startEditing} />
        ) : (
          <ToolbarAction
            label="Save"
            symbol="checkmark"
            onPress={handleSave}
            popRequested={popRequested}
            headerAction={
              mode === "edit"
                ? { label: favoriteLabel, symbol: favoriteSymbol, onPress: toggleFavorite }
                : undefined
            }
            onHeaderActionHidden={mode === "finishing" ? () => setMode("view") : undefined}
          />
        )
      }>
      <ScrollView
        style={styles.textContainer}
        contentInsetAdjustmentBehavior="automatic"
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled">
        {viewing ? (
          <>
            <Text style={styles.title}>
              {saved?.title || (saved ? "Untitled" : "Entry not found")}
            </Text>
            <Text style={[styles.body, styles.readOnlyBody]} selectable>
              {saved?.body || (saved ? "Nothing written yet." : "")}
            </Text>
          </>
        ) : (
          <>
            <TextInput
              style={styles.title}
              value={draft.title}
              onChangeText={title => setDraft(entry => ({ ...entry, title }))}
              placeholder="Title"
            />
            <TextInput
              multiline
              style={styles.body}
              value={draft.body}
              onChangeText={body => setDraft(entry => ({ ...entry, body }))}
              placeholder="Write..."
            />
          </>
        )}
        <View style={styles.footer} />
      </ScrollView>
      {pickerOpen && (
        <EntryDatePicker
          date={date}
          moving={viewing}
          onClose={() => setPickerOpen(false)}
          onSelect={chooseDate}
        />
      )}
    </HeaderScreen>
  );
}
