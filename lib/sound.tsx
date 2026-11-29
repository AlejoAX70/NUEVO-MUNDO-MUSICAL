"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

/**
 * Sonido opcional del sitio. Apagado por defecto: solo suena si la persona
 * lo enciende con el botón del menú. Notas sintetizadas con Web Audio
 * (una cuerda pulsada), sin archivos.
 */
interface SoundContext {
  enabled: boolean;
  toggle: () => void;
  /** Toca una nota (semitonos desde La 220 Hz) */
  pluck: (semitone: number, when?: number) => void;
  chord: (semitones: number[]) => void;
}

const Ctx = createContext<SoundContext>({ enabled: false, toggle: () => {}, pluck: () => {}, chord: () => {} });
const KEY = "nmm_sound";

export function SoundProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  const audio = useRef<AudioContext | null>(null);

  useEffect(() => {
    try {
      setEnabled(localStorage.getItem(KEY) === "1");
    } catch {}
  }, []);

  const pluck = useCallback(
    (semitone: number, when = 0) => {
      if (!enabled) return;
      try {
        audio.current ??= new AudioContext();
        const ctx = audio.current;
        if (ctx.state === "suspended") void ctx.resume();
        const t = ctx.currentTime + when;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        osc.type = "triangle";
        osc.frequency.value = 220 * Math.pow(2, semitone / 12);
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(2600, t);
        filter.frequency.exponentialRampToValueAtTime(500, t + 0.9);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.16, t + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
        osc.connect(filter).connect(gain).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 1.2);
      } catch {}
    },
    [enabled]
  );

  const chord = useCallback((semitones: number[]) => semitones.forEach((s, i) => pluck(s, i * 0.07)), [pluck]);

  const toggle = useCallback(() => {
    setEnabled((v) => {
      try {
        localStorage.setItem(KEY, v ? "0" : "1");
      } catch {}
      return !v;
    });
  }, []);

  const value = useMemo(() => ({ enabled, toggle, pluck, chord }), [enabled, toggle, pluck, chord]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useSound = () => useContext(Ctx);
