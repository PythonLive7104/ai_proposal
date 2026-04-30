import { api } from "./api";

export type UserPlan = "free" | "pro" | "team";

export type UserMe = {
  id: string;
  name: string;
  email: string;
  date_joined: string;
  plan: UserPlan;
  upgrade_url: string;
};

export type AuthTokens = { access: string; refresh: string };

export async function signup(body: { name: string; email: string; password: string }) {
  const { data } = await api.post<AuthTokens & { user: UserMe }>("/api/auth/signup", body);
  return data;
}

export async function login(body: { email: string; password: string }) {
  const { data } = await api.post<AuthTokens>("/api/auth/login", body);
  return data;
}

export async function fetchMe() {
  const { data } = await api.get<UserMe>("/api/me");
  return data;
}

export async function updateMe(body: { name?: string }) {
  const { data } = await api.put<UserMe>("/api/me", body);
  return data;
}

export async function changePassword(body: { current_password: string; new_password: string }) {
  await api.post("/api/me/password", body);
}

export async function forgotPassword(email: string) {
  await api.post("/api/auth/forgot-password", { email });
}

export async function resetPassword(body: { uid: string; token: string; password: string }) {
  await api.post("/api/auth/reset-password", body);
}
