import type { MetadataRoute } from "next";

/** Versión de muestra: nada se indexa. Cambiar al publicar la tienda real. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
