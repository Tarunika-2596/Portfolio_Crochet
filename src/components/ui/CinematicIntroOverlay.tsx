import React from 'react';
import type { FilmTelemetry, IntroRefs } from '../../hooks/useCrochetTimeline';

interface CinematicIntroOverlayProps {
  telemetry: FilmTelemetry;
  introRefs: IntroRefs;
  reducedMotion: boolean;
  onSkip: () => void;
  onReplay: () => void;
}

/**
 * Film-style letterbox framing and live crochet progress HUD during the
 * macro stitching sequence, transitioning into a subtle Replay control once finished.
 */
export const CinematicIntroOverlay: React.FC<CinematicIntroOverlayProps> = ({
  telemetry,
  introRefs,
  reducedMotion,
  onSkip,
  onReplay,
}) => {
  const isPlaying = telemetry.phase !== 'complete';
  const progressPct =
    telemetry.totalStitches > 0
      ? Math.round((telemetry.completedStitches / telemetry.totalStitches) * 100)
      : 0;

  return (
    <>
      {/* Top & bottom cinematic film letterbox bars */}
      <div
        ref={introRefs.letterboxTop}
        className="cinema-bar cinema-bar-top"
        aria-hidden="true"
      />
      <div
        ref={introRefs.letterboxBottom}
        className="cinema-bar cinema-bar-bottom"
        aria-hidden="true"
      />

      {/* Live stitch telemetry bar during film, or subtle replay pill after */}
      {!reducedMotion && (
        <div
          className={`cinema-hud ${
            isPlaying ? 'cinema-hud-playing' : 'cinema-hud-idle'
          }`}
        >
          {isPlaying ? (
            <div className="cinema-pill" role="status" aria-live="polite">
              <span className="cinema-pulse-dot" aria-hidden="true" />
              <span className="cinema-label">
                {telemetry.phase === 'opening'
                  ? 'Threading yarn'
                  : telemetry.phase === 'pullback'
                    ? 'Finishing knot'
                    : `Crocheting "${telemetry.currentLetter}"`}
              </span>
              <span className="cinema-progress-track" aria-hidden="true">
                <span
                  className="cinema-progress-fill"
                  style={{ width: `${progressPct}%` }}
                />
              </span>
              <span className="cinema-counter">
                {String(telemetry.completedStitches).padStart(3, '0')}/
                {String(telemetry.totalStitches).padStart(3, '0')}
              </span>
              <button
                type="button"
                className="cinema-action-btn"
                onClick={onSkip}
              >
                Skip
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="cinema-replay-btn"
              onClick={onReplay}
              title="Replay the 3D crochet stitching film"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M 13.5 8 A 5.5 5.5 0 1 1 11.8 4.1 M 13.5 2.5 V 5.5 H 10.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Replay Stitch</span>
            </button>
          )}
        </div>
      )}
    </>
  );
};
