import { ActivityIndicator, View, FlatList } from "react-native";
import { HorizontalInfiniteListProps } from "@/types/props";

export default function HorizontalInfiniteList<T>(
  props: HorizontalInfiniteListProps<T>
) {
  return (
    <FlatList
      data={props.data ?? []}
      keyExtractor={props.keyExtractor}
      ItemSeparatorComponent={() => (
        <View style={{ width: props.separatorWidth ?? 10 }} />
      )}
      horizontal
      onEndReached={props.loadMore}
      onEndReachedThreshold={0.5}
      showsHorizontalScrollIndicator={false}
      ListFooterComponent={props.loadingMore ? (
        <View className="items-center justify-center px-4">
          <ActivityIndicator color="#22c55e" />
        </View>
      ) : null}
      renderItem={props.renderItem}
    />
  );
}
