import { useState } from "react";
import { View, Text, ScrollView, Pressable, Switch } from "react-native";
import { useRouter } from "expo-router";
import { Logo } from "../component";

type NotificationSetting = {
  id: string;
  title: string;
  description: string;
  enabled: boolean;
};

export default function NotificationsScreen() {
  const router = useRouter();

  const [settings, setSettings] = useState<NotificationSetting[]>([
    {
      id: "new_matches",
      title: "New Scholarship Matches",
      description: "Get notified when new scholarships match your profile",
      enabled: true,
    },
    {
      id: "deadlines",
      title: "Application Deadlines",
      description: "Reminders before your saved scholarship deadlines",
      enabled: true,
    },
    {
      id: "saved_reminders",
      title: "Saved Scholarship Reminders",
      description: "Weekly reminders about scholarships you have saved",
      enabled: false,
    },
    {
      id: "application_updates",
      title: "Application Updates",
      description: "Updates on the status of your applications",
      enabled: true,
    },
    {
      id: "weekly_digest",
      title: "Weekly Digest",
      description: "A weekly summary of new opportunities and deadlines",
      enabled: false,
    },
    {
      id: "profile_tips",
      title: "Profile Tips",
      description: "Tips to improve your profile and get better matches",
      enabled: true,
    },
  ]);

  const toggle = (id: string) => {
    setSettings(prev =>
      prev.map(s => s.id === id ? { ...s, enabled: !s.enabled } : s)
    );
    // TEMPORARY — when backend is ready replace with:
    // api.updateNotificationPreferences(token, { [id]: !current })
  };

  const saveAll = () => {
    // TEMPORARY — when backend is ready:
    // api.updateNotificationPreferences(token, settings)
    router.back();
  };

  return (
    <View className="flex-1 bg-linen">
      {/* Header */}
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
          Notifications 
        </Text>
        <Text className="text-white/50 text-sm mt-1">
          Choose what you want to be notified about
        </Text>
      </View>

      <ScrollView className="flex-1 px-4 pt-4">

        {/* Push notifications master toggle */}
        <View className="bg-cream border border-sand rounded-2xl p-4 mb-4">
          <Text className="font-black text-walnut text-xs font-serif mb-1">
            🔔 Push Notifications
          </Text>
          <Text className="text-terracotta text-xs mb-3">
            Enable push notifications to stay updated on your scholarships
          </Text>
          <View className="flex-row justify-between items-center">
            <Text className="text-walnut text-sm font-bold">
              Allow Notifications
            </Text>
            <Switch
              value={settings.some(s => s.enabled)}
              onValueChange={(val) => {
                setSettings(prev => prev.map(s => ({ ...s, enabled: val })));
              }}
              trackColor={{ false: "#EDE8E3", true: "#C9A96E" }}
              thumbColor="#fff"
            />
          </View>
        </View>

        {/* Individual toggles */}
        <View className="bg-cream border border-sand rounded-2xl p-4 mb-4">
          <Text className="font-black text-walnut text-xs font-serif mb-3">
            ⚙️ Notification Types
          </Text>
          {settings.map((setting, index) => (
            <View
              key={setting.id}
              className={`flex-row justify-between items-center py-3 ${
                index < settings.length - 1 ? "border-b border-sand" : ""
              }`}
            >
              <View className="flex-1 pr-4">
                <Text className="text-walnut text-sm font-bold">
                  {setting.title}
                </Text>
                <Text className="text-terracotta text-xs mt-0.5">
                  {setting.description}
                </Text>
              </View>
              <Switch
                value={setting.enabled}
                onValueChange={() => toggle(setting.id)}
                trackColor={{ false: "#EDE8E3", true: "#C9A96E" }}
                thumbColor="#fff"
              />
            </View>
          ))}
        </View>

        {/* Deadline reminders timing */}
        <View className="bg-cream border border-sand rounded-2xl p-4 mb-4">
          <Text className="font-black text-walnut text-xs font-serif mb-3">
            ⏰ Deadline Reminder Timing
          </Text>
          {["1 week before", "3 days before", "1 day before"].map((option, i, arr) => (
            <Pressable
              key={option}
              className={`flex-row justify-between items-center py-3 ${
                i < arr.length - 1 ? "border-b border-sand" : ""
              }`}
            >
              <Text className="text-walnut text-sm">{option}</Text>
              <View className="w-5 h-5 rounded-full border-2 border-gold items-center justify-center">
                {i === 0 && <View className="w-2.5 h-2.5 rounded-full bg-gold" />}
              </View>
            </Pressable>
          ))}
        </View>

        {/* Save button */}
        <Pressable
          onPress={saveAll}
          className="bg-walnut rounded-2xl py-4 items-center mb-8"
        >
          <Text className="text-linen font-black text-[15px] font-serif">
            Save Preferences
          </Text>
        </Pressable>

      </ScrollView>
    </View>
  );
}