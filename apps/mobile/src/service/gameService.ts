import { API_URL } from "../../env";
import { Game } from "@/types/models/Game";
import { useInfiniteFetch } from "@/hooks/useInfiniteFetch";
import useFetch from "@/hooks/useFetch";
import { Screenshots } from "@/types/models/Screenshots";
import { Genre } from "@/types/models/Genres";
import { Platform } from "@/types/models/Platform";

export type GameSearchFilters = {
  genreId?: number;
  platformId?: number;
  ordering?: string;
  metacritic?: string;
};

export const gameService = {
  useGame(id: number) {
    return useFetch<Game>(`${API_URL}/games/${id}`);
  },

  useGameScreenshots(id: number) {
    return useFetch<Screenshots>(
      `${API_URL}/games/${id}/screenshots`
    );
  },

  usePaginatedGamesBy(path: string, id: string, pageSize = 5) {
    const params = new URLSearchParams({ [path]: id, page_size: String(pageSize) });
    const url = `${API_URL}/games?${params.toString()}`;
    return useInfiniteFetch<Game>(url);
  },

  useGamesByDates(startDate: string, endDate: string, pageSize = 10) {
    return useInfiniteFetch<Game>(this.gamesByDatesUrl(startDate, endDate, pageSize));
  },

  useBestGames(limit = 250) {
    return useFetch<{ results: Game[] }>(this.bestGamesUrl(limit));
  },

  usePaginatedBestGames(pageSize = 20) {
    return useInfiniteFetch<Game>(this.bestGamesUrl(pageSize));
  },

  usePaginatedGamesByGenre(genreId: number, pageSize = 20) {
    return useInfiniteFetch<Game>(this.gamesByGenreUrl(genreId, pageSize));
  },

  bestGamesUrl(pageSize = 20) {
    const params = new URLSearchParams({ ordering: "-rating", page_size: String(pageSize) });
    return `${API_URL}/games?${params.toString()}`;
  },

  gamesByGenreUrl(genreId: number, pageSize = 20) {
    const params = new URLSearchParams({ genres: String(genreId), page_size: String(pageSize) });
    return `${API_URL}/games?${params.toString()}`;
  },

  gamesByDatesUrl(startDate: string, endDate: string, pageSize = 10) {
    const params = new URLSearchParams({
      dates: `${startDate},${endDate}`,
      ordering: "-added",
      page_size: String(pageSize),
    });
    return `${API_URL}/games?${params.toString()}`;
  },

  useSearchGames(searchText: string | undefined, filters: GameSearchFilters = {}, pageSize = 20) {
    const params = new URLSearchParams({ page_size: String(pageSize) });
    const normalizedSearch = searchText?.trim();
    if (normalizedSearch) params.set("search", normalizedSearch.toLowerCase());
    if (filters.genreId) params.set("genres", String(filters.genreId));
    if (filters.platformId) params.set("platforms", String(filters.platformId));
    if (filters.ordering) params.set("ordering", filters.ordering);
    if (filters.metacritic) params.set("metacritic", filters.metacritic);

    const hasCriteria = Boolean(normalizedSearch || filters.genreId || filters.platformId
      || filters.ordering || filters.metacritic);
    const url = hasCriteria ? `${API_URL}/games?${params.toString()}` : undefined;
    return useInfiniteFetch<Game>(url);
  },

  useGenres() {
    const url = `${API_URL}/genres?page_size=18`;
    return useFetch<{ results: Genre[] }>(url);
  },

  usePlatforms() {
    return useFetch<{ results: Platform[] }>(`${API_URL}/platforms?page_size=50`);
  },

  useGamesByGenre(genreId: number, pageSize: number = 20) {
    return useFetch<{ results: Game[] }>(
      `${API_URL}/games?${new URLSearchParams({
        genres: String(genreId),
        page_size: String(pageSize),
      }).toString()}`
    );
  },
};
