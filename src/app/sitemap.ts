import type { MetadataRoute } from "next";
import { siteUrl } from "@/content/portfolio";

/** The whole site is one page. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: siteUrl }];
}
