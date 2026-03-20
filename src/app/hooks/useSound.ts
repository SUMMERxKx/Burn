'use client';

import { useRef, useCallback, useState } from 'react';

export function useSound() {
  const ctxRef = useRef<AudioContext | null>(null);
  const ambientGainRef = useRef<GainNode | null>(null);
  const ambientNodesRef = useRef<OscillatorNode[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);

  const initAudio = useCallback(() => {
    if (ctxRef.current) return ctxRef.current;
    const ctx = new AudioContext();
    ctxRef.current = ctx;
    return ctx;
  }, []);

  const startAmbient = useCallback(() => {
    const ctx = initAudio();
    if (ambientNodesRef.current.length > 0) return;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 2);
    masterGain.connect(ctx.destination);
    ambientGainRef.current = masterGain;

    // Low drone oscillators
    const freqs = [55, 82.5, 110];
    freqs.forEach((freq) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      const oscGain = ctx.createGain();
      oscGain.gain.setValueAtTime(freq === 55 ? 0.4 : 0.2, ctx.currentTime);

      osc.connect(oscGain);
      oscGain.connect(masterGain);
      osc.start();
      ambientNodesRef.current.push(osc);
    });

    // Gentle noise texture
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.02;
    }
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.setValueAtTime(200, ctx.currentTime);

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(masterGain);
    noiseSource.start();

    setIsPlaying(true);
  }, [initAudio]);

  const stopAmbient = useCallback(() => {
    if (ambientGainRef.current && ctxRef.current) {
      const ctx = ctxRef.current;
      ambientGainRef.current.gain.linearRampToValueAtTime(0, ctx.currentTime + 1);
      setTimeout(() => {
        ambientNodesRef.current.forEach((osc) => {
          try { osc.stop(); } catch {}
        });
        ambientNodesRef.current = [];
        ambientGainRef.current = null;
      }, 1200);
    }
    setIsPlaying(false);
  }, []);

  const toggleAmbient = useCallback(() => {
    if (isPlaying) {
      stopAmbient();
    } else {
      startAmbient();
    }
  }, [isPlaying, startAmbient, stopAmbient]);

  const playBurnSound = useCallback(() => {
    const ctx = initAudio();

    const burnGain = ctx.createGain();
    burnGain.gain.setValueAtTime(0, ctx.currentTime);
    burnGain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.3);
    burnGain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 2);
    burnGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 4);
    burnGain.connect(ctx.destination);

    // Crackle bursts
    for (let i = 0; i < 12; i++) {
      const delay = Math.random() * 3;
      const bufSize = Math.floor(ctx.sampleRate * (0.02 + Math.random() * 0.04));
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let j = 0; j < bufSize; j++) {
        ch[j] = (Math.random() * 2 - 1) * (1 - j / bufSize);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(2000 + Math.random() * 3000, ctx.currentTime);

      const crackleGain = ctx.createGain();
      crackleGain.gain.setValueAtTime(0.3 + Math.random() * 0.5, ctx.currentTime);

      src.connect(hp);
      hp.connect(crackleGain);
      crackleGain.connect(burnGain);
      src.start(ctx.currentTime + delay);
    }

    // Soft fade for ambient
    if (ambientGainRef.current) {
      ambientGainRef.current.gain.linearRampToValueAtTime(0.03, ctx.currentTime + 2);
      ambientGainRef.current.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 5);
    }
  }, [initAudio]);

  return { isPlaying, toggleAmbient, playBurnSound, startAmbient };
}
