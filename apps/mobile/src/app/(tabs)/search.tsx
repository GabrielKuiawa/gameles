import { View, FlatList, ActivityIndicator, Text } from "react-native";
import { useState } from "react";
import { useSafeNavigation } from "@/hooks/useSafeNavigation";
import { gameService } from "@/service/gameService";
import SearchBar from "@/components/shared/SearchBar";
import LinearGradientTabs from "@/components/shared/LinearGradientTabs";
import GameCard from "@/components/feature-based/GameCard";
import SectionGenre from "@/components/feature-based/SectionGenre";
import SearchFilters from "@/components/feature-based/SearchFilters";

export default function Search() {
  const [searchText, setSearchText] = useState("");
  const [genreId, setGenreId] = useState<number | null>(null);
  const [platformId, setPlatformId] = useState<number | null>(null);
  const [ordering, setOrdering] = useState("");
  const [metacritic, setMetacritic] = useState("");
  const { data, loading, loadingMore, error, loadMore } = gameService.useSearchGames(searchText, {
    genreId: genreId ?? undefined,
    platformId: platformId ?? undefined,
    ordering,
    metacritic,
  });
  const { data: genreResponse } = gameService.useGenres();
  const { data: platformResponse } = gameService.usePlatforms();
  const hasCatalogCriteria = Boolean(searchText.trim() || genreId || platformId || ordering || metacritic);

  const navigateTo = useSafeNavigation();

  return (
    <View className="flex-1 bg-black">
      <View className="flex-1 px-5">
        <SearchBar placeholder="Buscar por jogos" onChange={setSearchText} />
        <SearchFilters
          genres={genreResponse?.results ?? []}
          platforms={platformResponse?.results ?? []}
          genreId={genreId}
          platformId={platformId}
          ordering={ordering}
          metacritic={metacritic}
          onGenreChange={setGenreId}
          onPlatformChange={setPlatformId}
          onOrderingChange={setOrdering}
          onMetacriticChange={setMetacritic}
          onClear={() => {
            setGenreId(null);
            setPlatformId(null);
            setOrdering("");
            setMetacritic("");
          }}
        />

        {hasCatalogCriteria && (
          <>
            {loading && (
              <View className="flex-1 justify-center items-center bg-black">
                <ActivityIndicator size="large" color="#fff" />
              </View>
            )}

            {!loading && (
              <FlatList
                data={data}
                onEndReached={loadMore}
                onEndReachedThreshold={0.5}
                keyExtractor={(item) => item.id.toString()}
                ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
                ListFooterComponent={loadingMore
                  ? <View className="h-16 items-center justify-center"><ActivityIndicator color="#22c55e" /></View>
                  : <View className="h-20" />}
                ListEmptyComponent={!error
                  ? <Text className="mt-8 text-center text-zinc-400">Nenhum jogo encontrado com esses filtros.</Text>
                  : null}
                renderItem={({ item }) => (
                  <GameCard
                    key={item.id}
                    isCard={false}
                    item={item}
                    onPress={() => {
                      navigateTo({
                        pathname: "/GameDetails/[id]",
                        params: { id: item.id },
                      });
                    }}
                  />
                )}
              />
            )}
            {error && !loading ? (
              <Text className="mt-8 text-center text-red-400">Não foi possível buscar os jogos.</Text>
            ) : null}
          </>
        )}

        {!hasCatalogCriteria && <SectionGenre genres={genreResponse?.results} />}
      </View>
      <LinearGradientTabs />
    </View>
  );
}
