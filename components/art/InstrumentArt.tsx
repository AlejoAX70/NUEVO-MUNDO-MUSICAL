import type { ReactNode } from "react";
import type { ArtKey } from "@/lib/catalog";

/**
 * Ilustraciones de línea, en el lenguaje del logo. Hacen de foto de producto
 * mientras llegan las reales: `accent` tiñe el cuerpo según el acabado elegido.
 */
interface Props {
  art: ArtKey;
  accent?: string;
  className?: string;
}

const S = { stroke: "currentColor", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function strings(xs: number[], y1: number, y2: number) {
  return xs.map((x) => <line key={x} x1={x} y1={y1} x2={x} y2={y2} stroke="currentColor" strokeWidth={0.9} />);
}

function Acoustic({ accent, n = 3 }: { accent: string; n?: number }) {
  const xs = n === 4 ? [96.5, 99, 101, 103.5] : [97, 100, 103];
  return (
    <g transform="rotate(32 100 100)">
      <path
        {...S}
        fill={accent}
        d="M100 92C80 92 70 105 75 119C62 128 57 146 63 161C69 178 85 187 100 187C115 187 131 178 137 161C143 146 138 128 125 119C130 105 120 92 100 92Z"
      />
      <circle {...S} fill="currentColor" cx="100" cy="131" r="11" />
      <rect {...S} fill="currentColor" x="85" y="160" width="30" height="5" rx="2" />
      <rect {...S} fill="var(--color-bone)" x="94" y="30" width="12" height="64" />
      <path {...S} fill="currentColor" d="M92 10h16l2 20H90z" />
      {[15, 24].map((y) => (
        <g key={y}>
          <circle cx="86" cy={y} r="2.6" fill="currentColor" />
          <circle cx="114" cy={y} r="2.6" fill="currentColor" />
        </g>
      ))}
      {strings(xs, 30, 161)}
    </g>
  );
}

function Electric({ accent, bass = false }: { accent: string; bass?: boolean }) {
  return (
    <g transform="rotate(32 100 100)">
      <path
        {...S}
        fill={accent}
        d="M100 98C91 98 87 91 80 87C70 82 61 91 66 103C70 113 66 121 62 133C56 153 66 181 96 185C124 189 143 173 141 151C140 139 130 133 130 121C130 111 138 105 136 95C134 85 122 85 116 91C110 97 106 98 100 98Z"
      />
      <rect {...S} fill="var(--color-bone)" x="95" y={bass ? 16 : 28} width="10" height={bass ? 84 : 72} />
      <path {...S} fill="currentColor" d={bass ? "M93 0l14 5-1 12H94z" : "M93 10l14 5-1 14H94z"} />
      <rect {...S} fill="currentColor" x="89" y="114" width="22" height="6" rx="2" />
      <rect {...S} fill="currentColor" x="89" y="132" width="22" height="6" rx="2" />
      <rect {...S} fill="var(--color-bone)" x="89" y="152" width="22" height="5" rx="2" />
      <circle {...S} fill="var(--color-bone)" cx="122" cy="160" r="3.4" />
      <circle {...S} fill="var(--color-bone)" cx="128" cy="147" r="3.4" />
      {strings(bass ? [97, 99, 101, 103] : [97, 98.5, 100, 101.5, 103], bass ? 16 : 28, 154)}
    </g>
  );
}

function Keyboard({ accent }: { accent: string }) {
  const whites = Array.from({ length: 13 }, (_, i) => 26 + i * 11.4);
  const blacks = [0, 1, 3, 4, 5, 7, 8, 10, 11].map((i) => 34 + i * 11.4);
  return (
    <g>
      <path {...S} d="M58 132l84 46M142 132l-84 46" />
      <rect {...S} fill={accent} x="18" y="66" width="164" height="68" rx="9" />
      <rect {...S} fill="var(--color-bone)" x="26" y="92" width="148" height="34" rx="3" />
      {whites.slice(1).map((x) => (
        <line key={x} x1={x} y1="92" x2={x} y2="126" stroke="currentColor" strokeWidth="1.2" />
      ))}
      {blacks.map((x) => (
        <rect key={x} x={x} y="92" width="6.4" height="20" rx="1.2" fill="currentColor" />
      ))}
      <circle cx="34" cy="79" r="3.4" fill="var(--color-bone)" {...S} />
      <circle cx="48" cy="79" r="3.4" fill="var(--color-bone)" {...S} />
      <rect x="120" y="75" width="46" height="8" rx="2" fill="var(--color-bone)" {...S} />
    </g>
  );
}

function Drums({ accent }: { accent: string }) {
  return (
    <g>
      <path {...S} d="M38 62v118M28 180h20M162 56v124M152 180h20M70 100v40M130 100v40" />
      <ellipse {...S} fill="var(--color-brass-soft)" cx="38" cy="60" rx="27" ry="5.5" />
      <ellipse {...S} fill="var(--color-brass-soft)" cx="162" cy="54" rx="30" ry="6" />
      <rect {...S} fill={accent} x="52" y="74" width="38" height="26" rx="4" />
      <rect {...S} fill={accent} x="110" y="74" width="38" height="26" rx="4" />
      <ellipse {...S} fill="var(--color-bone)" cx="71" cy="74" rx="19" ry="5" />
      <ellipse {...S} fill="var(--color-bone)" cx="129" cy="74" rx="19" ry="5" />
      <circle {...S} fill={accent} cx="100" cy="142" r="40" />
      <circle {...S} fill="var(--color-bone)" cx="100" cy="142" r="31" />
      <circle cx="100" cy="142" r="6" fill="currentColor" />
    </g>
  );
}

function Congas({ accent }: { accent: string }) {
  const drum = (x: number, w: number, top: number) => (
    <g>
      <path
        {...S}
        fill={accent}
        d={`M${x - w} ${top}h${w * 2}c5 34 6 62 0 88c-3 20 -9 32 -${w} 32s-${w - 3} -12 -${w} -32c-6 -26 -5 -54 0 -88z`}
      />
      <ellipse {...S} fill="var(--color-bone)" cx={x} cy={top} rx={w} ry="6" />
      <path {...S} d={`M${x - w + 1} ${top + 30}h${w * 2 - 2}M${x - w - 2} ${top + 70}h${w * 2 + 4}`} />
    </g>
  );
  return (
    <g>
      {drum(68, 24, 44)}
      {drum(134, 28, 34)}
    </g>
  );
}

function Accordion({ accent }: { accent: string }) {
  return (
    <g transform="rotate(-8 100 100)">
      <rect {...S} fill={accent} x="26" y="46" width="40" height="110" rx="8" />
      <rect {...S} fill={accent} x="134" y="46" width="40" height="110" rx="8" />
      <path {...S} fill="var(--color-bone)" d="M66 52l10 -6 10 6 10 -6 10 6 10 -6 10 6 8 -5v100l-8 5 -10 -6 -10 6 -10 -6 -10 6 -10 -6 -10 6z" />
      {[76, 86, 96, 106, 116, 126].map((x) => (
        <line key={x} x1={x} y1="50" x2={x} y2="152" stroke="currentColor" strokeWidth="1.1" />
      ))}
      {[62, 76, 90, 104, 118, 132].flatMap((y) =>
        [38, 46, 54].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2.6" fill="var(--color-bone)" stroke="currentColor" strokeWidth="1" />)
      )}
      {[70, 90, 110, 130].flatMap((y) =>
        [148, 160].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill="var(--color-bone)" stroke="currentColor" strokeWidth="1" />)
      )}
    </g>
  );
}

