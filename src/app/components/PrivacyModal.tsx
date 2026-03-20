'use client';

import { motion, AnimatePresence } from 'framer-motion';

interface PrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PrivacyModal({ isOpen, onClose }: PrivacyModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            className="relative z-10 max-w-md mx-4 p-8 rounded-2xl"
            style={{
              background: 'linear-gradient(145deg, #1a1510, #0d0a07)',
              border: '1px solid rgba(255, 208, 123, 0.1)',
              boxShadow: '0 25px 80px rgba(0,0,0,0.6)',
            }}
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
          >
            <h2
              className="text-2xl mb-6 text-center"
              style={{
                fontFamily: 'var(--font-heading)',
                fontStyle: 'italic',
                color: 'var(--color-lamp-warm)',
              }}
            >
              Your Words Are Ephemeral
            </h2>

            <div className="space-y-4 text-sm leading-relaxed" style={{ fontFamily: 'var(--font-ui)', color: 'rgba(245, 240, 232, 0.7)', letterSpacing: '0.02em' }}>
              <p>
                Nothing you write here is ever stored, transmitted, or recorded. Your words exist only in your browser&apos;s memory for this moment.
              </p>
              <p>
                When you burn your thoughts, they are permanently erased from memory. There is no undo.
              </p>
              <p>
                This space uses no cookies, no localStorage, no analytics, no tracking, and no server communication. There are no accounts, no history, and no way to recover what you release.
              </p>
              <p style={{ color: 'var(--color-lamp-warm)', fontStyle: 'italic' }}>
                This is a quiet corner of the internet that forgets.
              </p>
            </div>

            <button
              onClick={onClose}
              className="mt-8 w-full py-3 rounded-full text-sm tracking-widest uppercase transition-all duration-300 cursor-pointer"
              style={{
                fontFamily: 'var(--font-ui)',
                background: 'linear-gradient(135deg, rgba(232, 98, 26, 0.15), rgba(255, 140, 66, 0.1))',
                border: '1px solid rgba(232, 98, 26, 0.3)',
                color: 'var(--color-ember-glow)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'linear-gradient(135deg, rgba(232, 98, 26, 0.25), rgba(255, 140, 66, 0.2))';
                e.currentTarget.style.boxShadow = '0 0 20px rgba(232, 98, 26, 0.15)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'linear-gradient(135deg, rgba(232, 98, 26, 0.15), rgba(255, 140, 66, 0.1))';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              I Understand
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
