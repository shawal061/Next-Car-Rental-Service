import type { MetadataRoute } from "next";
import { env } from "@/env";
import { getAllVehicles } from "@/lib/fleet/repository";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/cars`, changeFrequency: "weekly", priority: 0.9 },
    ...getAllVehicles().map((v) => ({
      url: `${base}/cars/${v.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
