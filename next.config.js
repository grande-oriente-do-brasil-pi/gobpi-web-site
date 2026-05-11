/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ["node-pg-migrate", "pg"],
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
