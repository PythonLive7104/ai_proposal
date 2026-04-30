import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { UserMe } from "@/services/auth";

type AuthState = {
  access: string | null;
  refresh: string | null;
  user: UserMe | null;
  setTokens: (access: string, refresh: string) => void;
  setUser: (user: UserMe | null) => void;
  clearAuth: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      access: null,
      refresh: null,
      user: null,
      setTokens: (access, refresh) => set({ access, refresh }),
      setUser: (user) => set({ user }),
      clearAuth: () => set({ access: null, refresh: null, user: null }),
    }),
    { name: "proposal.auth" },
  ),
);
