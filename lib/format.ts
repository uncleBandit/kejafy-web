import type {
  AmenityType,
  ListingFeedItem,
  ListingPurpose,
  ListingStatus,
  PropertyType,
  ReportReason,
  SellerType,
  VerificationEvidence,
  VerificationLevel,
} from "@/types";

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  APARTMENT: "Apartment",
  HOUSE: "House",
  TOWNHOUSE: "Townhouse",
  BEDSITTER: "Bedsitter",
  STUDIO: "Studio",
  LAND: "Land",
  COMMERCIAL: "Commercial",
  OFFICE: "Office",
  OTHER: "Other",
};

export const PURPOSE_LABELS: Record<ListingPurpose, string> = {
  FOR_RENT: "For rent",
  FOR_SALE: "For sale",
};

export const STATUS_LABELS: Record<ListingStatus, string> = {
  DRAFT: "Draft",
  PENDING_REVIEW: "Pending verification",
  PUBLISHED: "Live",
  REJECTED: "Rejected",
  ARCHIVED: "Archived",
};

export const VERIFICATION_LABELS: Record<VerificationLevel, string> = {
  DOCUMENTS_CHECKED: "Documents checked",
  INSPECTED: "Inspected on site",
};

export const SELLER_TYPE_LABELS: Record<SellerType, string> = {
  AGENT: "Agent",
  OWNER: "Property owner",
  DEVELOPER: "Developer",
};

export const REPORT_REASON_LABELS: Record<ReportReason, string> = {
  FAKE_OR_NONEXISTENT_PROPERTY: "Fake or non-existent property",
  ALREADY_SOLD_OR_RENTED: "Already sold or rented",
  DUPLICATE_LISTING: "Duplicate listing",
  MISLEADING_PRICE_OR_DETAILS: "Misleading price or details",
  UPFRONT_PAYMENT_REQUEST: "Asked for payment before viewing",
  IMPERSONATING_AGENT: "Impersonating an agent",
  OFFENSIVE_OR_ABUSIVE: "Offensive or abusive",
  OTHER: "Something else",
};

export const EVIDENCE_LABELS: Record<VerificationEvidence, string> = {
  OWNERSHIP_DOCUMENT: "Ownership document",
  AGENT_AUTHORITY: "Agent authority letter",
  SITE_VISIT: "Site visit",
  MEDIA_MATCHES_PROPERTY: "Media matches property",
  OWNER_CONTACT_CONFIRMED: "Owner contact confirmed",
  OTHER: "Other",
};

export const AMENITY_TYPES: AmenityType[] = [
  "PRIMARY_SCHOOL",
  "SECONDARY_SCHOOL",
  "UNIVERSITY",
  "HOSPITAL",
  "CLINIC",
  "PHARMACY",
  "MATATU_STAGE",
  "BUS_STOP",
  "TRAIN_STATION",
  "TARMAC_ROAD_ACCESS",
  "SUPERMARKET",
  "SHOPPING_MALL",
  "MARKET",
  "POLICE_STATION",
  "GATED_ESTATE_SECURITY",
  "PARK",
  "GYM",
  "RECREATION_CENTER",
  "BANK",
  "ATM",
  "RESTAURANT",
  "PLACE_OF_WORSHIP",
  "PETROL_STATION",
  "OTHER",
];

/** "MATATU_STAGE" -> "Matatu stage" */
export function humanize(value: string | null | undefined) {
  if (!value) return "";
  const s = value.toLowerCase().replace(/_/g, " ");
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function formatPrice(amount: number | null | undefined, currency = "KES") {
  if (amount === null || amount === undefined) return "—";
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: currency || "KES",
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Compact price for cards and map pins: KES 85K, KES 12.5M. */
export function formatPriceCompact(amount: number | null | undefined, currency = "KES") {
  if (amount === null || amount === undefined) return "—";
  const compact = new Intl.NumberFormat("en-KE", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(amount);
  return `${currency || "KES"} ${compact}`;
}

export function priceSuffix(purpose: ListingPurpose | null | undefined) {
  return purpose === "FOR_RENT" ? "/mo" : "";
}

export function formatDate(value: string | null | undefined, opts?: Intl.DateTimeFormatOptions) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-KE", opts ?? { day: "numeric", month: "short", year: "numeric" }).format(
    new Date(value),
  );
}

export function formatRelative(value: string | null | undefined) {
  if (!value) return "";
  const diff = Date.now() - new Date(value).getTime();
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(value, { day: "numeric", month: "short" });
}

export function bedroomsLabel(bedrooms: number | null | undefined) {
  if (bedrooms === null || bedrooms === undefined) return null;
  if (bedrooms === 0) return "Studio";
  return `${bedrooms} bed${bedrooms === 1 ? "" : "s"}`;
}

export function listingCover(listing: Pick<ListingFeedItem, "videos">) {
  const sorted = [...(listing.videos ?? [])].sort((a, b) => a.displayOrder - b.displayOrder);
  return sorted.find((v) => v.thumbnailUrl)?.thumbnailUrl ?? null;
}

export function initials(name: string | null | undefined) {
  if (!name) return "K";
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}
