import type { NextConfig } from "next";

// The file storage address, e.g. https://pub-123.r2.dev. Empty on your own computer.
const filesUrl = process.env.FILES_URL ?? "";
const isDev = process.env.NODE_ENV === "development";

// The Content Security Policy is a list for the browser: "load things only from these places".
// If someone ever manages to put a bad link or script in a page, the browser refuses it.
const contentSecurityPolicy = [
  "default-src 'self'", // 'self' means our own site
  // Next.js needs small scripts inside the page. Only development also needs 'unsafe-eval'.
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  `media-src 'self' ${filesUrl}`, // videos and subtitles
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'", // our forms can send only to our own site
  "frame-ancestors 'none'", // no other site can show EkTuk inside its own page
].join("; ");

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  poweredByHeader: false, // don't tell visitors which software we use

  async headers() {
    return [
      {
        source: "/:path*", // every page
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          { key: "X-Content-Type-Options", value: "nosniff" }, // don't guess file types
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;