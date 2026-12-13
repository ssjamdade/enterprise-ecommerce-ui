import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User } from "../types/auth";

export type ActingRole = "CUSTOMER" | "SELLER" | "ADMIN";

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: User | null;
  actingRole: ActingRole;

  setAuth: (
    accessToken: string,
    refreshToken: string,
    user: User,
    actingRole?: ActingRole
  ) => void;

  setActingRole: (role: ActingRole) => void;

  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      actingRole: "CUSTOMER",

      setAuth: (accessToken, refreshToken, user, explicitRole) => {
        let nextRole: ActingRole = explicitRole ?? get().actingRole ?? "CUSTOMER";
        const roles = user?.roles || [];
        const hasAdmin = roles.includes("ROLE_ADMIN") || roles.includes("ADMIN");
        const hasSeller = roles.includes("ROLE_SELLER") || roles.includes("SELLER");

        if (!explicitRole) {
          if (hasAdmin && !roles.includes("ROLE_CUSTOMER")) {
            nextRole = "ADMIN";
          } else if (nextRole === "ADMIN" && !hasAdmin) {
            nextRole = "CUSTOMER";
          } else if (nextRole === "SELLER" && !hasSeller) {
            nextRole = "CUSTOMER";
          }
        }

        set({
          accessToken,
          refreshToken,
          user,
          actingRole: nextRole,
        });
      },

      setActingRole: (actingRole) => set({ actingRole }),

      clearAuth: () =>
        set({
          accessToken: null,
          refreshToken: null,
          user: null,
          actingRole: "CUSTOMER",
        }),
    }),
    {
      name: "auth-storage",
    }
  )
);
