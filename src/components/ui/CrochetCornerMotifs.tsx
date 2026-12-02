import React from 'react';

interface CrochetCornerMotifsProps {
  motifsRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Delicate hand-crocheted lace and botanical corner flourishes that reveal
 * smoothly around the viewport perimeter after the hero pull-back.
 */
export const CrochetCornerMotifs: React.FC<CrochetCornerMotifsProps> = ({
  motifsRef,
}) => {
  return (
    <div ref={motifsRef} className="crochet-motifs-layer" aria-hidden="true">
      {/* Top-right delicate scalloped crochet corner */}
      <svg
        className="motif-corner motif-tr"
        width="168"
        height="168"
        viewBox="0 0 168 168"
        fill="none"
      >
        <path
          d="M 38 24 C 72 24, 96 28, 118 50 C 140 72, 144 96, 144 130"
          stroke="#C78B83"
          strokeWidth="1.5"
          strokeDasharray="4 4"
          strokeLinecap="round"
          opacity="0.65"
        />
        {/* Scalloped picot crochet loops */}
        <path
          d="M 46 32 Q 56 42 66 32 Q 76 42 86 32 Q 96 42 104 38"
          stroke="#D5C1A9"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.7"
        />
        <ellipse
          cx="124"
          cy="44"
          rx="8"
          ry="3.6"
          transform="rotate(-35 124 44)"
          stroke="#7E947B"
          strokeWidth="1.5"
          opacity="0.7"
        />
        <ellipse
          cx="134"
          cy="56"
          rx="7.5"
          ry="3.4"
          transform="rotate(42 134 56)"
          stroke="#7E947B"
          strokeWidth="1.5"
          opacity="0.7"
        />
        <circle cx="122" cy="54" r="3.4" fill="#B85A40" opacity="0.75" />
        <circle cx="115" cy="52" r="2" fill="#C78B83" opacity="0.75" />
      </svg>

      {/* Bottom-left matching crochet corner motif */}
      <svg
        className="motif-corner motif-bl"
        width="168"
        height="168"
        viewBox="0 0 168 168"
        fill="none"
      >
        <path
          d="M 24 38 C 24 72, 28 96, 50 118 C 72 140, 96 144, 130 144"
          stroke="#C78B83"
          strokeWidth="1.5"
          strokeDasharray="4 4"
          strokeLinecap="round"
          opacity="0.65"
        />
        <path
          d="M 64 136 Q 74 126 84 136 Q 94 126 104 136 Q 114 126 122 130"
          stroke="#D5C1A9"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.7"
        />
        <ellipse
          cx="44"
          cy="124"
          rx="8"
          ry="3.6"
          transform="rotate(-35 44 124)"
          stroke="#7E947B"
          strokeWidth="1.5"
          opacity="0.7"
        />
        <ellipse
          cx="56"
          cy="134"
          rx="7.5"
          ry="3.4"
          transform="rotate(42 56 134)"
          stroke="#7E947B"
          strokeWidth="1.5"
          opacity="0.7"
        />
        <circle cx="48" cy="116" r="3.4" fill="#B85A40" opacity="0.75" />
        <circle cx="54" cy="112" r="2" fill="#C78B83" opacity="0.75" />
      </svg>
    </div>
  );
};
