import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import * as api from "../../api";
import { AsyncState, Logo, Tag } from "../../component";
import { useAuth } from "../../context/AuthContext";
import { useSaved } from "../../hooks";

const STATUS_STYLE = {
  "Not started": { color: "#C4B5A5", bg: "#EDE8E3" },
  "In progress": { color: "#C9A96E", bg: "#FFF8E1" },
  "Submitted":   { color: "#4CAF50", bg: "#E8F5E9" },
};

const fmt = (n: number) =>
  n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(1)}M`
  : n >= 1_000   ? `$${(n / 1_000).toFixed(1)}K`
  : `$${n}`;

export default function SavedScreen() {
  const router = useRouter();
  const { token } = useAuth();
  const { saved, loading, error, refetch } = useSaved();
  const [removing, setRemoving] = useState<string | null>(null);

  // Refetch every time this tab is focused
  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  const total   = saved.reduce((s, i) => s + i.amount, 0);
  const applied = saved.filter(s => s.status !== "Not started").length;

  const handleRemove = async (scholarshipId: string, e: any) => {
    e.stopPropagation();
    setRemoving(scholarshipId);
    try {
      await api.unsaveScholarship(token!, scholarshipId);
      await refetch();
    } catch (err) {
      console.error("Failed to remove", err);
    } finally {
      setRemoving(null);
    }
  };

  return (
    <View className="flex-1 bg-linen">
      <View className="bg-walnut px-5 pt-14 pb-5">
        <View className="mb-3"><Logo light /></View>
        <Text className="text-white text-xl font-black font-serif mb-3">
          My Scholarships
        </Text>
        {!loading && !error && (
          <View className="flex-row gap-2">
            {[
              [String(saved.length), "Saved"],
              [String(applied),      "Applied"],
              [fmt(total),           "Potential"],
            ].map(([v, l]) => (
              <View key={l} className="flex-1 bg-white/10 rounded-2xl py-2.5 items-center">
                <Text className="text-gold font-black text-sm">{v}</Text>
                <Text className="text-white/40 text-[9px] font-semibold mt-0.5">{l}</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      <ScrollView className="flex-1 px-3.5 pt-4">
        <AsyncState
          loading={loading}
          error={error}
          onRetry={refetch}
          isEmpty={!loading && !error && saved.length === 0}
          emptyMessage="You haven't saved any scholarships yet."
        >
          <Text className="font-black text-walnut text-sm font-serif mb-2.5">
            Your Saved List
          </Text>
          {saved.map(s => {
            const st = STATUS_STYLE[s.status as keyof typeof STATUS_STYLE]
              ?? STATUS_STYLE["Not started"];
            return (
              <Pressable
                key={s.id}
                onPress={() => router.push(`/scholarship/${s.id}?match=${s.match}`)}
                className="bg-cream border border-sand rounded-2xl p-4 mb-2.5"
              >
                <View
                  className="self-start rounded-full px-2 py-0.5 mb-1.5"
                  style={{ backgroundColor: st.bg }}
                >
                  <Text style={{ color: st.color, fontSize: 9, fontWeight: "700" }}>
                    {s.status}
                  </Text>
                </View>
                <Text className="font-bold text-walnut text-xs mb-1 leading-tight">
                  {s.title}
                </Text>
                <Text className="font-black text-walnut text-base">
                  ${s.amount.toLocaleString()}
                  <Text className="font-normal text-[10px] text-terracotta"> /yr</Text>
                </Text>
                <View className="flex-row gap-1 mt-1.5 flex-wrap">
                  {s.tags.map(t => <Tag key={t} label={t} />)}
                </View>
                <View className="flex-row justify-between items-center mt-2.5">
                  <Text className="text-rust text-[11px] font-bold">
                    ⏰ {s.deadline}
                  </Text>
                  <View className="flex-row gap-1.5">
                    {/* Remove button */}
                    <Pressable
                      onPress={(e) => handleRemove(s.id, e)}
                      className="border border-sand rounded-lg px-2.5 py-1 items-center justify-center"
                      style={{ minWidth: 60 }}
                    >
                      {removing === s.id
                        ? <ActivityIndicator size="small" color="#A0785A" />
                        : <Text className="text-terracotta text-[10px] font-bold">Remove</Text>
                      }
                    </Pressable>
                    {/* Apply button */}
                    <Pressable
                      onPress={() => router.push(`/scholarship/${s.id}?match=${s.match}`)}
                      className="bg-walnut rounded-lg px-3 py-1"
                    >
                      <Text className="text-linen text-[10px] font-bold">Apply →</Text>
                    </Pressable>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </AsyncState>
        <View className="h-5" />
      </ScrollView>
    </View>
  );
}