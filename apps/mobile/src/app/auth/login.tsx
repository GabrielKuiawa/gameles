import { Ionicons } from "@expo/vector-icons";
import { Href, Link, router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { getApiErrorMessage, useAuth } from "@/context/AuthContext";

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleLogin() {
    if (!email.trim() || !password) {
      setError("Informe seu email e sua senha.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      router.replace("/(tabs)/home");
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-black"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 24 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="w-full max-w-md self-center">
          <View className="mb-10 items-center">
            <View className="mb-5 h-16 w-16 items-center justify-center rounded-2xl bg-green-500/15">
              <Ionicons name="game-controller-outline" size={32} color="#22c55e" />
            </View>
            <Text className="text-3xl font-bold text-white">Gameles</Text>
            <Text className="mt-2 text-center text-zinc-400">Entre para continuar sua jornada gamer.</Text>
          </View>

          <Text className="mb-2 text-sm font-medium text-zinc-300">Email</Text>
          <TextInput
            accessibilityLabel="Email"
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            className="mb-5 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-4 text-white"
            keyboardType="email-address"
            onChangeText={setEmail}
            placeholder="voce@email.com"
            placeholderTextColor="#71717a"
            returnKeyType="next"
            value={email}
          />

          <Text className="mb-2 text-sm font-medium text-zinc-300">Senha</Text>
          <TextInput
            accessibilityLabel="Senha"
            autoComplete="current-password"
            className="mb-3 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-4 text-white"
            onChangeText={setPassword}
            onSubmitEditing={handleLogin}
            placeholder="Sua senha"
            placeholderTextColor="#71717a"
            returnKeyType="done"
            secureTextEntry
            value={password}
          />

          {error ? <Text className="mb-4 text-sm text-red-400">{error}</Text> : null}

          <Pressable
            accessibilityRole="button"
            className="mt-2 min-h-14 items-center justify-center rounded-xl bg-green-500 px-4"
            disabled={submitting}
            onPress={handleLogin}
          >
            {submitting
              ? <ActivityIndicator color="#052e16" />
              : <Text className="font-bold text-black">Entrar</Text>}
          </Pressable>

          <View className="mt-7 flex-row justify-center">
            <Text className="text-zinc-400">Ainda não tem conta? </Text>
            <Link href={"/auth/register" as Href} className="font-semibold text-green-400">Criar conta</Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
