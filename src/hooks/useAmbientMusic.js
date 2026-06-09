import { useCallback, useRef } from 'react';

const notes = [261.63, 329.63, 392, 523.25, 440, 392, 329.63, 349.23];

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
    nodesRef.current.push(oscillator, gain, filter);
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
        playNote(context, note, startAt + index * 0.42, 0.86);
      });

      const timer = window.setTimeout(scheduleLoop, notes.length * 420);
      timersRef.current.push(timer);
    };

    scheduleLoop();
  }, [clear, playNote]);

  const stop = useCallback(() => {
    clear();
  }, [clear]);

  return { start, stop };
}