function Violin({ accent }: { accent: string }) {
  return (
    <g transform="rotate(24 100 100)">
      <path {...S} d="M150 22L142 176" />
      <path
        {...S}
        fill={accent}
        d="M100 84C84 84 75 96 81 108C85 114 84 120 80 126C69 141 75 174 100 174C125 174 131 141 120 126C116 120 115 114 119 108C125 96 116 84 100 84Z"
      />
      <path {...S} d="M88 122c-3 6 -3 12 0 18M112 122c3 6 3 12 0 18" />
      <rect {...S} fill="currentColor" x="96" y="30" width="8" height="74" />
      <circle {...S} fill="var(--color-bone)" cx="100" cy="23" r="7" />
      <path {...S} d="M90 34h-6M90 42h-6M110 34h6M110 42h6" />
      <path {...S} fill="currentColor" d="M94 148h12l-3 18h-6z" />
      <line x1="89" y1="134" x2="111" y2="134" {...S} />
      {strings([98, 99.5, 101, 102.5], 30, 150)}
    </g>
  );
}

function Sax({ accent }: { accent: string }) {
  const body = "M128 34C116 28 106 34 104 48L94 128C90 158 108 174 128 166C142 160 148 146 146 132";
  return (
    <g>
      <path d={body} fill="none" stroke="currentColor" strokeWidth="19" strokeLinecap="round" />
      <path d={body} fill="none" stroke={accent} strokeWidth="14" strokeLinecap="round" />
      <path {...S} d="M128 34l14 -8" strokeWidth="5" />
      <ellipse {...S} fill={accent} cx="147" cy="124" rx="17" ry="8" transform="rotate(-12 147 124)" />
      {[62, 80, 98, 116].map((y, i) => (
        <circle key={y} cx={102 - i * 2.2} cy={y} r="4.4" fill="var(--color-bone)" stroke="currentColor" strokeWidth="1.6" />
      ))}
      <path {...S} d="M112 70l10 4M110 92l10 4" />
    </g>
  );
}

