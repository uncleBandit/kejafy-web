"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { ApiError } from "@/services/api";
import { authService } from "@/services/auth";
import { useSavedStore } from "@/stores/saved-store";
import { useSessionStore } from "@/stores/session-store";
import type { AuthUser, UserRole } from "@/types";

export const authKeys = {
  me: ["auth", "me"] as const,
  profile: ["auth", "profile"] as const,
  preferences: ["auth", "preferences"] as const,
  application: ["auth", "agent-application"] as const,
};

/** The signed-in user, or null for guests. Never throws on 401. */
export function useAuth() {
  const query = useQuery<AuthUser | null>({
    queryKey: authKeys.me,
    queryFn: async () => {
      try {
        return await authService.me();
      } catch (error) {
        if (error instanceof ApiError && (error.status === 401 || error.status === 403)) return null;
        throw error;
      }
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const user = query.data ?? null;
  return {
    user,
    isLoading: query.isPending,
    isError: query.isError,
    isSignedIn: !!user,
    hasRole: (...roles: UserRole[]) => !!user && roles.includes(user.role),
  };
}

/**
 * Sends the user to the sign-in page, remembering where to come back to.
 * (Google's button has to be clicked on the page itself, so sign-in can't
 * start from an arbitrary button.)
 */
export function useSignIn() {
  const router = useRouter();
  const setReturnTo = useSessionStore((s) => s.setReturnTo);
  return (returnTo?: string) => {
    const target =
      returnTo ?? (typeof window !== "undefined" ? window.location.pathname + window.location.search : null);
    setReturnTo(target && !target.startsWith("/login") ? target : null);
    router.push("/login");
  };
}

export function useSignOut() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const clearSaved = useSavedStore((s) => s.clear);
  return useMutation({
    mutationFn: () => authService.logout(),
    onSettled: () => {
      queryClient.setQueryData(authKeys.me, null);
      queryClient.removeQueries({ predicate: (q) => q.queryKey[0] !== "auth" });
      clearSaved();
      router.push("/");
    },
  });
}

/** Where a user of each role lands after sign-in. */
export function homeFor(role: UserRole | undefined) {
  if (role === "ADMIN") return "/admin/dashboard";
  if (role === "AGENT") return "/agent/dashboard";
  return "/dashboard";
}
