'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export default function BreathingCircle() {
  const [phase, setPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const durations = { inhale: 4000, hold: 2000, exhale: 6000 };

  useEffect(() => {
    const cycle = () => {
      setPhase('inhale');
      setTimeout(() => {
        setPhase('hold');
        setTimeout(() => {
          setPhase('exhale');
          setTimeout(cycle, durations.exhale);
        }, durations.hold);
      }, durations.inhale);
    };
    cycle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const label = phase === 'inhale' ? 'Breathe in…' : phase === 'hold' ? 'Hold…' : 'Release…';

  return (
    <div className="flex flex-col items-center gap-6">
      <motion.div
        className="rounded-full"
        style={{
          width: 120,
          height: 120,
          background: 'radial-gradient(circle, rgba(255,208,123,0.15) 0%, rgba(232,98,26,0.05) 60%, transparent 100%)',
          border: '1px solid rgba(255,208,123,0.2)',
          boxShadow: '0 0 40px rgba(255,208,123,0.08), inset 0 0 30px rgba(255,208,123,0.05)',
        }}
        animate={{
          scale: phase === 'inhale' ? 1.2 : phase === 'hold' ? 1.2 : 0.8,
          opacity: phase === 'inhale' ? 0.9 : phase === 'hold' ? 0.9 : 0.5,
        }}
        transition={{
          duration: (phase === 'inhale' ? 4 : phase === 'hold' ? 2 : 6),
          ease: 'easeInOut',
        }}
      />
      <motion.span
        key={phase}
        className="text-sm tracking-[0.2em] uppercase"
        style={{
          fontFamily: 'var(--font-ui)',
          color: 'rgba(255, 208, 123, 0.5)',
        }}
        initial={{ opacity: 0, filter: 'blur(4px)' }}
        animate={{ opacity: 1, filter: 'blur(0px)' }}
        transition={{ duration: 0.8 }}
      >
        {label}
      </motion.span>
    </div>
  );
}
