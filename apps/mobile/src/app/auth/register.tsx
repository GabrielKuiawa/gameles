import { Feather } from "@expo/vector-icons";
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

export default function RegisterScreen() {
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleRegister() {
    if (!name.trim() || !email.trim() || !password) {
      setError("Preencha nome, email e senha.");
      return;
    }
    if (password.length < 8) {
      setError("A senha precisa ter pelo menos 8 caracteres.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      await register(name.trim(), email.trim(), password);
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
          <Pressable className="mb-8 self-start" onPress={() => router.back()}>
            <Feather name="arrow-left" size={24} color="white" />
          </Pressable>

          <Text className="text-3xl font-bold text-white">Crie sua conta</Text>
          <Text className="mb-8 mt-2 text-zinc-400">Salve seus jogos e acompanhe sua coleção.</Text>

          <Text className="mb-2 text-sm font-medium text-zinc-300">Nome</Text>
          <TextInput
            accessibilityLabel="Nome"
            autoComplete="name"
            className="mb-5 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-4 text-white"
            onChangeText={setName}
            placeholder="Seu nome"
            placeholderTextColor="#71717a"
            returnKeyType="next"
            value={name}
          />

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
            autoComplete="new-password"
            className="mb-3 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-4 text-white"
            onChangeText={setPassword}
            onSubmitEditing={handleRegister}
            placeholder="Mínimo de 8 caracteres"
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
            onPress={handleRegister}
          >
            {submitting
              ? <ActivityIndicator color="#052e16" />
              : <Text className="font-bold text-black">Criar conta</Text>}
          </Pressable>

          <View className="mt-7 flex-row justify-center">
            <Text className="text-zinc-400">Já tem uma conta? </Text>
            <Link href={"/auth/login" as Href} className="font-semibold text-green-400">Entrar</Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
