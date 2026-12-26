import { useRoute } from "@react-navigation/native";
import React, { useContext } from "react";
import { StyleSheet, View, ScrollView } from "react-native";

import { MonthScreenRouteProps } from "../../types/NativeStackParamsList";

import MyContext from "../../components/MyContext";
import DayCard from "./DayCard";
import HeaderScreen from "../../components/HeaderScreen";

const styles = StyleSheet.create({
  footer: {
    height: 200,
  },
});

export default function Month() {
  const route = useRoute<MonthScreenRouteProps>();
  const { month, year } = route.params;
  const { journal } = useContext(MyContext);

  return (
    <HeaderScreen>
      <ScrollView contentInsetAdjustmentBehavior="automatic">
        {Object.keys(journal[year]?.[month] ?? {}).map(day => (
          <DayCard key={day} day={day} month={month} year={year} journal={journal} />
        ))}
        <View style={styles.footer} />
      </ScrollView>
    </HeaderScreen>
  );
}
