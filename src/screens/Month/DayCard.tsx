import React from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { useNavigation } from "@react-navigation/native";

import { DayScreenNavigationProps } from "../../types/NativeStackParamsList";

import { months, theme } from "../../components/MyContext";
import { shortWeekday } from "../../helpers";

const styles = StyleSheet.create({
  dayContainer: {
    marginHorizontal: 20,
    marginTop: 20,
    padding: 10,
    borderRadius: 15,
    borderWidth: 1,
    backgroundColor: theme.secondary,
    elevation: 5,
  },
  dayText: {
    fontSize: 20,
    fontWeight: "bold",
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
  },
});

interface DayCardProps {
  day: string;
  month: string;
  year: string;
  journal: Journal;
}

export default function DayCard({ day, month, year, journal }: DayCardProps) {
  const navigation = useNavigation<DayScreenNavigationProps>();

  const onPress = () => navigation.navigate("Day", { day, month, year });

  const { title, body, important } = journal[year][month][day];
  const shortMonth = months[parseInt(month, 10) - 1].slice(0, 3);
  const dayOfWeek = shortWeekday({ year, month, day });
  const importantColor = important ? { backgroundColor: theme.primaryDark } : {};

  return (
    <TouchableOpacity key={day} onPress={onPress} style={[styles.dayContainer, importantColor]}>
      <Text style={styles.dayText}>
        {shortMonth} {day} {dayOfWeek} {important && `\u2605`}
      </Text>
      <Text style={styles.title}>{title || "Untitled draft"}</Text>
      <Text numberOfLines={3}>{body}</Text>
    </TouchableOpacity>
  );
}
