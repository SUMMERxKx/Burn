'use client';

import { useRef, useEffect, useCallback } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  life: number;
  maxLife: number;
  rotation: number;
  rotationSpeed: number;
  type: 'dust' | 'ember' | 'ash';
  color: string;
}

interface ParticleCanvasProps {
  appState: 'idle' | 'writing' | 'burning' | 'calm';
  isTyping: boolean;
}

export default function ParticleCanvas({ appState, isTyping }: ParticleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const mouseRef = useRef({ x: 0, y: 0 });
  const animFrameRef = useRef<number>(0);

  const createDustParticle = useCallback((w: number, h: number): Particle => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vx: (Math.random() - 0.5) * 0.3,
    vy: -0.1 - Math.random() * 0.2,
    size: 1 + Math.random() * 2,
    opacity: 0.1 + Math.random() * 0.2,
    life: 0,
    maxLife: 300 + Math.random() * 400,
    rotation: 0,
    rotationSpeed: 0,
    type: 'dust',
    color: `rgba(255, 208, 123, ${0.1 + Math.random() * 0.15})`,
  }), []);

  const createEmberParticle = useCallback((x: number, y: number): Particle => ({
    x,
    y,
    vx: (Math.random() - 0.5) * 2,
    vy: -1 - Math.random() * 3,
    size: 2 + Math.random() * 3,
    opacity: 0.8 + Math.random() * 0.2,
    life: 0,
    maxLife: 60 + Math.random() * 80,
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: (Math.random() - 0.5) * 0.1,
    type: 'ember',
    color: Math.random() > 0.5 ? '#e8621a' : '#ff8c42',
  }), []);

  const createAshParticle = useCallback((x: number, y: number): Particle => ({
    x,
    y,
    vx: (Math.random() - 0.5) * 1.5,
    vy: -0.5 + Math.random() * 0.5,
    size: 3 + Math.random() * 5,
    opacity: 0.6 + Math.random() * 0.3,
    life: 0,
    maxLife: 120 + Math.random() * 100,
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: (Math.random() - 0.5) * 0.05,
    type: 'ash',
    color: '#8a8279',
  }), []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const handleMouse = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('mousemove', handleMouse);

    // Initial dust particles
    for (let i = 0; i < 30; i++) {
      particlesRef.current.push(createDustParticle(canvas.width, canvas.height));
    }

    let lastTime = 0;
    const animate = (time: number) => {
      const delta = time - lastTime;
      lastTime = time;
      if (delta > 100) {
        animFrameRef.current = requestAnimationFrame(animate);
        return;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const particles = particlesRef.current;

      // Add dust particles for idle/writing
      if ((appState === 'idle' || appState === 'writing') && particles.filter(p => p.type === 'dust').length < 40) {
        particles.push(createDustParticle(canvas.width, canvas.height));
      }

      // Typing makes particles more lively
      const typingBoost = isTyping ? 1.5 : 1;

      // Burn state spawns embers and ash
      if (appState === 'burning') {
        const cx = canvas.width / 2;
        const cy = canvas.height * 0.5;
        if (particles.length < 150) {
          for (let i = 0; i < 3; i++) {
            particles.push(createEmberParticle(
              cx + (Math.random() - 0.5) * 300,
              cy + (Math.random() - 0.5) * 200
            ));
          }
          particles.push(createAshParticle(
            cx + (Math.random() - 0.5) * 250,
            cy + (Math.random() - 0.5) * 150
          ));
        }
      }

      // Update and draw
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life++;

        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }

        const lifeProgress = p.life / p.maxLife;

        // Parallax response to mouse
        const dx = (mouseRef.current.x - canvas.width / 2) * 0.00005;
        const dy = (mouseRef.current.y - canvas.height / 2) * 0.00005;

        p.x += (p.vx + dx) * typingBoost;
        p.y += p.vy * typingBoost;
        p.rotation += p.rotationSpeed;

        if (p.type === 'ash') {
          p.vy += 0.02; // gravity
          p.opacity = p.opacity * (1 - lifeProgress * 0.5);
        }

        if (p.type === 'ember') {
          p.vy += 0.01;
          p.size *= 0.995;
        }

        // Fade out near end
        let drawOpacity = p.opacity;
        if (lifeProgress > 0.7) {
          drawOpacity *= (1 - (lifeProgress - 0.7) / 0.3);
        }
        if (lifeProgress < 0.1) {
          drawOpacity *= lifeProgress / 0.1;
        }

        ctx.save();
        ctx.translate(p.x + dx * 10, p.y + dy * 10);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = Math.max(0, drawOpacity);

        if (p.type === 'dust') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
        } else if (p.type === 'ember') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size);
          gradient.addColorStop(0, '#ffcc66');
          gradient.addColorStop(0.5, p.color);
          gradient.addColorStop(1, 'transparent');
          ctx.fillStyle = gradient;
          ctx.fill();
        } else if (p.type === 'ash') {
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        }

        ctx.restore();
      }

      animFrameRef.current = requestAnimationFrame(animate);
    };

    animFrameRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouse);
    };
  }, [appState, isTyping, createDustParticle, createEmberParticle, createAshParticle]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-[2] pointer-events-none"
      style={{ width: '100vw', height: '100vh' }}
    />
  );
}
