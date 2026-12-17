/**
 * API calls go to /api/v1/* on this site; next.config.ts forwards them to
 * kejafy-api (by default the live server the Android app uses,
 * https://kejafy.unclecanvas.com). Keep this empty to use that proxy.
 */
export const API_URL = "";

/**
 * The backend's *web* Google OAuth client ID: the same value the Android app
 * uses as `kejafy.googleServerClientId` (GOOGLE_CLIENT_ID on the server).
 * The browser gets a Google ID token for it and posts it to
 * /api/v1/auth/google, exactly as the app does.
 */
export const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";

export const SITE_NAME = "Kejafy";
export const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "support@kejafy.com";

/** Default map centre: Nairobi CBD. */
export const DEFAULT_CENTER = { lat: -1.286389, lng: 36.817223 };
