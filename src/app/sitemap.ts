import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/theatre", "/film"].map((path) => ({ url: `${siteConfig.url}${path}` }));
}
