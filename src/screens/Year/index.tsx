import React, { useContext } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useRoute } from "@react-navigation/native";

import { YearScreenRouteProps } from "../../types/NativeStackParamsList";

import MonthCard from "./MonthCard";
import HeaderScreen from "../../components/HeaderScreen";
import MyContext from "../../components/MyContext";

const styles = StyleSheet.create({
  footer: {
    height: 10,
  },
});

export default function Year() {
  const route = useRoute<YearScreenRouteProps>();
  const year = route.params.year;
  const { journal } = useContext(MyContext);

  return (
    <HeaderScreen>
      <ScrollView contentInsetAdjustmentBehavior="automatic">
        {Object.keys(journal[year] ?? {}).map(month => (
          <MonthCard key={month} month={month} year={year} journal={journal} />
        ))}
        <View style={styles.footer} />
      </ScrollView>
    </HeaderScreen>
  );
}
