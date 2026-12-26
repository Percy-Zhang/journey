import { Alert } from "react-native";
import { entryOn, toLocalDate, writeAsyncStorage } from "../../helpers";
import type { EntryDate, NewDayScreenNavigationProps } from "../../types/NativeStackParamsList";

export function describeDate(date: EntryDate) {
  return toLocalDate(date).toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function hasEntryText({ title, body }: Entry) {
  return Boolean(title.trim() || body.trim());
}

function withEntry(journal: Journal, { year, month, day }: EntryDate, entry: Entry): Journal {
  const yearEntries = journal[year] ?? {};
  return {
    ...journal,
    [year]: {
      ...yearEntries,
      [month]: { ...yearEntries[month], [day]: entry },
    },
  };
}

async function persist(journal: Journal) {
  if (!(await writeAsyncStorage("journal", JSON.stringify(journal)))) {
    throw new Error("Journal could not be saved");
  }
  return journal;
}

export function saveEntry(journal: Journal, date: EntryDate, entry: Entry) {
  if (!hasEntryText(entry)) throw new Error("An entry needs a title or body");
  return persist(withEntry(journal, date, entry));
}

export function moveEntry(journal: Journal, from: EntryDate, to: EntryDate) {
  const entry = entryOn(journal, from);
  if (!entry || entryOn(journal, to)) return;

  const updated = { ...journal };
  const year = { ...updated[from.year] };
  const month = { ...year[from.month] };
  delete month[from.day];
  if (Object.keys(month).length) year[from.month] = month;
  else delete year[from.month];
  if (Object.keys(year).length) updated[from.year] = year;
  else delete updated[from.year];

  return persist(withEntry(updated, to, entry));
}

export function viewOccupiedDate(
  navigation: NewDayScreenNavigationProps,
  date: EntryDate,
  dirty: boolean,
) {
  if (!dirty) {
    navigation.replace("Day", date);
    return;
  }
  Alert.alert("Entry already exists", "Your draft will stay here while you view the saved entry.", [
    { text: "Choose another date", style: "cancel" },
    { text: "View existing entry", onPress: () => navigation.push("Day", date) },
  ]);
}

export function canSaveEntry(
  journal: Journal,
  date: EntryDate,
  draft: Entry,
  isNew: boolean,
  navigation: NewDayScreenNavigationProps,
) {
  if (!hasEntryText(draft)) {
    Alert.alert("Empty entry", "Write a title or body before saving.");
    return false;
  }
  if (isNew && entryOn(journal, date)) {
    viewOccupiedDate(navigation, date, true);
    return false;
  }
  return true;
}

export function confirmMove(
  journal: Journal,
  from: EntryDate,
  to: EntryDate,
  onConfirm: () => void,
) {
  if (from.year === to.year && from.month === to.month && from.day === to.day) return;
  if (entryOn(journal, to)) {
    Alert.alert("Entry already exists", "Choose an unused date. Neither entry was changed.");
    return;
  }
  Alert.alert("Move entry?", `Move this entry to ${describeDate(to)}?`, [
    { text: "Cancel", style: "cancel" },
    { text: "Move", onPress: onConfirm },
  ]);
}
