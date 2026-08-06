import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Logo } from "../component";

export default function HelpScreen() {
  const router = useRouter();

  const faqs = [
    {
      q: "How does Schola match me to scholarships?",
      a: "Schola uses your profile information — education level, field of study, traits and financial background — to calculate a match percentage for each scholarship.",
    },
    {
      q: "How do I improve my match percentage?",
      a: "Complete your profile fully — add your GPA, education level, fields of interest and relevant traits. The more info you provide the better your matches.",
    },
    {
      q: "Are the scholarships on Schola real?",
      a: "Yes. Every scholarship in Schola is a real, verified opportunity. We regularly update deadlines and availability.",
    },
    {
      q: "How do I apply for a scholarship?",
      a: "Tap any scholarship card to view the details, then tap Start Application. This will take you to the official scholarship application page.",
    },
    {
      q: "Can I save scholarships for later?",
      a: "Yes — tap the heart icon on any scholarship detail page to save it. Find all your saved scholarships in the Saved tab.",
    },
  ];

  const [openIndex, setOpenIndex] = useState<number | null>(null);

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
          Help & Support
        </Text>
        <Text className="text-white/50 text-sm mt-1">
          Frequently asked questions
        </Text>
      </View>

      <ScrollView className="flex-1 px-4 pt-4">

        <View className="bg-cream border border-sand rounded-2xl p-4 mb-4">
          <Text className="font-black text-walnut text-xs font-serif mb-3">
             FAQ
          </Text>
          {faqs.map((faq, i) => (
            <Pressable
              key={i}
              onPress={() => setOpenIndex(openIndex === i ? null : i)}
              className={`py-3 ${i < faqs.length - 1 ? "border-b border-sand" : ""}`}
            >
              <View className="flex-row justify-between items-center">
                <Text className="text-walnut text-sm font-bold flex-1 pr-2">
                  {faq.q}
                </Text>
                <Text className="text-terracotta font-bold">
                  {openIndex === i ? "−" : "+"}
                </Text>
              </View>
              {openIndex === i && (
                <Text className="text-terracotta text-xs mt-2 leading-5">
                  {faq.a}
                </Text>
              )}
            </Pressable>
          ))}
        </View>

        <View className="bg-cream border border-sand rounded-2xl p-4 mb-4">
          <Text className="font-black text-walnut text-xs font-serif mb-3">
             Contact Us
          </Text>
          {[
            { title: "Email Support", desc: "schola.apppp@gmail.com" },
            { title: "Report a Bug", desc: "Help us improve Schola" },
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