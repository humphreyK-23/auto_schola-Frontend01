import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { FormInput, Logo, Spinner } from "../../component";
import { useAuth } from "../../context/AuthContext";

export default function SignUpScreen() {
  const router = useRouter();
  const { signUp } = useAuth();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmVisible, setIsConfirmVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFE] = useState<Record<string, string>>({});

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!firstName.trim()) errs.firstName = "First name is required.";
    if (!lastName.trim()) errs.lastName = "Last name is required.";
    if (!email.includes("@")) errs.email = "Enter a valid email.";
    if (password.length < 6)
      errs.password = "Password must be at least 6 characters.";
    if (password !== confirm) errs.confirm = "Passwords do not match.";
    setFE(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSignUp = async () => {
    if (!validate()) return;
    setLoading(true);
    setError("");

    try {
      await signUp(firstName.trim(), lastName.trim(), email, password);
      router.replace("/onboarding");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign up failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-linen">
      <View className="bg-indigo px-6 pt-14 pb-10">
        <Logo light />
        <Text className="text-white text-2xl font-black font-serif mt-5 leading-tight">
          Create your account.
        </Text>
        <Text className="text-white/50 text-sm mt-1.5">
          Find scholarships that match you.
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
          label="First Name"
          value={firstName}
          onChangeText={setFirstName}
          placeholder="First name"
          error={fieldErrors.firstName}
        />
        <FormInput
          label="Last Name"
          value={lastName}
          onChangeText={setLastName}
          placeholder="Last name"
          error={fieldErrors.lastName}
        />
        <FormInput
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@email.com"
          error={fieldErrors.email}
          keyboardType="email-address"
        />
        <FormInput
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="Min. 6 characters"
          error={fieldErrors.password}
          secureTextEntry={!isPasswordVisible}
          trailingIcon={isPasswordVisible ? "eye-off" : "eye"}
          onTrailingIconPress={() => setIsPasswordVisible((v) => !v)}
        />
        <FormInput
          label="Confirm Password"
          value={confirm}
          onChangeText={setConfirm}
          placeholder="Re-enter password"
          error={fieldErrors.confirm}
          secureTextEntry={!isConfirmVisible}
          trailingIcon={isConfirmVisible ? "eye-off" : "eye"}
          onTrailingIconPress={() => setIsConfirmVisible((v) => !v)}
        />
        <Pressable
          onPress={handleSignUp}
          disabled={loading}
          className="bg-gold rounded-2xl py-4 items-center flex-row justify-center gap-2 mt-2"
        >
          {loading && <Spinner />}
          <Text className="text-walnut font-black text-[15px] font-serif">
            {loading ? "Creating account…" : "Create Account"}
          </Text>
        </Pressable>
        <Text className="text-center text-terracotta text-sm mt-5 mb-10">
          Already have an account?{" "}
          <Text
            onPress={() => router.push("/(auth)/signin")}
            className="text-walnut font-black"
          >
            Sign in
          </Text>
        </Text>
      </ScrollView>
    </View>
  );
}
