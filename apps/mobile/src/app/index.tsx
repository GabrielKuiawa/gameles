import { Href, Redirect } from "expo-router";
import { useAuth } from "@/context/AuthContext";

export default function Index() {
  const { session, loading } = useAuth();
  if (loading) return null;
  return <Redirect href={(session ? "/(tabs)/home" : "/auth/login") as Href} />;
}
