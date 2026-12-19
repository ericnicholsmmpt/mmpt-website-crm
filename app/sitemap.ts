import { pathFor, posts } from "./blog/posts";
import type { MetadataRoute } from "next";
import { siteUrl } from "../lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    "/services",
    "/services/baseball-performance",
    "/services/baseball-injury-rehab",
    "/blog",
    ...posts.map(pathFor),
    "/about",
    "/team",
    "/contact",
    "/privacy",
    "/terms",
    "/support",
  ].map((path) => ({ url: new URL(path, siteUrl).href }));
}
