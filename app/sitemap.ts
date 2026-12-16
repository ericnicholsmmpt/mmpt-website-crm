import type { MetadataRoute } from "next";
import { siteUrl } from "../lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    "/services",
    "/services/baseball-performance",
    "/services/baseball-injury-rehab",
    "/about",
    "/team",
    "/contact",
    "/privacy",
    "/terms",
    "/support",
  ].map((path) => ({ url: new URL(path, siteUrl).href }));
}
