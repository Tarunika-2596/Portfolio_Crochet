import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import type {
  DoorPageId,
  PortfolioDoorItem,
  PortfolioProfile,
} from '../../types/portfolio';
import type { DoorOriginRect } from './DoorOpenTransition';
import type { InnerPageRoute } from './SiteHeader';

interface PortfolioHomePageProps {
  profile: PortfolioProfile;
  doors: PortfolioDoorItem[];
  reducedMotion: boolean;
  openingDoorId: DoorPageId | null;
  onOpenDoor: (door: PortfolioDoorItem, originRect?: DoorOriginRect) => void;
  onNavigate: (route: InnerPageRoute) => void;
}

/**
 * Second Page (Home):
 * Displays personal details featuring the primary portrait inside the organic
 * glowing blob frame and 4 tall doors (Projects, Achievements, Internships, Certifications).
 */
export const PortfolioHomePage: React.FC<PortfolioHomePageProps> = ({
  profile,
  doors,
  reducedMotion,
  openingDoorId,
  onOpenDoor,
  onNavigate,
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

  const portraitSrc = profile.profileImageUrl;

  return (
    <main ref={pageRef} className="home-main">
      {/* Personal Details with Primary Organic Blob Portrait */}
      <section id="about" className="home-about-card home-reveal">
        <div className="blob-portrait-wrap">
          <div className="blob-portrait-glow" aria-hidden="true" />
          <div className="blob-portrait-ring" aria-hidden="true" />

          <div className="blob-portrait-shape">
            {portraitSrc ? (
              <img
                className="blob-portrait-img"
                src={portraitSrc}
                alt={profile.name}
              />
            ) : (
              <div
                className="blob-portrait-placeholder"
                role="img"
                aria-label={`Portrait placeholder for ${profile.name}`}
              >
                <span className="blob-placeholder-initials">
                  {profile.profileInitials}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="home-about-copy">
          <p className="home-eyebrow">Hello, I&apos;m</p>
          <h1 className="home-heading">{profile.name}</h1>

          <div className="home-role-line">
            <span className="home-role-prefix">And I&apos;m a</span>
            <div className="home-badges">
              {profile.titles.map((title) => (
                <span key={title} className="title-badge">
                  {title}
                </span>
              ))}
            </div>
          </div>

          <p className="home-bio">{profile.introduction}</p>
          <p className="home-tagline">&ldquo;{profile.tagline}&rdquo;</p>

          <button
            type="button"
            className="home-contact-cta"
            onClick={() => onNavigate('contact')}
          >
            <span>Get in Touch</span>
            <span aria-hidden="true">&rarr;</span>
          </button>
        </div>
      </section>

      {/* 4 Tall Realistic Doors leading to Projects, Achievements, Internships & Certifications */}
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
          {doors.map((door) => {
            const isOpening = openingDoorId === door.id;
            return (
              <button
                key={door.id}
                type="button"
                className={`door-card door-accent-${door.accent} ${
                  isOpening ? 'is-opening' : ''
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
