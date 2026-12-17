import { api } from "./api";
import type {
  AgentApplication,
  AgentApplicationRequest,
  AuthUser,
  HomePreferences,
  UpdateHomePreferencesRequest,
  UpdateProfileRequest,
  UserProfile,
} from "@/types";

// Kejafy signs people in with Google only, the same way the Android app does:
// the browser gets a Google ID token (Google Identity Services) and posts it
// to /api/v1/auth/google, which starts a session (cookie). Everything below
// rides on that cookie.

export const authService = {
  signInWithGoogle: (idToken: string) =>
    api<AuthUser>("/api/v1/auth/google", { method: "POST", body: { idToken } }),
  me: () => api<AuthUser>("/api/v1/auth/me"),
  logout: () => api<void>("/api/v1/auth/logout", { method: "POST" }),

  profile: () => api<UserProfile>("/api/v1/users/me"),
  updateProfile: (body: UpdateProfileRequest) =>
    api<UserProfile>("/api/v1/users/me", { method: "PATCH", body }),

  preferences: () => api<HomePreferences>("/api/v1/users/me/preferences"),
  updatePreferences: (body: UpdateHomePreferencesRequest) =>
    api<HomePreferences>("/api/v1/users/me/preferences", { method: "PUT", body }),

  /** Customer -> agent/owner verification (KYC). */
  myAgentApplication: () => api<AgentApplication>("/api/v1/agent-applications/me"),
  applyAsAgent: (body: AgentApplicationRequest) =>
    api<AgentApplication>("/api/v1/agent-applications", { method: "POST", body }),
};
