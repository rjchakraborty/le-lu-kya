import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { FastForward, RotateCcw, SkipForward, Volume2 } from 'lucide-react';
import type {
  AffordabilityResult,
  AudioStatus,
  DialogueSelection,
  LanguageMode,
} from '../types';
import { buildFilmyMonologue } from '../data/monologueBuilder';
import { filmyAudio } from '../services/filmyAudio';

interface MonologueStageProps {
  result: AffordabilityResult;
  language: LanguageMode;
  muted: boolean;
  selection?: DialogueSelection;
  onComplete: () => void;
}

export function MonologueStage({
  result,
  language,
  muted,
  selection,
  onComplete,
}: MonologueStageProps) {
  const beats = useMemo(
    () => buildFilmyMonologue(result, language, selection),
    [result, language, selection]
  );
  const [beatIndex, setBeatIndex] = useState(0);
  const [replaySeed, setReplaySeed] = useState(0);
  const [audioStatus, setAudioStatus] = useState<AudioStatus>(() => filmyAudio.getAudioStatus());

  const beatRunKey = `${beatIndex}-${replaySeed}-${language}-${muted ? 'm' : 'u'}`;
  const [spokenState, setSpokenState] = useState<{ key: string; index: number }>({
    key: beatRunKey,
    index: 0,
  });
  const spokenWordIndex = spokenState.key === beatRunKey ? spokenState.index : 0;

  const cameraRef = useRef<HTMLDivElement | null>(null);
  const kickerRef = useRef<HTMLDivElement | null>(null);
  const statRef = useRef<HTMLDivElement | null>(null);
  const subtitleRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    return filmyAudio.onStatusChange(setAudioStatus);
  }, []);

  const currentBeat = beats[beatIndex] ?? beats[0];
  const progressPercent = ((beatIndex + 1) / beats.length) * 100;

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  // GSAP Paisa Decode–style kinetic typography & smooth camera motion per beat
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
          { opacity: 0, y: -12, letterSpacing: '0.32em' },
          { opacity: 1, y: 0, letterSpacing: '0.24em', duration: 0.35, ease: 'power3.out' },
          0
        );
      }

      if (stat) {
        tl.fromTo(
          stat,
          { opacity: 0, scale: 1.45, y: -16 },
          { opacity: 1, scale: 1, y: 0, duration: 0.42, ease: 'expo.out' },
          0.06
        );
      }

      tl.fromTo(
        words,
        { opacity: 0, y: 40, scale: 0.88 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.36,
          stagger: 0.055,
          ease: 'back.out(1.4)',
        },
        0.12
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
          { scale: 1.28, rotation: -1.2 },
          { scale: 1, rotation: 0, duration: 0.46, ease: 'expo.out' },
          0
        );
      }
    }, camera);

    return () => ctx.revert();
  }, [beatIndex, replaySeed, currentBeat]);

  // Real-time text-matched voice playback & word-synced progress
  useEffect(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    let completeTimer: number | null = null;

    // Defer start by 1 tick so React 19 StrictMode dev double-mount cancels cleanly without double SFX
    const startTimer = window.setTimeout(() => {
      if (controller.signal.aborted) return;

      filmyAudio.playSfx(currentBeat.sfx);

      filmyAudio
        .speakBeat(
          currentBeat.spokenText,
          currentBeat.words,
          currentBeat.minDurationMs,
          controller.signal,
          (idx) => setSpokenState({ key: beatRunKey, index: idx }),
          currentBeat.spokenPrefixWords ?? 0
        )
        .then(() => {
          if (controller.signal.aborted) return;
          if (beatIndex < beats.length - 1) {
            setBeatIndex((idx) => idx + 1);
          } else {
            completeTimer = window.setTimeout(() => {
              if (!controller.signal.aborted) {
                onCompleteRef.current();
              }
            }, 450);
          }
        });
    }, 0);

    return () => {
      window.clearTimeout(startTimer);
      if (completeTimer !== null) {
        window.clearTimeout(completeTimer);
      }
      controller.abort();
    };
  }, [beatIndex, replaySeed, currentBeat, beats.length, muted, beatRunKey]);

  const handleNextBeat = () => {
    filmyAudio.unlock();
    abortRef.current?.abort();
    if (beatIndex < beats.length - 1) {
      setBeatIndex((idx) => Math.min(idx + 1, beats.length - 1));
    } else {
      onCompleteRef.current();
    }
  };

  const handleReplay = () => {
    filmyAudio.unlock();
    abortRef.current?.abort();
    setBeatIndex(0);
    setReplaySeed((s) => s + 1);
  };

  const handleEnableVoice = () => {
    abortRef.current?.abort();
    filmyAudio.unlock();
    setReplaySeed((s) => s + 1);
  };

  const handleSkipAll = () => {
    abortRef.current?.abort();
    onCompleteRef.current();
  };

  return (
    <section
      className="monologue-stage"
      data-verdict={result.verdict}
      aria-live="polite"
      aria-label="Filmy affordability monologue"
    >
      <div className="letterbox-top" aria-hidden="true" />
      <div className="letterbox-bottom" aria-hidden="true" />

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
          {currentBeat.words.map((w, i) => {
            const isSpoken = i <= spokenWordIndex;
            return (
              <span key={`${currentBeat.id}-${language}-${i}`}>
                <span
                  className={`kinetic-word ${w.highlight ? `hl-${w.highlight}` : ''} ${
                    isSpoken ? 'word-spoken' : 'word-upcoming'
                  }`}
                >
                  {w.text}
                </span>
                {i < currentBeat.words.length - 1 ? ' ' : ''}
              </span>
            );
          })}
        </div>

        {currentBeat.filmCredit && (
          <div className="beat-film-credit" aria-hidden="true">
            {currentBeat.filmCredit}
          </div>
        )}
      </div>

      <div className="cinema-controls">
        {!muted && audioStatus === 'blocked' && (
          <button
            id="monologue-enable-voice-btn"
            type="button"
            className="cinema-audio-recovery-btn"
            onClick={handleEnableVoice}
          >
            <Volume2 size={14} />
            <span>Tap to Enable Voice</span>
          </button>
        )}

        {!muted && audioStatus === 'unavailable' && (
          <div id="monologue-audio-status" className="cinema-audio-status-badge" role="status">
            Browser voice unavailable &bull; Visual + SFX mode
          </div>
        )}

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
