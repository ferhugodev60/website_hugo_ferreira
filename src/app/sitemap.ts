import type { MetadataRoute } from "next";
import { site } from "@/data/site";

// Seule la page d'accueil est à référencer : les pages légales sont en noindex
export default function sitemap(): MetadataRoute.Sitemap {
    return [{ url: `${site.url}/`, lastModified: new Date(), changeFrequency: "monthly", priority: 1 }];
}
