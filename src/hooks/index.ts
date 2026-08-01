import { useCallback, useEffect, useState } from "react";
import * as api from "../api";
import {
  Category, OnboardingStep,
  SavedScholarship,
  Scholarship,
  User,
  UserStats,
} from "../api";
import { useAuth } from "../context/AuthContext";

// ── Home ──────────────────────────────────────────────────
export function useHomeData() {
  const { token } = useAuth();
  const [stats, setStats]     = useState<UserStats | null>(null);
  const [matches, setMatches] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (!token) return;
    try {
      setLoading(true); setError(null);
      const [s, m] = await Promise.all([
        api.getUserStats(token),
        api.getMatches(token),
      ]);
      setStats(s); setMatches(m);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { refetch(); }, [refetch]);
  return { stats, matches, loading, error, refetch };
}

// ── Explore ───────────────────────────────────────────────
export function useExploreData() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [trending, setTrending]     = useState<Scholarship[]>([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState<string | null>(null);

  const refetch = useCallback(async () => {
    try {
      setLoading(true); setError(null);
      const [c, t] = await Promise.all([
        api.getCategories(),
        api.getTrending(),
      ]);
      setCategories(c); setTrending(t);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refetch(); }, [refetch]);
  return { categories, trending, loading, error, refetch };
}

// ── Search ────────────────────────────────────────────────
export function useSearch(query: string) {
  const { token } = useAuth();
  const [results, setResults] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    const t = setTimeout(async () => {
      try {
        setLoading(true); setError(null);
        const res = await api.searchScholarships(query);
        setResults(res);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Search failed");
      } finally {
        setLoading(false);
      }
    }, 400);
    return () => clearTimeout(t);
  }, [query]);

  return { results, loading, error };
}

// ── Detail ────────────────────────────────────────────────
export function useScholarshipDetail(id: string) {
  const { token } = useAuth();
  const [scholarship, setScholarship] = useState<Scholarship | null>(null);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState<string | null>(null);
  const [saved, setSaved]             = useState(false);
  const [savePending, setSavePending] = useState(false);

  const refetch = useCallback(async () => {
    try {
      setLoading(true); setError(null);
      const s = await api.getScholarship(id);
      setScholarship(s);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { refetch(); }, [refetch]);

  const toggleSave = async () => {
    if (!token || savePending) return;
    setSavePending(true);
    try {
      if (saved) {
        await api.unsaveScholarship(token, id);
        setSaved(false);
      } else {
        await api.saveScholarship(token, id);
        setSaved(true);
      }
    } finally {
      setSavePending(false);
    }
  };

  return { scholarship, loading, error, refetch, saved, toggleSave, savePending };
}

// ── Saved ─────────────────────────────────────────────────
export function useSaved() {
  const { token } = useAuth();
  const [saved, setSaved]     = useState<SavedScholarship[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (!token) return;
    try {
      setLoading(true); setError(null);
      const s = await api.getSaved(token);
      setSaved(s);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { refetch(); }, [refetch]);
  return { saved, loading, error, refetch };
}

// ── Profile ───────────────────────────────────────────────
export function useProfile() {
  const { token, updateUser } = useAuth();
  const [profile, setProfile]   = useState<User | null>(null);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState<string | null>(null);
  const [savingGpa, setSavingGpa] = useState(false);

  const refetch = useCallback(async () => {
    if (!token) return;
    try {
      setLoading(true); setError(null);
      const p = await api.getProfile(token);
      setProfile(p);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { refetch(); }, [refetch]);

  const saveGpa = async (gpa: string) => {
    if (!token) return;
    setSavingGpa(true);
    try {
      const updated = await api.updateProfile(token, { gpa });
      setProfile(updated as any);
      updateUser({ gpa } as any);
    } finally {
      setSavingGpa(false);
    }
  };

  return { profile, loading, error, refetch, saveGpa, savingGpa };
}

// ── Onboarding ────────────────────────────────────────────
export function useOnboarding() {
  const { token } = useAuth();
  const [steps, setSteps]           = useState<OnboardingStep[]>([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const refetch = useCallback(async () => {
    try {
      setLoading(true); setError(null);
      const s = await api.getOnboardingSteps();
      setSteps(s);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refetch(); }, [refetch]);

   const submit = async (answers: Record<string, string[]>) => {
  if (!token) {
    console.log("No token found");
    return false;
  }
  setSubmitting(true);
  try {
    console.log("Submitting answers:", JSON.stringify(answers));
    await api.submitOnboarding(token, answers);
    return true;
  } catch (e) {
    console.log("Submit error:", e);
    return false;
  } finally {
    setSubmitting(false);
  }
};
  return { steps, loading, error, refetch, submit, submitting };
}