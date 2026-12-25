import { useNavigation } from "@react-navigation/native";
import React, { useState, useContext, useLayoutEffect } from "react";
import { ScrollView, StyleSheet, TextInput, View } from "react-native";

import { NewDayScreenNavigationProps } from "../../types/NativeStackParamsList";

import { getSavedEntry } from "../../helpers";
import MyContext, { months } from "../../components/MyContext";
import HeaderScreen, { rightAction } from "../../components/HeaderScreen";
import ToolbarAction from "../../components/ToolbarAction";
import { getTodayDateInfo, saveEntry } from "./functions";

const styles = StyleSheet.create({
  textContainer: {
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    paddingVertical: 5,
  },
  body: {
    fontSize: 16,
    lineHeight: 28,
    paddingVertical: 5,
  },
  footer: {
    height: 200,
  },
});

export default function NewDay() {
  const navigation = useNavigation<NewDayScreenNavigationProps>();
  const { journal, setJournal } = useContext(MyContext);

  const savedEntry = getSavedEntry(journal, new Date());
  const { month, date, day } = getTodayDateInfo();

  const [title, setTitle] = useState(savedEntry.title);
  const [body, setBody] = useState(savedEntry.body);
  const [important, setImportant] = useState(savedEntry.important);

  const currentEntry: Entry = { title, body, important };

  const handleSave = () => saveEntry(currentEntry, journal, setJournal, navigation);
  useLayoutEffect(() => {
    navigation.setOptions({
      title: `${day} ${date} ${months[month - 1]}`,
      ...rightAction(
        important ? "Remove from favorites" : "Add to favorites",
        important ? "star.fill" : "star",
        () => setImportant(value => !value),
      ),
    });
  }, [navigation, important, day, date, month]);

  return (
    <HeaderScreen action={<ToolbarAction label="Save" symbol="checkmark" onPress={handleSave} />}>
      <ScrollView
        style={styles.textContainer}
        contentInsetAdjustmentBehavior="automatic"
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled">
        <TextInput
          style={styles.title}
          value={title}
          onChangeText={setTitle}
          placeholder={"Title"}
        />
        <TextInput
          multiline
          style={styles.body}
          value={body}
          onChangeText={setBody}
          placeholder={"Write..."}
        />
        <View style={styles.footer} />
      </ScrollView>
    </HeaderScreen>
  );
}
