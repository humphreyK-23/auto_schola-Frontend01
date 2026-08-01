import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Linking, Pressable, ScrollView, Text, View } from "react-native";
import * as api from "../../api";
import { AsyncState, Logo, Spinner, Tag } from "../../component";
import { useAuth } from "../../context/AuthContext";
import { useScholarshipDetail } from "../../hooks";

export default function ScholarshipDetailScreen() {
  const { id, match: matchParam } = useLocalSearchParams<{ id: string; match: string }>();
  const router = useRouter();
  const { token } = useAuth();
  const {
    scholarship, loading, error, refetch,
    saved, toggleSave, savePending,
  } = useScholarshipDetail(id);

  const [applying, setApplying] = useState(false);

  // Use match score passed from previous screen
  const matchScore = matchParam ? parseInt(matchParam) : 0;

  const matchLabel =
    matchScore >= 90 ? "Excellent" :
    matchScore >= 75 ? "Great" :
    matchScore >= 60 ? "Good" : "Fair";

  const handleApply = async () => {
    if (!scholarship?.applicationUrl) return;
    setApplying(true);
    try {
      if (token) {
        await api.markApplied(token, id);
      }
      await Linking.openURL(scholarship.applicationUrl);
    } catch (e) {
      console.log("Apply error:", e);
      if (scholarship?.applicationUrl) {
        Linking.openURL(scholarship.applicationUrl);
      }
    } finally {
      setApplying(false);
    }
  };

  return (
    <View className="flex-1 bg-linen">
      {/* Indigo hero */}
      <View className="bg-indigo px-5 pt-14 pb-6">
        <View className="flex-row justify-between items-center mb-3">
          <Pressable
            onPress={() => router.back()}
            className="w-[34px] h-[34px] bg-white/10 rounded-xl items-center justify-center"
          >
            <Text className="text-white text-base">←</Text>
          </Pressable>
          <Logo light />
          <Pressable
            onPress={toggleSave}
            disabled={savePending}
            className="w-[34px] h-[34px] rounded-xl items-center justify-center"
            style={{ backgroundColor: saved ? "#C9A96E" : "rgba(255,255,255,0.12)" }}
          >
            {savePending
              ? <Spinner color="#fff" />
              : <Text className="text-base">{saved ? "♥" : "♡"}</Text>
            }
          </Pressable>
        </View>

        <AsyncState loading={loading} error={error} onRetry={refetch}>
          {scholarship && (
            <>
              <Text className="text-white/45 text-[10px] font-bold tracking-widest uppercase mb-1.5 mt-2">
                Scholarship
              </Text>
              <Text className="text-white text-lg font-black font-serif leading-snug mb-2.5">
                {scholarship.title}
              </Text>
              <View className="flex-row justify-between items-end">
                <View className="flex-row gap-1.5 flex-wrap">
                  {scholarship.tags.map(t => <Tag key={t} label={t} light />)}
                </View>
                <View className="items-end">
                  <Text className="text-gold text-xl font-black">
                    ${scholarship.amount.toLocaleString()}
                  </Text>
                  <Text className="text-white/40 text-[10px]">per year</Text>
                </View>
              </View>
            </>
          )}
        </AsyncState>
      </View>

      {!loading && !error && scholarship && (
        <>
          {/* Match score — uses score passed from previous screen */}
          <View className="bg-cream mx-4 rounded-b-2xl px-4 py-3 flex-row justify-between items-center">
            <View>
              <Text className="text-[11px] text-terracotta font-semibold">
                Your match score
              </Text>
              <Text className="text-walnut text-xl font-black font-serif">
                {matchScore}%{" "}
                <Text className="text-gold text-xs font-bold">{matchLabel}</Text>
              </Text>
            </View>
          </View>

          <ScrollView className="flex-1 px-4 pt-4">
            {[
              ["📋", "About",        scholarship.about        ?? ""],
              ["✅", "Eligibility",  scholarship.eligibility  ?? ""],
              ["📎", "Requirements", scholarship.requirements ?? ""],
            ].map(([icon, title, text]) => (
              <View key={title} className="bg-cream border border-sand rounded-2xl p-4 mb-2.5">
                <Text className="font-black text-walnut text-xs font-serif mb-1.5">
                  {icon} {title}
                </Text>
                <Text className="text-terracotta text-xs leading-5">{text}</Text>
              </View>
            ))}

            <View className="bg-cream border border-sand rounded-2xl p-4 mb-4">
              <Text className="font-black text-walnut text-xs font-serif mb-2.5">
                📅 Key Dates
              </Text>
              {[
                ["Opens",     "Oct 1, 2025"],
                ["Deadline",  scholarship.deadline],
                ["Decisions", "Mar 15, 2026"],
              ].map(([l, d], i, arr) => (
                <View
                  key={l}
                  className={`flex-row justify-between py-1.5 ${
                    i < arr.length - 1 ? "border-b border-sand" : ""
                  }`}
                >
                  <Text className="text-terracotta text-xs">{l}</Text>
                  <Text className="text-walnut text-xs font-bold">{d}</Text>
                </View>
              ))}
            </View>
          </ScrollView>

          {/* Start Application button */}
          <View className="px-4 pb-8 pt-2">
            <Pressable
              onPress={handleApply}
              disabled={applying}
              className="bg-walnut rounded-2xl py-4 items-center flex-row justify-center gap-2"
            >
              {applying && <Spinner color="#F5EFE6" />}
              <Text className="text-linen font-black text-[15px] font-serif">
                {applying ? "Opening…" : "Start Application →"}
              </Text>
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
}