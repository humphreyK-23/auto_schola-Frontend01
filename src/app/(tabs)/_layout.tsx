import { Tabs } from "expo-router";
import { Text, ColorValue } from "react-native";

const TabIcon = ({ icon, color }: { icon: string; color: ColorValue }) => (
  <Text style={{ fontSize: 18, color }}>{icon}</Text>
);

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "#FFFDF9",
          borderTopColor: "#EDE8E3",
          borderTopWidth: 1,
          paddingBottom: 20,
          paddingTop: 10,
          height: 70,
        },
        tabBarActiveTintColor: "#3D2C1E",
        tabBarInactiveTintColor: "#C4B5A5",
        tabBarLabelStyle: { fontSize: 10, fontWeight: "700", marginTop: 2 },
      }}
    >
      <Tabs.Screen name="home"    options={{ tabBarLabel: "Matches", tabBarIcon: ({ color }) => <TabIcon icon="✦" color={color} /> }} />
      <Tabs.Screen name="explore" options={{ tabBarLabel: "Explore", tabBarIcon: ({ color }) => <TabIcon icon="⊕" color={color} /> }} />
      <Tabs.Screen name="saved"   options={{ tabBarLabel: "Saved",   tabBarIcon: ({ color }) => <TabIcon icon="♡" color={color} /> }} />
      <Tabs.Screen name="profile" options={{ tabBarLabel: "Profile", tabBarIcon: ({ color }) => <TabIcon icon="◎" color={color} /> }} />
    </Tabs>
  );
}
