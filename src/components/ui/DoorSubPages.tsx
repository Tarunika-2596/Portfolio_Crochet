import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { DOOR_JOURNEYS } from '../../data/portfolio';
import type { DoorPageId } from '../../types/portfolio';
import type { InnerPageRoute } from './SiteHeader';

interface DoorSubPageProps {
  pageId: DoorPageId;
  reducedMotion: boolean;
  onNavigate: (route: InnerPageRoute) => void;
}

/**
 * Clean textile-styled room page for each of the 3 doors (Craft, Projects, Connect),
 * with animated card reveals and an interactive pop-up detail modal on click.
 */
export const DoorSubPage: React.FC<DoorSubPageProps> = ({
  pageId,
  reducedMotion,
  onNavigate,
}) => {
  const journey = DOOR_JOURNEYS[pageId];
  const pageRef = useRef<HTMLDivElement | null>(null);
  const modalCardRef = useRef<HTMLDivElement | null>(null);

  const [modalStopIndex, setModalStopIndex] = useState<number | null>(null);

  useEffect(() => {
    setModalStopIndex(null);
  }, [pageId]);

  useEffect(() => {
    if (modalStopIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalStopIndex(null);
      } else if (e.key === 'ArrowRight') {
        setModalStopIndex((prev) =>
          prev === null ? 0 : Math.min(journey.stops.length - 1, prev + 1)
        );
      } else if (e.key === 'ArrowLeft') {
        setModalStopIndex((prev) =>
          prev === null ? 0 : Math.max(0, prev - 1)
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalStopIndex, journey.stops.length]);

  useLayoutEffect(() => {
    if (reducedMotion || !pageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.subpage-reveal', {
        opacity: 0,
        y: 18,
        scale: 0.96,
        duration: 0.52,
        stagger: 0.08,
        delay: 0.14,
        ease: 'back.out(1.4)',
        clearProps: 'transform',
      });
    }, pageRef);

    return () => ctx.revert();
  }, [pageId, reducedMotion]);

  useLayoutEffect(() => {
    if (reducedMotion || modalStopIndex === null || !modalCardRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        modalCardRef.current,
        { opacity: 0, scale: 0.88, y: 16 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.34,
          ease: 'back.out(1.5)',
          clearProps: 'transform',
        }
      );
    }, modalCardRef);

    return () => ctx.revert();
  }, [modalStopIndex, reducedMotion]);

  const modalStop =
    modalStopIndex !== null ? journey.stops[modalStopIndex] ?? null : null;

  return (
    <main ref={pageRef} className={`home-main roadmap-accent-${journey.accent}`}>
      <div className="subpage-topbar subpage-reveal">
        <button
          type="button"
          className="home-back-btn"
          onClick={() => onNavigate('home')}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M 10 3.5 L 5.5 8 L 10 12.5"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>Back to Doors</span>
        </button>
      </div>

      <section className="home-section">
        <div className="home-section-head subpage-reveal">
          <span className="home-section-kicker">{journey.kicker}</span>
          <h1 className="home-heading">{journey.heading}</h1>
          <p className="home-bio">{journey.intro}</p>
        </div>

        <div className="room-cards-grid">
          {journey.stops.map((stop, idx) => (
            <button
              key={stop.id}
              type="button"
              className="room-card subpage-reveal"
              onClick={() => setModalStopIndex(idx)}
            >
              <div className="roadmap-card-meta">
                <span className="roadmap-step-badge">{stop.step}</span>
                <span className="roadmap-kind-label">{stop.kind}</span>
              </div>

              <h2 className="swatch-title">{stop.title}</h2>
              <p className="swatch-desc">{stop.summary}</p>

              <div className="roadmap-card-foot">
                <div className="project-tags">
                  {stop.tags.slice(0, 3).map((tag) => (
                    <span key={tag} className="project-tag">
                      {tag}
                    </span>
                  ))}
                </div>
                <span className="roadmap-popup-cue">View Details &rarr;</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Interactive Pop-Up Detail Modal */}
      {modalStop && modalStopIndex !== null && (
        <div
          className="roadmap-popup-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="roadmap-popup-title"
          onClick={() => setModalStopIndex(null)}
        >
          <div
            ref={modalCardRef}
            className={`roadmap-popup-card roadmap-accent-${journey.accent}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="roadmap-popup-head">
              <div className="roadmap-popup-badges">
                <span className="roadmap-step-badge">
                  {modalStop.step} of{' '}
                  {String(journey.stops.length).padStart(2, '0')}
                </span>
                <span className="roadmap-kind-label">{modalStop.kind}</span>
              </div>

              <button
                type="button"
                className="roadmap-popup-close"
                onClick={() => setModalStopIndex(null)}
                aria-label="Close pop-up"
              >
                &times;
              </button>
            </div>

            <h2 id="roadmap-popup-title" className="roadmap-popup-title">
              {modalStop.title}
            </h2>

            <p className="roadmap-popup-summary">{modalStop.summary}</p>
            <p className="roadmap-popup-details">{modalStop.details}</p>

            {modalStop.href && (
              <a
                className="connect-link roadmap-popup-link"
                href={modalStop.href}
                target="_blank"
                rel="noreferrer"
              >
                Open Link &rarr;
              </a>
            )}

            <div className="project-tags">
              {modalStop.tags.map((tag) => (
                <span key={tag} className="project-tag">
                  {tag}
                </span>
              ))}
            </div>

            <div className="roadmap-popup-footer">
              <button
                type="button"
                className="roadmap-step-btn"
                disabled={modalStopIndex === 0}
                onClick={() =>
                  setModalStopIndex((i) => Math.max(0, (i ?? 0) - 1))
                }
              >
                &larr; Previous
              </button>

              <div className="roadmap-dots" aria-label="Items">
                {journey.stops.map((st, idx) => (
                  <button
                    key={st.id}
                    type="button"
                    className={`roadmap-dot ${
                      idx === modalStopIndex ? 'is-active' : ''
                    }`}
                    onClick={() => setModalStopIndex(idx)}
                    aria-label={`View ${st.title}`}
                  />
                ))}
              </div>

              {modalStopIndex < journey.stops.length - 1 ? (
                <button
                  type="button"
                  className="roadmap-step-btn roadmap-step-next"
                  onClick={() =>
                    setModalStopIndex((i) =>
                      Math.min(journey.stops.length - 1, (i ?? 0) + 1)
                    )
                  }
                >
                  Next &rarr;
                </button>
              ) : (
                <button
                  type="button"
                  className="roadmap-step-btn roadmap-step-next"
                  onClick={() => setModalStopIndex(null)}
                >
                  Done &#10003;
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
