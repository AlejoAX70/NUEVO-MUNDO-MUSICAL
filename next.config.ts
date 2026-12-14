import type { NextConfig } from "next";

/**
 * Quién puede mostrar la vista previa (`/cms-preview`) dentro de un iframe: el panel de administración.
 * `CMS_PANEL_ORIGINS` (orígenes separados por espacio) lo cambia sin tocar el código; se lee al
 * hacer el build. Sin ella: el panel de producción y, fuera de producción, el panel local.
 */
const panelOrigins =
  process.env.CMS_PANEL_ORIGINS?.trim() ||
  ["https://www.jmrgstock.com.co", "https://jmrgstock.com.co", process.env.NODE_ENV !== "production" ? "http://localhost:3000" : ""].filter(Boolean).join(" ");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/cms-preview",
        headers: [
          { key: "Content-Security-Policy", value: `frame-ancestors 'self' ${panelOrigins}` },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
    ];
  },
};

export default nextConfig;
