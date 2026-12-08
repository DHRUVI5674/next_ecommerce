"use client";

import { create } from "zustand";
import type { AuthUser } from "@/lib/auth";

interface AuthState {
  user: AuthUser | null;
  isLoading: boolean;
  initialized: boolean;
  setUser: (user: AuthUser | null) => void;
  fetchUser: () => Promise<AuthUser | null>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: false,
  initialized: false,

  setUser: (user) => set({ user, initialized: true }),

  fetchUser: async () => {
    set({ isLoading: true });
    try {
      const res = await fetch("/api/auth/me", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) {
        set({ user: null, isLoading: false, initialized: true });
        return null;
      }
      const data = (await res.json()) as { user?: AuthUser };
      const user = data.user ?? null;
      set({ user, isLoading: false, initialized: true });
      return user;
    } catch {
      set({ user: null, isLoading: false, initialized: true });
      return null;
    }
  },

  logout: async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } finally {
      set({ user: null, initialized: true });
    }
  },
}));
