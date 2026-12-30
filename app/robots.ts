import type { MetadataRoute } from "next";
import { absolute } from "./seo";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const path = new URL(absolute("/")).pathname.replace(/\/$/, "");
  return { rules: { userAgent: "*", allow: path + "/", disallow: [path + "/admin/", path + "/investor-portal/"] }, sitemap: absolute("/sitemap.xml") };
}
