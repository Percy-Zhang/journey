import React from "react";
import { useIsFocused } from "@react-navigation/native";
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  requireNativeComponent,
  type ViewProps,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { theme } from "./MyContext";
import { headerButtonStyle } from "./glass";

const NativeAction =
  Platform.OS === "ios"
    ? requireNativeComponent<
        ViewProps & {
          active: boolean;
          glassColor: string;
          label: string;
          symbolName: string;
          onAction: () => void;
          headerLabel?: string;
          headerSymbolName?: string;
          onHeaderAction?: () => void;
          onHeaderActionHidden?: () => void;
          popRequested?: boolean;
        }
      >("JourneyToolbarAction")
    : null;

const styles = StyleSheet.create({
  host: { position: "absolute", width: 0, height: 0 },
  button: {
    position: "absolute",
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.secondary,
  },
  symbol: { color: "#000", fontSize: 30 },
});

export default function ToolbarAction({
  label,
  symbol,
  onPress,
  headerAction,
  onHeaderActionHidden,
  popRequested,
}: {
  label: string;
  symbol: "plus" | "checkmark" | "pencil";
  onPress: () => void;
  headerAction?: { label: string; symbol: string; onPress: () => void };
  onHeaderActionHidden?: () => void;
  popRequested?: boolean;
}) {
  const active = useIsFocused();
  const { bottom, right } = useSafeAreaInsets();

  if (NativeAction) {
    return (
      <NativeAction
        active={active}
        glassColor={headerButtonStyle.tintColor}
        label={label}
        onAction={onPress}
        headerLabel={headerAction?.label}
        headerSymbolName={headerAction?.symbol}
        onHeaderAction={headerAction?.onPress}
        onHeaderActionHidden={onHeaderActionHidden}
        popRequested={popRequested}
        style={styles.host}
        symbolName={symbol}
      />
    );
  }

  return (
    <TouchableOpacity
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.button, { bottom: 25 + bottom, right: 25 + right }]}>
      <Text style={styles.symbol}>{{ plus: "+", checkmark: "✓", pencil: "✎" }[symbol]}</Text>
    </TouchableOpacity>
  );
}
