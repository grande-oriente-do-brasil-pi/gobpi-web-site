const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.gobpi.org";

export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/portal", "/login", "/api"],
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
