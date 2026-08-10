import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { AsyncState, ScholarshipCard, Spinner } from "../../component";
import { useAuth } from "../../context/AuthContext";
import { useHomeData } from "../../hooks";

const FILTERS = ["All", "STEM", "Need-based", "Merit", "First-Gen"];

const fmt = (n: number) =>
  n >= 1_000_000
    ? `$${(n / 1_000_000).toFixed(1)}M`
    : n >= 1_000
      ? `$${(n / 1_000).toFixed(1)}K`
      : `$${n}`;

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { stats, matches, loading, error, refetch } = useHomeData();
  const [filter, setFilter] = useState("All");

  const firstName = user?.firstName ?? user?.name?.split(" ")[0] ?? "there";

  const shown =
    filter === "All"
      ? matches
      : matches.filter((s) =>
          s.tags.some((t) => t.toLowerCase().includes(filter.toLowerCase())),
        );
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return "Good morning,";
    if (hour >= 12 && hour < 17) return "Good afternoon,";
    if (hour >= 17 && hour < 21) return "Good evening,";
    return "Good night,";
  };
  return (
    <View className="flex-1 bg-linen">
      <View className="bg-walnut px-5 pt-14 pb-5">
        <View className="flex-row justify-between items-center mb-4">
          {/* Schola logo with badge */}
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            {/* Badge icon */}
            <View
              style={{
                width: 38,
                height: 38,
                backgroundColor: "rgba(255,255,255,0.12)",
                borderRadius: 10,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 20 }}>🎓</Text>
            </View>
            {/* Wordmark */}
            <Text
              style={{
                fontFamily: "Georgia",
                fontSize: 22,
                fontWeight: "800",
                color: "#fff",
                letterSpacing: -0.5,
              }}
            >
              schola<Text style={{ color: "#C9A96E" }}>.</Text>
            </Text>
          </View>
          <View className="flex-row gap-2.5">
            <View className="w-[34px] h-[34px] bg-white/10 rounded-xl items-center justify-center">
              <Text className="text-base">🔔</Text>
            </View>
            <View className="w-[34px] h-[34px] bg-gold rounded-xl items-center justify-center">
              <Text className="font-black text-[13px] text-walnut">
                {user?.initials ?? "?"}
              </Text>
            </View>
          </View>
        </View>
        <Text className="text-white/45 text-xs">{getGreeting()}</Text>
        <Text className="text-white text-xl font-black font-serif mb-3">
          {firstName} 👋
        </Text>
        {loading ? (
          <View className="flex-row gap-2">
            {[1, 2, 3].map((i) => (
              <View
                key={i}
                className="flex-1 bg-white/10 rounded-2xl h-[46px] items-center justify-center"
              >
                <Spinner color="#C9A96E" />
              </View>
            ))}
          </View>
        ) : error ? (
          <Pressable onPress={refetch}>
            <Text className="text-white/50 text-xs text-center">
              Couldn't load —{" "}
              <Text className="text-gold font-bold">tap to retry</Text>
            </Text>
          </Pressable>
        ) : stats ? (
          <View className="flex-row gap-2">
            {[
              [stats.matches, "Matches"],
              [fmt(stats.available), "Available"],
              [stats.applied, "Applied"],
            ].map(([v, l]) => (
              <View
                key={String(l)}
                className="flex-1 bg-white/10 rounded-2xl py-2.5 items-center"
              >
                <Text className="text-gold font-black text-[15px]">{v}</Text>
                <Text className="text-white/40 text-[9px] font-semibold mt-0.5">
                  {l}
                </Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>

      {/* RECONFIGURED FILTER SECTION - following the first code's approach */}
      <View className="mt-5">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingBottom: 4,
          }}
        >
          <View className="flex-row gap-2">
            {FILTERS.map((f) => (
              <Pressable
                key={f}
                onPress={() => setFilter(f)}
                className={`px-3.5 py-1.5 rounded-full ${filter === f ? "bg-walnut" : "bg-sand"}`}
              >
                <Text
                  className={`text-[11px] font-bold ${filter === f ? "text-white" : "text-terracotta"}`}
                >
                  {f}
                </Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </View>

      <View className="px-5 pt-3 pb-2 flex-row justify-between items-center">
        <Text className="font-black text-walnut text-[15px] font-serif">
          Top Matches
        </Text>
        {!loading && (
          <Text className="text-terracotta text-[11px]">
            {shown.length} found
          </Text>
        )}
      </View>

      <ScrollView className="flex-1 px-3.5">
        <AsyncState
          loading={loading}
          error={error}
          onRetry={refetch}
          isEmpty={!loading && !error && shown.length === 0}
          emptyMessage="No matches for this filter."
        >
          {shown.map((s) => (
            <ScholarshipCard
              key={s.id}
              scholarship={s}
              onPress={() =>
                router.push(`/scholarship/${s.id}?match=${s.match}`)
              }
            />
          ))}
        </AsyncState>
      </ScrollView>
    </View>
  );
}
