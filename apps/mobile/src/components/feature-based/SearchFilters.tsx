import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Genre } from "@/types/models/Genres";
import { Platform } from "@/types/models/Platform";

const SORT_OPTIONS = [
  { label: "Relevância", value: "" },
  { label: "Popularidade", value: "-added" },
  { label: "Melhor nota", value: "-rating" },
  { label: "Lançamentos", value: "-released" },
  { label: "Metacritic", value: "-metacritic" },
];

const METACRITIC_OPTIONS = [
  { label: "Qualquer nota", value: "" },
  { label: "70+", value: "70,100" },
  { label: "80+", value: "80,100" },
  { label: "90+", value: "90,100" },
];

type SearchFiltersProps = {
  genres: Genre[];
  platforms: Platform[];
  genreId: number | null;
  platformId: number | null;
  ordering: string;
  metacritic: string;
  onGenreChange: (value: number | null) => void;
  onPlatformChange: (value: number | null) => void;
  onOrderingChange: (value: string) => void;
  onMetacriticChange: (value: string) => void;
  onClear: () => void;
};

function FilterChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      className={`mr-2 rounded-full border px-3 py-2 ${selected ? "border-green-500 bg-green-500/15" : "border-zinc-700 bg-zinc-900"}`}
      onPress={onPress}
    >
      <Text className={`text-sm ${selected ? "font-semibold text-green-400" : "text-zinc-300"}`}>
        {label}
      </Text>
    </Pressable>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="mb-4">
      <Text className="mb-2 text-sm font-semibold text-zinc-300">{title}</Text>
      {children}
    </View>
  );
}

export default function SearchFilters(props: SearchFiltersProps) {
  const [expanded, setExpanded] = useState(false);
  const activeCount = Number(props.genreId !== null)
    + Number(props.platformId !== null)
    + Number(Boolean(props.ordering))
    + Number(Boolean(props.metacritic));

  return (
    <View className="mb-4">
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        className="flex-row items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3"
        onPress={() => setExpanded((value) => !value)}
      >
        <View className="flex-row items-center">
          <Ionicons name="options-outline" size={19} color="#22c55e" />
          <Text className="ml-2 font-semibold text-white">Filtros e ordenação</Text>
          {activeCount > 0 ? (
            <View className="ml-2 rounded-full bg-green-500 px-2 py-0.5">
              <Text className="text-xs font-bold text-black">{activeCount}</Text>
            </View>
          ) : null}
        </View>
        <Ionicons name={expanded ? "chevron-up" : "chevron-down"} size={18} color="#a1a1aa" />
      </Pressable>

      {expanded ? (
        <View className="mt-3 rounded-xl border border-zinc-800 bg-zinc-950 p-4">
          <FilterGroup title="Gênero">
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <FilterChip label="Todos" selected={props.genreId === null} onPress={() => props.onGenreChange(null)} />
              {props.genres.map((genre) => (
                <FilterChip
                  key={genre.id}
                  label={genre.name}
                  selected={props.genreId === genre.id}
                  onPress={() => props.onGenreChange(props.genreId === genre.id ? null : genre.id)}
                />
              ))}
            </ScrollView>
          </FilterGroup>

          <FilterGroup title="Plataforma">
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <FilterChip label="Todas" selected={props.platformId === null} onPress={() => props.onPlatformChange(null)} />
              {props.platforms.map((platform) => (
                <FilterChip
                  key={platform.id}
                  label={platform.name}
                  selected={props.platformId === platform.id}
                  onPress={() => props.onPlatformChange(props.platformId === platform.id ? null : platform.id)}
                />
              ))}
            </ScrollView>
          </FilterGroup>

          <FilterGroup title="Nota Metacritic">
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {METACRITIC_OPTIONS.map((option) => (
                <FilterChip
                  key={option.value || "any"}
                  label={option.label}
                  selected={props.metacritic === option.value}
                  onPress={() => props.onMetacriticChange(option.value)}
                />
              ))}
            </ScrollView>
          </FilterGroup>

          <FilterGroup title="Ordenar por">
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {SORT_OPTIONS.map((option) => (
                <FilterChip
                  key={option.value || "relevance"}
                  label={option.label}
                  selected={props.ordering === option.value}
                  onPress={() => props.onOrderingChange(option.value)}
                />
              ))}
            </ScrollView>
          </FilterGroup>

          <Pressable className="self-start py-1" onPress={props.onClear}>
            <Text className="text-sm font-semibold text-green-400">Limpar filtros</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}
