import { api } from "./api";
import type {
  AddListingAmenityRequest,
  AddListingVideoRequest,
  Comment,
  CreateListingRequest,
  ListingDetail,
  ListingFeedItem,
  ListingSearchFilter,
  Page,
  ReportReason,
  SellerProfile,
  SellerStandingResponse,
  UpdateEnvironmentProfileRequest,
  UpdateListingRequest,
} from "@/types";

type Paging = { page?: number; size?: number };

/** Public marketplace: published listings, gated (locked) for guests. */
export const propertiesService = {
  feed: ({ page = 0, size = 12 }: Paging = {}) =>
    api<Page<ListingFeedItem>>("/api/v1/feed", { query: { page, size } }),

  featured: ({ page = 0, size = 6 }: Paging = {}) =>
    api<Page<ListingFeedItem>>("/api/v1/feed/featured", { query: { page, size } }),

  search: ({ page = 0, size = 12, ...filter }: ListingSearchFilter) =>
    api<Page<ListingFeedItem>>("/api/v1/feed/search", {
      query: { ...filter, page, size } as Record<string, string | number | undefined>,
    }),

  get: (id: number | string) => api<ListingFeedItem>(`/api/v1/feed/${id}`),

  seller: (sellerId: number | string) => api<SellerProfile>(`/api/v1/feed/sellers/${sellerId}`),
  sellerListings: (sellerId: number | string, { page = 0, size = 12 }: Paging = {}) =>
    api<Page<ListingFeedItem>>(`/api/v1/feed/sellers/${sellerId}/listings`, { query: { page, size } }),

  like: (id: number) => api<void>(`/api/v1/listings/${id}/like`, { method: "POST" }),
  unlike: (id: number) => api<void>(`/api/v1/listings/${id}/like`, { method: "DELETE" }),

  comments: (id: number | string, { page = 0, size = 50 }: Paging = {}) =>
    api<Page<Comment>>(`/api/v1/listings/${id}/comments`, { query: { page, size } }),
  addComment: (id: number, body: string, parentCommentId?: number) =>
    api<Comment>(`/api/v1/listings/${id}/comments`, { method: "POST", body: { body, parentCommentId } }),
  deleteComment: (id: number, commentId: number) =>
    api<void>(`/api/v1/listings/${id}/comments/${commentId}`, { method: "DELETE" }),

  reportListing: (id: number, reason: ReportReason, details?: string) =>
    api(`/api/v1/reports/listings/${id}`, { method: "POST", body: { reason, details } }),
  reportAgent: (agentId: number, reason: ReportReason, details?: string) =>
    api(`/api/v1/reports/agents/${agentId}`, { method: "POST", body: { reason, details } }),
};

/** Agent / property-owner listing management (role AGENT). */
export const agentListingsService = {
  mine: ({ page = 0, size = 20 }: Paging = {}) =>
    api<Page<ListingDetail>>("/api/v1/agent/listings", { query: { page, size } }),
  get: (id: number | string) => api<ListingDetail>(`/api/v1/agent/listings/${id}`),
  create: (body: CreateListingRequest) =>
    api<ListingDetail>("/api/v1/agent/listings", { method: "POST", body }),
  update: (id: number, body: UpdateListingRequest) =>
    api<ListingDetail>(`/api/v1/agent/listings/${id}`, { method: "PATCH", body }),
  addVideo: (id: number, body: AddListingVideoRequest) =>
    api<ListingDetail>(`/api/v1/agent/listings/${id}/videos`, { method: "POST", body }),
  addAmenity: (id: number, body: AddListingAmenityRequest) =>
    api<ListingDetail>(`/api/v1/agent/listings/${id}/amenities`, { method: "POST", body }),
  removeAmenity: (id: number, amenityId: number) =>
    api<ListingDetail>(`/api/v1/agent/listings/${id}/amenities/${amenityId}`, { method: "DELETE" }),
  updateEnvironment: (id: number, body: UpdateEnvironmentProfileRequest) =>
    api<ListingDetail>(`/api/v1/agent/listings/${id}/environment-profile`, { method: "PUT", body }),
  submit: (id: number) => api<ListingDetail>(`/api/v1/agent/listings/${id}/submit`, { method: "POST" }),
  archive: (id: number) => api<ListingDetail>(`/api/v1/agent/listings/${id}/archive`, { method: "POST" }),

  standing: () => api<SellerStandingResponse>("/api/v1/standing/me"),
};
