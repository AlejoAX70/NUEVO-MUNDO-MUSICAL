"use client";

import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { useState, type FormEvent } from "react";

export function OrderLookup() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (code.trim()) router.push(`/taller/orden/${encodeURIComponent(code.trim().toUpperCase())}`);
  };
  return (
    <form onSubmit={onSubmit} className="flex max-w-md gap-2">
      <label className="sr-only" htmlFor="codigo-orden">
        Código de la orden
      </label>
      <input id="codigo-orden" value={code} onChange={(e) => setCode(e.target.value)} placeholder="NMM-T-0042" className="min-h-12 w-full rounded-full border border-bone/25 bg-transparent px-5 text-base text-bone placeholder:text-bone/40 focus:border-brass-soft focus:outline-none" />
      <button type="submit" className="inline-flex min-h-12 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-bone px-5 text-sm font-semibold text-ink transition-colors duration-300 hover:bg-brass-soft">
        <Search className="size-4" /> Ver orden
      </button>
    </form>
  );
}