function Trumpet({ accent }: { accent: string }) {
  return (
    <g transform="rotate(-14 100 100)">
      <path {...S} fill={accent} d="M138 88l40 -22v64l-40 -22z" />
      <rect {...S} fill="none" x="44" y="88" width="96" height="34" rx="17" />
      <path {...S} d="M22 94h28M22 94v-0" strokeWidth="6" />
      <path {...S} d="M14 88v12" strokeWidth="5" />
      {[78, 96, 114].map((x) => (
        <g key={x}>
          <rect {...S} fill={accent} x={x - 6} y="72" width="12" height="62" rx="4" />
          <path {...S} d={`M${x} 72v-12`} />
          <circle cx={x} cy="58" r="4.4" fill="var(--color-bone)" {...S} />
        </g>
      ))}
    </g>
  );
}

function Mic({ accent }: { accent: string }) {
  return (
    <g transform="rotate(28 100 100)">
      <path {...S} fill={accent} d="M88 78h24l-6 96c-1 8 -11 8 -12 0z" />
      <rect {...S} fill="currentColor" x="86" y="70" width="28" height="9" rx="3" />
      <circle {...S} fill="var(--color-bone)" cx="100" cy="46" r="26" />
      <path {...S} strokeWidth="1.2" d="M76 38h48M74 48h52M77 58h46M88 23v46M100 20v52M112 23v46" />
    </g>
  );
}

function Amp({ accent }: { accent: string }) {
  return (
    <g>
      <rect {...S} fill={accent} x="34" y="42" width="132" height="126" rx="10" />
      <rect {...S} fill="var(--color-bone)" x="44" y="74" width="112" height="84" rx="5" />
      <circle {...S} fill="none" cx="100" cy="116" r="32" />
      <circle {...S} fill="currentColor" cx="100" cy="116" r="11" />
      {[52, 68, 84, 100].map((x) => (
        <circle key={x} cx={x} cy="58" r="5" fill="var(--color-bone)" {...S} />
      ))}
      <circle cx="146" cy="58" r="3" fill="var(--color-brass-soft)" />
      <path {...S} d="M76 30h48" strokeWidth="5" />
    </g>
  );
}

