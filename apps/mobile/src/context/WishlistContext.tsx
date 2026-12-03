import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { apiClient } from "@/service/apiClient";
import { Game } from "@/types/models/Game";
import { useAuth } from "@/context/AuthContext";

export type WishlistGame = {
  id: number;
  externalId: string;
  name: string;
  backgroundImage?: string;
  rating?: number;
  released?: string;
  genres?: { id: number; name: string }[];
};

export type WishlistItem = {
  id: number;
  gameId: number;
  createdAt: string;
  game: WishlistGame;
};

type WishlistContextValue = {
  items: WishlistItem[];
  loading: boolean;
  error: string | null;
  reload: () => void;
  isWishlisted: (externalGameId: number) => boolean;
  isUpdating: (externalGameId: number) => boolean;
  toggleGame: (game: Game, externalGameId?: number) => Promise<void>;
};

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { session, loading: authLoading } = useAuth();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingIds, setPendingIds] = useState<number[]>([]);
  const [reloadVersion, setReloadVersion] = useState(0);

  useEffect(() => {
    let active = true;

    if (authLoading) return () => { active = false; };
    if (!session) {
      setItems([]);
      setError(null);
      setLoading(false);
      return () => { active = false; };
    }

    setLoading(true);
    setError(null);
    apiClient.get<WishlistItem[]>(`/users/${session.userId}/wishlist`)
      .then((response) => {
        if (active) setItems(response.data);
      })
      .catch(() => {
        if (active) setError("Não foi possível carregar sua lista de favoritos.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [session, authLoading, reloadVersion]);

  const reload = useCallback(() => setReloadVersion((version) => version + 1), []);

  const isWishlisted = useCallback((externalGameId: number) =>
    items.some((item) => Number(item.game.externalId) === externalGameId), [items]);

  const isUpdating = useCallback((externalGameId: number) =>
    pendingIds.includes(externalGameId), [pendingIds]);

  const toggleGame = useCallback(async (game: Game, externalGameId = game.id) => {
    if (!session) throw new Error("Entre na sua conta para salvar jogos.");
    if (pendingIds.includes(externalGameId)) return;

    setPendingIds((current) => [...current, externalGameId]);
    try {
      const item = items.find((saved) => Number(saved.game.externalId) === externalGameId);
      if (item) {
        await apiClient.delete(`/users/${session.userId}/wishlist/${externalGameId}`);
        setItems((current) => current.filter((saved) => saved.id !== item.id));
      } else {
        const response = await apiClient.post<WishlistItem>(
          `/users/${session.userId}/wishlist/${externalGameId}`,
        );
        setItems((current) => {
          if (current.some((saved) => saved.id === response.data.id)) return current;
          return [...current, response.data];
        });
      }
      setError(null);
    } finally {
      setPendingIds((current) => current.filter((id) => id !== externalGameId));
    }
  }, [items, pendingIds, session]);

  const value = useMemo<WishlistContextValue>(() => ({
    items,
    loading,
    error,
    reload,
    isWishlisted,
    isUpdating,
    toggleGame,
  }), [items, loading, error, reload, isWishlisted, isUpdating, toggleGame]);

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) throw new Error("useWishlist deve ser usado dentro de WishlistProvider");
  return context;
}
