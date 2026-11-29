import type { MetadataRoute } from "next";

import { SECTION_URL } from "@/lib/alternates";

// Served at /rimworld/robots.txt; the domain's own /robots.txt is the portal's.
// Pages stay out of the index by their own meta tag until the section's first
// release (app/[lang]/layout.tsx).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SECTION_URL}/sitemap.xml`,
  };
}
