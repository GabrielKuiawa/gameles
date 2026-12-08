import { Feather } from "@expo/vector-icons";
import { Href, router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useAuth } from "@/context/AuthContext";

export default function Profile() {
  const { session, logout } = useAuth();

  async function handleLogout() {
    await logout();
    router.replace("/auth/login" as Href);
  }

  return (
    <View className="flex-1 bg-black px-6 pt-12">
      <Text className="mb-8 text-3xl font-bold text-white">Perfil</Text>

      <View className="mb-8 flex-row items-center rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
        <View className="mr-4 h-14 w-14 items-center justify-center rounded-full bg-green-500/15">
          <Feather name="user" size={26} color="#22c55e" />
        </View>
        <View className="flex-1">
          <Text className="text-base font-semibold text-white">Conta Gameles</Text>
          <Text className="mt-1 text-sm text-zinc-400">{session?.email}</Text>
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        className="min-h-14 flex-row items-center justify-center rounded-xl border border-zinc-700"
        onPress={handleLogout}
      >
        <Feather name="log-out" size={18} color="#f87171" />
        <Text className="ml-2 font-semibold text-red-400">Sair da conta</Text>
      </Pressable>
    </View>
  );
}
