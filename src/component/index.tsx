import { Ionicons } from "@expo/vector-icons";
import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

export const Spinner = ({
  color = "#3D2C1E",
  size = "small" as "small" | "large",
}) => <ActivityIndicator color={color} size={size} />;

export const Tag = ({
  label,
  light = false,
}: {
  label: string;
  light?: boolean;
}) => (
  <View
    className={`rounded-full px-2.5 py-0.5 ${light ? "bg-white/20" : "bg-sand"}`}
  >
    <Text
      className={`text-[10px] font-bold ${light ? "text-white" : "text-terracotta"}`}
    >
      {label}
    </Text>
  </View>
);

export const ScholarshipCard = ({
  scholarship,
  onPress,
}: {
  scholarship: {
    title: string;
    amount: number;
    deadline: string;
    tags: string[];
    match: number;
  };
  onPress?: () => void;
}) => (
  <Pressable
    onPress={onPress}
    className="bg-cream border border-sand rounded-2xl p-4 mb-2.5"
    style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
  >
    <View className="flex-row justify-between gap-2">
      <View className="flex-1">
        <Text className="font-bold text-walnut text-[13px] mb-1 leading-tight">
          {scholarship.title}
        </Text>
        <Text className="font-black text-walnut text-lg">
          ${scholarship.amount.toLocaleString()}
          <Text className="font-normal text-[11px] text-terracotta"> /yr</Text>
        </Text>
        <View className="flex-row flex-wrap gap-1.5 mt-2">
          {scholarship.tags.map((t) => (
            <Tag key={t} label={t} />
          ))}
        </View>
      </View>
      <View className="items-center w-11 shrink-0">
        <Text
          className="font-black text-[15px]"
          style={{ color: scholarship.match >= 90 ? "#C9A96E" : "#3D2C1E" }}
        >
          {scholarship.match}%
        </Text>
        <Text className="text-[8px] text-terracotta font-semibold">match</Text>
      </View>
    </View>
    <View className="flex-row justify-between items-center mt-2.5">
      <Text className="text-rust text-[11px] font-bold">
        {scholarship.deadline}
      </Text>
      <Pressable className="bg-walnut rounded-lg px-3.5 py-1.5">
        <Text className="text-linen text-[11px] font-bold">Apply →</Text>
      </Pressable>
    </View>
  </Pressable>
);

export const AsyncState = ({
  loading,
  error,
  isEmpty = false,
  emptyMessage = "Nothing here yet.",
  onRetry,
  children,
}: {
  loading: boolean;
  error: string | null;
  isEmpty?: boolean;
  emptyMessage?: string;
  onRetry?: () => void;
  children: React.ReactNode;
}) => {
  if (loading) {
    return (
      <View className="py-10 items-center">
        <Spinner />
      </View>
    );
  }
  if (error) {
    return (
      <View className="py-10 px-6 items-center">
        <Text className="text-terracotta text-sm text-center mb-3">
          {error}
        </Text>
        {onRetry && (
          <Pressable
            onPress={onRetry}
            className="bg-walnut rounded-full px-5 py-2"
          >
            <Text className="text-linen text-xs font-bold">Retry</Text>
          </Pressable>
        )}
      </View>
    );
  }
  if (isEmpty) {
    return (
      <View className="py-10 px-6 items-center">
        <Text className="text-terracotta text-sm text-center">
          {emptyMessage}
        </Text>
      </View>
    );
  }
  return <>{children}</>;
};

export const FormInput = ({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  error,
  keyboardType = "default" as any,
  trailingIcon,
  onTrailingIconPress,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  error?: string;
  keyboardType?: any;
  trailingIcon?: string;
  onTrailingIconPress?: () => void;
}) => (
  <View className="mb-4">
    <Text className="text-[11px] font-bold text-terracotta mb-1.5 tracking-wide uppercase">
      {label}
    </Text>
    <View className="relative">
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize="none"
        placeholderTextColor="#C4B5A5"
        className={`bg-cream border rounded-xl px-4 py-3 text-sm text-walnut ${
          error ? "border-error" : "border-sand"
        } ${trailingIcon ? "pr-10" : ""}`}
      />
      {trailingIcon && onTrailingIconPress && (
        <Pressable
          onPress={onTrailingIconPress}
          className="absolute right-3 top-1/2 -translate-y-1/2"
          hitSlop={10}
        >
          <Ionicons name={trailingIcon as any} size={20} color="#3D2C1E" />
        </Pressable>
      )}
    </View>
    {error && <Text className="text-error text-[11px] mt-1">{error}</Text>}
  </View>
);

export const Logo = ({ light = false }: { light?: boolean }) => (
  <Text
    style={{
      fontFamily: "Georgia",
      fontSize: 22,
      fontWeight: "800",
      letterSpacing: -0.5,
      color: light ? "#FFFFFF" : "#3D2C1E",
    }}
  >
    schola<Text style={{ color: "#C9A96E" }}>.</Text>
  </Text>
);
