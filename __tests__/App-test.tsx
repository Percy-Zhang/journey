import { decrypt, encrypt, isJournal, readAsyncStorage, writeAsyncStorage } from "../src/helpers";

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
