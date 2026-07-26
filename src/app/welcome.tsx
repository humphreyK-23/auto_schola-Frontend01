import { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";

const slides = [
  {
    emoji: "🎓",
    title: "Find Your\nPerfect Scholarship",
    body: "Schola matches you to thousands of scholarships based on your unique profile.",
  },
  {
    emoji: "⚡",
    title: "Matched in\nSeconds",
    body: "Our engine scores every opportunity against your academics, goals, and background.",
  },
  {
    emoji: "✨",
    title: "Apply with\nConfidence",
    body: "Track deadlines, save favourites, and submit all in one place.",
  },
];

export default function WelcomeScreen() {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const isLast = index === slides.length - 1;
  const s = slides[index];

  return (
    <View style={{ flex: 1, backgroundColor: "#1A1560" }}>
      {/* Skip */}
      <View style={{ alignItems: "flex-end", paddingTop: 56, paddingRight: 22 }}>
        {!isLast && (
          <Pressable onPress={() => router.replace("/(auth)/signup")}>
            <Text style={{ color: "rgba(255,255,255,0.45)", fontSize: 13, fontWeight: "600" }}>
              Skip
            </Text>
          </Pressable>
        )}
      </View>

      {/* Logo */}
      <View style={{ paddingLeft: 22, marginTop: 8 }}>
        <Text style={{ fontFamily: "Georgia", fontSize: 22, fontWeight: "800", color: "#fff" }}>
          schola<Text style={{ color: "#C9A96E" }}>.</Text>
        </Text>
      </View>

      {/* Slide content */}
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 32 }}>
        <Text style={{ fontSize: 76, marginBottom: 28 }}>{s.emoji}</Text>
        <Text style={{
          color: "#fff", fontSize: 26, fontWeight: "800",
          fontFamily: "Georgia", lineHeight: 32,
          marginBottom: 16, textAlign: "center",
        }}>
          {s.title}
        </Text>
        <Text style={{ color: "rgba(255,255,255,0.55)", fontSize: 14, lineHeight: 24, textAlign: "center" }}>
          {s.body}
        </Text>
      </View>

      {/* Dots + button */}
      <View style={{ paddingHorizontal: 22, paddingBottom: 44 }}>
        {/* Dots */}
        <View style={{ flexDirection: "row", justifyContent: "center", gap: 6, marginBottom: 24 }}>
          {slides.map((_, i) => (
            <View key={i} style={{
              width: i === index ? 20 : 6,
              height: 6, borderRadius: 3,
              backgroundColor: i === index ? "#C9A96E" : "rgba(255,255,255,0.2)",
            }} />
          ))}
        </View>

        {/* Button */}
        <Pressable
          onPress={() => {
            if (isLast) {
              router.replace("/(auth)/signup");
            } else {
              setIndex(i => i + 1);
            }
          }}
          style={{
            backgroundColor: "#C9A96E", borderRadius: 14,
            paddingVertical: 15, alignItems: "center",
          }}
        >
          <Text style={{ color: "#3D2C1E", fontSize: 15, fontWeight: "800", fontFamily: "Georgia" }}>
            {isLast ? "Get Started →" : "Continue"}
          </Text>
        </Pressable>

        {isLast && (
          <Pressable onPress={() => router.replace("/(auth)/signup")} style={{ marginTop: 14 }}>
  <Text style={{ color: "rgba(255,255,255,0.45)", fontSize: 13, textAlign: "center" }}>
    Don't have an account?{" "}
    <Text style={{ color: "#C9A96E", fontWeight: "700" }}>Sign up</Text>
  </Text>
     </Pressable>
        )}
      </View>
    </View>
  );
}