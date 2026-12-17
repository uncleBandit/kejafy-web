import { api } from "./api";
import type {
  FeaturedPackage,
  Membership,
  MpesaPaymentInitiation,
  PaymentStatusResponse,
  SellerPlan,
} from "@/types";

// Money-related endpoints. kejafy-api has no customer wallet ("Reals") or
// transaction-history endpoint yet; what exists today is seller billing:
// plans, featured-listing packages, and M-Pesa / card payments with a
// per-transaction status poll. The customer wallet pages show an honest
// "coming soon" state until the API grows those endpoints.

export const walletService = {
  membership: () => api<Membership>("/api/v1/subscriptions/me"),
  plans: () => api<SellerPlan[]>("/api/v1/subscriptions/plans"),
  featuredPackages: () => api<FeaturedPackage[]>("/api/v1/featured/packages"),

  payPlanMpesa: (plan: string, phoneNumber: string) =>
    api<MpesaPaymentInitiation>("/api/v1/payments/mpesa/initiate", {
      method: "POST",
      body: { plan, phoneNumber },
    }),

  payFeatureMpesa: (listingId: number, featuredPackage: string, phoneNumber: string) =>
    api<MpesaPaymentInitiation>("/api/v1/payments/featured/mpesa/initiate", {
      method: "POST",
      body: { listingId, featuredPackage, phoneNumber },
    }),

  paymentStatus: (transactionId: number) =>
    api<PaymentStatusResponse>(`/api/v1/payments/${transactionId}/status`),
};
