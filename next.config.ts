import type { NextConfig } from "next";

// GSAP uses new Function() internally when registering plugins (ScrollTrigger, SplitText, etc.)
// unsafe-eval is required. unsafe-inline is required for Next.js inline scripts.
const YOUTUBE = "https://www.youtube-nocookie.com https://www.youtube.com";

const cspHeader = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-eval' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  // Images des articles
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' ws: wss:",
  // Vidéos YouTube intégrées aux articles
  `frame-src ${YOUTUBE}`,
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Articles lus sur le disque, y compris par les images de partage générées à la demande
  outputFileTracingIncludes: { "/blog/**": ["./content/posts/**"] },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: cspHeader },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
