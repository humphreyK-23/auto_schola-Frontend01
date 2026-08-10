import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import * as api from "../api";
import { User } from "../api";

type AuthContextType = {
  token: string | null;
  user: User | null;
  loading: boolean;
  signUp: (firstName: string, lastName: string, email: string, password: string) => Promise<void>;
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
          // Check if token is expired
          try {
            const parts = stored.split(".");
            if (parts.length === 3) {
              const payload = JSON.parse(atob(parts[1]));
              const isExpired = payload.exp * 1000 < Date.now();
              if (isExpired) {
                console.log("Token expired — clearing session");
                await AsyncStorage.removeItem("schola_token");
                await AsyncStorage.removeItem("schola_user");
                setLoading(false);
                return;
              }
            }
          } catch {
            // If we can't parse the token clear it
            await AsyncStorage.removeItem("schola_token");
            await AsyncStorage.removeItem("schola_user");
            setLoading(false);
            return;
          }

          const storedUser = await AsyncStorage.getItem("schola_user");
          if (storedUser) {
            setToken(stored);
            setUser(JSON.parse(storedUser));
          } else {
            // Token exists but no user — fetch from backend
            try {
              const profile = await api.getProfile(stored);
              setToken(stored);
              setUser(profile as any);
              await AsyncStorage.setItem("schola_user", JSON.stringify(profile));
            } catch {
              await AsyncStorage.removeItem("schola_token");
            }
          }
        }
      } catch (e) {
        console.log("Restore error:", e);
        await AsyncStorage.removeItem("schola_token");
        await AsyncStorage.removeItem("schola_user");
      } finally {
        setLoading(false);
      }
    };
    restore();
  }, []);

  const signUp = async (
    firstName: string,
    lastName: string,
    email: string,
    password: string
  ) => {
    const { token: t, user: u } = await api.signUp(firstName, lastName, email, password);
    await AsyncStorage.setItem("schola_token", t);
    await AsyncStorage.setItem("schola_user", JSON.stringify(u));
    setToken(t);
    setUser(u as any);
  };

  const signIn = async (email: string, password: string) => {
    const { token: t, user: u } = await api.signIn(email, password);
    await AsyncStorage.setItem("schola_token", t);
    await AsyncStorage.setItem("schola_user", JSON.stringify(u));
    setToken(t);
    setUser(u as any);
  };

  const signOut = async () => {
    if (token) {
      try { await api.signOut(token); } catch {}
    }
    await AsyncStorage.removeItem("schola_token");
    await AsyncStorage.removeItem("schola_user");
    setToken(null);
    setUser(null);
  };

  const updateUser = (updates: Partial<User>) => {
    setUser(prev => {
      if (!prev) return prev;
      const updated = { ...prev, ...updates };
      AsyncStorage.setItem("schola_user", JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <AuthContext.Provider
      value={{ token, user, loading, signUp, signIn, signOut, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}