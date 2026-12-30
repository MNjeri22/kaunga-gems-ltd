import type { MetadataRoute } from "next";
import { absolute, urls } from "./seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return urls.map((url) => ({ url: absolute(url) }));
}
