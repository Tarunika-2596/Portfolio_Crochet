import React from 'react';

/**
 * Full-viewport woven ivory/cream textile background with subtle natural
 * daylight, micro-weave fibers, and delicate peripheral hand-stitched motifs.
 */
export const FabricBackground: React.FC = () => {
  return (
    <div className="fabric-canvas" aria-hidden="true">
      {/* Subtle linen warp & weft weave */}
      <div className="fabric-weave" />
      {/* Fine knitted/woven micro-dot texture */}
      <div className="fabric-knitted-rib" />

      {/* Organic SVG linen fiber grain */}
      <svg
        width="100%"
        height="100%"
        style={{ position: 'absolute', inset: 0, opacity: 0.045 }}
      >
        <filter id="linen-fiber-noise">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves={3}
            stitchTiles="stitch"
          />
          <feColorMatrix
            type="matrix"
            values="0.33 0.33 0.33 0 0.18
                    0.33 0.33 0.33 0 0.14
                    0.33 0.33 0.33 0 0.09
                    0 0 0 0.9 0"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#linen-fiber-noise)" />
      </svg>

      {/* Delicate peripheral hand-stitched frame & botanical motifs */}
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        style={{ position: 'absolute', inset: 0 }}
      >
        {/* Soft running-stitch border */}
        <rect
          x="24"
          y="24"
          width="1392"
          height="852"
          rx="18"
          fill="none"
          stroke="#CBB49A"
          strokeWidth="1.25"
          strokeDasharray="7 8"
          strokeLinecap="round"
          opacity="0.55"
        />
      </svg>

      {/* Top-left delicate embroidered botanical sprig */}
      <svg
        width="140"
        height="140"
        viewBox="0 0 140 140"
        style={{
          position: 'absolute',
          top: '18px',
          left: '18px',
          opacity: 0.5,
        }}
      >
        <path
          d="M 24 88 Q 42 52 78 30"
          fill="none"
          stroke="#7E947B"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeDasharray="4 3"
        />
        <ellipse
          cx="46"
          cy="56"
          rx="9"
          ry="4"
          transform="rotate(-48 46 56)"
          fill="none"
          stroke="#7E947B"
          strokeWidth="1.6"
        />
        <ellipse
          cx="62"
          cy="45"
          rx="8"
          ry="3.6"
          transform="rotate(24 62 45)"
          fill="none"
          stroke="#7E947B"
          strokeWidth="1.6"
        />
        <circle cx="80" cy="29" r="3.2" fill="#C78B83" />
        <circle cx="86" cy="34" r="2.2" fill="#B85A40" opacity="0.8" />
        <circle cx="74" cy="24" r="2.2" fill="#C78B83" opacity="0.8" />
      </svg>

      {/* Bottom-right delicate embroidered botanical sprig */}
      <svg
        width="140"
        height="140"
        viewBox="0 0 140 140"
        style={{
          position: 'absolute',
          bottom: '18px',
          right: '18px',
          opacity: 0.5,
          transform: 'rotate(180deg)',
        }}
      >
        <path
          d="M 24 88 Q 42 52 78 30"
          fill="none"
          stroke="#7E947B"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeDasharray="4 3"
        />
        <ellipse
          cx="46"
          cy="56"
          rx="9"
          ry="4"
          transform="rotate(-48 46 56)"
          fill="none"
          stroke="#7E947B"
          strokeWidth="1.6"
        />
        <ellipse
          cx="62"
          cy="45"
          rx="8"
          ry="3.6"
          transform="rotate(24 62 45)"
          fill="none"
          stroke="#7E947B"
          strokeWidth="1.6"
        />
        <circle cx="80" cy="29" r="3.2" fill="#C78B83" />
        <circle cx="86" cy="34" r="2.2" fill="#B85A40" opacity="0.8" />
        <circle cx="74" cy="24" r="2.2" fill="#C78B83" opacity="0.8" />
      </svg>

      {/* Gentle natural edge vignette */}
      <div className="fabric-vignette" />
    </div>
  );
};
