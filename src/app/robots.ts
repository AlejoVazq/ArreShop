import type { MetadataRoute } from "next";
import { appUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/superadmin", "/api"] }, sitemap: appUrl("/sitemap.xml") };
}
