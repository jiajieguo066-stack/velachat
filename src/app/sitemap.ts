import type { MetadataRoute } from "next";
import { brand } from "../../brand.config";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/pricing", "/privacy", "/terms", "/login", "/signup"];
  return paths.map((path) => ({
    url: `${brand.url}${path === "/" ? "" : path}`,
    lastModified: new Date("2026-12-23T00:00:00.000Z"),
    changeFrequency: path === "/" || path === "/pricing" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.7,
  }));
}
