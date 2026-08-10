import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { AsyncState, Logo, Spinner, Tag } from "../../component";
import { useAuth } from "../../context/AuthContext";
import { useProfile } from "../../hooks";

export default function ProfileScreen() {
  const router = useRouter();
  const { signOut } = useAuth();
  const { profile, loading, error, refetch, saveGpa, savingGpa } = useProfile();

   useFocusEffect(
  useCallback(() => {
    refetch();
  }, [refetch])
);


  // ── GPA ────────────────────────────────────────────────
  const [editingGpa,   setEditingGpa]   = useState(false);
  const [gpaInput,     setGpaInput]     = useState("");

  // ── Major ──────────────────────────────────────────────
  const [editingMajor, setEditingMajor] = useState(false);
  const [majorInput,   setMajorInput]   = useState("");
  const [localMajor,   setLocalMajor]   = useState<string | null>(null);

  // ── Graduation ─────────────────────────────────────────
  const [editingGrad,  setEditingGrad]  = useState(false);
  const [gradInput,    setGradInput]    = useState("");
  const [localGrad,    setLocalGrad]    = useState<string | null>(null);

  // ── Sign out ───────────────────────────────────────────
  const [signingOut,   setSigningOut]   = useState(false);

  // ── Handlers ───────────────────────────────────────────
  const handleSaveGpa = () => {
    if (!gpaInput.trim()) return;
    saveGpa(gpaInput.trim())
      .then(() => setEditingGpa(false))
      .catch(() => {});
  };

  const handleSaveMajor = () => {
    if (!majorInput.trim()) return;
    setLocalMajor(majorInput.trim());
    // TEMPORARY — when backend ready:
    // updateProfile(token, { major: majorInput.trim() })
    setEditingMajor(false);
  };

  const handleSaveGrad = () => {
    if (!gradInput.trim()) return;
    setLocalGrad(gradInput.trim());
    // TEMPORARY — when backend ready:
    // updateProfile(token, { grad: gradInput.trim() })
    setEditingGrad(false);
  };

  const handleSignOut = () => {
    setSigningOut(true);
    signOut()
      .then(() => router.replace("/(auth)/signin"))
      .catch(() => setSigningOut(false));
  };

  return (
    <View className="flex-1 bg-linen">

      {/* ── INDIGO HEADER ───────────────────────────────── */}
      <View className="bg-indigo px-5 pt-14 pb-6">
        <View className="mb-4"><Logo light /></View>
        <AsyncState loading={loading} error={error} onRetry={refetch}>
          {profile && (
            <>
              <View className="flex-row items-center gap-3.5">
                <View className="w-14 h-14 bg-gold rounded-2xl items-center justify-center">
                  <Text className="font-black text-xl text-walnut font-serif">
                    {profile.initials}
                  </Text>
                </View>
                <View className="flex-1">
                  <Text className="text-white text-lg font-black font-serif">
                    {profile.firstName && profile.lastName
                      ? `${profile.firstName} ${profile.lastName}`
                      : profile.name}
                  </Text>
                  <Text className="text-white/45 text-xs">{profile.email}</Text>
                </View>
              </View>

              <View className="bg-white/10 rounded-2xl p-3.5 mt-4">
                <View className="flex-row justify-between mb-1.5">
                  <Text className="text-white/65 text-[11px] font-bold">
                    Profile Completion
                  </Text>
                  <Text className="text-gold text-[11px] font-black">
                    {profile.completion}%
                  </Text>
                </View>
                <View className="bg-white/15 rounded h-1.5">
                  <View
                    className="bg-gold rounded h-1.5"
                    style={{ width: `${profile.completion}%` }}
                  />
                </View>
                <Text className="text-white/40 text-[10px] mt-1.5">
                  Add your GPA to unlock more matches
                </Text>
              </View>
            </>
          )}
        </AsyncState>
      </View>

      {!loading && !error && profile && (
        <ScrollView className="flex-1 px-3.5 pt-3.5">

          {/* ── CARD 1: PROFILE TAGS ──────────────────────── */}
          <View className="bg-cream border border-sand rounded-2xl p-4 mb-2.5">
            <Text className="font-black text-walnut text-xs font-serif mb-2.5">
               My Profile Tags
            </Text>
            <View className="flex-row flex-wrap gap-1.5">
              {profile.tags.map(t => <Tag key={t} label={t} />)}
              <Pressable className="bg-indigo rounded-full px-2.5 py-0.5">
                <Text className="text-white text-[10px] font-bold">+ Add</Text>
              </Pressable>
            </View>
          </View>

          {/* ── CARD 2: ACADEMIC INFO ─────────────────────── */}
          <View className="bg-cream border border-sand rounded-2xl p-4 mb-2.5">
            <Text className="font-black text-walnut text-xs font-serif mb-2.5">
              🎓 Academic Info
            </Text>

            {/* Education Level — static */}
            <View className="flex-row justify-between py-2 border-b border-sand">
              <Text className="text-terracotta text-xs">Education Level</Text>
              <Text className="text-walnut text-xs font-bold">
                {profile.edu || "—"}
              </Text>
            </View>

            {/* Major — tappable to edit */}
            {!editingMajor ? (
              <Pressable
                onPress={() => {
                  setMajorInput(localMajor ?? profile.major ?? "");
                  setEditingMajor(true);
                }}
                className="flex-row justify-between py-2 border-b border-sand"
              >
                <Text className="text-terracotta text-xs">Major</Text>
                <Text
                  className={`text-xs font-bold ${
                    (localMajor ?? profile.major) ? "text-walnut" : "text-gold"
                  }`}
                >
                  {(localMajor ?? profile.major) || "— tap to add"}
                </Text>
              </Pressable>
            ) : (
              <View className="py-2 border-b border-sand">
                <View className="flex-row gap-2 items-center">
                  <TextInput
                    autoFocus
                    value={majorInput}
                    onChangeText={setMajorInput}
                    onSubmitEditing={handleSaveMajor}
                    placeholder="e.g. Computer Science"
                    placeholderTextColor="#C4B5A5"
                    className="flex-1 border border-gold rounded-lg px-3 py-1.5 text-xs font-bold text-walnut"
                  />
                  <Pressable
                    onPress={handleSaveMajor}
                    className="bg-walnut rounded-lg px-3 py-1.5 items-center justify-center"
                    style={{ minWidth: 46 }}
                  >
                    <Text className="text-linen text-[11px] font-bold">Save</Text>
                  </Pressable>
                  <Pressable onPress={() => setEditingMajor(false)}>
                    <Text className="text-terracotta text-xs font-bold">✕</Text>
                  </Pressable>
                </View>
              </View>
            )}

            {/* GPA — tappable to edit */}
            {!editingGpa ? (
              <Pressable
                onPress={() => {
                  setGpaInput(profile.gpa ?? "");
                  setEditingGpa(true);
                }}
                className="flex-row justify-between py-2 border-b border-sand"
              >
                <Text className="text-terracotta text-xs">GPA</Text>
                <Text
                  className={`text-xs font-bold ${
                    profile.gpa ? "text-walnut" : "text-gold"
                  }`}
                >
                  {profile.gpa ?? "— tap to add"}
                </Text>
              </Pressable>
            ) : (
              <View className="py-2 border-b border-sand">
                <View className="flex-row gap-2 items-center">
                  <TextInput
                    autoFocus
                    value={gpaInput}
                    onChangeText={setGpaInput}
                    onSubmitEditing={handleSaveGpa}
                    placeholder="e.g. 3.8"
                    placeholderTextColor="#C4B5A5"
                    keyboardType="decimal-pad"
                    className="flex-1 border border-gold rounded-lg px-3 py-1.5 text-xs font-bold text-walnut"
                  />
                  <Pressable
                    onPress={handleSaveGpa}
                    disabled={savingGpa}
                    className="bg-walnut rounded-lg px-3 py-1.5 items-center justify-center"
                    style={{ minWidth: 46 }}
                  >
                    {savingGpa
                      ? <Spinner color="#F5EFE6" />
                      : <Text className="text-linen text-[11px] font-bold">Save</Text>
                    }
                  </Pressable>
                  <Pressable onPress={() => setEditingGpa(false)}>
                    <Text className="text-terracotta text-xs font-bold">✕</Text>
                  </Pressable>
                </View>
              </View>
            )}

            {/* Graduation — tappable to edit */}
            {!editingGrad ? (
              <Pressable
                onPress={() => {
                  setGradInput(localGrad ?? profile.grad ?? "");
                  setEditingGrad(true);
                }}
                className="flex-row justify-between py-2"
              >
                <Text className="text-terracotta text-xs">Graduation</Text>
                <Text
                  className={`text-xs font-bold ${
                    (localGrad ?? profile.grad) ? "text-walnut" : "text-gold"
                  }`}
                >
                  {(localGrad ?? profile.grad) || "— tap to add"}
                </Text>
              </Pressable>
            ) : (
              <View className="py-2">
                <View className="flex-row gap-2 items-center">
                  <TextInput
                    autoFocus
                    value={gradInput}
                    onChangeText={setGradInput}
                    onSubmitEditing={handleSaveGrad}
                    placeholder="e.g. May 2027"
                    placeholderTextColor="#C4B5A5"
                    className="flex-1 border border-gold rounded-lg px-3 py-1.5 text-xs font-bold text-walnut"
                  />
                  <Pressable
                    onPress={handleSaveGrad}
                    className="bg-walnut rounded-lg px-3 py-1.5 items-center justify-center"
                    style={{ minWidth: 46 }}
                  >
                    <Text className="text-linen text-[11px] font-bold">Save</Text>
                  </Pressable>
                  <Pressable onPress={() => setEditingGrad(false)}>
                    <Text className="text-terracotta text-xs font-bold">✕</Text>
                  </Pressable>
                </View>
              </View>
            )}
          </View>

          {/* ── CARD 3: ACTIVITY ──────────────────────────── */}
          <View className="bg-cream border border-sand rounded-2xl p-4 mb-2.5">
            <Text className="font-black text-walnut text-xs font-serif mb-2.5">
               My Activity
            </Text>
            <View className="flex-row gap-2.5">
              {[
                [profile.stats.matches, "Matches"],
                [profile.stats.saved,   "Saved"],
                [profile.stats.applied, "Applied"],
                [profile.stats.won,     "Won"],
              ].map(([v, l]) => (
                <View
                  key={String(l)}
                  className="flex-1 bg-linen rounded-xl py-2.5 items-center"
                >
                  <Text className="font-black text-walnut text-base">{v}</Text>
                  <Text className="text-[9px] text-terracotta font-semibold mt-0.5">
                    {l}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* ── CARD 4: SETTINGS ──────────────────────────── */}
          <View className="bg-cream border border-sand rounded-2xl p-4 mb-6">
            <Text className="font-black text-walnut text-xs font-serif mb-2.5">
               Settings
            </Text>

            <Pressable
              onPress={() => router.push("/notifications")}
              className="flex-row justify-between items-center py-2.5 border-b border-sand"
            >
              <Text className="text-walnut text-[13px]">
                Notification Preferences
              </Text>
              <Text className="text-terracotta">›</Text>
            </Pressable>

            <Pressable
              onPress={() => router.push("/privacy")}
              className="flex-row justify-between items-center py-2.5 border-b border-sand"
            >
              <Text className="text-walnut text-[13px]">Privacy & Data</Text>
              <Text className="text-terracotta">›</Text>
            </Pressable>

            <Pressable
              onPress={() => router.push("/help")}
              className="flex-row justify-between items-center py-2.5 border-b border-sand"
            >
              <Text className="text-walnut text-[13px]">Help & Support</Text>
              <Text className="text-terracotta">›</Text>
            </Pressable>

            <Pressable
              onPress={handleSignOut}
              className="items-center py-3 flex-row justify-center gap-2"
            >
              {signingOut
                ? <ActivityIndicator color="#B85C3A" size="small" />
                : <Text className="text-rust text-[13px] font-bold">Sign Out</Text>
              }
            </Pressable>
          </View>

        </ScrollView>
      )}
    </View>
  );
}