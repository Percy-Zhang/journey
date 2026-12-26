import React from "react";
import { Button, Platform, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackNavigationOptions } from "@react-navigation/native-stack";
import { theme } from "./MyContext";
import { headerButtonStyle } from "./glass";

export function backAction(onPress: () => void): NativeStackNavigationOptions {
  return {
    headerBackVisible: false,
    unstable_headerLeftItems: () => [
      {
        ...headerButtonStyle,
        type: "button",
        label: "Back",
        icon: { type: "sfSymbol", name: "chevron.backward" },
        onPress,
      },
    ],
  };
}

export function rightAction(
  label: string,
  symbol: "gearshape" | "star" | "star.fill",
  onPress: () => void,
): NativeStackNavigationOptions {
  if (Platform.OS !== "ios") {
    return {
      headerRight: () => <Button title={label} onPress={onPress} color={theme.primaryDarker} />,
    };
  }

  return {
    unstable_headerRightItems: () => [
      {
        ...headerButtonStyle,
        type: "button",
        label,
        icon: { type: "sfSymbol", name: symbol },
        onPress,
      },
    ],
  };
}

const styles = StyleSheet.create({
  frame: { flex: 1, backgroundColor: theme.primaryDark },
  body: { flex: 1, backgroundColor: theme.primaryLighter },
});

export default function HeaderScreen({
  children,
  color,
  action,
}: React.PropsWithChildren<{ color?: string; action?: React.ReactNode }>) {
  return (
    <SafeAreaView
      edges={color || Platform.OS !== "ios" ? ["left", "right", "bottom"] : ["left", "right"]}
      style={styles.frame}>
      <View style={[styles.body, color && { backgroundColor: color }]}>{children}</View>
      {action}
    </SafeAreaView>
  );
}
