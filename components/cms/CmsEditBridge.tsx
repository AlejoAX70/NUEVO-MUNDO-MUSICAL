"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { STORE_VIEWS, type PlacedSection, type StoreView } from "@/lib/cms/sections";

/**
 * Puente entre esta vista previa y el editor del panel (que la muestra dentro de un iframe).
 * Mismo contrato que la landing del spa:
 *
 * Hacia el panel:  `cms:ready` · `cms:select` { sectionId, text } al hacer clic en una sección.
 * Desde el panel:  `cms:refresh` (hay un cambio guardado: se vuelve a pedir el contenido)
 *                  `cms:focus` { sectionId } (se desplaza hasta la sección y la marca).
 *
 * La tienda tiene varias páginas y el editor solo conoce una dirección, así que aquí abajo va
 * una barra para pasar de una a otra (`?pagina=`); si el panel pide una sección que está en otra
 * página, se cambia sola. En esta vista no se navega ni se compra: todo clic fuera de esa barra
 * se usa para elegir qué editar. Los mensajes no llevan datos sensibles.
 */
const STYLE = `
[data-cms-section]{cursor:pointer;scroll-margin-top:112px}
[data-cms-section][data-cms-hover]{outline:2px dashed #0F766E;outline-offset:-2px}
[data-cms-section][data-cms-selected]{outline:3px solid #0F766E;outline-offset:-3px}
`;

export function CmsEditBridge({ sections, view, token }: { sections: PlacedSection[]; view: StoreView; token: string }) {
  const router = useRouter();
  /** Sección que el panel pidió y que está en otra página: se enfoca cuando esa página cargue */
  const pendingFocus = useRef<string | null>(null);
  const latest = useRef({ sections, view, token });
  latest.current = { sections, view, token };

  const focus = (sectionId: string): boolean => {
    const el = document.querySelector<HTMLElement>(`[data-cms-section="${CSS.escape(sectionId)}"]`);
    if (!el) return false;
    document.querySelectorAll("[data-cms-selected]").forEach((n) => n !== el && n.removeAttribute("data-cms-selected"));
    document.querySelectorAll(`[data-cms-section="${CSS.escape(sectionId)}"]`).forEach((n) => n.setAttribute("data-cms-selected", ""));
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    return true;
  };

  // Marca cada sección en el DOM (se repite tras cada actualización del contenido o cambio de página).
  useEffect(() => {
    document.querySelectorAll("[data-cms-section]").forEach((n) => n.removeAttribute("data-cms-section"));
    for (const s of sections) document.querySelectorAll(`[data-cms="${s.key}"]`).forEach((n) => n.setAttribute("data-cms-section", s.id));
    if (pendingFocus.current && focus(pendingFocus.current)) pendingFocus.current = null;
  });

  useEffect(() => {
    const toPanel = (message: Record<string, unknown>) => window.parent?.postMessage(message, "*");
    const sectionOf = (target: EventTarget | null) => (target instanceof Element ? target.closest<HTMLElement>("[data-cms-section]") : null);
    const inBar = (target: EventTarget | null) => target instanceof Element && target.closest("[data-cms-bar]") !== null;
    const mark = (attr: string, el: HTMLElement | null) => {
      const id = el?.dataset.cmsSection;
      document.querySelectorAll(`[${attr}]`).forEach((n) => (n as HTMLElement).dataset.cmsSection !== id && n.removeAttribute(attr));
      if (id) document.querySelectorAll(`[data-cms-section="${CSS.escape(id)}"]`).forEach((n) => n.setAttribute(attr, ""));
    };

    const onOver = (e: MouseEvent) => mark("data-cms-hover", sectionOf(e.target));
    const onClick = (e: MouseEvent) => {
      if (inBar(e.target)) return; // la barra de páginas sí navega
      e.preventDefault();
      e.stopPropagation();
      const section = sectionOf(e.target);
      if (!section) return;
      mark("data-cms-selected", section);
      const el = e.target as HTMLElement;
      const text = (el.innerText ?? "").replace(/\s+/g, " ").trim().slice(0, 300);
      toPanel({ type: "cms:select", sectionId: section.dataset.cmsSection, text });
    };
    const onSubmit = (e: Event) => e.preventDefault();
    const onMessage = (e: MessageEvent) => {
      if (e.source !== window.parent || !e.data || typeof e.data !== "object") return;
      const { type, sectionId } = e.data as { type?: string; sectionId?: string };
      if (type === "cms:refresh") router.refresh();
      if (type === "cms:focus" && typeof sectionId === "string") {
        if (focus(sectionId)) return;
        // No está en esta página: se abre la primera donde sí aparece
        const { sections: all, view: current, token: key } = latest.current;
        const target = all.find((s) => s.id === sectionId)?.views.find((v) => v !== current);
        if (!target) return;
        pendingFocus.current = sectionId;
        router.push(previewHref(key, target));
      }
    };

    document.addEventListener("mouseover", onOver, true);
    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", onSubmit, true);
    window.addEventListener("message", onMessage);
    toPanel({ type: "cms:ready" });
    return () => {
      document.removeEventListener("mouseover", onOver, true);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("submit", onSubmit, true);
      window.removeEventListener("message", onMessage);
    };
  }, [router]);

  return (
    <>
      <style>{STYLE}</style>
      {/* Barra para pasar de una página de la tienda a otra. Solo existe en la vista previa. */}
      <nav data-cms-bar aria-label="Páginas de la tienda" className="fixed inset-x-0 bottom-3 z-[90] flex justify-center px-3">
        <ul className="flex max-w-full gap-1 overflow-x-auto rounded-full bg-night/95 p-1 text-xs font-semibold text-bone shadow-lift ring-1 ring-bone/15">
          {STORE_VIEWS.map((v) => (
            <li key={v.id} className="shrink-0">
              <Link
                href={previewHref(token, v.id)}
                aria-current={v.id === view ? "page" : undefined}
                className={`block rounded-full px-3.5 py-2 transition-colors ${v.id === view ? "bg-brass text-night" : "hover:bg-bone/10"}`}
              >
                {v.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}

function previewHref(token: string, view: StoreView) {
  return `/cms-preview?token=${encodeURIComponent(token)}${view === "inicio" ? "" : `&pagina=${view}`}`;
}
