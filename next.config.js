/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ["node-pg-migrate", "pg"],
  experimental: {
    serverActions: {
      bodySizeLimit: "20mb",
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;
