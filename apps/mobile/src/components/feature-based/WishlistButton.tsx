import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { getApiErrorMessage } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";
import { Game } from "@/types/models/Game";

export default function WishlistButton({
  game,
  externalGameId = game.id,
}: {
  game: Game;
  externalGameId?: number;
}) {
  const { isWishlisted, isUpdating, toggleGame } = useWishlist();
  const [error, setError] = useState("");
  const saved = isWishlisted(externalGameId);
  const updating = isUpdating(externalGameId);

  async function handlePress() {
    setError("");
    try {
      await toggleGame(game, externalGameId);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    }
  }

  return (
    <View className="mb-5">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={saved ? "Remover dos favoritos" : "Adicionar aos favoritos"}
        className={`min-h-12 flex-row items-center justify-center rounded-xl border ${saved ? "border-green-500 bg-green-500/10" : "border-zinc-700 bg-zinc-900"}`}
        disabled={updating}
        onPress={handlePress}
      >
        {updating
          ? <ActivityIndicator color="#22c55e" />
          : <>
              <Ionicons name={saved ? "heart" : "heart-outline"} size={20} color="#22c55e" />
              <Text className="ml-2 font-semibold text-white">
                {saved ? "Remover dos favoritos" : "Adicionar aos favoritos"}
              </Text>
            </>}
      </Pressable>
      {error ? <Text className="mt-2 text-sm text-red-400">{error}</Text> : null}
    </View>
  );
}
