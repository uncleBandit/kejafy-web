import type { NextConfig } from "next";

// The same server the Android app uses (KejafyNetworkClient.BASE_URL).
// Override with KEJAFY_API_URL (e.g. http://localhost:8080 for a local API).
const KEJAFY_API_URL = (process.env.KEJAFY_API_URL ?? "https://kejafy.unclecanvas.com").replace(/\/$/, "");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // The browser calls /api/v1/* on this site and Next forwards it to
  // kejafy-api. Same-origin means no CORS setup on the API, and the API's
  // session cookie lands on this site's domain, so sign-in works whichever
  // server we point at.
  async rewrites() {
    return [{ source: "/api/v1/:path*", destination: `${KEJAFY_API_URL}/api/v1/:path*` }];
  },
};

export default nextConfig;
