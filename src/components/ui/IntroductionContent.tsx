import React from 'react';
import type { PortfolioProfile } from '../../types/portfolio';
import type { IntroRefs } from '../../hooks/useCrochetTimeline';
import { ExploreButton } from './ExploreButton';

interface IntroductionContentProps {
  profile: PortfolioProfile;
  introRefs: IntroRefs;
  onExplore: () => void;
}

/**
 * Renders the animated handmade introduction section below the 3D crocheted name:
 * stitched title pills, bio, botanical stitch divider, tagline, and Explore button.
 */
export const IntroductionContent: React.FC<IntroductionContentProps> = ({
  profile,
  introRefs,
  onExplore,
}) => {
  return (
    <section className="intro-section" aria-label="Introduction">
      {/* Stitched Professional Title Pills */}
      <div
        ref={introRefs.titleContainer}
        className="intro-titles-row"
        aria-label={profile.titles.join(' | ')}
      >
        {profile.titles.map((title, idx) => (
          <React.Fragment key={title}>
            {idx > 0 && (
              <span className="title-pill title-sep" aria-hidden="true">
                ✦
              </span>
            )}
            <span className="title-pill title-badge">{title}</span>
          </React.Fragment>
        ))}
      </div>

      {/* Introduction */}
      <p ref={introRefs.bio} className="intro-bio">
        {profile.introduction}
      </p>

      {/* Self-Drawing Botanical Embroidered Divider */}
      <div
        ref={introRefs.divider}
        className="embroidered-divider"
        aria-hidden="true"
      >
        <svg width="280" height="28" viewBox="0 0 280 28" fill="none">
          <defs>
            <mask id="divider-left-mask">
              <path
                ref={introRefs.dividerLeft}
                d="M 114 14 H 10"
                stroke="#FFFFFF"
                strokeWidth="6"
                strokeLinecap="round"
              />
            </mask>
            <mask id="divider-right-mask">
              <path
                ref={introRefs.dividerRight}
                d="M 166 14 H 270"
                stroke="#FFFFFF"
                strokeWidth="6"
                strokeLinecap="round"
              />
            </mask>
          </defs>
          <path
            d="M 114 14 H 10"
            stroke="#CBB49A"
            strokeWidth="1.7"
            strokeDasharray="5 4"
            strokeLinecap="round"
            mask="url(#divider-left-mask)"
          />
          <g ref={introRefs.dividerBloom}>
            <ellipse
              cx="130"
              cy="14"
              rx="7"
              ry="3.2"
              transform="rotate(-24 130 14)"
              stroke="#7E947B"
              strokeWidth="1.55"
            />
            <ellipse
              cx="150"
              cy="14"
              rx="7"
              ry="3.2"
              transform="rotate(24 150 14)"
              stroke="#7E947B"
              strokeWidth="1.55"
            />
            <circle cx="140" cy="14" r="3.2" fill="#B85A40" />
            <circle cx="140" cy="9" r="1.7" fill="#C78B83" />
            <circle cx="140" cy="19" r="1.7" fill="#C78B83" />
          </g>
          <path
            d="M 166 14 H 270"
            stroke="#CBB49A"
            strokeWidth="1.7"
            strokeDasharray="5 4"
            strokeLinecap="round"
            mask="url(#divider-right-mask)"
          />
        </svg>
      </div>

      {/* Embroidered Tagline */}
      <p ref={introRefs.tagline} className="intro-tagline">
        &ldquo;{profile.tagline}&rdquo;
      </p>

      {/* Explore My Portfolio Button */}
      <ExploreButton
        label={profile.ctaLabel}
        onExplore={onExplore}
        buttonRef={introRefs.cta}
      />
    </section>
  );
};
