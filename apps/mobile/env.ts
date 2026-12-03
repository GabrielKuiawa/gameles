import { Platform } from "react-native";

const defaultApiUrl = Platform.OS === "android"
  ? "http://10.0.2.2:8080/api"
  : "http://localhost:8080/api";
const configuredApiUrl = process.env.EXPO_PUBLIC_API_URL ?? defaultApiUrl;

export const API_URL = configuredApiUrl.replace(/\/+$/, "");
