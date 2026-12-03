import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { FastForward, Radio, RotateCcw, SkipForward } from 'lucide-react';
import type { AffordabilityResult, LanguageMode, RadioClipSpec } from '../types';
import { buildFilmyMonologue } from '../data/monologueBuilder';
import { filmyAudio } from '../services/filmyAudio';

interface MonologueStageProps {
  result: AffordabilityResult;
  language: LanguageMode;
  onComplete: () => void;
}

export function MonologueStage({ result, language, onComplete }: MonologueStageProps) {
  const beats = useMemo(() => buildFilmyMonologue(result, language), [result, language]);
  const [beatIndex, setBeatIndex] = useState(0);
  const [replaySeed, setReplaySeed] = useState(0);
  const [activeStation, setActiveStation] = useState<RadioClipSpec>(beats[0].clips[0]);
  const [staticFlash, setStaticFlash] = useState(false);
  const [waveBars, setWaveBars] = useState<number[]>(() => Array(14).fill(0.16));

  const cameraRef = useRef<HTMLDivElement | null>(null);
  const kickerRef = useRef<HTMLDivElement | null>(null);
  const statRef = useRef<HTMLDivElement | null>(null);
  const subtitleRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const currentBeat = beats[beatIndex] ?? beats[0];
  const progressPercent = ((beatIndex + 1) / beats.length) * 100;

  // Preload all needed studio .mp3 clips immediately for zero-latency Bumblebee cuts
  useEffect(() => {
    const allIds = beats.flatMap((b) => b.clips.map((c) => c.id));
    filmyAudio.preloadClips(allIds);
    filmyAudio.startDrone(!result.canAfford);

    let rafId = 0;
    const tickWave = () => {
      setWaveBars(filmyAudio.getWaveformBars(14));
      rafId = window.requestAnimationFrame(tickWave);
    };
    rafId = window.requestAnimationFrame(tickWave);

    return () => {
      window.cancelAnimationFrame(rafId);
      abortRef.current?.abort();
      filmyAudio.stopSpeech();
      filmyAudio.stopDrone();
    };
  }, [beats, result.canAfford]);

  // GSAP Paisa Decode–style kinetic typography & camera motion per beat
  useLayoutEffect(() => {
    const camera = cameraRef.current;
    const kicker = kickerRef.current;
    const stat = statRef.current;
    const subtitle = subtitleRef.current;
    if (!camera || !subtitle) return;

    const words = subtitle.querySelectorAll('.kinetic-word');
    const ctx = gsap.context(() => {
      gsap.killTweensOf([camera, kicker, stat, words]);
      const tl = gsap.timeline();

      gsap.set(camera, { x: 0, y: 0, scale: 1, opacity: 1, rotation: 0 });

      if (kicker) {
        tl.fromTo(
          kicker,
          { opacity: 0, y: -14, letterSpacing: '0.34em' },
          { opacity: 1, y: 0, letterSpacing: '0.24em', duration: 0.35, ease: 'power3.out' },
          0
        );
      }

      if (stat) {
        tl.fromTo(
          stat,
          { opacity: 0, scale: 1.55, y: -18 },
          { opacity: 1, scale: 1, y: 0, duration: 0.42, ease: 'expo.out' },
          0.08
        );
      }

      tl.fromTo(
        words,
        { opacity: 0, y: 46, scale: 0.84, rotateX: -24 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          rotateX: 0,
          duration: 0.38,
          stagger: 0.065,
          ease: 'back.out(1.6)',
        },
        0.14
      );

      if (currentBeat.cameraEffect === 'slam') {
        tl.fromTo(camera, { scale: 1.18 }, { scale: 1, duration: 0.5, ease: 'expo.out' }, 0);
      } else if (currentBeat.cameraEffect === 'zoom-in') {
        tl.fromTo(camera, { scale: 0.94 }, { scale: 1.05, duration: 2.8, ease: 'power1.out' }, 0);
      } else if (currentBeat.cameraEffect === 'pan-up') {
        tl.fromTo(
          camera,
          { y: 26, scale: 0.98 },
          { y: -6, scale: 1.02, duration: 2.6, ease: 'power1.out' },
          0
        );
      } else if (currentBeat.cameraEffect === 'shake') {
        tl.to(
          camera,
          { x: '+=10', duration: 0.055, repeat: 7, yoyo: true, ease: 'power1.inOut' },
          0.16
        ).to(camera, { x: 0, scale: 1.04, duration: 0.3 }, 0.65);
      } else if (currentBeat.cameraEffect === 'verdict-stamp') {
        tl.fromTo(
          camera,
          { scale: 1.32, rotation: -1.5 },
          { scale: 1, rotation: 0, duration: 0.48, ease: 'expo.out' },
          0
        ).to(camera, { x: '+=8', duration: 0.05, repeat: 5, yoyo: true }, 0.18);
      }
    }, camera);

    return () => ctx.revert();
  }, [beatIndex, replaySeed, currentBeat]);

  // Synchronized Bumblebee radio-clip playback & automatic beat progression
  useEffect(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    filmyAudio.playSfx(currentBeat.sfx);

    filmyAudio
      .playClipSequence({
        clips: currentBeat.clips,
        minDurationMs: currentBeat.minDurationMs,
        signal: controller.signal,
        onStationChange: (clip) => {
          setActiveStation(clip);
          setStaticFlash(true);
          window.setTimeout(() => setStaticFlash(false), 140);
        },
      })
      .then(() => {
        if (controller.signal.aborted) return;
        if (beatIndex < beats.length - 1) {
          setBeatIndex((idx) => idx + 1);
        } else {
          window.setTimeout(() => {
            if (!controller.signal.aborted) {
              onComplete();
            }
          }, 500);
        }
      });

    return () => {
      controller.abort();
    };
  }, [beatIndex, replaySeed, currentBeat, beats.length, onComplete]);

  const handleNextBeat = () => {
    abortRef.current?.abort();
    filmyAudio.stopSpeech();
    if (beatIndex < beats.length - 1) {
      setBeatIndex((idx) => idx + 1);
    } else {
      onComplete();
    }
  };

  const handleReplay = () => {
    abortRef.current?.abort();
    filmyAudio.stopSpeech();
    setBeatIndex(0);
    setReplaySeed((s) => s + 1);
  };

  const handleSkipAll = () => {
    abortRef.current?.abort();
    filmyAudio.stopSpeech();
    onComplete();
  };

  return (
    <section
      className={`monologue-stage ${staticFlash ? 'radio-glitch' : ''}`}
      data-verdict={result.verdict}
      aria-live="polite"
      aria-label="Filmy affordability monologue"
    >
      <div className="letterbox-top" aria-hidden="true" />
      <div className="letterbox-bottom" aria-hidden="true" />

      {/* Bumblebee FM Radio-Dial Tuner & Live Audio Waveform */}
      <div className="radio-tuner-bar" aria-label="Active radio persona">
        <div className="radio-tuner-left">
          <Radio size={14} className="radio-icon" />
          <span className="radio-freq">{activeStation.freq}</span>
          <span className="radio-sep">//</span>
          <span className="radio-station">{activeStation.station}</span>
        </div>
        <div className="radio-waveform" aria-hidden="true">
          {waveBars.map((h, i) => (
            <span
              key={i}
              className="wave-bar"
              style={{ transform: `scaleY(${h.toFixed(2)})` }}
            />
          ))}
        </div>
      </div>

      <div ref={cameraRef} className="cinema-camera">
        <div ref={kickerRef} className="beat-kicker">
          {currentBeat.kicker}
        </div>

        {currentBeat.statCallout && (
          <div
            ref={statRef}
            className={`beat-stat-callout ${currentBeat.statCallout.tone || ''}`}
          >
            {currentBeat.statCallout.text}
          </div>
        )}

        <div ref={subtitleRef} className="kinetic-subtitle">
          {currentBeat.words.map((w, i) => (
            <span key={`${currentBeat.id}-${i}`}>
              <span className={`kinetic-word ${w.highlight ? `hl-${w.highlight}` : ''}`}>
                {w.text}
              </span>
              {i < currentBeat.words.length - 1 ? ' ' : ''}
            </span>
          ))}
        </div>
      </div>

      <div className="cinema-controls">
        <div className="cinema-progress-track" aria-hidden="true">
          <div className="cinema-progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>
        <div className="cinema-btn-row">
          <button
            id="monologue-replay-btn"
            type="button"
            className="cinema-ctrl-btn"
            onClick={handleReplay}
          >
            <RotateCcw size={13} />
            <span>Replay</span>
          </button>
          <button
            id="monologue-next-btn"
            type="button"
            className="cinema-ctrl-btn"
            onClick={handleNextBeat}
          >
            <SkipForward size={13} />
            <span>Next Line</span>
          </button>
          <button
            id="monologue-skip-btn"
            type="button"
            className="cinema-ctrl-btn"
            onClick={handleSkipAll}
          >
            <FastForward size={13} />
            <span>Receipt</span>
          </button>
        </div>
      </div>
    </section>
  );
}
