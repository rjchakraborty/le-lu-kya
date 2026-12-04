import { useState, type CSSProperties, type PointerEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { BeatSpeaker, CameraEffect, VerdictTier } from '../types';

interface CastReactionCardProps {
  speaker: BeatSpeaker;
  beatKey: string;
  cameraEffect: CameraEffect;
  verdict: VerdictTier;
  paused: boolean;
  speed: number;
}

export function CastReactionCard({
  speaker,
  beatKey,
  cameraEffect,
  verdict,
  paused,
  speed,
}: CastReactionCardProps) {
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const isVerdictBeat = cameraEffect === 'verdict-stamp';
  const isShockBeat =
    cameraEffect === 'shake' ||
    (isVerdictBeat && (verdict === 'disaster' || verdict === 'risky'));

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-ny * 14).toFixed(2)),
      ry: Number((nx * 16).toFixed(2)),
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  const accentStyle = {
    '--cast-accent': speaker.accent,
    '--cast-accent-2': speaker.accentSecondary,
    '--cast-float-duration': `${(3.2 / Math.max(0.5, speed)).toFixed(2)}s`,
  } as CSSProperties;

  return (
    <div className="cast-stage-slot" style={accentStyle}>
      <AnimatePresence mode="wait">
        <motion.div
          key={`${beatKey}-${speaker.castId}`}
          id="monologue-cast-card"
          data-cast-id={speaker.castId}
          data-cast-mood={speaker.mood}
          className={`cast-poster-card ${paused ? 'is-paused' : ''} ${
            isShockBeat ? 'is-shock' : ''
          } ${isVerdictBeat ? 'is-verdict' : ''}`}
          initial={
            reducedMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 0.72, rotate: -7, y: 18 }
          }
          animate={
            reducedMotion
              ? { opacity: 1 }
              : {
                  opacity: 1,
                  scale: 1,
                  rotate: isVerdictBeat ? -2.2 : -1.5,
                  y: 0,
                }
          }
          exit={
            reducedMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 0.85, rotate: 4, y: -12 }
          }
          transition={{
            type: 'spring',
            stiffness: 340,
            damping: 22,
            mass: 0.8,
          }}
          onPointerMove={handlePointerMove}
          onPointerLeave={resetTilt}
          onPointerUp={resetTilt}
          onPointerCancel={resetTilt}
        >
          <div className="cast-halftone-aura" aria-hidden="true" />

          <div
            className="cast-tilt-inner"
            style={{
              transform: reducedMotion
                ? undefined
                : `perspective(720px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            }}
          >
            <div className="cast-frame">
              <img
                src={speaker.imageUrl}
                alt={speaker.displayName}
                width={320}
                height={320}
                loading="eager"
                decoding="async"
                className="cast-portrait-img"
              />
              <div className="cast-poster-sheen" aria-hidden="true" />
              <span className="cast-reaction-sticker">{speaker.reactionTag}</span>
            </div>

            <div className="cast-nameplate">
              <span className="cast-speaker-name">{speaker.displayName}</span>
              <span className="cast-film-tag">{speaker.filmLabel}</span>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

interface VerdictCastStampProps {
  speaker: BeatSpeaker;
}

export function VerdictCastStamp({ speaker }: VerdictCastStampProps) {
  const stampStyle = {
    '--cast-accent': speaker.accent,
    '--cast-accent-2': speaker.accentSecondary,
  } as CSSProperties;

  return (
    <motion.div
      id="receipt-cast-stamp"
      data-cast-id={speaker.castId}
      className="receipt-cast-stamp"
      style={stampStyle}
      initial={{ opacity: 0, scale: 0.84, rotate: 6 }}
      animate={{ opacity: 1, scale: 1, rotate: 1.5 }}
      transition={{ delay: 0.25, type: 'spring', stiffness: 300, damping: 22 }}
    >
      <img
        src={speaker.imageUrl}
        alt={speaker.displayName}
        width={96}
        height={96}
        loading="lazy"
        decoding="async"
        className="receipt-cast-avatar"
      />
      <div className="receipt-cast-meta">
        <span className="receipt-cast-tag">{speaker.reactionTag}</span>
        <strong className="receipt-cast-name">{speaker.displayName}</strong>
        <span className="receipt-cast-film">{speaker.filmLabel}</span>
      </div>
    </motion.div>
  );
}
