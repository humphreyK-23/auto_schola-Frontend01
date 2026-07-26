import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
 import { 
  User,
  getProfile,
  signUp as apiSignUp,
  signIn as apiSignIn
} from "../api";

type AuthContextType = {
  token: string | null;
  user: User | null;
  loading: boolean;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateUser: (updates: Partial<User>) => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside <AuthProvider>");
  return ctx;
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken]     = useState<string | null>(null);
  const [user, setUser]       = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  const restore = async () => {
  try {
    const stored = await AsyncStorage.getItem("schola_token");
    if (stored) {
      const storedUser = await AsyncStorage.getItem("schola_user");
      if (storedUser) {
        setToken(stored);
        setUser(JSON.parse(storedUser));
      } else {
        const profile = await getProfile(stored);
        setToken(stored);
        setUser(profile as any);
        await AsyncStorage.setItem("schola_user", JSON.stringify(profile));
      }
      }
    } catch {
    await AsyncStorage.removeItem("schola_token");
     await AsyncStorage.removeItem("schola_user");
     } finally {
    setLoading(false);
    }
   };
    restore();
  }, []);

    const signUp = async (name: string, email: string, password: string) => {
    const { token: t, user: u } = await apiSignUp(name, email, password);
    await AsyncStorage.setItem("schola_token", t);
    await AsyncStorage.setItem("schola_user", JSON.stringify(u));
    setToken(t);
    setUser(u as any);
    };

 
    const signIn = async (email: string, password: string) => {
    const { token: t, user: u } = await apiSignIn(email, password);
    await AsyncStorage.setItem("schola_token", t);
    await AsyncStorage.setItem("schola_user", JSON.stringify(u));
    setToken(t);
    setUser(u as any);
};

  // ── signOut ───────────────────────────────────────────────
  const signOut = async () => {
    await AsyncStorage.removeItem("schola_token");
    setToken(null);
    setUser(null);
  };

  // ── updateUser — for local optimistic updates ─────────────
  const updateUser = (updates: Partial<User>) => {
    setUser(prev => (prev ? { ...prev, ...updates } : prev));
  };

  return (
    <AuthContext.Provider
      value={{ token, user, loading, signUp, signIn, signOut, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}