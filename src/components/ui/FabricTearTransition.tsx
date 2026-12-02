import React, { useLayoutEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';

interface FabricTearTransitionProps {
  reducedMotion: boolean;
  onMidTear: () => void;
  onComplete: () => void;
}

/**
 * Generates an organic jagged tear path down x ≈ 50 (in a 0..100 x 0..100 viewBox)
 * along with frayed cotton & terracotta thread wisps protruding from both torn edges.
 */
function buildTearGeometry() {
  const steps = 46;
  const points: [number, number][] = [];

  for (let i = 0; i <= steps; i++) {
    const y = (i / steps) * 100;
    const jitter =
      i === 0 || i === steps
        ? 0
        : Math.sin(i * 2.15) * 2.0 +
          Math.cos(i * 4.7) * 1.1 +
          Math.sin(i * 8.3) * 0.6;
    const x = Number((50 + jitter).toFixed(2));
    points.push([x, Number(y.toFixed(2))]);
  }

  const seamLine = points
    .map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'} ${x} ${y}`)
    .join(' ');

  const seamDown = points.map(([x, y]) => `L ${x} ${y}`).join(' ');
  const leftPanelPath = `M 0 0 ${seamDown} L 0 100 Z`;
  const rightPanelPath = `M 100 0 ${seamDown} L 100 100 Z`;

  const leftFrays: { d: string; color: string }[] = [];
  const rightFrays: { d: string; color: string }[] = [];

  for (let i = 2; i < steps - 1; i++) {
    const [x, y] = points[i];
    const lenL = 1.6 + ((i * 7) % 5) * 0.65;
    const dyL = ((i % 3) - 1) * 0.7;
    leftFrays.push({
      d: `M ${x} ${y} Q ${(x + lenL * 0.55).toFixed(2)} ${(y + dyL * 0.4).toFixed(
        2
      )} ${(x + lenL).toFixed(2)} ${(y + dyL).toFixed(2)}`,
      color: i % 5 === 0 ? '#B85A40' : '#D5C1A9',
    });

    const lenR = 1.5 + ((i * 11) % 5) * 0.65;
    const dyR = (((i + 1) % 3) - 1) * 0.7;
    rightFrays.push({
      d: `M ${x} ${y} Q ${(x - lenR * 0.55).toFixed(2)} ${(y + dyR * 0.4).toFixed(
        2
      )} ${(x - lenR).toFixed(2)} ${(y + dyR).toFixed(2)}`,
      color: i % 6 === 0 ? '#C78B83' : '#CEB79C',
    });
  }

  return { seamLine, leftPanelPath, rightPanelPath, leftFrays, rightFrays };
}

/**
 * Smooth torn-linen page transition:
 * Gently closes two matching woven fabric halves, unzips the stitched center
 * seam top-to-bottom, swaps the page behind it, and smoothly peels both frayed
 * fabric halves apart to reveal the next page.
 */
export const FabricTearTransition: React.FC<FabricTearTransitionProps> = ({
  reducedMotion,
  onMidTear,
  onComplete,
}) => {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const leftHalfRef = useRef<HTMLDivElement | null>(null);
  const rightHalfRef = useRef<HTMLDivElement | null>(null);
  const ripPathRef = useRef<SVGPathElement | null>(null);

  const onMidTearRef = useRef(onMidTear);
  const onCompleteRef = useRef(onComplete);
  onMidTearRef.current = onMidTear;
  onCompleteRef.current = onComplete;

  const tear = useMemo(() => buildTearGeometry(), []);

  useLayoutEffect(() => {
    if (reducedMotion) {
      onMidTearRef.current();
      onCompleteRef.current();
      return;
    }

    const ripEl = ripPathRef.current;
    if (ripEl) {
      const len = ripEl.getTotalLength();
      ripEl.style.strokeDasharray = `${len}`;
      ripEl.style.strokeDashoffset = `${len}`;
    }

    let swapped = false;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          onCompleteRef.current();
        },
      });

      gsap.set([leftHalfRef.current, rightHalfRef.current], {
        opacity: 0,
        xPercent: 0,
        yPercent: 0,
        rotation: 0,
      });

      // 1. Softly veil with seamless linen halves
      tl.to([leftHalfRef.current, rightHalfRef.current], {
        opacity: 1,
        duration: 0.18,
        ease: 'power2.out',
      });

      // 2. Smooth stitched seam rip down the center
      if (ripEl) {
        tl.to(ripEl, {
          strokeDashoffset: 0,
          duration: 0.26,
          ease: 'power2.inOut',
        });
      }

      // 3. Swap underlying page behind closed panels, then peel apart smoothly
      tl.add(() => {
        if (!swapped) {
          swapped = true;
          onMidTearRef.current();
        }
      })
        .to(
          ripEl,
          {
            opacity: 0,
            duration: 0.18,
            ease: 'power1.out',
          },
          '+=0.02'
        )
        .to(
          leftHalfRef.current,
          {
            xPercent: -108,
            yPercent: -1.6,
            rotation: -2.4,
            duration: 0.92,
            ease: 'power3.inOut',
          },
          '<'
        )
        .to(
          rightHalfRef.current,
          {
            xPercent: 108,
            yPercent: 1.6,
            rotation: 2.4,
            duration: 0.92,
            ease: 'power3.inOut',
          },
          '<'
        );
    }, overlayRef);

    return () => {
      ctx.revert();
    };
  }, [reducedMotion]);

  return (
    <div ref={overlayRef} className="tear-overlay" aria-hidden="true">
      {/* Left torn fabric half */}
      <div ref={leftHalfRef} className="tear-half tear-half-left">
        <svg
          className="tear-svg"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="tear-linen-l" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FCF9F3" />
              <stop offset="55%" stopColor="#F6EDE0" />
              <stop offset="100%" stopColor="#ECE0CE" />
            </linearGradient>
            <pattern
              id="tear-weave-l"
              width="0.6"
              height="0.6"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 0 0.3 H 0.6 M 0.3 0 V 0.6"
                stroke="#B59B7E"
                strokeWidth="0.06"
                opacity="0.24"
              />
            </pattern>
          </defs>

          <path d={tear.leftPanelPath} fill="url(#tear-linen-l)" />
          <path d={tear.leftPanelPath} fill="url(#tear-weave-l)" />
          {tear.leftFrays.map((f, idx) => (
            <path
              key={idx}
              d={f.d}
              fill="none"
              stroke={f.color}
              strokeWidth="0.22"
              strokeLinecap="round"
              opacity="0.88"
            />
          ))}
          <path
            d={tear.seamLine}
            fill="none"
            stroke="#C7AF94"
            strokeWidth="0.28"
            opacity="0.72"
          />
        </svg>
      </div>

      {/* Right torn fabric half */}
      <div ref={rightHalfRef} className="tear-half tear-half-right">
        <svg
          className="tear-svg"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="tear-linen-r" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FAF4EA" />
              <stop offset="60%" stopColor="#F4E9D9" />
              <stop offset="100%" stopColor="#E9DBC7" />
            </linearGradient>
            <pattern
              id="tear-weave-r"
              width="0.6"
              height="0.6"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 0 0.3 H 0.6 M 0.3 0 V 0.6"
                stroke="#B59B7E"
                strokeWidth="0.06"
                opacity="0.24"
              />
            </pattern>
          </defs>

          <path d={tear.rightPanelPath} fill="url(#tear-linen-r)" />
          <path d={tear.rightPanelPath} fill="url(#tear-weave-r)" />
          {tear.rightFrays.map((f, idx) => (
            <path
              key={idx}
              d={f.d}
              fill="none"
              stroke={f.color}
              strokeWidth="0.22"
              strokeLinecap="round"
              opacity="0.88"
            />
          ))}
          <path
            d={tear.seamLine}
            fill="none"
            stroke="#C7AF94"
            strokeWidth="0.28"
            opacity="0.72"
          />
        </svg>
      </div>

      {/* Active seam-rip line */}
      <svg
        className="tear-rip-svg"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <path
          ref={ripPathRef}
          d={tear.seamLine}
          fill="none"
          stroke="#96412B"
          strokeWidth="0.42"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};
