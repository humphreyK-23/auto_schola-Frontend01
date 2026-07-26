import { useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "../context/AuthContext";

export default function Index() {
  const { token, user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!token)              router.replace("/welcome");
    else if (!user?.onboarded) router.replace("/onboarding");
    else                     router.replace("/(tabs)/home");
  }, [loading, token, user]);

  return (
    <View className="flex-1 bg-indigo items-center justify-center">
      <ActivityIndicator color="#C9A96E" size="large" />
    </View>
  );
}