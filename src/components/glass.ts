import { Platform } from "react-native";
import { theme } from "./MyContext";

export const supportsGlass = Platform.OS === "ios" && parseInt(String(Platform.Version), 10) >= 26;
export const headerButtonStyle = supportsGlass
  ? { variant: "prominent" as const, tintColor: theme.secondary }
  : { tintColor: theme.primaryDarker };
