'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ParticleCanvas from './components/ParticleCanvas';
import PrivacyModal from './components/PrivacyModal';
import BreathingCircle from './components/BreathingCircle';
import SoundToggle from './components/SoundToggle';
import { useSound } from './hooks/useSound';

type AppState = 'idle' | 'writing' | 'burning' | 'calm';

const AFFIRMATIONS = [
  'You are allowed to let go.',
  'Not every thought must stay.',
  'You are still here. That is enough.',
  'Release creates space.',
  'Tonight can be lighter.',
  'Some burdens were never yours to carry.',
  'Letting go is strength, not surrender.',
  'This moment needed nothing from you.',
];

export default function QuietDesk() {
  const [appState, setAppState] = useState<AppState>('idle');
  const [text, setText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [affirmation, setAffirmation] = useState('');
  const [burnProgress, setBurnProgress] = useState(0);
  const [lampIntensity, setLampIntensity] = useState(1);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout>>(null);
  const { isPlaying, toggleAmbient, playBurnSound } = useSound();

  // Lamp flicker on keystrokes
  useEffect(() => {
    if (isTyping) {
      setLampIntensity(0.85 + Math.random() * 0.3);
      const timer = setTimeout(() => setLampIntensity(1), 150);
      return () => clearTimeout(timer);
    }
  }, [isTyping]);

  // Pulsing lamp for idle state
  useEffect(() => {
    if (appState === 'idle' || appState === 'calm') {
      const interval = setInterval(() => {
        setLampIntensity(0.92 + Math.random() * 0.16);
      }, 2000 + Math.random() * 1000);
      return () => clearInterval(interval);
    }
  }, [appState]);

  const handleTextChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    if (appState === 'idle') setAppState('writing');
    setIsTyping(true);

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => setIsTyping(false), 500);
  }, [appState]);

  const handleBurn = useCallback(() => {
    if (!text.trim() || appState === 'burning') return;

    setAppState('burning');
    playBurnSound();

    // Animate burn progress
    const duration = 4000;
    const startTime = Date.now();
    const animateBurn = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      setBurnProgress(progress);

      if (progress < 1) {
        requestAnimationFrame(animateBurn);
      } else {
        // Burn complete
        setText('');
        setBurnProgress(0);
        setAffirmation(AFFIRMATIONS[Math.floor(Math.random() * AFFIRMATIONS.length)]);
        setAppState('calm');
      }
    };
    requestAnimationFrame(animateBurn);
  }, [text, appState, playBurnSound]);

  const handleWriteAnother = useCallback(() => {
    setAppState('idle');
    setAffirmation('');
    setText('');
    setTimeout(() => textareaRef.current?.focus(), 300);
  }, []);

  const handlePaperClick = useCallback(() => {
    if (appState === 'idle' || appState === 'writing') {
      textareaRef.current?.focus();
      if (appState === 'idle') setAppState('writing');
    }
  }, [appState]);

  const hasText = text.trim().length > 5;

  return (
    <div className="relative w-screen h-screen overflow-hidden select-none">
      {/* Background Atmosphere */}
      <div
        className="absolute inset-0 z-0 transition-colors duration-[3000ms]"
        style={{
          background: appState === 'calm'
            ? 'radial-gradient(ellipse at 50% 30%, #1a1e2e 0%, #0a0c14 50%, #050507 100%)'
            : 'radial-gradient(ellipse at 50% 30%, #1a1510 0%, #0d0a07 50%, #050403 100%)',
        }}
      />

      {/* Lamp Glow */}
      <motion.div
        className="absolute z-[1] pointer-events-none"
        style={{
          top: '-10%',
          right: '15%',
          width: '60vw',
          height: '60vh',
          background: 'radial-gradient(ellipse at center, rgba(255, 208, 123, 0.12) 0%, rgba(255, 180, 80, 0.04) 40%, transparent 70%)',
          filter: 'blur(40px)',
        }}
        animate={{ opacity: lampIntensity }}
        transition={{ duration: 0.3 }}
      />

      {/* Grain Overlay */}
      <svg className="grain-overlay" width="100%" height="100%">
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>

      {/* Vignette */}
      <div className="vignette" />

      {/* Particle Canvas */}
      <ParticleCanvas appState={appState} isTyping={isTyping} />

      {/* Sound Toggle */}
      <SoundToggle isPlaying={isPlaying} onToggle={toggleAmbient} />

      {/* Main Content */}
      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center">

        {/* Title Prompt — idle / writing */}
        <AnimatePresence>
          {(appState === 'idle' || appState === 'writing') && (
            <motion.h1
              className="text-center mb-8 px-4"
              style={{
                fontFamily: 'var(--font-heading)',
                fontStyle: 'italic',
                fontSize: 'clamp(1.3rem, 3vw, 2rem)',
                color: 'rgba(255, 208, 123, 0.6)',
                fontWeight: 300,
              }}
              initial={{ opacity: 0, y: -20, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -20, filter: 'blur(8px)' }}
              transition={{ duration: 1.2, ease: [0.25, 0.1, 0.25, 1] }}
            >
              What is weighing on your mind tonight?
            </motion.h1>
          )}
        </AnimatePresence>

        {/* Desk Surface */}
        <div
          className="relative"
          style={{
            width: 'min(90vw, 600px)',
            perspective: '1200px',
          }}
        >
          {/* Paper */}
          <AnimatePresence>
            {appState !== 'calm' && (
              <motion.div
                className="paper-texture relative cursor-text"
                onClick={handlePaperClick}
                style={{
                  background: 'linear-gradient(135deg, #f5f0e8 0%, #ece5d8 50%, #e8e0d4 100%)',
                  borderRadius: '4px',
                  padding: 'clamp(24px, 4vw, 48px)',
                  minHeight: '280px',
                  maxHeight: '55vh',
                  transform: 'rotate(-1.2deg)',
                  boxShadow: `
                    0 2px 8px rgba(0,0,0,0.3),
                    0 8px 24px rgba(0,0,0,0.25),
                    0 20px 60px rgba(0,0,0,0.2),
                    inset 0 0 80px rgba(0,0,0,0.02)
                  `,
                }}
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{
                  opacity: appState === 'burning' ? 1 - burnProgress * 0.3 : 1,
                  y: 0,
                  scale: appState === 'burning' ? 1 - burnProgress * 0.15 : 1,
                  filter: appState === 'burning'
                    ? `brightness(${1 - burnProgress * 0.6}) sepia(${burnProgress * 0.8})`
                    : 'none',
                }}
                exit={{
                  opacity: 0,
                  scale: 0.8,
                  y: 20,
                  filter: 'brightness(0.2) sepia(1)',
                }}
                transition={{ duration: appState === 'burning' ? 0.1 : 1, ease: 'easeOut' }}
              >
                {/* Burn overlay */}
                {appState === 'burning' && (
                  <motion.div
                    className="absolute inset-0 pointer-events-none z-20 rounded"
                    style={{
                      background: `linear-gradient(
                        ${135 + burnProgress * 45}deg,
                        rgba(160, 65, 14, ${burnProgress * 0.9}) 0%,
                        rgba(232, 98, 26, ${burnProgress * 0.6}) ${burnProgress * 60}%,
                        rgba(255, 140, 66, ${burnProgress * 0.3}) ${burnProgress * 80}%,
                        transparent ${burnProgress * 100}%
                      )`,
                    }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                  />
                )}

                {/* Glowing ember edge during burn */}
                {appState === 'burning' && (
                  <motion.div
                    className="absolute inset-0 pointer-events-none z-30 rounded"
                    style={{
                      boxShadow: `
                        inset 0 0 ${burnProgress * 30}px rgba(232, 98, 26, ${burnProgress * 0.8}),
                        0 0 ${burnProgress * 40}px rgba(232, 98, 26, ${burnProgress * 0.4})
                      `,
                    }}
                  />
                )}

                {/* Textarea */}
                <textarea
                  ref={textareaRef}
                  value={text}
                  onChange={handleTextChange}
                  disabled={appState === 'burning'}
                  placeholder="Write here. Nothing will be saved."
                  className="w-full bg-transparent border-none outline-none resize-none no-scrollbar relative z-10"
                  style={{
                    fontFamily: 'var(--font-writing)',
                    fontStyle: 'italic',
                    fontWeight: 300,
                    fontSize: 'clamp(1rem, 2.5vw, 1.25rem)',
                    lineHeight: 2,
                    color: appState === 'burning'
                      ? `rgba(44, 36, 32, ${1 - burnProgress})`
                      : 'var(--color-ink)',
                    caretColor: 'var(--color-ember)',
                    minHeight: '200px',
                  }}
                  rows={8}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Calm State */}
          <AnimatePresence>
            {appState === 'calm' && (
              <motion.div
                className="flex flex-col items-center gap-10"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.5, delay: 0.5 }}
              >
                {/* Affirmation */}
                <motion.p
                  className="text-center px-4"
                  style={{
                    fontFamily: 'var(--font-heading)',
                    fontStyle: 'italic',
                    fontSize: 'clamp(1.4rem, 3.5vw, 2.2rem)',
                    color: 'rgba(255, 208, 123, 0.7)',
                    fontWeight: 300,
                    lineHeight: 1.6,
                  }}
                  initial={{ opacity: 0, filter: 'blur(12px)', y: 10 }}
                  animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
                  transition={{ duration: 2, delay: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
                >
                  {affirmation}
                </motion.p>

                {/* Breathing Circle */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 1.5, delay: 1.5 }}
                >
                  <BreathingCircle />
                </motion.div>

                {/* Write Another */}
                <motion.button
                  onClick={handleWriteAnother}
                  className="text-sm tracking-[0.15em] uppercase cursor-pointer"
                  style={{
                    fontFamily: 'var(--font-ui)',
                    color: 'rgba(255, 208, 123, 0.35)',
                    background: 'none',
                    border: 'none',
                    padding: '12px 24px',
                  }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 1, delay: 3 }}
                  whileHover={{ color: 'rgba(255, 208, 123, 0.6)' }}
                >
                  Write another thought
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Burn Button */}
        <AnimatePresence>
          {appState === 'writing' && hasText && (
            <motion.button
              onClick={handleBurn}
              className="mt-10 cursor-pointer z-20"
              style={{
                fontFamily: 'var(--font-ui)',
                fontSize: '0.85rem',
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                color: '#fff',
                background: 'linear-gradient(135deg, #a0410e, #e8621a, #ff8c42)',
                border: 'none',
                borderRadius: '50px',
                padding: '14px 36px',
                boxShadow: '0 0 25px rgba(232, 98, 26, 0.25), 0 4px 15px rgba(0,0,0,0.3)',
              }}
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.9 }}
              transition={{ duration: 0.5 }}
              whileHover={{
                scale: 1.05,
                boxShadow: '0 0 40px rgba(232, 98, 26, 0.4), 0 6px 20px rgba(0,0,0,0.4)',
              }}
              whileTap={{ scale: 0.97 }}
            >
              Light the paper
            </motion.button>
          )}
        </AnimatePresence>

        {/* Subtle footer note */}
        <AnimatePresence>
          {(appState === 'idle') && (
            <motion.p
              className="absolute bottom-8 text-center"
              style={{
                fontFamily: 'var(--font-ui)',
                fontSize: '0.7rem',
                letterSpacing: '0.1em',
                color: 'rgba(255, 208, 123, 0.2)',
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1, delay: 1.5 }}
            >
              This space remembers only for this moment.
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* Privacy Link */}
      <button
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 text-xs cursor-pointer bg-transparent border-none"
        style={{
          fontFamily: 'var(--font-ui)',
          letterSpacing: '0.08em',
          color: 'rgba(255, 208, 123, 0.15)',
        }}
        onClick={() => setShowPrivacy(true)}
        onMouseEnter={(e) => { e.currentTarget.style.color = 'rgba(255, 208, 123, 0.4)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.color = 'rgba(255, 208, 123, 0.15)'; }}
      >
        Your privacy is sacred
      </button>

      {/* Privacy Modal */}
      <PrivacyModal isOpen={showPrivacy} onClose={() => setShowPrivacy(false)} />
    </div>
  );
}
