import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { FormInput, Logo, Spinner } from "../../component";
import { useAuth } from "../../context/AuthContext";

export default function SignInScreen() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSignIn = async () => {
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await signIn(email, password);
      router.replace("/(tabs)/home");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign in failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-linen">
      <View className="bg-indigo px-6 pt-14 pb-10">
        <Logo light />
        <Text className="text-white text-2xl font-black font-serif mt-5 leading-tight">
          Welcome back.
        </Text>
        <Text className="text-white/50 text-sm mt-1.5">
          Sign in to continue to your matches.
        </Text>
      </View>
      <ScrollView
        className="flex-1 px-6 pt-7"
        keyboardShouldPersistTaps="handled"
      >
        {error !== "" && (
          <View className="bg-red-50 border border-error rounded-xl px-4 py-3 mb-4">
            <Text className="text-error text-xs font-semibold">⚠️ {error}</Text>
          </View>
        )}
        <FormInput
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@email.com"
          keyboardType="email-address"
        />
        <FormInput
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="••••••••"
          secureTextEntry={!isPasswordVisible}
          trailingIcon={isPasswordVisible ? "eye-off" : "eye"}
          onTrailingIconPress={() => setIsPasswordVisible((v) => !v)}
        />
        <Pressable
          onPress={() => router.push("/(auth)/forgot-password")}
          className="self-end mb-5"
        >
          <Text className="text-terracotta text-xs font-bold">
            Forgot password?
          </Text>
        </Pressable>
        <Pressable
          onPress={handleSignIn}
          disabled={loading}
          className="bg-walnut rounded-2xl py-4 items-center flex-row justify-center gap-2"
        >
          {loading && <Spinner color="#F5EFE6" />}
          <Text className="text-linen font-black text-[15px] font-serif">
            {loading ? "Signing in…" : "Sign In"}
          </Text>
        </Pressable>
        <Text className="text-center text-terracotta text-sm mt-5">
          Don't have an account?{" "}
          <Text
            onPress={() => router.push("/(auth)/signup")}
            className="text-walnut font-black"
          >
            Sign up
          </Text>
        </Text>
      </ScrollView>
    </View>
  );
}
