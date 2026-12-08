import axios from "axios";
import { useEffect, useState } from "react";

type FetchState<T> = {
  url?: string;
  data: T | null;
  loading: boolean;
  error: Error | null;
};

export default function useFetch<T>(url?: string): FetchState<T> {
  const [state, setState] = useState<FetchState<T>>({
    url,
    data: null,
    loading: Boolean(url),
    error: null,
  });

  useEffect(() => {
    let active = true;

    if (!url) {
      setState({ url, data: null, loading: false, error: null });
      return () => { active = false; };
    }

    setState({ url, data: null, loading: true, error: null });
    axios.get<T>(url)
      .then((response) => {
        if (active) setState({ url, data: response.data, loading: false, error: null });
      })
      .catch((requestError: unknown) => {
        if (active) setState({ url, data: null, loading: false, error: requestError as Error });
      });

    return () => { active = false; };
  }, [url]);

  if (state.url !== url) {
    return { url, data: null, loading: Boolean(url), error: null };
  }
  return state;
}
