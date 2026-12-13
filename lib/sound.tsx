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

type AudioWindow = Window & { webkitAudioContext?: typeof AudioContext };
type AudioSessionNavigator = Navigator & { audioSession?: { type: string } };

export function SoundProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  const audio = useRef<AudioContext | null>(null);

  useEffect(() => {
    try {
      setEnabled(localStorage.getItem(KEY) === "1");
    } catch {}
  }, []);

  const getCtx = useCallback((): AudioContext | null => {
    if (audio.current) return audio.current;
    try {
      const Ctor = window.AudioContext ?? (window as AudioWindow).webkitAudioContext;
      if (!Ctor) return null;
      // iPhone/iPad: sin esto, el interruptor de silencio calla el sonido del sitio.
      const session = (navigator as AudioSessionNavigator).audioSession;
      if (session) session.type = "playback";
      audio.current = new Ctor();
    } catch {
      return null;
    }
    return audio.current;
  }, []);

  /**
   * Los celulares solo dejan arrancar el audio DENTRO de un toque (touchend, click…), no al
   * pasar el cursor. Se llama en cada toque mientras el sonido está encendido: arranca el
   * contexto la primera vez y lo retoma si el sistema lo pausó (otra app, pantalla apagada).
   */
  const unlock = useCallback(() => {
    const ctx = getCtx();
    if (!ctx || ctx.state === "running") return;
    try {
      void ctx.resume();
      // Un búfer mudo: el desbloqueo clásico de Safari en iOS.
      const src = ctx.createBufferSource();
      src.buffer = ctx.createBuffer(1, 1, 22050);
      src.connect(ctx.destination);
      src.start(0);
    } catch {}
  }, [getCtx]);

  useEffect(() => {
    if (!enabled) return;
    const events = ["touchend", "pointerup", "click", "keydown"] as const;
    events.forEach((e) => document.addEventListener(e, unlock, { capture: true, passive: true }));
    return () => events.forEach((e) => document.removeEventListener(e, unlock, { capture: true }));
  }, [enabled, unlock]);

  /** Programa la nota; no mira si el sonido está encendido. */
  const playNote = useCallback(
    (semitone: number, when = 0) => {
      const ctx = getCtx();
      if (!ctx) return;
      const schedule = () => {
        try {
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
      };
      // Si aún no corre (primer toque), la nota espera a que arranque en vez de perderse.
      if (ctx.state === "running") schedule();
      else ctx.resume().then(schedule, () => {});
    },
    [getCtx]
  );

  const pluck = useCallback(
    (semitone: number, when = 0) => {
      if (enabled) playNote(semitone, when);
    },
    [enabled, playNote]
  );

  const chord = useCallback((semitones: number[]) => semitones.forEach((s, i) => pluck(s, i * 0.07)), [pluck]);

  const toggle = useCallback(() => {
    const next = !enabled;
    setEnabled(next);
    try {
      localStorage.setItem(KEY, next ? "1" : "0");
    } catch {}
    if (next) {
      // El toque del botón es el permiso del navegador: se arranca el audio aquí mismo
      // y suena un acorde para confirmar que quedó encendido.
      unlock();
      [0, 4, 7].forEach((n, i) => playNote(n, i * 0.07));
    }
  }, [enabled, unlock, playNote]);

  const value = useMemo(() => ({ enabled, toggle, pluck, chord }), [enabled, toggle, pluck, chord]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useSound = () => useContext(Ctx);
