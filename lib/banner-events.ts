/**
 * Avisa al panel que un banner se mostró (`view`) o que alguien le dio clic (`click`), para las
 * cifras de «Banners». La vista se cuenta una vez por pestaña y banner. Si falla, se ignora.
 */
export function trackBanner(id: string, type: "view" | "click"): void {
  if (typeof window === "undefined") return;
  if (type === "view") {
    const key = `nmm_banner_view_${id}`;
    try {
      if (sessionStorage.getItem(key) === "1") return;
      sessionStorage.setItem(key, "1");
    } catch {
      /* sin almacenamiento: se cuenta igual */
    }
  }
  void fetch(`/api/storefront/banners/${encodeURIComponent(id)}/event`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type }),
    keepalive: true,
  }).catch(() => undefined);
}
