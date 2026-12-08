import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import WishlistCard from "@/components/feature-based/WishlistCard";
import { getApiErrorMessage } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";

export default function Favorites() {
  const { items, loading, error, reload, isUpdating, toggleGame } = useWishlist();
  const [removeError, setRemoveError] = useState("");

  async function removeGame(externalGameId: number, name: string) {
    setRemoveError("");
    try {
      await toggleGame({ id: externalGameId, name });
    } catch (requestError) {
      setRemoveError(getApiErrorMessage(requestError));
    }
  }

  return (
    <View className="flex-1 bg-black px-5 pt-12">
      <Text className="mb-2 text-3xl font-bold text-white">Favoritos</Text>
      <Text className="mb-6 text-sm text-zinc-400">Sua lista de jogos para jogar depois.</Text>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#22c55e" size="large" />
        </View>
      ) : error ? (
        <View className="mt-8 items-center rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <Feather name="alert-circle" size={28} color="#f87171" />
          <Text className="mt-3 text-center text-zinc-300">{error}</Text>
          <Pressable className="mt-4 rounded-lg bg-zinc-800 px-4 py-3" onPress={reload}>
            <Text className="font-semibold text-white">Tentar novamente</Text>
          </Pressable>
        </View>
      ) : items.length === 0 ? (
        <View className="mt-8 items-center rounded-2xl border border-zinc-800 bg-zinc-900 p-7">
          <Feather name="heart" size={30} color="#71717a" />
          <Text className="mt-4 text-lg font-semibold text-white">Sua lista está vazia</Text>
          <Text className="mt-2 text-center text-sm leading-5 text-zinc-400">
            Abra um jogo e toque em “Adicionar aos favoritos” para guardá-lo aqui.
          </Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
          {removeError ? <Text className="mb-3 text-sm text-red-400">{removeError}</Text> : null}
          {items.map((item) => (
            <WishlistCard
              key={item.id}
              item={item}
              onPress={() => router.push({
                pathname: "/GameDetails/[id]",
                params: { id: item.game.externalId },
              })}
              removing={isUpdating(Number(item.game.externalId))}
              onRemove={() => removeGame(Number(item.game.externalId), item.game.name)}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}
