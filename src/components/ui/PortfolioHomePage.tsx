import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { PORTFOLIO_DATA, PORTFOLIO_DOORS } from '../../data/portfolio';
import type { DoorPageId, PortfolioDoorItem } from '../../types/portfolio';

interface PortfolioHomePageProps {
  reducedMotion: boolean;
  openingDoorId: DoorPageId | null;
  onOpenDoor: (door: PortfolioDoorItem) => void;
}

/**
 * Second Page (Home):
 * Displays clean, simple personal details (with the circular portrait) and
 * 3 interactive handmade doors that swing open to navigate to each room page.
 */
export const PortfolioHomePage: React.FC<PortfolioHomePageProps> = ({
  reducedMotion,
  openingDoorId,
  onOpenDoor,
}) => {
  const pageRef = useRef<HTMLDivElement | null>(null);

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

  return (
    <main ref={pageRef} className="home-main">
      {/* Simple About Me Details */}
      <section id="about" className="home-about-card home-reveal">
        <div className="profile-frame home-profile-frame">
          <svg
            className="profile-frame-ring"
            viewBox="0 0 132 132"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="66"
              cy="66"
              r="63"
              stroke="#7E947B"
              strokeWidth="1.3"
              strokeDasharray="2 5.5"
              strokeLinecap="round"
              opacity="0.7"
            />
            <circle
              cx="66"
              cy="66"
              r="59"
              stroke="#B85A40"
              strokeWidth="2"
              strokeDasharray="6 4"
              strokeLinecap="round"
              opacity="0.85"
            />
          </svg>

          <div className="profile-inner">
            {PORTFOLIO_DATA.profileImageUrl ? (
              <img
                className="profile-photo"
                src={PORTFOLIO_DATA.profileImageUrl}
                alt={PORTFOLIO_DATA.name}
              />
            ) : (
              <div
                role="img"
                aria-label={`Profile photograph placeholder for ${PORTFOLIO_DATA.name}`}
                className="profile-placeholder-wrap"
              >
                <span className="profile-placeholder-initials">
                  {PORTFOLIO_DATA.profileInitials}
                </span>
                <span className="profile-placeholder-note">Photo</span>
              </div>
            )}
          </div>
        </div>

        <div className="home-about-copy">
          <p className="home-eyebrow">About Me</p>
          <h1 className="home-heading">{PORTFOLIO_DATA.name}</h1>

          <div className="home-badges">
            {PORTFOLIO_DATA.titles.map((title) => (
              <span key={title} className="title-badge">
                {title}
              </span>
            ))}
          </div>

          <p className="home-bio">{PORTFOLIO_DATA.introduction}</p>
          <p className="home-tagline">&ldquo;{PORTFOLIO_DATA.tagline}&rdquo;</p>
        </div>
      </section>

      {/* 3 Interactive Doors leading to Craft, Projects & Connect pages */}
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
                className={`door-card door-accent-${door.accent} ${
                  isOpening ? 'is-opening' : ''
                }`}
                onClick={() => onOpenDoor(door)}
              >
                {/* Warm sunlit doorway threshold visible behind the door leaf */}
                <span className="door-threshold" aria-hidden="true">
                  <span className="door-threshold-prompt">Step Inside &rarr;</span>
                </span>

                {/* Hinged 3D realistic door leaf */}
                <span className="door-leaf">
                  {/* Brass hinges along the left stile */}
                  <span className="door-hinge door-hinge-top" aria-hidden="true" />
                  <span className="door-hinge door-hinge-bottom" aria-hidden="true" />

                  {/* Upper arched carved panel */}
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

                  {/* Lower recessed wainscoting panel */}
                  <span className="door-lower-panel" aria-hidden="true">
                    <span className="door-cta-hint">Open Door</span>
                  </span>

                  {/* Brass backplate & doorknob */}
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
