import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Logo, Spinner } from "../component";
import { useOnboarding } from "../hooks";

export default function OnboardingScreen() {
  const router = useRouter();
  const { steps, loading, error, refetch, submit, submitting } = useOnboarding();
  const [idx, setIdx]         = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});

  const cur    = steps[idx];
  const isLast = idx === steps.length - 1;

  const toggle = (optId: string) => {
    if (!cur) return;
    const prev = answers[cur.id] || [];
    if (cur.multi) {
      setAnswers(a => ({
        ...a,
        [cur.id]: prev.includes(optId)
          ? prev.filter(v => v !== optId)
          : [...prev, optId],
      }));
    } else {
      setAnswers(a => ({ ...a, [cur.id]: [optId] }));
    }
  };

  const isActive = (optId: string) =>
    (answers[cur?.id || ""] || []).includes(optId);

    const handleNext = async () => {
  if (isLast) {
    const ok = await submit(answers);
    if (ok) {
      router.replace("/(tabs)/home");
    } else {
      alert("Something went wrong. Please try again.");
    }
  } else {
    setIdx(i => i + 1);
  }
};

  return (
    <View className="flex-1 bg-linen">
      <View className="bg-walnut px-5 pt-14 pb-6">
        <View className="mb-4"><Logo light /></View>
        <Text className="text-white/40 text-[10px] font-bold tracking-widest uppercase mb-2">
          {loading ? "Loading…" : `Step ${idx + 1} of ${steps.length}`}
        </Text>
        {!loading && steps.length > 0 && (
          <View className="bg-white/15 rounded h-1 mb-4">
            <View
              className="bg-gold h-1 rounded"
              style={{ width: `${((idx + 1) / steps.length) * 100}%` }}
            />
          </View>
        )}
        <Text className="text-white text-lg font-black font-serif leading-snug">
          {cur?.label ?? ""}
        </Text>
        {cur?.multi && (
          <Text className="text-white/40 text-xs mt-1">Select all that apply</Text>
        )}
      </View>
      <ScrollView className="flex-1 px-4 pt-5">
        {loading && <View className="items-center pt-10"><Spinner /></View>}
        {error && (
          <View className="items-center pt-10">
            <Text className="text-terracotta text-sm mb-3">{error}</Text>
            <Pressable onPress={refetch} className="bg-walnut rounded-full px-5 py-2">
              <Text className="text-linen text-xs font-bold">Retry</Text>
            </Pressable>
          </View>
        )}
        {!loading && !error && cur && (
          <View className="flex-row flex-wrap gap-2.5">
            {cur.options.map(opt => {
              const active = isActive(opt.id);
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => toggle(opt.id)}
                  className={`px-4 py-3 rounded-xl border-2 ${
                    active ? "bg-walnut border-walnut" : "bg-cream border-sand"
                  }`}
                >
                  <Text className={`font-bold text-sm ${active ? "text-white" : "text-walnut"}`}>
                    {active ? "✓ " : ""}{opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>
      {!loading && !error && (
        <View className="px-5 pb-10 pt-3">
          <Pressable
            onPress={handleNext}
            disabled={submitting}
            className="bg-gold rounded-2xl py-4 items-center flex-row justify-center gap-2"
          >
            {submitting && <Spinner />}
            <Text className="text-walnut font-black text-[15px] font-serif">
              {isLast ? "Find My Scholarships →" : "Next"}
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}