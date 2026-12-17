// Types mirror the DTOs in kejafy-api (Spring Boot). Keep them in step with
// the Java records under src/main/java/com/pitahmzalendo/kejafy/**/dto.
// Java LocalDateTime / Instant arrive as ISO-8601 strings; BigDecimal as numbers.

export type UserRole = "CUSTOMER" | "AGENT" | "ADMIN";
export type SellerType = "AGENT" | "OWNER" | "DEVELOPER";
export type SellerStanding = "GOOD" | "WARNING" | "RESTRICTED" | "SUSPENDED";

export type PropertyType =
  | "APARTMENT"
  | "HOUSE"
  | "TOWNHOUSE"
  | "BEDSITTER"
  | "STUDIO"
  | "LAND"
  | "COMMERCIAL"
  | "OFFICE"
  | "OTHER";

export type ListingPurpose = "FOR_RENT" | "FOR_SALE";
export type ListingStatus =
  | "DRAFT"
  | "PENDING_REVIEW"
  | "PUBLISHED"
  | "REJECTED"
  | "ARCHIVED";
export type VerificationLevel = "DOCUMENTS_CHECKED" | "INSPECTED";
export type ListingSearchSort = "NEWEST" | "PRICE_ASC" | "PRICE_DESC" | "DISTANCE";
export type EnvironmentSource = "AGENT_SELF_REPORTED" | "ADMIN_ASSESSED";

export type AmenityType =
  | "PRIMARY_SCHOOL"
  | "SECONDARY_SCHOOL"
  | "UNIVERSITY"
  | "HOSPITAL"
  | "CLINIC"
  | "PHARMACY"
  | "MATATU_STAGE"
  | "BUS_STOP"
  | "TRAIN_STATION"
  | "TARMAC_ROAD_ACCESS"
  | "SUPERMARKET"
  | "SHOPPING_MALL"
  | "MARKET"
  | "POLICE_STATION"
  | "GATED_ESTATE_SECURITY"
  | "PARK"
  | "GYM"
  | "RECREATION_CENTER"
  | "BANK"
  | "ATM"
  | "RESTAURANT"
  | "PLACE_OF_WORSHIP"
  | "PETROL_STATION"
  | "OTHER";

export type AmenityCategory =
  | "EDUCATION"
  | "HEALTHCARE"
  | "TRANSPORT"
  | "SHOPPING"
  | "SECURITY"
  | "RECREATION"
  | "FINANCIAL"
  | "WORSHIP"
  | "DINING"
  | "FUEL"
  | "OTHER";

export type AgentApplicationStatus = "PENDING" | "APPROVED" | "REJECTED";
export type HomeIntent = "RENT" | "BUY" | "INVEST";
export type ReportReason =
  | "FAKE_OR_NONEXISTENT_PROPERTY"
  | "ALREADY_SOLD_OR_RENTED"
  | "DUPLICATE_LISTING"
  | "MISLEADING_PRICE_OR_DETAILS"
  | "UPFRONT_PAYMENT_REQUEST"
  | "IMPERSONATING_AGENT"
  | "OFFENSIVE_OR_ABUSIVE"
  | "OTHER";
export type ReportStatus = "PENDING" | "ACTION_TAKEN" | "DISMISSED";
export type ReportTargetType = "LISTING" | "AGENT";
export type PaymentStatus = "PENDING" | "SUCCEEDED" | "FAILED" | "EXPIRED";
export type PaymentPurpose = "PLAN" | "FEATURED_LISTING";
export type VerificationEvidence =
  | "OWNERSHIP_DOCUMENT"
  | "AGENT_AUTHORITY"
  | "SITE_VISIT"
  | "MEDIA_MATCHES_PROPERTY"
  | "OWNER_CONTACT_CONFIRMED"
  | "OTHER";
export type UploadPurpose =
  | "LISTING_VIDEO"
  | "LISTING_PHOTO"
  | "KYC_DOCUMENT"
  | "VERIFICATION_EVIDENCE"
  | "AVATAR";

/** Spring Data `Page<T>` as serialised by the API. */
export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

export interface ApiErrorBody {
  timestamp?: string;
  status: number;
  error?: string;
  message?: string;
  fieldErrors?: Record<string, string> | null;
}

// ---------- Users ----------

export interface AuthUser {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
}

export interface UserProfile {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string | null;
  avatarUrl: string | null;
  role: UserRole;
  sellerType: SellerType | null;
}

