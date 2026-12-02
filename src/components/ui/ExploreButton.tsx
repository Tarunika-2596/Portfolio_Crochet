import React from 'react';

interface ExploreButtonProps {
  label: string;
  onExplore: () => void;
  buttonRef?: React.RefObject<HTMLDivElement | null>;
}

/**
 * Stitched-border cream button with warm brown typography and yarn-inspired detail.
 * Connected to a placeholder callback for Phase 1.
 */
export const ExploreButton: React.FC<ExploreButtonProps> = ({
  label,
  onExplore,
  buttonRef,
}) => {
  return (
    <div ref={buttonRef} className="explore-btn-wrap">
      <button type="button" className="explore-btn" onClick={onExplore}>
        {/* Small decorative yarn loop motif */}
        <svg
          width="18"
          height="14"
          viewBox="0 0 18 14"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M 2 9 C 4 2, 10 2, 11 7 C 11.8 10.5, 8 12, 6.5 9.5 C 5 7, 10 3, 16 5.5"
            stroke="#B85A40"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>

        <span>{label}</span>

        {/* Subtle stitched arrow accent */}
        <svg
          className="explore-btn-yarn"
          width="16"
          height="14"
          viewBox="0 0 16 14"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M 2 7 H 13 M 9.5 3.5 L 13.5 7 L 9.5 10.5"
            stroke="#96412B"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  );
};
