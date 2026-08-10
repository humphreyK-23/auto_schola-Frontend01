const BASE_URL = "http://192.168.0.123:8080";

export type User = {
  id: string;
  name: string;
  firstName?: string;
  lastName?: string;
  email: string;
  initials: string;
  completion: number;
  tags: string[];
  edu: string;
  major: string;
  gpa: string | null;
  grad: string;
  onboarded: boolean;
  stats: { matches: number; saved: number; applied: number; won: number };
};

export type AuthResponse = { token: string; user: User };

export type Scholarship = {
  id: string;
  title: string;
  amount: number;
  deadline: string;
  tags: string[];
  match: number;
  about?: string;
  eligibility?: string;
  requirements?: string;
  applicationUrl?: string;
};

export type SavedScholarship = Scholarship & {
  status: "Not started" | "In progress" | "Submitted";
};

export type Category = {
  id: string;
  label: string;
  icon: string;
  count: number;
};

export type OnboardingStep = {
  id: string;
  label: string;
  multi: boolean;
  options: { id: string; label: string }[];
};

export type UserStats = {
  matches: number;
  available: number;
  applied: number;
};

async function api<T>(
  endpoint: string,
  options?: RequestInit,
  token?: string
): Promise<T> {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || `Error ${res.status}`);
  }
  return res.json();
}

// ── Auth ──────────────────────────────────────────────────
export const signUp = (
  firstName: string,
  lastName: string,
  email: string,
  password: string
) =>
  api<AuthResponse>("/auth/signup", {
    method: "POST",
    body: JSON.stringify({ firstName, lastName, email, password }),
  });

export const signIn = (email: string, password: string) =>
  api<AuthResponse>("/auth/signin", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

export const signOut = (token: string) =>
  api<{ ok: boolean }>("/auth/signout", { method: "POST" }, token);

// ── Onboarding ────────────────────────────────────────────
export const getOnboardingSteps = () =>
  api<OnboardingStep[]>("/onboarding/steps");

export const submitOnboarding = (
  token: string,
  answers: Record<string, string[]>
) =>
  api<User>("/onboarding/submit", {
    method: "POST",
    body: JSON.stringify({ answers }),
  }, token);

// ── Home ──────────────────────────────────────────────────
export const getUserStats = (token: string) =>
  api<UserStats>("/users/me/stats", {}, token);

export const getMatches = (token: string) =>
  api<Scholarship[]>("/users/me/matches", {}, token);

// ── Explore ───────────────────────────────────────────────
export const getCategories = () =>
  api<Category[]>("/categories");

export const getTrending = () =>
  api<Scholarship[]>("/scholarships/trending");

export const searchScholarships = (query: string) =>
  api<Scholarship[]>(`/scholarships/search?q=${encodeURIComponent(query)}`);

// ── Detail ────────────────────────────────────────────────
export const getScholarship = (id: string) =>
  api<Scholarship>(`/scholarships/${id}`);

export const saveScholarship = (token: string, id: string) =>
  api<{ ok: boolean }>("/users/me/saved", {
    method: "POST",
    body: JSON.stringify({ scholarshipId: id }),
  }, token);

export const unsaveScholarship = (token: string, id: string) =>
  api<{ ok: boolean }>(`/users/me/saved/${id}`, { method: "DELETE" }, token);

// ── Mark Applied ──────────────────────────────────────────
export const markApplied = (token: string, scholarshipId: string) =>
  api<{ ok: boolean; appliedCount: number }>(
    `/users/me/applied/${scholarshipId}`,
    { method: "POST" },
    token
  );

// ── Saved ─────────────────────────────────────────────────
export const getSaved = (token: string) =>
  api<SavedScholarship[]>("/users/me/saved", {}, token);

// ── Profile ───────────────────────────────────────────────
export const getProfile = (token: string) =>
  api<User>("/users/me/profile", {}, token);

export const updateProfile = (token: string, updates: Partial<User>) =>
  api<User>("/users/me/profile", {
    method: "PATCH",
    body: JSON.stringify(updates),
  }, token);