export interface UpdateProfileRequest {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  avatarUrl?: string;
}

export interface HomePreferences {
  saved: boolean;
  intent: HomeIntent | null;
  neighbourhood: string | null;
  propertyTypes: PropertyType[];
  minPrice: number | null;
  maxPrice: number | null;
  minBedrooms: number | null;
  notificationsEnabled: boolean;
  updatedAt: string | null;
}

export type UpdateHomePreferencesRequest = Omit<HomePreferences, "saved" | "updatedAt">;

// ---------- Listings ----------

export interface ListingVideo {
  id: number;
  videoUrl: string;
  thumbnailUrl: string | null;
  durationSeconds: number | null;
  displayOrder: number;
}

export interface ListingAmenity {
  id: number;
  type: AmenityType;
  category: AmenityCategory;
  name: string;
  distanceKm: number;
  walkingMinutes: number | null;
  source: string;
}

export interface EnvironmentProfile {
  noiseLevel: number | null;
  floodRiskLevel: number | null;
  roadAccessQuality: number | null;
  securityLevel: number | null;
  waterReliability: number | null;
  powerReliability: number | null;
  source: EnvironmentSource | null;
  assessedAt: string | null;
}

/**
 * A published listing as the marketplace sees it. Guests get `locked: true`
 * cards: title, description, price and location are null until they sign in.
 */
export interface ListingFeedItem {
  id: number;
  locked: boolean;
  verified: boolean;
  verificationLevel: VerificationLevel | null;
  featured: boolean;
  videos: ListingVideo[];
  likeCount: number;
  likedByMe: boolean;
  commentCount: number;
  amenities: ListingAmenity[];
  environmentProfile: EnvironmentProfile | null;
  title: string | null;
  description: string | null;
  propertyType: PropertyType | null;
  purpose: ListingPurpose | null;
  priceAmount: number | null;
  priceCurrency: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  neighbourhood: string | null;
  latitude: number | null;
  longitude: number | null;
  distanceKm: number | null;
  sellerId: number | null;
  sellerName: string | null;
  sellerAvatarUrl: string | null;
}

/** A listing as its owning agent (or an admin) sees it, any status. */
export interface ListingDetail {
  id: number;
  agentId: number;
  agentName: string;
  agentPhone: string | null;
  title: string;
  description: string;
  propertyType: PropertyType;
  purpose: ListingPurpose;
  priceAmount: number;
  priceCurrency: string;
  bedrooms: number | null;
  bathrooms: number | null;
  neighbourhood: string;
  latitude: number;
  longitude: number;
  status: ListingStatus;
  rejectionReason: string | null;
  verified: boolean;
  verificationLevel: VerificationLevel | null;
  flaggedForReview: boolean;
  reportCount: number;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  videos: ListingVideo[];
  amenities: ListingAmenity[];
  environmentProfile: EnvironmentProfile | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
  featured: boolean;
  featuredUntil: string | null;
}

export interface CreateListingRequest {
  title: string;
  description: string;
  propertyType: PropertyType;
  purpose: ListingPurpose;
  priceAmount: number;
  bedrooms?: number | null;
  bathrooms?: number | null;
  neighbourhood: string;
  latitude: number;
  longitude: number;
}

export type UpdateListingRequest = Partial<CreateListingRequest>;

export interface AddListingVideoRequest {
  videoUrl: string;
  thumbnailUrl?: string | null;
  durationSeconds?: number | null;
}

export interface AddListingAmenityRequest {
  type: AmenityType;
  name: string;
  distanceKm: number;
  walkingMinutes?: number | null;
}

export type UpdateEnvironmentProfileRequest = Omit<EnvironmentProfile, "source" | "assessedAt">;

export interface ListingSearchFilter {
  lat?: number;
  lng?: number;
  radiusKm?: number;
  propertyType?: PropertyType;
  purpose?: ListingPurpose;
  minPrice?: number;
  maxPrice?: number;
  minBedrooms?: number;
  minBathrooms?: number;
  neighbourhood?: string;
  maxNoiseLevel?: number;
  maxFloodRiskLevel?: number;
  minRoadAccessQuality?: number;
  minSecurityLevel?: number;
  minWaterReliability?: number;
  minPowerReliability?: number;
  requireAmenityType?: AmenityType;
  sort?: ListingSearchSort;
  page?: number;
  size?: number;
}

