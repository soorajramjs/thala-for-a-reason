"use client";

import { useCallback, useRef } from "react";

type Sound = "tick" | "close" | "hit" | "tone";

/** Tiny Web Audio beeps: a tick per method, a wobble for umpire's call, a chime for 7, the test tone for "not Thala". */
export function useBeeper(enabled: boolean) {
  const ctx = useRef<AudioContext | null>(null);
  return useCallback(
    (kind: Sound) => {
      if (!enabled || typeof window === "undefined") return;
      ctx.current ??= new AudioContext();
      const ac = ctx.current;
      const now = ac.currentTime;
      const tone = (freq: number, at: number, dur: number, type: OscillatorType = "square", vol = 0.05) => {
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = type;
        o.frequency.value = freq;
        g.gain.setValueAtTime(vol, now + at);
        g.gain.exponentialRampToValueAtTime(0.0001, now + at + dur);
        o.connect(g).connect(ac.destination);
        o.start(now + at);
        o.stop(now + at + dur + 0.02);
      };
      if (kind === "tick") tone(880, 0, 0.05);
      if (kind === "close") { tone(440, 0, 0.15, "sawtooth", 0.04); tone(415, 0.16, 0.2, "sawtooth", 0.04); }
      if (kind === "hit") { tone(523, 0, 0.18, "triangle", 0.08); tone(659, 0.18, 0.18, "triangle", 0.08); tone(784, 0.36, 0.4, "triangle", 0.08); }
      if (kind === "tone") tone(1000, 0, 1.4, "sine", 0.06);
    },
    [enabled],
  );
}
