import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { FastForward, Gauge, Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import type { BeatSpeaker, DecisionResult } from '../types';
import type { LanguagePack } from '../i18n/types';
import { buildLocalizedMonologue } from '../data/localizedMonologueBuilder';
import { CastReactionCard } from './CastReactionCard';
import { VerdictBurstCanvas } from './VerdictBurstCanvas';
import {
  clampMonologueSpeed,
  computeBeatTiming,
  formatSpeedLabel,
  getActiveWordIndex,
  loadSavedSpeed,
  MAX_MONOLOGUE_SPEED,
  MIN_MONOLOGUE_SPEED,
  saveSpeed,
} from '../utils/monologueTiming';

interface MonologueStageProps {
  result: DecisionResult;
  pack: LanguagePack;
  onComplete: (verdictSpeaker?: BeatSpeaker) => void;
}

export function MonologueStage({ result, pack, onComplete }: MonologueStageProps) {
  const [replaySeed, setReplaySeed] = useState(0);
  const beats = useMemo(() => {
    void replaySeed;
    return buildLocalizedMonologue(result, pack);
  }, [result, pack, replaySeed]);
  const verdictSpeaker = beats[beats.length - 1]?.speaker;
  const [beatIndex, setBeatIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState<number>(() => loadSavedSpeed());

  const beatRunKey = `${beatIndex}-${replaySeed}-${pack.meta.code}`;
  const [readerState, setReaderState] = useState<{
    key: string;
    activeWord: number;
    beatProgress: number;
  }>({
    key: beatRunKey,
    activeWord: 0,
    beatProgress: 0,
  });

  const activeWordIndex = readerState.key === beatRunKey ? readerState.activeWord : 0;
  const beatProgress = readerState.key === beatRunKey ? readerState.beatProgress : 0;

  const cameraRef = useRef<HTMLDivElement | null>(null);
  const kickerRef = useRef<HTMLDivElement | null>(null);
  const statRef = useRef<HTMLDivElement | null>(null);
  const subtitleRef = useRef<HTMLDivElement | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const onCompleteRef = useRef(onComplete);
  const pausedRef = useRef(paused);
  const speedRef = useRef(speed);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    pausedRef.current = paused;
    if (timelineRef.current) {
      if (paused) {
        timelineRef.current.pause();
      } else {
        timelineRef.current.resume();
      }
    }
  }, [paused]);

  useEffect(() => {
    speedRef.current = speed;
    saveSpeed(speed);
    if (timelineRef.current) {
      timelineRef.current.timeScale(speed);
    }
  }, [speed]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON') return;
      if (e.code === 'Space') {
        e.preventDefault();
        setPaused((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const currentBeat = beats[beatIndex] ?? beats[0];
  const overallProgressPercent = Math.min(
    100,
    ((beatIndex + beatProgress) / Math.max(1, beats.length)) * 100
  );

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
      tl.timeScale(speedRef.current);

      gsap.set(camera, { x: 0, y: 0, scale: 1, opacity: 1, rotation: 0 });

      if (kicker) {
        tl.fromTo(
          kicker,
          { opacity: 0, y: -12 },
          { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' },
          0
        );
      }

      if (stat) {
        tl.fromTo(
          stat,
          { opacity: 0, scale: 1.4, y: -16 },
          { opacity: 1, scale: 1, y: 0, duration: 0.42, ease: 'expo.out' },
          0.06
        );
      }

      tl.fromTo(
        words,
        { y: 34, scale: 0.9 },
        {
          y: 0,
          scale: 1,
          duration: 0.34,
          stagger: 0.045,
          ease: 'back.out(1.35)',
        },
        0.1
      );

      if (currentBeat.cameraEffect === 'slam') {
        tl.fromTo(camera, { scale: 1.14 }, { scale: 1, duration: 0.45, ease: 'expo.out' }, 0);
      } else if (currentBeat.cameraEffect === 'zoom-in') {
        tl.fromTo(camera, { scale: 0.95 }, { scale: 1.04, duration: 2.8, ease: 'power1.out' }, 0);
      } else if (currentBeat.cameraEffect === 'pan-up') {
        tl.fromTo(
          camera,
          { y: 22, scale: 0.98 },
          { y: -4, scale: 1.02, duration: 2.6, ease: 'power1.out' },
          0
        );
      } else if (currentBeat.cameraEffect === 'shake') {
        tl.to(
          camera,
          { x: '+=8', duration: 0.055, repeat: 5, yoyo: true, ease: 'power1.inOut' },
          0.16
        ).to(camera, { x: 0, scale: 1.03, duration: 0.3 }, 0.55);
      } else if (currentBeat.cameraEffect === 'verdict-stamp') {
        tl.fromTo(
          camera,
          { scale: 1.24, rotation: -1.2 },
          { scale: 1, rotation: 0, duration: 0.46, ease: 'expo.out' },
          0
        );
      }

      if (pausedRef.current) {
        tl.pause();
      }
      timelineRef.current = tl;
    }, camera);

    return () => {
      timelineRef.current = null;
      ctx.revert();
    };
  }, [beatIndex, replaySeed, currentBeat]);

  useEffect(() => {
    const wordCount = Math.max(1, currentBeat.words.length);
    const baseTiming = computeBeatTiming(wordCount, currentBeat.minDurationMs, 1.0);

    let virtualElapsedMs = 0;
    let lastFrameTime = performance.now();
    let rafId = 0;
    let advanced = false;

    const tick = (now: number) => {
      const deltaMs = Math.min(100, Math.max(0, now - lastFrameTime));
      lastFrameTime = now;

      if (!pausedRef.current) {
        virtualElapsedMs += deltaMs * speedRef.current;

        const nextWord = getActiveWordIndex(virtualElapsedMs, wordCount, baseTiming);
        const nextProgress = Math.min(1, virtualElapsedMs / baseTiming.totalBeatMs);

        setReaderState((prev) => {
          if (
            prev.key === beatRunKey &&
            prev.activeWord === nextWord &&
            Math.abs(prev.beatProgress - nextProgress) < 0.015
          ) {
            return prev;
          }
          return { key: beatRunKey, activeWord: nextWord, beatProgress: nextProgress };
        });

        if (virtualElapsedMs >= baseTiming.totalBeatMs && !advanced) {
          advanced = true;
          if (beatIndex < beats.length - 1) {
            setBeatIndex((idx) => idx + 1);
          } else {
            onCompleteRef.current(verdictSpeaker);
          }
          return;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [beatIndex, replaySeed, currentBeat, beats.length, beatRunKey, verdictSpeaker]);

  const handleTogglePause = () => setPaused((prev) => !prev);
  const handleSpeedChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setSpeed(clampMonologueSpeed(Number(e.target.value)));
  const handleNextBeat = () => {
    if (beatIndex < beats.length - 1) {
      setBeatIndex((idx) => Math.min(idx + 1, beats.length - 1));
    } else {
      onCompleteRef.current(verdictSpeaker);
    }
  };
  const handleReplay = () => {
    setPaused(false);
    setBeatIndex(0);
    setReplaySeed((s) => s + 1);
  };
  const handleSkipAll = () => onCompleteRef.current(verdictSpeaker);

  const { ui } = pack;
  const isVerdictBeat = currentBeat.cameraEffect === 'verdict-stamp';

  return (
    <section
      className={`monologue-stage ${paused ? 'is-paused' : ''}`}
      data-verdict={result.verdict}
      aria-live="polite"
      aria-label="Filmy affordability monologue"
    >
      <div className="letterbox-top" aria-hidden="true" />
      <div className="letterbox-bottom" aria-hidden="true" />

      <VerdictBurstCanvas
        triggerKey={beatRunKey}
        verdict={result.verdict}
        active={isVerdictBeat}
      />

      {paused && (
        <div id="monologue-paused-badge" className="monologue-paused-badge" role="status">
          {ui.pausedBanner}
        </div>
      )}

      <div ref={cameraRef} className="cinema-camera">
        {currentBeat.speaker && (
          <CastReactionCard
            speaker={currentBeat.speaker}
            beatKey={beatRunKey}
            cameraEffect={currentBeat.cameraEffect}
            verdict={result.verdict}
            paused={paused}
            speed={speed}
          />
        )}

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
          {currentBeat.words.map((w, i) => {
            const readerClass =
              i < activeWordIndex
                ? 'word-spoken'
                : i === activeWordIndex
                  ? 'word-active'
                  : 'word-upcoming';
            return (
              <span key={`${currentBeat.id}-${pack.meta.code}-${i}`}>
                <span
                  className={`kinetic-word ${w.highlight ? `hl-${w.highlight}` : ''} ${readerClass}`}
                >
                  {w.text}
                </span>
                {i < currentBeat.words.length - 1 ? ' ' : ''}
              </span>
            );
          })}
        </div>

        {currentBeat.filmCredit && !currentBeat.speaker && (
          <div className="beat-film-credit" aria-hidden="true">
            {currentBeat.filmCredit}
          </div>
        )}
      </div>

      <div className="cinema-controls">
        <div className="cinema-progress-track" aria-hidden="true">
          <div
            className="cinema-progress-fill"
            style={{ width: `${overallProgressPercent.toFixed(1)}%` }}
          />
        </div>

        <div className="cinema-speed-row">
          <label htmlFor="monologue-speed-slider" className="speed-label">
            <Gauge size={13} />
            <span>{ui.speedLabel}</span>
          </label>
          <input
            id="monologue-speed-slider"
            type="range"
            min={MIN_MONOLOGUE_SPEED}
            max={MAX_MONOLOGUE_SPEED}
            step={0.1}
            value={speed}
            onChange={handleSpeedChange}
            className="speed-slider"
            aria-label="Monologue reading speed"
            aria-valuetext={formatSpeedLabel(speed)}
          />
          <span id="monologue-speed-value" className="speed-value">
            {formatSpeedLabel(speed)}
          </span>
        </div>

        <div className="cinema-btn-row">
          <button
            id="monologue-pause-btn"
            type="button"
            className={`cinema-ctrl-btn ${paused ? 'is-active' : ''}`}
            onClick={handleTogglePause}
            aria-pressed={paused}
          >
            {paused ? <Play size={13} /> : <Pause size={13} />}
            <span>{paused ? ui.resumeBtn : ui.pauseBtn}</span>
          </button>
          <button
            id="monologue-replay-btn"
            type="button"
            className="cinema-ctrl-btn"
            onClick={handleReplay}
          >
            <RotateCcw size={13} />
            <span>{ui.replayBtn}</span>
          </button>
          <button
            id="monologue-next-btn"
            type="button"
            className="cinema-ctrl-btn"
            onClick={handleNextBeat}
          >
            <SkipForward size={13} />
            <span>{ui.nextLineBtn}</span>
          </button>
          <button
            id="monologue-skip-btn"
            type="button"
            className="cinema-ctrl-btn"
            onClick={handleSkipAll}
          >
            <FastForward size={13} />
            <span>{ui.receiptBtn}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