export interface SellerProfile {
  id: number;
  name: string;
  avatarUrl: string | null;
  sellerType: SellerType | null;
  memberSince: string | null;
  liveListings: number;
  verifiedListings: number;
  locked: boolean;
}

export interface Comment {
  id: number;
  listingId: number;
  authorId: number;
  authorName: string;
  authorAvatarUrl: string | null;
  parentCommentId: number | null;
  body: string;
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
}

// ---------- Enquiries (chat) ----------

export interface Conversation {
  id: number;
  otherParticipantId: number;
  otherParticipantName: string;
  otherParticipantAvatarUrl: string | null;
  otherParticipantIsSeller: boolean;
  originListingId: number | null;
  originListingTitle: string | null;
  unreadCount: number;
  createdAt: string;
  lastMessageAt: string | null;
}

export interface Message {
  id: number;
  conversationId: number;
  senderId: number;
  senderName: string;
  mine: boolean;
  body: string;
  createdAt: string;
  readAt: string | null;
}

// ---------- Agents, standing, verification ----------

export interface AgentApplicationRequest {
  sellerType?: SellerType;
  idNumber: string;
  idDocumentFrontUrl: string;
  idDocumentBackUrl?: string;
  selfieUrl?: string;
}

export interface AgentApplication {
  id: number;
  applicantId: number;
  applicantName: string;
  sellerType: SellerType | null;
  idNumber: string;
  idDocumentFrontUrl: string;
  idDocumentBackUrl: string | null;
  selfieUrl: string | null;
  status: AgentApplicationStatus;
  rejectionReason: string | null;
  submittedAt: string;
  reviewedAt: string | null;
}

export interface Strike {
  id: number;
  reason: string;
  listingId: number | null;
  reportId: number | null;
  notes: string | null;
  active: boolean;
  createdAt: string;
  expiresAt: string | null;
  liftedAt: string | null;
  liftReason: string | null;
}

export interface SellerStandingResponse {
  sellerId: number;
  standing: SellerStanding;
  activeStrikes: number;
  strikesUntilRestricted: number;
  strikesUntilSuspended: number;
  canSubmitListings: boolean;
  canFeatureListings: boolean;
  listingsVisible: boolean;
  strikes: Strike[];
}

export interface VerifyListingRequest {
  level: VerificationLevel;
  evidence: VerificationEvidence[];
  documents?: string[];
  notes?: string;
}

// ---------- Reports ----------

export interface Report {
  id: number;
  targetType: ReportTargetType;
  reportedListingId: number | null;
  reportedListingTitle: string | null;
  reportedAgentId: number | null;
  reportedAgentName: string | null;
  reporterId: number;
  reporterName: string;
  reason: ReportReason;
  details: string | null;
  status: ReportStatus;
  resolutionNotes: string | null;
  reviewedById: number | null;
  createdAt: string;
  reviewedAt: string | null;
}

// ---------- Plans, featuring, payments ----------

export interface SellerPlan {
  code: string;
  name: string;
  description: string | null;
  price: number;
  currency: string;
  listingLimit: number | null;
  unlimitedListings: boolean;
  durationMonths: number;
  active: boolean;
  displayOrder: number;
}

export interface Membership {
  freePeriodActive: boolean;
  freePeriodEndsAt: string | null;
  active: boolean;
  plan: string | null;
  planName: string | null;
  expiresAt: string | null;
  listingLimit: number | null;
  activeListings: number;
  freeListingLimit: number;
  canBuyPlans: boolean;
  plans: SellerPlan[];
}

export interface FeaturedPackage {
  code: string;
  name: string;
  description: string | null;
  price: number;
  currency: string;
  durationDays: number;
  active: boolean;
  displayOrder: number;
}

export interface MpesaPaymentInitiation {
  transactionId: number;
  checkoutRequestId: string;
  message: string;
}

export interface PaymentStatusResponse {
  transactionId: number;
  purpose: PaymentPurpose;
  provider: string;
  status: PaymentStatus;
  plan: string | null;
  listingId: number | null;
  featuredPackage: string | null;
  featureDays: number | null;
  amount: number;
  currency: string;
  providerReceipt: string | null;
  failureReason: string | null;
}

// ---------- Uploads ----------

export interface UploadResponse {
  uploadUrl: string;
  method: string;
  headers: Record<string, string>;
  fileUrl: string;
  expiresAt: string;
}
