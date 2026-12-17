"use client";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { propertiesService } from "@/services/properties";
import type { ListingSearchFilter, ListingSearchSort } from "@/types";

export const listingKeys = {
  all: ["listings"] as const,
  feed: (filter: ListingSearchFilter) => ["listings", "feed", filter] as const,
  featured: ["listings", "featured"] as const,
  detail: (id: number | string) => ["listings", "detail", String(id)] as const,
  comments: (id: number | string) => ["listings", "comments", String(id)] as const,
  seller: (id: number | string) => ["listings", "seller", String(id)] as const,
  sellerListings: (id: number | string) => ["listings", "seller-listings", String(id)] as const,
};

const NUMBER_KEYS = [
  "lat",
  "lng",
  "radiusKm",
  "minPrice",
  "maxPrice",
  "minBedrooms",
  "minBathrooms",
  "maxNoiseLevel",
  "maxFloodRiskLevel",
  "minRoadAccessQuality",
  "minSecurityLevel",
  "minWaterReliability",
  "minPowerReliability",
] as const;

const STRING_KEYS = ["propertyType", "purpose", "neighbourhood", "requireAmenityType", "sort"] as const;

/** URLSearchParams -> API filter (only the keys the API understands). */
export function filterFromParams(params: URLSearchParams): ListingSearchFilter {
  const filter: Record<string, string | number> = {};
  for (const key of NUMBER_KEYS) {
    const raw = params.get(key);
    if (raw !== null && raw !== "" && !Number.isNaN(Number(raw))) filter[key] = Number(raw);
  }
  for (const key of STRING_KEYS) {
    const raw = params.get(key);
    if (raw) filter[key] = raw;
  }
  // The API only sorts by distance when it has a centre point.
  if (filter.sort === "DISTANCE" && (filter.lat === undefined || filter.lng === undefined)) delete filter.sort;
  return filter as ListingSearchFilter;
}

export function hasActiveFilters(filter: ListingSearchFilter) {
  return Object.keys(filter).some((k) => k !== "sort" || (filter.sort as ListingSearchSort) !== "NEWEST");
}

/**
 * Paged marketplace results. With no filters we use the feed (featured first,
 * then newest); with filters, the search endpoint.
 */
export function useListingSearch(filter: ListingSearchFilter, pageSize = 12) {
  const filtered = hasActiveFilters(filter);
  return useInfiniteQuery({
    queryKey: listingKeys.feed({ ...filter, size: pageSize }),
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      filtered
        ? propertiesService.search({ ...filter, page: pageParam, size: pageSize })
        : propertiesService.feed({ page: pageParam, size: pageSize }),
    getNextPageParam: (last) => (last.last ? undefined : last.number + 1),
  });
}

export function useFeaturedListings(size = 6) {
  return useQuery({
    queryKey: [...listingKeys.featured, size],
    queryFn: () => propertiesService.featured({ size }),
  });
}

export function useLatestListings(size = 6) {
  return useQuery({
    queryKey: ["listings", "latest", size],
    queryFn: () => propertiesService.feed({ size }),
  });
}

export function useListing(id: number | string) {
  return useQuery({
    queryKey: listingKeys.detail(id),
    queryFn: () => propertiesService.get(id),
    enabled: String(id) !== "",
  });
}
