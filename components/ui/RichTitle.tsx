import { Fragment } from "react";

/**
 * Título escrito en el panel: lo que va entre asteriscos sale resaltado (cursiva en latón)
 * y cada salto de línea parte el renglón. Sin marcas se pinta tal cual.
 */
export function RichTitle({ text, accentClassName = "font-medium italic text-brass-soft" }: { text: string; accentClassName?: string }) {
  const lines = text.split("\n");
  return (
    <>
      {lines.map((line, l) => (
        <Fragment key={l}>
          {l > 0 && <br />}
          {line.split("*").map((part, i) =>
            i % 2 === 1 ? (
              <em key={i} className={accentClassName}>
                {part}
              </em>
            ) : (
              <Fragment key={i}>{part}</Fragment>
            )
          )}
        </Fragment>
      ))}
    </>
  );
}

/** El mismo título sin marcas, para atributos y textos accesibles. */
export const plainTitle = (text: string) => text.replace(/\*/g, "").replace(/\s+/g, " ").trim();
