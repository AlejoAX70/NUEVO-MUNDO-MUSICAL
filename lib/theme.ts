/**
 * Color del sitio. Para cambiarlo en todas las páginas basta con cambiar `ACTIVE_PALETTE`
 * (o editar una paleta): botones, enlaces, etiquetas y detalles usan estos tres tonos.
 * Cuando la tienda quede conectada al panel, esto se elige desde ahí.
 *
 * - `accent`: el color principal (botones y detalles)
 * - `soft`: su versión clara, para textos sobre fondo oscuro
 * - `deep`: su versión oscura, para textos y enlaces sobre fondo claro
 */
export interface Palette {
  name: string;
  accent: string;
  soft: string;
  deep: string;
}

export const palettes = {
  laton: { name: "Latón", accent: "#c4862a", soft: "#e6b964", deep: "#94601a" },
  vino: { name: "Vino", accent: "#a63d40", soft: "#e39a94", deep: "#7a2629" },
  bosque: { name: "Bosque", accent: "#4f7a4a", soft: "#a9cf9f", deep: "#35572f" },
  azul: { name: "Azul noche", accent: "#3f6c9c", soft: "#9cc0e6", deep: "#2a4c72" },
  cobre: { name: "Cobre", accent: "#b5562c", soft: "#eaa07c", deep: "#84391a" },
} satisfies Record<string, Palette>;

export const ACTIVE_PALETTE: keyof typeof palettes = "laton";

function rgb(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

/** Variables CSS que pisan las de `app/globals.css` */
export function paletteCss(p: Palette = palettes[ACTIVE_PALETTE]) {
  return `:root{--color-brass:${p.accent};--color-brass-soft:${p.soft};--color-brass-deep:${p.deep};--shadow-glow:0 0 0 1px rgb(${rgb(p.accent)} / 0.3),0 14px 36px -12px rgb(${rgb(p.accent)} / 0.45);}`;
}
