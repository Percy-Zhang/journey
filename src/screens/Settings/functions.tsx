import { Dispatch, SetStateAction } from "react";
import { Alert } from "react-native";

import * as RNFS from "@dr.pogodin/react-native-fs";
import {
  errorCodes,
  isErrorWithCode,
  keepLocalCopy,
  pick,
  saveDocuments,
  types,
} from "@react-native-documents/picker";

import { SettingsScreenNavigationProps } from "../../types/NativeStackParamsList";

import { encrypt, decrypt, isJournal, writeAsyncStorage } from "../../helpers";

export async function exportJournal(journal: Journal) {
  const fileName = `journal_backup_${Date.now()}.txt`;
  const path = `${RNFS.CachesDirectoryPath}/${fileName}`;
  try {
    await RNFS.writeFile(path, encrypt(JSON.stringify(journal)), "utf8");
    const [result] = await saveDocuments({
      sourceUris: [encodeURI(`file://${path}`)],
      fileName,
      mimeType: "text/plain",
      copy: true,
    });
    if (result.error) throw new Error(result.error);
    Alert.alert("Success", "Journal backup saved.");
  } catch (e) {
    if (!isErrorWithCode(e) || e.code !== errorCodes.OPERATION_CANCELED) {
      Alert.alert("Export failed", String(e));
    }
  } finally {
    await RNFS.unlink(path).catch(() => {});
  }
}

export async function importJournal(
  setJournal: Dispatch<SetStateAction<Journal>>,
  navigation: SettingsScreenNavigationProps,
) {
  let decryptedContent = "";
  try {
    const [file] = await pick({ type: [types.plainText] });
    const [copy] = await keepLocalCopy({
      destination: "cachesDirectory",
      files: [{ uri: file.uri, fileName: `journal_import_${Date.now()}.txt` }],
    });
    if (copy.status === "error") throw new Error(copy.copyError);

    const path = decodeURIComponent(copy.localUri.replace(/^file:\/\//, ""));
    try {
      decryptedContent = decrypt(await RNFS.readFile(path, "utf8"));
    } finally {
      await RNFS.unlink(path).catch(() => {});
    }
  } catch (e) {
    if (!isErrorWithCode(e) || e.code !== errorCodes.OPERATION_CANCELED) {
      Alert.alert("Import failed", String(e));
    }
    return;
  }

  const validJournal: boolean = isJournal(decryptedContent);

  if (validJournal) {
    console.log("isValid");
    const journal = JSON.parse(decryptedContent);

    const onSuccess = async () => {
      setJournal(journal);
      await writeAsyncStorage("journal", JSON.stringify(journal));
      alertSuccess(navigation.popToTop);
    };
    const onConfirm = () => navigation.navigate("VerifyPin", { onSuccess });

    alertAskConfirmation(onConfirm);
  } else {
    Alert.alert("Error", "Wrong or corrupted file.");
  }
}

const alertAskConfirmation = (onConfirm: () => void) => {
  Alert.alert(
    "Confirm",
    "Are you certain you want to overwrite your current journal?",
    [{ text: "Cancel" }, { text: "Yes", onPress: onConfirm }],
    { cancelable: true },
  );
};

const alertSuccess = (onConfirm: () => void) => {
  Alert.alert("Success", "Successfully imported!", [{ text: "Okay", onPress: onConfirm }]);
};
