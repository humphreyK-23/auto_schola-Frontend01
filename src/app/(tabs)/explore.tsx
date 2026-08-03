import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { AsyncState, Logo, Tag } from "../../component";
import { useExploreData, useSearch } from "../../hooks";

const CATEGORY_FIELD_MAP: Record<string, string> = {
  "STEM":            "STEM",
  "Medicine":        "Medicine",
  "Law":             "Law",
  "Arts":            "Arts & Humanities",
  "Business":        "Business",
  "Social Sciences": "Social Sciences",
};

export default function ExploreScreen() {
  const router = useRouter();
  const [query, setQuery]               = useState("");
  const [selectedCategory, setCategory] = useState<string | null>(null);
  const { categories, trending, loading, error, refetch } = useExploreData();
  const { results, loading: searching } = useSearch(query);

  const isSearching = query.trim().length > 0;

  // Filter trending by selected category
  const filteredScholarships = selectedCategory
    ? trending.filter(s =>
        s.tags.some(t =>
          t.toLowerCase().includes(
            CATEGORY_FIELD_MAP[selectedCategory]?.toLowerCase() ?? ""
          )
        )
      )
    : trending;

  return (
    <View className="flex-1 bg-linen">
      <View className="bg-walnut px-5 pt-14 pb-5">
        <View className="mb-3"><Logo light /></View>
        <Text className="text-white text-xl font-black font-serif mb-3">
          Browse Scholarships
        </Text>
        <View className="bg-white/10 rounded-xl flex-row items-center px-3.5 py-2.5">
          <Text className="text-base mr-2">⌕</Text>
          <TextInput
            value={query}
            onChangeText={t => { setQuery(t); setCategory(null); }}
            placeholder="Keywords, org, field…"
            placeholderTextColor="rgba(255,255,255,0.4)"
            className="flex-1 text-white text-sm"
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery("")}>
              <Text className="text-white/40 text-sm">✕</Text>
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView className="flex-1 px-3.5 pt-4">
        {isSearching ? (
          // ── Search results ────────────────────────────
          <AsyncState
            loading={searching}
            error={null}
            isEmpty={!searching && results.length === 0}
            emptyMessage={`No results for "${query}"`}
          >
            <Text className="font-black text-walnut text-sm font-serif mb-2.5">
              {results.length} results for "{query}"
            </Text>
            {results.map(s => (
              <Pressable
                key={s.id}
                onPress={() => router.push(`/scholarship/${s.id}?match=${s.match}`)}
                className="bg-cream border border-sand rounded-2xl p-3.5 mb-2.5"
              >
                <Text className="font-bold text-walnut text-xs mb-1">{s.title}</Text>
                <Text className="font-black text-walnut text-sm">
                  ${s.amount.toLocaleString()}
                  <Text className="font-normal text-[10px] text-terracotta"> /yr</Text>
                </Text>
                <View className="flex-row gap-1 mt-1.5 flex-wrap">
                  {s.tags.map(t => <Tag key={t} label={t} />)}
                </View>
              </Pressable>
            ))}
          </AsyncState>
        ) : (
          <AsyncState loading={loading} error={error} onRetry={refetch}>

            {/* ── Category grid ── */}
            <Text className="font-black text-walnut text-sm font-serif mb-2.5">
              Browse by Category
            </Text>
            <View className="flex-row flex-wrap gap-2.5 mb-5">
              {categories.map(c => {
                const isSelected = selectedCategory === c.label;
                return (
                  <Pressable
                    key={c.id}
                    onPress={() =>
                      setCategory(isSelected ? null : c.label)
                    }
                    className="bg-cream border rounded-2xl p-3.5 flex-row items-center gap-2.5"
                    style={{
                      width: "47%",
                      borderColor: isSelected ? "#3D2C1E" : "#EDE8E3",
                      backgroundColor: isSelected ? "#3D2C1E" : "#FFFDF9",
                    }}
                  >
                    <Text className="text-lg">{c.icon}</Text>
                    <View>
                      <Text
                        className="font-bold text-xs"
                        style={{ color: isSelected ? "#fff" : "#3D2C1E" }}
                      >
                        {c.label}
                      </Text>
                      <Text
                        className="text-[10px]"
                        style={{ color: isSelected ? "rgba(255,255,255,0.6)" : "#C4B5A5" }}
                      >
                        {c.count} scholarships
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>

            {/* ── Filtered / trending list ── */}
            <View className="flex-row justify-between items-center mb-2.5">
              <Text className="font-black text-walnut text-sm font-serif">
                {selectedCategory ? `${selectedCategory} Scholarships` : "Trending Now..."}
              </Text>
              {selectedCategory && (
                <Pressable onPress={() => setCategory(null)}>
                  <Text className="text-terracotta text-xs font-bold">
                    Clear ✕
                  </Text>
                </Pressable>
              )}
            </View>

            {filteredScholarships.length === 0 && selectedCategory && (
              <View className="py-8 items-center">
                <Text className="text-terracotta text-sm text-center">
                  No scholarships found for {selectedCategory}.{"\n"}
                  Try another category.
                </Text>
              </View>
            )}

            {filteredScholarships.map(s => (
              <Pressable
                key={s.id}
                onPress={() => router.push(`/scholarship/${s.id}?match=${s.match}`)}
                className="bg-cream border border-sand rounded-2xl p-3.5 mb-2.5"
              >
                <Text className="font-bold text-walnut text-xs mb-1">{s.title}</Text>
                <Text className="font-black text-walnut text-sm">
                  ${s.amount.toLocaleString()}
                  <Text className="font-normal text-[10px] text-terracotta"> /yr</Text>
                </Text>
                <View className="flex-row gap-1 mt-1.5 flex-wrap">
                  {s.tags.map(t => <Tag key={t} label={t} />)}
                </View>
                <View className="flex-row justify-between items-center mt-2">
                  <Text className="text-rust text-[11px] font-bold">
                    ⏰ {s.deadline}
                  </Text>
                  <Text className="text-terracotta text-[11px] font-bold">
                    {s.match}% match
                  </Text>
                </View>
              </Pressable>
            ))}

          </AsyncState>
        )}
        <View className="h-5" />
      </ScrollView>
    </View>
  );
}