function Headphones({ accent }: { accent: string }) {
  return (
    <g>
      <path {...S} fill="none" strokeWidth="7" d="M46 118C46 54 154 54 154 118" />
      <rect {...S} fill={accent} x="30" y="104" width="30" height="58" rx="12" />
      <rect {...S} fill={accent} x="140" y="104" width="30" height="58" rx="12" />
      <path {...S} d="M45 118v30M155 118v30" />
    </g>
  );
}

function StringsPack({ accent }: { accent: string }) {
  return (
    <g>
      <rect {...S} fill="var(--color-bone)" x="44" y="34" width="112" height="132" rx="8" transform="rotate(-6 100 100)" />
      {[42, 34, 26, 18, 10].map((r) => (
        <circle key={r} cx="100" cy="104" r={r} fill="none" stroke={r % 16 === 2 ? accent : "currentColor"} strokeWidth="1.8" />
      ))}
      <circle cx="100" cy="104" r="3" fill={accent} />
      <path {...S} d="M62 52h40" strokeWidth="4" transform="rotate(-6 100 100)" />
    </g>
  );
}

function Case({ accent }: { accent: string }) {
  return (
    <g transform="rotate(32 100 100)">
      <path
        {...S}
        fill={accent}
        d="M90 12h20c4 0 6 3 6 7v68c14 8 26 26 26 50c0 30 -18 52 -42 52s-42 -22 -42 -52c0 -24 12 -42 26 -50V19c0 -4 2 -7 6 -7z"
      />
      <path {...S} strokeDasharray="3 5" d="M92 22h16v70c14 7 24 23 24 45c0 25 -14 42 -32 42s-32 -17 -32 -42c0 -22 10 -38 24 -45z" />
      <rect {...S} fill="var(--color-bone)" x="118" y="118" width="12" height="34" rx="5" />
    </g>
  );
}

export function InstrumentArt({ art, accent = "var(--color-brass)", className }: Props) {
  let body: ReactNode;
  switch (art) {
    case "acustica":
      body = <Acoustic accent={accent} />;
      break;
    case "ukulele":
      body = (
        <g transform="translate(22 26) scale(0.78)">
          <Acoustic accent={accent} n={4} />
        </g>
      );
      break;
    case "electrica":
      body = <Electric accent={accent} />;
      break;
    case "bajo":
      body = <Electric accent={accent} bass />;
      break;
    case "teclado":
      body = <Keyboard accent={accent} />;
      break;
    case "bateria":
      body = <Drums accent={accent} />;
      break;
    case "congas":
      body = <Congas accent={accent} />;
      break;
    case "acordeon":
      body = <Accordion accent={accent} />;
      break;
    case "violin":
      body = <Violin accent={accent} />;
      break;
    case "saxofon":
      body = <Sax accent={accent} />;
      break;
    case "trompeta":
      body = <Trumpet accent={accent} />;
      break;
    case "microfono":
      body = <Mic accent={accent} />;
      break;
    case "amplificador":
      body = <Amp accent={accent} />;
      break;
    case "audifonos":
      body = <Headphones accent={accent} />;
      break;
    case "estuche":
      body = <Case accent={accent} />;
      break;
    default:
      body = <StringsPack accent={accent} />;
  }
  return (
    <svg viewBox="0 0 200 200" fill="none" className={className} aria-hidden>
      {body}
    </svg>
  );
}

/** Ondas concéntricas del logo, como fondo de las tarjetas */
export function SoundRings({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" fill="none" className={className} aria-hidden>
      {[92, 76, 60, 44].map((r, i) => (
        <circle key={r} cx="100" cy="100" r={r} stroke="currentColor" strokeWidth={1 + i * 0.4} strokeDasharray={`${r * 3.6} ${r * 2.7}`} transform={`rotate(${-40 + i * 24} 100 100)`} strokeLinecap="round" />
      ))}
    </svg>
  );
}
