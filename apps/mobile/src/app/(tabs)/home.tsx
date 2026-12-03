import { Game } from "@/types/models/Game";
import { View, ScrollView } from "react-native";
import { chunkArray } from "@/utils/utils";
import { gameService } from "@/service/gameService";
import { useSafeNavigation } from "@/hooks/useSafeNavigation";
import LinearGradientTabs from "@/components/shared/LinearGradientTabs";
import HorizontalInfiniteList from "@/components/shared/HorizontalInfiniteList";
import GameCard from "@/components/feature-based/GameCard";
import GameSectionList from "@/components/feature-based/GameSectionList";
import LoadingWrapper from "@/components/shared/LoadingWrapper";
import GenreGameSection from "@/components/feature-based/GenreGameSection";

const HOME_GENRES = [
  { slug: "role-playing-games-rpg", title: "RPGs" },
  { slug: "action", title: "Jogos de ação" },
  { slug: "indie", title: "Jogos indie" },
  { slug: "adventure", title: "Aventura" },
];

function formatDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function Home() {
  const dateTo = new Date();
  const dateFrom = new Date(dateTo);
  dateFrom.setMonth(dateFrom.getMonth() - 3);
  const {
    data: recentGames,
    loading: loadingRecentGames,
    loadingMore: loadingMoreRecentGames,
    loadMore: loadMoreRecentGames,
  } = gameService.useGamesByDates(formatDate(dateFrom), formatDate(dateTo));
  const {
    data: topRatedGames,
    loading: loadingTopRatedGames,
    loadingMore: loadingMoreTopRatedGames,
    loadMore: loadMoreTopRatedGames,
  } = gameService.usePaginatedBestGames(15);
  const { data: genres } = gameService.useGenres();
  const topRatedChunks = chunkArray(topRatedGames, 3);
  const navigateTo = useSafeNavigation();

  const openGame = (game: Game) => navigateTo({
    pathname: "/GameDetails/[id]",
    params: { id: game.id },
  });

  return (
    <View className="bg-black ps-5 h-full">
      <ScrollView showsVerticalScrollIndicator={false}>
        <LoadingWrapper loading={loadingRecentGames}>
          <HorizontalInfiniteList<Game>
            data={recentGames}
            loadMore={loadMoreRecentGames}
            loadingMore={loadingMoreRecentGames}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <GameCard
                item={item}
                isCard={true}
                key={item.id}
                onPress={() => openGame(item)}
              />
            )}
          />
        </LoadingWrapper>

        <LoadingWrapper loading={loadingTopRatedGames}>
          <GameSectionList
            title="Mais bem avaliados"
            data={topRatedChunks}
            isCard={false}
            onPressCard={openGame}
            loadMore={loadMoreTopRatedGames}
            loadingMore={loadingMoreTopRatedGames}
            onPressHeader={() => navigateTo({
              pathname: "/GameList",
              params: { title: "Mais bem avaliados", service: "best" },
            })}
          />
        </LoadingWrapper>

        {HOME_GENRES.map(({ slug, title }) => {
          const genre = genres?.results.find((item) => item.slug === slug);
          if (!genre) return null;

          return (
            <GenreGameSection
              key={slug}
              genreId={genre.id}
              title={title}
              onPressGame={openGame}
              onPressHeader={() => navigateTo({
                pathname: "/GameList",
                params: { title, service: "genre", genreId: genre.id },
              })}
            />
          );
        })}

        <View className="h-28" />
      </ScrollView>

      <LinearGradientTabs />
    </View>
  );
}
