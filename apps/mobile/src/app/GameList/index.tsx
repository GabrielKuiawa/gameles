import { ActivityIndicator, FlatList, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { gameService } from "@/service/gameService";
import { Game } from "@/types/models/Game";
import { useInfiniteFetch } from "@/hooks/useInfiniteFetch";
import GameCard from "@/components/feature-based/GameCard";
import { useSafeNavigation } from "@/hooks/useSafeNavigation";
import LoadingScreen from "@/components/shared/LoadingScreen";

export default function GameList() {
  const { title, service, genreId, url } = useLocalSearchParams<{
    title: string;
    service: "best" | "genre" | "new" | string;
    genreId?: string;
    url?: string;
  }>();
  const navigateTo = useSafeNavigation();
  const initialUrl = service === "best"
    ? gameService.bestGamesUrl(20)
    : service === "genre" && genreId
      ? gameService.gamesByGenreUrl(Number(genreId), 20)
      : url;
  const { data, loading, loadingMore, error, loadMore } = useInfiniteFetch<Game>(initialUrl);

  if (loading) return <LoadingScreen />;

  return (
    <View className="flex-1 bg-black p-4">
      <Text className="mb-4 text-xl font-bold text-white">{title}</Text>
      {error ? <Text className="mb-4 text-red-400">Não foi possível carregar os jogos.</Text> : null}
      <FlatList
        data={data}
        keyExtractor={(item) => item.id.toString()}
        ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={loadingMore
          ? <View className="h-16 items-center justify-center"><ActivityIndicator color="#22c55e" /></View>
          : <View className="h-20" />}
        ListEmptyComponent={!error
          ? <Text className="mt-8 text-center text-zinc-400">Nenhum jogo encontrado.</Text>
          : null}
        renderItem={({ item }) => (
          <GameCard
            isCard={false}
            item={item}
            onPress={() => navigateTo({
              pathname: "/GameDetails/[id]",
              params: { id: item.id },
            })}
          />
        )}
      />
    </View>
  );
}
