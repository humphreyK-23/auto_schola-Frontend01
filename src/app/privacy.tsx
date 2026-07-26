import { View, Text, ScrollView, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { Logo } from "../component";

export default function PrivacyScreen() {
  const router = useRouter();

  return (
    <View className="flex-1 bg-linen">
      <View className="bg-indigo px-5 pt-14 pb-6">
        <View className="flex-row items-center gap-3 mb-4">
          <Pressable
            onPress={() => router.back()}
            className="w-[34px] h-[34px] bg-white/10 rounded-xl items-center justify-center"
          >
            <Text className="text-white text-base">←</Text>
          </Pressable>
          <Logo light />
        </View>
        <Text className="text-white text-2xl font-black font-serif">
          Privacy & Data
        </Text>
        <Text className="text-white/50 text-sm mt-1">
          Manage your data and privacy settings
        </Text>
      </View>

      <ScrollView className="flex-1 px-4 pt-4">

        <View className="bg-cream border border-sand rounded-2xl p-4 mb-4">
          <Text className="font-black text-walnut text-xs font-serif mb-3">
            🔒 Data & Privacy
          </Text>
          {[
            { title: "Download My Data", desc: "Get a copy of all your Schola data" },
            { title: "Delete My Account", desc: "Permanently delete your account and data" },
            { title: "Clear Search History", desc: "Remove your recent searches" },
          ].map((item, i, arr) => (
            <Pressable
              key={item.title}
              className={`py-3 ${i < arr.length - 1 ? "border-b border-sand" : ""}`}
            >
              <Text className={`text-sm font-bold ${item.title === "Delete My Account" ? "text-rust" : "text-walnut"}`}>
                {item.title}
              </Text>
              <Text className="text-terracotta text-xs mt-0.5">{item.desc}</Text>
            </Pressable>
          ))}
        </View>

        <View className="bg-cream border border-sand rounded-2xl p-4 mb-4">
          <Text className="font-black text-walnut text-xs font-serif mb-3">
            📋 Legal
          </Text>
          {[
            { title: "Privacy Policy", desc: "How we collect and use your data" },
            { title: "Terms of Service", desc: "Rules for using Schola" },
            { title: "Cookie Policy", desc: "How we use cookies" },
          ].map((item, i, arr) => (
            <Pressable
              key={item.title}
              className={`flex-row justify-between items-center py-3 ${i < arr.length - 1 ? "border-b border-sand" : ""}`}
            >
              <View>
                <Text className="text-walnut text-sm font-bold">{item.title}</Text>
                <Text className="text-terracotta text-xs mt-0.5">{item.desc}</Text>
              </View>
              <Text className="text-terracotta">›</Text>
            </Pressable>
          ))}
        </View>

      </ScrollView>
    </View>
  );
}