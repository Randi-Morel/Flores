import { useCallback, useRef } from 'react';

const notes = [261.63, 329.63, 392, 523.25, 440, 392, 329.63, 349.23];
const NOTE_INTERVAL_MS = 560;
const NOTE_DURATION = 0.74;
const LOOP_DELAY_MS = notes.length * NOTE_INTERVAL_MS;

export function useAmbientMusic() {
  const contextRef = useRef(null);
  const timersRef = useRef([]);
  const nodesRef = useRef([]);

  const clear = useCallback(() => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current = [];
    nodesRef.current.forEach((node) => {
      try {
        node.stop?.();
        node.disconnect?.();
      } catch {
        // Some nodes may already be stopped after their release envelope.
      }
    });
    nodesRef.current = [];
  }, []);

  const playNote = useCallback((context, frequency, when, duration) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const filter = context.createBiquadFilter();

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency, when);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1150, when);

    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(0.075, when + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);

    oscillator.connect(filter);
    filter.connect(gain);
    gain.connect(context.destination);
    oscillator.start(when);
    oscillator.stop(when + duration + 0.1);
    oscillator.onended = () => {
      oscillator.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
  }, []);

  const start = useCallback(async () => {
    clear();

    if (!contextRef.current) {
      contextRef.current = new AudioContext();
    }

    const context = contextRef.current;
    if (context.state === 'suspended') {
      await context.resume();
    }

    const scheduleLoop = () => {
      const startAt = context.currentTime + 0.05;
      notes.forEach((note, index) => {
        playNote(context, note, startAt + index * (NOTE_INTERVAL_MS / 1000), NOTE_DURATION);
      });

      const timer = window.setTimeout(scheduleLoop, LOOP_DELAY_MS);
      timersRef.current.push(timer);
    };

    scheduleLoop();
  }, [clear, playNote]);

  const stop = useCallback(() => {
    clear();
  }, [clear]);

  return { start, stop };
}
