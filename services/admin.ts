import { API_URL } from "@/lib/config";
import { api } from "./api";
import type {
  AgentApplication,
  ListingDetail,
  Page,
  Report,
  ReportStatus,
  VerificationLevel,
  VerificationEvidence,
} from "@/types";

type Paging = { page?: number; size?: number };

export const adminService = {
  pendingListings: ({ page = 0, size = 20 }: Paging = {}) =>
    api<Page<ListingDetail>>("/api/v1/admin/listings/pending", { query: { page, size } }),
  approveListing: (id: number) =>
    api<ListingDetail>(`/api/v1/admin/listings/${id}/approve`, { method: "POST" }),
  rejectListing: (id: number, reason?: string) =>
    api<ListingDetail>(`/api/v1/admin/listings/${id}/reject`, { method: "POST", body: { reason } }),
  archiveListing: (id: number) =>
    api<ListingDetail>(`/api/v1/admin/listings/${id}/archive`, { method: "POST" }),

  verifyListing: (
    id: number,
    body: { level: VerificationLevel; evidence: VerificationEvidence[]; notes?: string },
  ) => api<ListingDetail>(`/api/v1/admin/verification/listings/${id}/verify`, { method: "POST", body }),
  revokeVerification: (id: number, reason: string, misleading = false) =>
    api<ListingDetail>(`/api/v1/admin/verification/listings/${id}/revoke`, {
      method: "POST",
      body: { reason, misleading },
    }),

  pendingApplications: ({ page = 0, size = 20 }: Paging = {}) =>
    api<Page<AgentApplication>>("/api/v1/admin/agent-applications/pending", { query: { page, size } }),
  approveApplication: (id: number) =>
    api<AgentApplication>(`/api/v1/admin/agent-applications/${id}/approve`, { method: "POST" }),
  rejectApplication: (id: number, reason?: string) =>
    api<AgentApplication>(`/api/v1/admin/agent-applications/${id}/reject`, {
      method: "POST",
      body: { reason },
    }),
  /** Private KYC files are served through a short-lived redirect. */
  privateFileUrl: (reference: string) =>
    `${API_URL}/api/v1/admin/uploads/view?ref=${encodeURIComponent(reference)}`,

  pendingReports: ({ page = 0, size = 20 }: Paging = {}) =>
    api<Page<Report>>("/api/v1/admin/reports/pending", { query: { page, size } }),
  flaggedListings: ({ page = 0, size = 20 }: Paging = {}) =>
    api<Page<ListingDetail>>("/api/v1/admin/reports/flagged-listings", { query: { page, size } }),
  reviewReport: (
    id: number,
    body: { status: Exclude<ReportStatus, "PENDING">; resolutionNotes?: string; takeDownListing: boolean },
  ) => api<Report>(`/api/v1/admin/reports/${id}/review`, { method: "POST", body }),
};
