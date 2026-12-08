import * as SecureStore from "expo-secure-store";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Platform } from "react-native";
import { apiClient, setAccessToken, setUnauthorizedHandler } from "@/service/apiClient";

type AuthSession = {
  accessToken: string;
  userId: number;
  email: string;
  expiresAt: number;
};

type AuthContextValue = {
  session: AuthSession | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const STORAGE_KEY = "gameles.auth.session";
const AuthContext = createContext<AuthContextValue | null>(null);

async function readSession() {
  const value = Platform.OS === "web"
    ? typeof localStorage === "undefined"
      ? null
      : localStorage.getItem(STORAGE_KEY)
    : await SecureStore.getItemAsync(STORAGE_KEY);

  if (!value) return null;

  try {
    return JSON.parse(value) as AuthSession;
  } catch {
    return null;
  }
}

async function saveSession(session: AuthSession) {
  const value = JSON.stringify(session);
  if (Platform.OS === "web") {
    if (typeof localStorage !== "undefined") localStorage.setItem(STORAGE_KEY, value);
    return;
  }
  await SecureStore.setItemAsync(STORAGE_KEY, value);
}

async function clearSession() {
  if (Platform.OS === "web") {
    if (typeof localStorage !== "undefined") localStorage.removeItem(STORAGE_KEY);
    return;
  }
  await SecureStore.deleteItemAsync(STORAGE_KEY);
}

function toAuthSession(response: {
  accessToken: string;
  userId: number;
  email: string;
  expiresIn: number;
}): AuthSession {
  return {
    accessToken: response.accessToken,
    userId: response.userId,
    email: response.email,
    expiresAt: Date.now() + response.expiresIn * 1000,
  };
}

export function getApiErrorMessage(error: unknown) {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = (error as {
      response?: { status?: number; data?: { detail?: string; message?: string } };
    }).response;
    const message = response?.data?.detail ?? response?.data?.message;
    if (response?.status === 401 && !message) return "Sua sessão expirou. Entre novamente.";
    if (message === "Invalid email or password") return "Email ou senha inválidos.";
    if (message) return message;
  }
  return "Não foi possível conectar à API. Confira o endereço e tente novamente.";
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    readSession()
      .then((storedSession) => {
        if (!active) return;
        if (storedSession?.accessToken && storedSession.userId && storedSession.email
          && storedSession.expiresAt > Date.now()) {
          setSession(storedSession);
          setAccessToken(storedSession.accessToken);
        } else {
          if (storedSession) void clearSession();
          setAccessToken(null);
        }
      })
      .catch(() => setAccessToken(null))
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const acceptLogin = useCallback(async (email: string, password: string) => {
    const response = await apiClient.post("/auth/login", { email, password });
    const nextSession = toAuthSession(response.data);
    await saveSession(nextSession);
    setAccessToken(nextSession.accessToken);
    setSession(nextSession);
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    await apiClient.post("/users", { name, email, password });
    await acceptLogin(email, password);
  }, [acceptLogin]);

  const logout = useCallback(async () => {
    setSession(null);
    setAccessToken(null);
    await clearSession();
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      void logout().catch(() => undefined);
    });
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  useEffect(() => {
    if (!session) return;
    const millisecondsUntilExpiry = session.expiresAt - Date.now();
    if (millisecondsUntilExpiry <= 0) {
      void logout().catch(() => undefined);
      return;
    }
    const timeout = setTimeout(() => {
      void logout().catch(() => undefined);
    }, millisecondsUntilExpiry);
    return () => clearTimeout(timeout);
  }, [session, logout]);

  const value = useMemo<AuthContextValue>(() => ({
    session,
    loading,
    login: acceptLogin,
    register,
    logout,
  }), [session, loading, acceptLogin, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth deve ser usado dentro de AuthProvider");
  return context;
}
