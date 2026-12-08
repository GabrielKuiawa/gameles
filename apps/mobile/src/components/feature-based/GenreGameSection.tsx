import { useMemo } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { gameService } from "@/service/gameService";
import { Game } from "@/types/models/Game";
import { chunkArray } from "@/utils/utils";
import GameSectionList from "@/components/feature-based/GameSectionList";

export default function GenreGameSection({
  genreId,
  title,
  onPressGame,
  onPressHeader,
}: {
  genreId: number;
  title: string;
  onPressGame: (game: Game) => void;
  onPressHeader: () => void;
}) {
  const { data: games, loading, loadingMore, error, loadMore } =
    gameService.usePaginatedGamesByGenre(genreId, 15);
  const chunks = useMemo(() => chunkArray(games, 3), [games]);

  if (loading) {
    return (
      <View className="mt-8 h-28 items-center justify-center">
        <ActivityIndicator color="#22c55e" />
        <Text className="mt-2 text-sm text-zinc-500">Carregando {title.toLowerCase()}...</Text>
      </View>
    );
  }

  if (error || games.length === 0) return null;

  return (
    <GameSectionList
      title={title}
      data={chunks}
      isCard={false}
      onPressCard={onPressGame}
      onPressHeader={onPressHeader}
      loadMore={loadMore}
      loadingMore={loadingMore}
    />
  );
}
