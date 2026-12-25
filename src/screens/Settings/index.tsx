import React, { useContext } from "react";
import { StyleSheet, View } from "react-native";
import HeaderScreen from "../../components/HeaderScreen";
import { useNavigation } from "@react-navigation/native";

import { SettingsScreenNavigationProps } from "../../types/NativeStackParamsList";

import MyContext, { theme } from "../../components/MyContext";
import SettingsCard from "./SettingsCard";
import { exportJournal, importJournal } from "./functions";

const styles = StyleSheet.create({
  body: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 20,
  },
});

export default function Settings() {
  const { journal, setJournal } = useContext(MyContext);
  const navigation = useNavigation<SettingsScreenNavigationProps>();

  const goToChangePin = () => navigation.navigate("ChangePin");
  const handleExport = () => exportJournal(journal);
  const handleImport = () => importJournal(setJournal, navigation);

  return (
    <HeaderScreen color={theme.primaryDark}>
      <View style={styles.body}>
        <SettingsCard title="Change Pin" body="Security" onPress={goToChangePin} />
        <SettingsCard title="Export" body="to a file" onPress={handleExport} />
        <SettingsCard title="Import" body="from a file" onPress={handleImport} />
      </View>
    </HeaderScreen>
  );
}
