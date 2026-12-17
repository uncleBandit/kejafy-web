import { api } from "./api";
import type { Conversation, Message, Page } from "@/types";

// "Enquiries" in the web app are the API's chat conversations: a customer
// starts one from a listing, and the seller replies from their dashboard.

export const enquiriesService = {
  start: (listingId: number) =>
    api<Conversation>(`/api/v1/listings/${listingId}/chat`, { method: "POST" }),

  list: ({ page = 0, size = 30 }: { page?: number; size?: number } = {}) =>
    api<Page<Conversation>>("/api/v1/conversations", { query: { page, size } }),

  messages: (conversationId: number | string, { page = 0, size = 100 } = {}) =>
    api<Page<Message>>(`/api/v1/conversations/${conversationId}/messages`, { query: { page, size } }),

  send: (conversationId: number | string, body: string) =>
    api<Message>(`/api/v1/conversations/${conversationId}/messages`, { method: "POST", body: { body } }),
};
