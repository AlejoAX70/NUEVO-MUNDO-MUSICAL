/** Barras de ecualizador. `playing` las hace latir; en reposo quedan bajas. */
export function Equalizer({
  playing = true,
  bars = 4,
  className = "",
}: {
  playing?: boolean;
  bars?: number;
  className?: string;
}) {
  return (
    <span aria-hidden className={`inline-flex h-4 items-end gap-[3px] ${className}`}>
      {Array.from({ length: bars }, (_, i) => (
        <span
          key={i}
          className={`w-[3px] origin-bottom rounded-full bg-current ${playing ? "animate-eq" : ""}`}
          style={{
            height: "100%",
            transform: playing ? undefined : `scaleY(${0.25 + ((i * 37) % 30) / 100})`,
            animationDelay: `${-((i * 0.37) % 1.1)}s`,
            animationDuration: `${0.9 + ((i * 0.23) % 0.6)}s`,
          }}
        />
      ))}
    </span>
  );
}
