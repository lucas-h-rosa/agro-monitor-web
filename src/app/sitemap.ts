import type { MetadataRoute } from "next";
import { national } from "@/lib/data";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/municipios/", "/economia/", "/clima/", "/mercado/", "/fontes/", ...national.states.map((state) => `/estados/${state.uf}/`)];
  return pages.map((path) => ({ url: `${SITE_URL}${path}`, lastModified: national.updatedAt }));
}
