import { useNavigation, useRoute } from "@react-navigation/native";
import React, { useContext, useLayoutEffect } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { DayScreenNavigationProps, DayScreenRouteProps } from "../../types/NativeStackParamsList";
import MyContext, { months } from "../../components/MyContext";
import HeaderScreen from "../../components/HeaderScreen";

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

export default function Day() {
  const navigation = useNavigation<DayScreenNavigationProps>();
  const route = useRoute<DayScreenRouteProps>();
  const { day, month, year } = route.params;
  const { journal } = useContext(MyContext);

  const { title, body, important } = journal[year][month][day];

  useLayoutEffect(() => {
    navigation.setOptions({
      title: `${day} ${months[Number(month) - 1]} ${year}${important ? " ★" : ""}`,
    });
  }, [navigation, day, month, year, important]);

  return (
    <HeaderScreen>
      <ScrollView contentInsetAdjustmentBehavior="automatic" style={styles.textContainer}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.body} selectable>
          {body}
        </Text>
        <View style={styles.footer} />
      </ScrollView>
    </HeaderScreen>
  );
}
