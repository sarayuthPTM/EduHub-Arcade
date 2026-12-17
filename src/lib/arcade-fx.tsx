import React, { useEffect, useState } from 'react';

type SoundType = 'click' | 'tick' | 'win' | 'buzz' | 'flip' | 'wrong' | 'alarm';

let sharedAudioCtx: AudioContext | null = null;
let globalMuted = false;

export function setGlobalSoundMuted(muted: boolean): void {
  globalMuted = muted;
}

export function isGlobalSoundMuted(): boolean {
  return globalMuted;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!sharedAudioCtx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) {
        sharedAudioCtx = new Ctx();
      }
    }
    if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

export function playArcadeSound(type: SoundType): void {
  if (globalMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const playTone = (
    freq: number,
    duration: number,
    oscType: OscillatorType = 'sine',
    startOffset = 0,
    gainVal = 0.14,
    endFreq?: number
  ) => {
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = oscType;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + startOffset + duration);
      }
      gain.gain.setValueAtTime(gainVal, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration);
    } catch {
      // Ignore audio failures gracefully
    }
  };

  switch (type) {
    case 'click':
      playTone(540, 0.06, 'sine', 0, 0.1, 780);
      break;
    case 'tick':
      playTone(880, 0.04, 'triangle', 0, 0.07);
      break;
    case 'flip':
      playTone(400, 0.09, 'sine', 0, 0.1, 660);
      break;
    case 'buzz':
      playTone(523.25, 0.1, 'triangle', 0, 0.2);
      playTone(783.99, 0.22, 'triangle', 0.08, 0.22);
      break;
    case 'wrong':
      playTone(220, 0.16, 'sawtooth', 0, 0.12, 150);
      playTone(170, 0.22, 'sawtooth', 0.14, 0.12, 120);
      break;
    case 'win':
      playTone(523.25, 0.12, 'triangle', 0, 0.16);
      playTone(659.25, 0.12, 'triangle', 0.1, 0.16);
      playTone(783.99, 0.12, 'triangle', 0.2, 0.16);
      playTone(1046.5, 0.35, 'triangle', 0.3, 0.2);
      break;
    case 'alarm':
      playTone(880, 0.18, 'square', 0, 0.12);
      playTone(880, 0.18, 'square', 0.25, 0.12);
      playTone(1174.66, 0.35, 'square', 0.5, 0.14);
      break;
  }
}

interface ConfettiPiece {
  id: number;
  left: number;
  color: string;
  delay: number;
  duration: number;
  size: number;
  rotation: number;
}

const CONFETTI_COLORS = ['#22d3ee', '#818cf8', '#e879f9', '#facc15', '#34d399', '#fb7185'];

export const ConfettiBurst: React.FC<{ active: boolean }> = ({ active }) => {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([]);

  useEffect(() => {
    if (!active) {
      setPieces([]);
      return;
    }
    const generated: ConfettiPiece[] = Array.from({ length: 34 }, (_, i) => ({
      id: i,
      left: 5 + Math.random() * 90,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      delay: Math.random() * 0.35,
      duration: 1.5 + Math.random() * 1.2,
      size: 7 + Math.floor(Math.random() * 6),
      rotation: Math.floor(Math.random() * 360),
    }));
    setPieces(generated);
  }, [active]);

  if (!active || pieces.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[10000] overflow-hidden">
      {pieces.map((p) => (
        <span
          key={p.id}
          style={{
            left: `${p.left}%`,
            top: '-20px',
            width: `${p.size}px`,
            height: `${p.size * 1.4}px`,
            backgroundColor: p.color,
            borderRadius: '3px',
            position: 'absolute',
            transform: `rotate(${p.rotation}deg)`,
            animation: `confetti-fall ${p.duration}s cubic-bezier(0.25, 0.46, 0.45, 0.94) ${p.delay}s forwards`,
          }}
        />
      ))}
    </div>
  );
};
