function remoteHost(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return null;
  }
}

const remoteHosts = [
  process.env.R2_NEWS_IMAGES_PUBLIC_URL,
  process.env.R2_BOLETINS_PUBLIC_URL,
]
  .map(remoteHost)
  .filter(Boolean);

const isProd = process.env.NODE_ENV === "production";

// Fotos de notícias são enviadas pelo navegador direto ao R2 (URL pré-assinada).
const r2UploadOrigin = process.env.CLOUDFLARE_ACCOUNT_ID
  ? `https://${process.env.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`
  : "https://*.r2.cloudflarestorage.com";

const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com${isProd ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' https: data: blob:",
  "font-src 'self' data:",
  `connect-src 'self' https://vitals.vercel-insights.com https://cloudflareinsights.com ${r2UploadOrigin}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: CSP },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
];

if (isProd) {
  SECURITY_HEADERS.push({
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  });
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ["node-pg-migrate", "pg"],
  experimental: {
    serverActions: {
      bodySizeLimit: "20mb",
    },
  },
  images: {
    remotePatterns: remoteHosts.map((hostname) => ({
      protocol: "https",
      hostname,
    })),
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: SECURITY_HEADERS,
      },
    ];
  },
};

export default nextConfig;
