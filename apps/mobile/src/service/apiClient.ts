import axios from "axios";
import { API_URL } from "../../env";

let accessToken: string | null = null;
let unauthorizedHandler: (() => void) | null = null;

export const apiClient = axios.create({ baseURL: API_URL });

apiClient.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)
      && error.response?.status === 401
      && !error.config?.url?.includes("/auth/login")) {
      setAccessToken(null);
      unauthorizedHandler?.();
    }
    return Promise.reject(error);
  },
);

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler;
}
