import { View, FlatList, ActivityIndicator } from "react-native";
import React, { useMemo } from "react";
import CardReview from "./CardReview";
import { useInfiniteFetch } from "@/hooks/useInfiniteFetch";
import { ReviewItem } from "@/types/models/Review";
import { API_URL } from "../../../env";
import LoadingScreen from "../shared/LoadingScreen";

export default function SectionReview({
  id,
  parameter,
}: {
  id: number;
  parameter: string | number;
}) {
  const {
    data: allData,
    loadMore,
    loading,
    loadingMore,
    error,
  } = useInfiniteFetch<ReviewItem>(
    `${API_URL}/games/${id}/reviews?page_size=10`
  );

  const filteredReviews = useMemo(() => {
    const rating = Number(parameter);
    if (rating === 0) return allData;
    return allData?.filter((r) => r.rating === rating);
  }, [allData, parameter]);

  if (loading) return <LoadingScreen />;

  return (
    <View className="flex-1 bg-black">
      <FlatList
        data={filteredReviews}
        keyExtractor={(item) => item.id.toString()}
        ItemSeparatorComponent={() => <View style={{ height: 20 }} />}
        onEndReachedThreshold={0.1}
        showsHorizontalScrollIndicator={false}
        onEndReached={loadMore}
        ListFooterComponent={loadingMore
          ? <View className="h-16 items-center justify-center"><ActivityIndicator color="#22c55e" /></View>
          : error ? <View className="h-12" /> : null}
        renderItem={({ item }) => <CardReview {...item} key={item.id} />}
      />
    </View>
  );
}
