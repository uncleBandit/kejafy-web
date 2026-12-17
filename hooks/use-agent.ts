"use client";

import { useQuery } from "@tanstack/react-query";
import { agentListingsService } from "@/services/properties";
import { walletService } from "@/services/wallet";

export const agentKeys = {
  listings: ["agent", "listings"] as const,
  listing: (id: number | string) => ["agent", "listing", String(id)] as const,
  standing: ["agent", "standing"] as const,
  membership: ["agent", "membership"] as const,
  featuredPackages: ["agent", "featured-packages"] as const,
};

/** All of the seller's listings (plans cap at ~100, so one large page is enough). */
export function useMyListings() {
  return useQuery({
    queryKey: agentKeys.listings,
    queryFn: () => agentListingsService.mine({ size: 200 }),
  });
}

export function useMyListing(id: number | string) {
  return useQuery({ queryKey: agentKeys.listing(id), queryFn: () => agentListingsService.get(id) });
}

export function useStanding() {
  return useQuery({ queryKey: agentKeys.standing, queryFn: agentListingsService.standing });
}

export function useMembership() {
  return useQuery({ queryKey: agentKeys.membership, queryFn: walletService.membership });
}

export function useFeaturedPackages() {
  return useQuery({ queryKey: agentKeys.featuredPackages, queryFn: walletService.featuredPackages });
}
