import { useCallback, useEffect, useRef, useState } from "react";

const FILE = "/room-right/beat.mp3";

export interface Music {
  playing: boolean;
  toggle: () => void;
  /** How loud the low notes are right now, from 0 to 1. */
  level: () => number;
}

/** The beat of the speaker. Nothing is downloaded before the first press. It stops when `allowed` ends. */
export function useMusic(allowed: boolean): Music {
  const audio = useRef<HTMLAudioElement | null>(null);
  const sound = useRef<{ context: AudioContext; analyser: AnalyserNode; bins: Uint8Array<ArrayBuffer> } | null>(null);
  const [playing, setPlaying] = useState(false);

  const toggle = useCallback(() => {
    if (!audio.current) {
      const el = new Audio(FILE);
      el.loop = true;
      el.volume = 0.6;
      // Also when the keyboard or the headphones of the visitor stop it.
      el.addEventListener("play", () => setPlaying(true));
      el.addEventListener("pause", () => setPlaying(false));
      audio.current = el;
      try {
        const context = new AudioContext();
        const analyser = context.createAnalyser();
        analyser.fftSize = 512;
        analyser.smoothingTimeConstant = 0.7;
        context.createMediaElementSource(el).connect(analyser).connect(context.destination);
        sound.current = { context, analyser, bins: new Uint8Array(analyser.frequencyBinCount) };
      } catch {
        // The music plays all the same, and the speaker just stays still.
      }
    }
    const el = audio.current;
    if (!el.paused) return el.pause();
    void sound.current?.context.resume();
    el.play().catch(() => setPlaying(false));
  }, []);

  const level = useCallback(() => {
    if (!sound.current) return 0;
    const { analyser, bins } = sound.current;
    analyser.getByteFrequencyData(bins);
    // Up to about 170 Hz: the kick and the bass.
    const low = (bins[0] + bins[1]) / 510;
    return Math.max(0, (low - 0.55) / 0.45);
  }, []);

  useEffect(() => {
    if (!allowed) audio.current?.pause();
  }, [allowed]);

  useEffect(
    () => () => {
      audio.current?.pause();
      void sound.current?.context.close();
      audio.current = null;
      sound.current = null;
    },
    [],
  );

  return { playing, toggle, level };
}
