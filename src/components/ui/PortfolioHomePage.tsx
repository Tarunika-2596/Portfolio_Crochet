import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { PORTFOLIO_DATA, PORTFOLIO_DOORS } from '../../data/portfolio';
import type { DoorPageId, PortfolioDoorItem } from '../../types/portfolio';
import type { DoorOriginRect } from './DoorOpenTransition';

interface PortfolioHomePageProps {
  reducedMotion: boolean;
  openingDoorId: DoorPageId | null;
  onOpenDoor: (door: PortfolioDoorItem, originRect?: DoorOriginRect) => void;
}

/**
 * Second Page (Home):
 * Displays clean, simple personal details (featuring an organic glowing
 * blob portrait frame with live photo preview support) and 3 tall doors.
 */
export const PortfolioHomePage: React.FC<PortfolioHomePageProps> = ({
  reducedMotion,
  openingDoorId,
  onOpenDoor,
}) => {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  useLayoutEffect(() => {
    if (reducedMotion || !pageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.home-reveal', {
        opacity: 0,
        y: 18,
        scale: 0.97,
        duration: 0.6,
        stagger: 0.09,
        delay: 0.2,
        ease: 'power2.out',
        clearProps: 'transform',
      });
    }, pageRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const handlePhotoSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(URL.createObjectURL(file));
  };

  const activePhotoSrc = previewUrl ?? PORTFOLIO_DATA.profileImageUrl;

  return (
    <main ref={pageRef} className="home-main">
      {/* Simple About Me Details with Organic Blob Portrait */}
      <section id="about" className="home-about-card home-reveal">
        <div className="blob-portrait-wrap">
          {/* Soft ambient textile glow behind the blob */}
          <div className="blob-portrait-glow" aria-hidden="true" />

          {/* Outer offset stitched outline ring */}
          <div className="blob-portrait-ring" aria-hidden="true" />

          {/* Main filled organic blob container */}
          <div className="blob-portrait-shape">
            {activePhotoSrc ? (
              <img
                className="blob-portrait-img"
                src={activePhotoSrc}
                alt={PORTFOLIO_DATA.name}
              />
            ) : (
              <div
                className="blob-portrait-placeholder"
                role="img"
                aria-label={`Portrait placeholder for ${PORTFOLIO_DATA.name}`}
              >
                {/* Clean minimal silhouette + monogram */}
                <svg
                  className="blob-silhouette-svg"
                  viewBox="0 0 120 120"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    cx="60"
                    cy="42"
                    r="20"
                    fill="rgba(255, 248, 240, 0.34)"
                  />
                  <path
                    d="M 24 108 C 24 82, 40 70, 60 70 C 80 70, 96 82, 96 108"
                    fill="rgba(255, 248, 240, 0.28)"
                  />
                </svg>
                <span className="blob-placeholder-initials">
                  {PORTFOLIO_DATA.profileInitials}
                </span>
              </div>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={handlePhotoSelect}
          />
          <button
            type="button"
            className="blob-upload-pill"
            onClick={() => fileInputRef.current?.click()}
            title="Preview your photo here (or set profileImageUrl in src/data/portfolio.ts)"
          >
            {activePhotoSrc ? 'Change Photo' : 'Add Photo'}
          </button>
        </div>

        <div className="home-about-copy">
          <p className="home-eyebrow">Hello, I&apos;m</p>
          <h1 className="home-heading">{PORTFOLIO_DATA.name}</h1>

          <div className="home-role-line">
            <span className="home-role-prefix">And I&apos;m a</span>
            <div className="home-badges">
              {PORTFOLIO_DATA.titles.map((title) => (
                <span key={title} className="title-badge">
                  {title}
                </span>
              ))}
            </div>
          </div>

          <p className="home-bio">{PORTFOLIO_DATA.introduction}</p>
          <p className="home-tagline">&ldquo;{PORTFOLIO_DATA.tagline}&rdquo;</p>
        </div>
      </section>

      {/* 3 Tall Realistic Doors leading to Craft, Projects & Connect pages */}
      <section className="home-section home-reveal" aria-label="Portfolio Doors">
        <div className="home-section-head">
          <span className="home-section-kicker">Step Inside</span>
          <h2 className="home-section-title">
            <span>Choose a Door to Explore</span>
            <svg
              className="home-mini-needles"
              width="26"
              height="22"
              viewBox="0 0 26 22"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M 4 19 L 19 4 M 22 19 L 7 4"
                stroke="#82533E"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <circle cx="20" cy="3.5" r="2" fill="#B85A40" />
              <circle cx="6" cy="3.5" r="2" fill="#7E947B" />
            </svg>
          </h2>
        </div>

        <div className="doors-grid">
          {PORTFOLIO_DOORS.map((door) => {
            const isOpening = openingDoorId === door.id;
            return (
              <button
                key={door.id}
                type="button"
                className={`door-card door-accent-${door.accent} ${isOpening ? 'is-opening' : ''
                  }`}
                onClick={(e) =>
                  onOpenDoor(door, e.currentTarget.getBoundingClientRect())
                }
              >
                <span className="door-threshold" aria-hidden="true">
                  <span className="door-threshold-prompt">Step Inside &rarr;</span>
                </span>

                <span className="door-leaf">
                  <span className="door-hinge door-hinge-top" aria-hidden="true" />
                  <span className="door-hinge door-hinge-bottom" aria-hidden="true" />

                  <span className="door-arch-panel">
                    <span className="door-number">{door.number}</span>

                    <svg
                      className="door-motif-icon"
                      width="34"
                      height="34"
                      viewBox="0 0 32 32"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle
                        cx="16"
                        cy="16"
                        r="11"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeDasharray="3 3"
                      />
                      <circle cx="16" cy="16" r="4.2" fill="currentColor" opacity="0.88" />
                    </svg>

                    <span className="door-title">{door.title}</span>
                    <span className="door-subtitle">{door.subtitle}</span>
                  </span>

                  <span className="door-lower-panel" aria-hidden="true">
                    <span className="door-cta-hint">Open Door</span>
                  </span>

                  <span className="door-lockplate" aria-hidden="true">
                    <span className="door-knob" />
                    <span className="door-keyhole" />
                  </span>
                </span>
                <span className="door-sill" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
};
