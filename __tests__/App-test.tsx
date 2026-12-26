import {
  decrypt,
  encrypt,
  isJournal,
  readAsyncStorage,
  writeAsyncStorage,
  toEntryDate,
  toLocalDate,
} from "../src/helpers";
import { hasEntryText, moveEntry, saveEntry } from "../src/screens/NewDay/functions";

jest.mock("@react-native-async-storage/async-storage", () => {
  const values = new Map<string, string>();
  return {
    getItem: async (key: string) => values.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      values.set(key, value);
    },
  };
});

it("keeps the existing backup format", () => {
  const journal = JSON.stringify({
    2022: { 9: { 30: { title: "Journey", body: "Hello", important: true } } },
  });
  const backup = encrypt(journal);
  expect(decrypt(backup)).toBe(journal);
  expect(isJournal(decrypt(backup))).toBe(true);
  expect(encrypt("Journey")).toBe("Gpqwegs");
});

it("keeps the existing journal and PIN storage format", async () => {
  await writeAsyncStorage("pin", "123456");
  expect(await readAsyncStorage("pin")).toBe("123456");
  const journal = JSON.stringify({ 2022: { 9: { 30: { body: "a".repeat(500001) } } } });
  await writeAsyncStorage("journal", journal);
  expect(await readAsyncStorage("journal")).toBe(journal);
});

it("saves a body-only entry on the selected local date without changing other entries", async () => {
  const selected = { year: "2024", month: "2", day: "29" };
  const previous = { title: "Already saved", body: "Keep this", important: true };
  const draft = { title: "", body: "A quick note", important: false };
  const journal = { 2024: { 2: { 28: previous } } };

  const updated = await saveEntry(journal, toEntryDate(toLocalDate(selected)), draft);

  expect(updated).toEqual({ 2024: { 2: { 28: previous, 29: draft } } });
  expect(journal).toEqual({ 2024: { 2: { 28: previous } } });
  expect(JSON.parse((await readAsyncStorage("journal"))!)).toEqual(updated);
});

it("does not count whitespace or a favorite as entry text", () => {
  expect(hasEntryText({ title: " ", body: "\n", important: true })).toBe(false);
  expect(hasEntryText({ title: "A title", body: "", important: false })).toBe(true);
});

it("moves a saved entry to an unused date without leaving empty dates or overwriting entries", async () => {
  const from = { year: "2024", month: "2", day: "29" };
  const to = { year: "2025", month: "1", day: "1" };
  const entry = { title: "Move me", body: "", important: true };
  const other = { title: "Keep me", body: "", important: false };
  const journal = { 2024: { 2: { 29: entry } }, 2025: { 1: { 2: other } } };
  const updated = await moveEntry(journal, from, to);

  expect(updated).toEqual({ 2025: { 1: { 1: entry, 2: other } } });
  expect(journal[2024][2][29]).toBe(entry);
  expect(await moveEntry(journal, from, { ...to, day: "2" })).toBeUndefined();
  expect(JSON.parse((await readAsyncStorage("journal"))!)).toEqual(updated);
});
