import React, { useContext } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import HeaderScreen from "../../components/HeaderScreen";

import { HomeScreenNavigationProps } from "../../types/NativeStackParamsList";

import ToolbarAction from "../../components/ToolbarAction";
import MyContext from "../../components/MyContext";
import RecentCard from "./RecentCard";
import RandomCard from "./RandomCard";
import YearCard from "./YearCard";

const styles = StyleSheet.create({
  footer: {
    height: 10,
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: "space-evenly",
  },
  emptyText: {
    textAlign: "center",
    fontSize: 20,
  },
});

export default function Home() {
  const { journal } = useContext(MyContext);
  const navigation = useNavigation<HomeScreenNavigationProps>();
  const years = Object.keys(journal);
  const journalEmpty = years.length === 0;

  return (
    <HeaderScreen
      action={
        <ToolbarAction
          label="Add entry"
          symbol="plus"
          onPress={() => navigation.navigate("NewDay")}
        />
      }>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={journalEmpty ? styles.emptyContainer : undefined}>
        {journalEmpty ? (
          <>
            <Text style={styles.emptyText}>Write your first entry</Text>
            <View />
          </>
        ) : (
          <>
            <RecentCard journal={journal} />
            <RandomCard journal={journal} />
            {years.map(year => (
              <YearCard key={year} year={year} journal={journal} />
            ))}
            <View style={styles.footer} />
          </>
        )}
      </ScrollView>
    </HeaderScreen>
  );
}
