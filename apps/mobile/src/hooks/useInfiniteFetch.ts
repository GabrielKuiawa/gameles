import axios from "axios";
import { useCallback, useEffect, useRef, useState } from "react";
import { PaginatedResponse } from "@/types/models/PaginatedResponse";

type FetchState<T> = {
  requestKey: string;
  data: T[];
  next: string | null;
  loading: boolean;
  loadingMore: boolean;
  error: Error | null;
};

function appendUnique<T>(current: T[], incoming: T[]) {
  const ids = new Set(current.map((item) => (item as { id?: number | string }).id));
  return [...current, ...incoming.filter((item) => {
    const id = (item as { id?: number | string }).id;
    if (id === undefined) return true;
    if (ids.has(id)) return false;
    ids.add(id);
    return true;
  })];
}

export function useInfiniteFetch<T>(initialUrl?: string) {
  const requestKey = initialUrl ?? "";
  const [state, setState] = useState<FetchState<T>>({
    requestKey,
    data: [],
    next: null,
    loading: Boolean(initialUrl),
    loadingMore: false,
    error: null,
  });
  const generation = useRef(0);
  const pageRequestInFlight = useRef(false);
  const isCurrent = state.requestKey === requestKey;

  useEffect(() => {
    const currentGeneration = ++generation.current;
    let active = true;
    pageRequestInFlight.current = false;
    setState({
      requestKey,
      data: [],
      next: null,
      loading: Boolean(initialUrl),
      loadingMore: false,
      error: null,
    });

    if (!initialUrl) {
      return () => { active = false; };
    }

    axios.get<PaginatedResponse<T>>(initialUrl)
      .then((response) => {
        if (!active || generation.current !== currentGeneration) return;
        setState({
          requestKey,
          data: response.data.results ?? [],
          next: response.data.next ?? null,
          loading: false,
          loadingMore: false,
          error: null,
        });
      })
      .catch((requestError: unknown) => {
        if (!active || generation.current !== currentGeneration) return;
        setState({
          requestKey,
          data: [],
          next: null,
          loading: false,
          loadingMore: false,
          error: requestError as Error,
        });
      });

    return () => { active = false; };
  }, [initialUrl, requestKey]);

  const loadMore = useCallback(async () => {
    if (!isCurrent || state.loading || state.loadingMore || !state.next
      || pageRequestInFlight.current) return;

    const nextUrl = state.next;
    const currentGeneration = generation.current;
    pageRequestInFlight.current = true;
    setState((current) => current.requestKey === requestKey
      ? { ...current, loadingMore: true, error: null }
      : current);

    try {
      const response = await axios.get<PaginatedResponse<T>>(nextUrl);
      if (generation.current !== currentGeneration) return;
      setState((current) => current.requestKey === requestKey
        ? {
            ...current,
            data: appendUnique(current.data, response.data.results ?? []),
            next: response.data.next ?? null,
            loadingMore: false,
            error: null,
          }
        : current);
    } catch (requestError) {
      if (generation.current !== currentGeneration) return;
      setState((current) => current.requestKey === requestKey
        ? { ...current, loadingMore: false, error: requestError as Error }
        : current);
    } finally {
      if (generation.current === currentGeneration) pageRequestInFlight.current = false;
    }
  }, [isCurrent, requestKey, state.loading, state.loadingMore, state.next]);

  return {
    data: isCurrent ? state.data : [],
    loading: !isCurrent || state.loading,
    loadingMore: isCurrent && state.loadingMore,
    hasMore: isCurrent && Boolean(state.next),
    error: isCurrent ? state.error : null,
    loadMore,
  };
}
