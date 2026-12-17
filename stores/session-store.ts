"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

/**
 * Where to send someone after Google sign-in. The OAuth round trip leaves
 * the site entirely, so the target survives in sessionStorage.
 */
interface SessionState {
  returnTo: string | null;
  setReturnTo: (path: string | null) => void;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      returnTo: null,
      setReturnTo: (returnTo) => set({ returnTo }),
    }),
    { name: "kejafy-session", storage: createJSONStorage(() => sessionStorage) },
  ),
);
