import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
    NativeSyntheticEvent,
    Pressable, ScrollView,
    Text,
    TextInput,
    TextInputKeyPressEventData,
    View,
} from "react-native";
import { Logo, Spinner } from "../../component";

const BASE_URL = "http://192.168.0.123:8080"; 

export default function ForgotPasswordScreen() {
  const router = useRouter();

  const [step, setStep]             = useState<"email" | "otp" | "reset">("email");
  const [email, setEmail]           = useState("");
  const [otpDigits, setOtpDigits]   = useState(["", "", "", "", "", ""]);
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm]       = useState("");
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState("");
  const [message, setMessage]       = useState("");

  // Refs for each OTP box so we can auto-focus next box
  const otpRefs = [
    useRef<TextInput>(null),
    useRef<TextInput>(null),
    useRef<TextInput>(null),
    useRef<TextInput>(null),
    useRef<TextInput>(null),
    useRef<TextInput>(null),
  ];

  const handleOtpChange = (value: string, index: number) => {
    if (!/^\d*$/.test(value)) return; // only digits
    const updated = [...otpDigits];
    updated[index] = value;
    setOtpDigits(updated);
    // Auto-focus next box
    if (value && index < 5) {
      otpRefs[index + 1].current?.focus();
    }
  };

  const handleOtpKeyPress = (
    e: NativeSyntheticEvent<TextInputKeyPressEventData>,
    index: number
  ) => {
    if (e.nativeEvent.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpRefs[index - 1].current?.focus();
    }
  };

  const getOtp = () => otpDigits.join("");

  // Step 1 — Send OTP via SendGrid email
  const handleSendOtp = async () => {
    if (!email.includes("@")) { setError("Enter a valid email"); return; }
    setLoading(true); setError(""); setMessage("");
    try {
      const res = await fetch(`${BASE_URL}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send OTP");
      setMessage("OTP sent to your email!");
      setStep("otp");
      setTimeout(() => otpRefs[0].current?.focus(), 300);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // Step 2 — Verify OTP
  const handleVerifyOtp = async () => {
    const otp = getOtp();
    if (otp.length !== 6) { setError("Enter all 6 digits"); return; }
    setLoading(true); setError("");
    try {
      const res = await fetch(`${BASE_URL}/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid OTP");
      setResetToken(data.resetToken);
      setMessage("OTP verified!");
      setStep("reset");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // Step 3 — Reset password
  const handleReset = async () => {
    if (newPassword.length < 6) { setError("Password must be at least 6 characters"); return; }
    if (newPassword !== confirm) { setError("Passwords do not match"); return; }
    setLoading(true); setError("");
    try {
      const res = await fetch(`${BASE_URL}/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resetToken, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to reset password");
      setMessage("Password reset successfully!");
      setTimeout(() => router.replace("/(auth)/signin"), 2000);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#F5EFE6" }}>
      {/* Header */}
      <View style={{ backgroundColor: "#1A1560", paddingHorizontal: 20, paddingTop: 56, paddingBottom: 40 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 16 }}>
          <Pressable
            onPress={() => step === "email" ? router.back() : setStep(step === "otp" ? "email" : "otp")}
            style={{ width: 34, height: 34, backgroundColor: "rgba(255,255,255,0.12)", borderRadius: 10, alignItems: "center", justifyContent: "center" }}
          >
            <Text style={{ color: "#fff", fontSize: 16 }}>←</Text>
          </Pressable>
          <Logo light />
        </View>
        <Text style={{ color: "#fff", fontSize: 24, fontWeight: "800", fontFamily: "Georgia", lineHeight: 30 }}>
          {step === "email" ? "Forgot Password?" :
           step === "otp"   ? "Enter OTP" :
                              "New Password"}
        </Text>
        <Text style={{ color: "rgba(255,255,255,0.5)", fontSize: 13, marginTop: 6 }}>
          {step === "email" ? "We'll send a code to your email" :
           step === "otp"   ? `Check your email — ${email}` :
                              "Choose a strong new password"}
        </Text>
      </View>

      <ScrollView style={{ flex: 1, paddingHorizontal: 24, paddingTop: 28 }} keyboardShouldPersistTaps="handled">

        {/* Progress dots */}
        <View style={{ flexDirection: "row", justifyContent: "center", gap: 8, marginBottom: 28 }}>
          {(["email", "otp", "reset"] as const).map((s) => (
            <View
              key={s}
              style={{
                width: step === s ? 24 : 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: step === s ? "#3D2C1E" : "#EDE8E3",
              }}
            />
          ))}
        </View>

        {/* Error */}
        {error !== "" && (
          <View style={{ backgroundColor: "#FEF2F2", borderWidth: 1, borderColor: "#C0392B", borderRadius: 12, padding: 12, marginBottom: 16 }}>
            <Text style={{ color: "#C0392B", fontSize: 12, fontWeight: "600" }}>⚠️ {error}</Text>
          </View>
        )}

        {/* Success */}
        {message !== "" && (
          <View style={{ backgroundColor: "#F0FDF4", borderWidth: 1, borderColor: "#4CAF50", borderRadius: 12, padding: 12, marginBottom: 16 }}>
            <Text style={{ color: "#166534", fontSize: 12, fontWeight: "600" }}>✅ {message}</Text>
          </View>
        )}

        {/* ── STEP 1: Email ── */}
        {step === "email" && (
          <>
            <Text style={{ fontSize: 11, fontWeight: "700", color: "#A0785A", marginBottom: 6, letterSpacing: 1, textTransform: "uppercase" }}>
              Email Address
            </Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="you@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor="#C4B5A5"
              style={{ backgroundColor: "#FFFDF9", borderWidth: 1, borderColor: "#EDE8E3", borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, fontSize: 14, color: "#3D2C1E", marginBottom: 24 }}
            />
            <Pressable
              onPress={handleSendOtp}
              disabled={loading}
              style={{ backgroundColor: "#3D2C1E", borderRadius: 16, paddingVertical: 16, alignItems: "center", flexDirection: "row", justifyContent: "center", gap: 8 }}
            >
              {loading && <Spinner color="#F5EFE6" />}
              <Text style={{ color: "#F5EFE6", fontWeight: "800", fontSize: 15, fontFamily: "Georgia" }}>
                {loading ? "Sending…" : "Send OTP →"}
              </Text>
            </Pressable>
          </>
        )}

        {/* ── STEP 2: OTP boxes ── */}
        {step === "otp" && (
          <>
            <Text style={{ fontSize: 11, fontWeight: "700", color: "#A0785A", marginBottom: 16, letterSpacing: 1, textTransform: "uppercase", textAlign: "center" }}>
              Enter 6-Digit Code
            </Text>

            {/* 6 individual OTP boxes */}
            <View style={{ flexDirection: "row", justifyContent: "center", gap: 10, marginBottom: 8 }}>
              {otpDigits.map((digit, index) => (
                <TextInput
                  key={index}
                  ref={otpRefs[index]}
                  value={digit}
                  onChangeText={(v) => handleOtpChange(v.slice(-1), index)}
                  onKeyPress={(e) => handleOtpKeyPress(e, index)}
                  keyboardType="number-pad"
                  maxLength={1}
                  selectTextOnFocus
                  style={{
                    width: 46,
                    height: 56,
                    borderWidth: 2,
                    borderColor: digit ? "#3D2C1E" : "#EDE8E3",
                    borderRadius: 12,
                    backgroundColor: digit ? "#FFFDF9" : "#FFFDF9",
                    fontSize: 24,
                    fontWeight: "800",
                    color: "#3D2C1E",
                    textAlign: "center",
                  }}
                />
              ))}
            </View>

            <Pressable onPress={handleSendOtp} style={{ alignSelf: "center", marginBottom: 24 }}>
              <Text style={{ color: "#A0785A", fontSize: 12, fontWeight: "700" }}>
                Didn't receive it? Resend OTP
              </Text>
            </Pressable>

            <Pressable
              onPress={handleVerifyOtp}
              disabled={loading}
              style={{ backgroundColor: "#3D2C1E", borderRadius: 16, paddingVertical: 16, alignItems: "center", flexDirection: "row", justifyContent: "center", gap: 8 }}
            >
              {loading && <Spinner color="#F5EFE6" />}
              <Text style={{ color: "#F5EFE6", fontWeight: "800", fontSize: 15, fontFamily: "Georgia" }}>
                {loading ? "Verifying…" : "Verify Code →"}
              </Text>
            </Pressable>
          </>
        )}

        {/* ── STEP 3: New Password ── */}
        {step === "reset" && (
          <>
            <Text style={{ fontSize: 11, fontWeight: "700", color: "#A0785A", marginBottom: 6, letterSpacing: 1, textTransform: "uppercase" }}>
              New Password
            </Text>
            <TextInput
              value={newPassword}
              onChangeText={setNewPassword}
              placeholder="Min. 6 characters"
              secureTextEntry
              placeholderTextColor="#C4B5A5"
              style={{ backgroundColor: "#FFFDF9", borderWidth: 1, borderColor: "#EDE8E3", borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, fontSize: 14, color: "#3D2C1E", marginBottom: 16 }}
            />
            <Text style={{ fontSize: 11, fontWeight: "700", color: "#A0785A", marginBottom: 6, letterSpacing: 1, textTransform: "uppercase" }}>
              Confirm Password
            </Text>
            <TextInput
              value={confirm}
              onChangeText={setConfirm}
              placeholder="Re-enter password"
              secureTextEntry
              placeholderTextColor="#C4B5A5"
              style={{ backgroundColor: "#FFFDF9", borderWidth: 1, borderColor: "#EDE8E3", borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, fontSize: 14, color: "#3D2C1E", marginBottom: 24 }}
            />
            <Pressable
              onPress={handleReset}
              disabled={loading}
              style={{ backgroundColor: "#C9A96E", borderRadius: 16, paddingVertical: 16, alignItems: "center", flexDirection: "row", justifyContent: "center", gap: 8 }}
            >
              {loading && <Spinner />}
              <Text style={{ color: "#3D2C1E", fontWeight: "800", fontSize: 15, fontFamily: "Georgia" }}>
                {loading ? "Resetting…" : "Reset Password →"}
              </Text>
            </Pressable>
          </>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}