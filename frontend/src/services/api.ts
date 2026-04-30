import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";

import { useAuthStore } from "@/store/authStore";

const baseURL = import.meta.env.VITE_API_BASE ?? "";

export const api = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccess(): Promise<string | null> {
  const refresh = useAuthStore.getState().refresh;
  if (!refresh) return null;
  if (!refreshPromise) {
    refreshPromise = axios
      .post<{ access: string }>(`${baseURL}/api/auth/refresh`, { refresh })
      .then((r) => {
        const access = r.data.access;
        useAuthStore.getState().setTokens(access, refresh);
        return access;
      })
      .catch(() => {
        useAuthStore.getState().clearAuth();
        return null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = useAuthStore.getState().access;
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError & { config?: InternalAxiosRequestConfig & { _retry?: boolean } }) => {
    const original = error.config;
    if (!original || original._retry) return Promise.reject(error);
    if (error.response?.status === 401 && original.url?.includes("/auth/refresh")) {
      useAuthStore.getState().clearAuth();
      return Promise.reject(error);
    }
    if (error.response?.status === 401) {
      original._retry = true;
      const access = await refreshAccess();
      if (!access) return Promise.reject(error);
      if (original.headers) original.headers.Authorization = `Bearer ${access}`;
      return api(original);
    }
    return Promise.reject(error);
  },
);

export type ApiError = { detail?: unknown; [key: string]: unknown };

function detailToMessage(detail: unknown): string | null {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    const parts = detail.map((x) => {
      if (typeof x === "string") return x;
      if (x && typeof x === "object") return JSON.stringify(x);
      return String(x);
    });
    if (parts.length) return parts.join(" ");
  }
  return null;
}

function firstFieldError(data: Record<string, unknown>): string | null {
  for (const v of Object.values(data)) {
    if (typeof v === "string") return v;
    if (Array.isArray(v) && v.length && typeof v[0] === "string") return v[0];
  }
  return null;
}

export function getErrorMessage(err: unknown, fallback = "Something went wrong") {
  if (axios.isAxiosError(err)) {
    if (!err.response) {
      return err.message && err.message !== "Network Error" ? err.message : "Network error — check your connection and API URL.";
    }
    const data = err.response.data as ApiError | Record<string, unknown> | undefined;
    if (data && typeof data === "object") {
      const fromDetail = detailToMessage(data.detail);
      if (fromDetail) return fromDetail;
      const skip = new Set(["detail"]);
      const rest = Object.fromEntries(Object.entries(data).filter(([k]) => !skip.has(k)));
      const fromFields = firstFieldError(rest);
      if (fromFields) return fromFields;
    }
    const status = err.response.status;
    if (status === 429) return "Too many requests. Wait a minute and try again.";
    if (status === 401 || status === 403) return "Session expired or not allowed. Sign in again.";
    if (status >= 500) return "Server error. Try again later.";
    return err.message || fallback;
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}
