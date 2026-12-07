"use client";

import { Check, ChevronDown, Search } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";

export interface ComboOption {
  value: string;
  label: string;
}

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

/**
 * Lista desplegable con buscador. La lista tiene altura fija con scroll propio, así
 * nunca se sale de la pantalla. Se filtra sin importar tildes ni mayúsculas.
 */
export function Combobox({
  options,
  value,
  onChange,
  placeholder = "Buscar…",
  emptyText = "Sin resultados",
}: {
  options: readonly ComboOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  emptyText?: string;
}) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const selected = options.find((o) => o.value === value);
  const filtered = useMemo(() => {
    const q = norm(query.trim());
    return q ? options.filter((o) => norm(o.label).includes(q)) : options;
  }, [options, query]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    inputRef.current?.focus();
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  useEffect(() => {
    listRef.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const openList = () => {
    setQuery("");
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };
  const pick = (o: ComboOption) => {
    onChange(o.value);
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filtered[active]) pick(filtered[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div ref={rootRef} className="relative mt-1.5">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        onClick={() => (open ? setOpen(false) : openList())}
        className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-ink/15 bg-bone px-4 py-3 text-left text-base text-ink focus:border-brass-deep focus:outline-none"
      >
        <span className={selected ? "" : "text-warmgray"}>{selected?.label ?? placeholder}</span>
        <ChevronDown className={`size-4 shrink-0 text-warmgray transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-ink/15 bg-bone shadow-lift">
          <div className="flex items-center gap-2 border-b border-ink/10 px-4">
            <Search className="size-4 shrink-0 text-warmgray" />
            <input
              ref={inputRef}
              role="combobox"
              aria-expanded
              aria-controls={`${id}-list`}
              aria-activedescendant={filtered[active] ? `${id}-${filtered[active].value}` : undefined}
              aria-autocomplete="list"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              onKeyDown={onKeyDown}
              placeholder={placeholder}
              style={{ outline: "none" }}
              className="w-full bg-transparent py-3 text-base text-ink placeholder:text-warmgray/70 focus:outline-none"
            />
          </div>
          <ul ref={listRef} id={`${id}-list`} role="listbox" className="max-h-56 overflow-y-auto overscroll-contain p-1.5">
            {filtered.length === 0 ? (
              <li className="px-3 py-3 text-sm text-warmgray">{emptyText}</li>
            ) : (
              filtered.map((o, i) => (
                <li
                  key={o.value}
                  id={`${id}-${o.value}`}
                  role="option"
                  aria-selected={o.value === value}
                  onPointerEnter={() => setActive(i)}
                  onClick={() => pick(o)}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm ${i === active ? "bg-cream" : ""} ${o.value === value ? "font-semibold" : ""}`}
                >
                  {o.label}
                  {o.value === value && <Check className="size-4 text-brass-deep" />}
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
