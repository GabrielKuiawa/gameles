import { Feather, Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Image, Pressable, Text, View } from "react-native";
import { WishlistItem } from "@/context/WishlistContext";

export default function WishlistCard({
  item,
  onPress,
  onRemove,
  removing = false,
}: {
  item: WishlistItem;
  onPress: () => void;
  onRemove: () => void;
  removing?: boolean;
}) {
  const game = item.game;

  return (
    <View className="mb-4 flex-row overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
      <Pressable className="flex-1 flex-row items-center p-3" onPress={onPress}>
        {game.backgroundImage
          ? <Image source={{ uri: game.backgroundImage }} className="h-20 w-20 rounded-xl" resizeMode="cover" />
          : <View className="h-20 w-20 items-center justify-center rounded-xl bg-zinc-800">
              <Ionicons name="game-controller-outline" size={28} color="#a1a1aa" />
            </View>}
        <View className="ml-3 flex-1">
          <Text className="font-semibold text-white" numberOfLines={2}>{game.name}</Text>
          <Text className="mt-1 text-xs text-zinc-400" numberOfLines={1}>
            {game.genres?.map((genre) => genre.name).join(" · ") || "Jogo"}
          </Text>
          {game.rating != null
            ? <View className="mt-2 flex-row items-center">
                <Ionicons name="star" size={13} color="#22c55e" />
                <Text className="ml-1 text-xs font-semibold text-zinc-300">{game.rating.toFixed(1)}</Text>
              </View>
            : null}
        </View>
        <Feather name="chevron-right" size={20} color="#71717a" />
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Remover ${game.name} dos favoritos`}
        className="w-12 items-center justify-center border-l border-zinc-800"
        disabled={removing}
        onPress={onRemove}
      >
        {removing
          ? <ActivityIndicator color="#f87171" size="small" />
          : <Ionicons name="heart" size={20} color="#f87171" />}
      </Pressable>
    </View>
  );
}
