"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { ReactNode } from "react";

type Variant = "primary" | "brass" | "outline" | "light" | "outline-light";

interface ButtonProps {
  href?: string;
  onClick?: () => void;
  children: ReactNode;
  variant?: Variant;
  className?: string;
  external?: boolean;
  disabled?: boolean;
  type?: "button" | "submit";
  ariaLabel?: string;
}

const base =
  "group relative inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-full px-7 py-3 text-sm font-semibold tracking-wide transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-45";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-bone hover:bg-brass-deep",
  brass: "bg-brass text-night hover:bg-brass-soft",
  outline: "border border-ink/25 text-ink hover:border-brass-deep hover:text-brass-deep",
  light: "bg-bone text-ink hover:bg-cream",
  "outline-light": "border border-bone/30 text-bone hover:border-brass-soft hover:text-brass-soft",
};

export function Button({
  href,
  onClick,
  children,
  variant = "primary",
  className = "",
  external = false,
  disabled = false,
  type = "button",
  ariaLabel,
}: ButtonProps) {
  const filled = variant === "primary" || variant === "brass" || variant === "light";
  const content = (
    <>
      {filled && (
        <span
          aria-hidden
          className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full motion-reduce:hidden"
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </>
  );
  const cls = `${base} ${variants[variant]} ${className}`;

  if (!href) {
    return (
      <motion.button type={type} onClick={onClick} disabled={disabled} aria-label={ariaLabel} className={cls} whileTap={{ scale: 0.97 }}>
        {content}
      </motion.button>
    );
  }
  if (external) {
    return (
      <motion.a href={href} target="_blank" rel="noopener noreferrer" aria-label={ariaLabel} className={cls} whileTap={{ scale: 0.97 }}>
        {content}
      </motion.a>
    );
  }
  return (
    <motion.span whileTap={{ scale: 0.97 }} className="inline-flex">
      <Link href={href} aria-label={ariaLabel} className={cls}>
        {content}
      </Link>
    </motion.span>
  );
}
