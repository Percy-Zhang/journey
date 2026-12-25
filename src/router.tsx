import React from "react";
import { Platform } from "react-native";
import {
  createNativeStackNavigator,
  type NativeStackNavigationOptions,
} from "@react-navigation/native-stack";

import { theme, months } from "./components/MyContext";
import { headerButtonStyle, supportsGlass } from "./components/glass";
import { rightAction } from "./components/HeaderScreen";
import { NativeStackParamsList } from "./types/NativeStackParamsList";

import Pin from "./screens/Pin";
import Home from "./screens/Home";
import Year from "./screens/Year";
import Month from "./screens/Month";
import Day from "./screens/Day";
import NewDay from "./screens/NewDay";
import Settings from "./screens/Settings";
import ChangePin from "./screens/ChangePin";
import VerifyPin from "./screens/VerifyPin";

const Stack = createNativeStackNavigator<NativeStackParamsList>();
const header: NativeStackNavigationOptions = {
  headerStyle: { backgroundColor: theme.primaryDark },
  headerTintColor: theme.primaryDarker,
  headerShadowVisible: false,
  headerBackButtonDisplayMode: "minimal",
  statusBarStyle: "dark",
};

const journalHeader =
  Platform.OS === "ios"
    ? { headerTransparent: true, headerStyle: { backgroundColor: "transparent" } }
    : {};

function screenOptions({
  navigation,
  route,
}: {
  navigation: { goBack: () => void };
  route: { name: string };
}): NativeStackNavigationOptions {
  if (!supportsGlass || route.name === "Home" || route.name === "Pin") return header;
  return {
    ...header,
    headerBackVisible: false,
    unstable_headerLeftItems: () => [
      {
        ...headerButtonStyle,
        type: "button",
        label: "Back",
        icon: { type: "sfSymbol", name: "chevron.backward" },
        onPress: navigation.goBack,
      },
    ],
  };
}

export default function App() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="Pin" component={Pin} options={{ headerShown: false }} />
      <Stack.Group screenOptions={journalHeader}>
        <Stack.Screen
          name="Home"
          component={Home}
          options={({ navigation }) => ({
            title: "Journey",
            headerBackVisible: false,
            ...rightAction("Settings", "gearshape", () => navigation.navigate("Settings")),
          })}
        />
        <Stack.Screen
          name="Year"
          component={Year}
          options={({ route }) => ({ title: route.params.year })}
        />
        <Stack.Screen
          name="Month"
          component={Month}
          options={({ route: { params } }) => ({
            title: `${months[Number(params.month) - 1]} ${params.year}`,
          })}
        />
        <Stack.Screen name="Day" component={Day} />
        <Stack.Screen name="NewDay" component={NewDay} />
      </Stack.Group>
      <Stack.Screen name="Settings" component={Settings} />
      <Stack.Screen name="ChangePin" component={ChangePin} options={{ title: "Change PIN" }} />
      <Stack.Screen name="VerifyPin" component={VerifyPin} options={{ title: "Verify PIN" }} />
    </Stack.Navigator>
  );
}
