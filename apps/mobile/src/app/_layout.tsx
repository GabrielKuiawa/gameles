import "@styles/global.css";
import { Href, router, Stack, useSegments } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, StatusBar, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { WishlistProvider } from "@/context/WishlistContext";

export default function RootLayout() {
  return (
    <AuthProvider>
      <WishlistProvider>
        <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: "#000" }}>
          <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
          <RootNavigator />
        </SafeAreaView>
      </WishlistProvider>
    </AuthProvider>
  );
}

function RootNavigator() {
  const { loading, session } = useAuth();
  const segments = useSegments() as string[];
  const inAuthScreens = segments[0] === "auth";

  useEffect(() => {
    if (loading) return;
    if (!session && !inAuthScreens) router.replace("/auth/login" as Href);
    else if (session && inAuthScreens) router.replace("/(tabs)/home");
  }, [loading, session, inAuthScreens]);

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-black">
        <ActivityIndicator color="#22c55e" size="large" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="auth/login" />
      <Stack.Screen name="auth/register" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="GameDetails/[id]" />
      <Stack.Screen name="GameList/index" />
      <Stack.Screen name="GameDetails/ReviewDetails/[id]" />
      <Stack.Screen name="GameDetails/DescriptionDetails/[id]" />
    </Stack>
  );
}
