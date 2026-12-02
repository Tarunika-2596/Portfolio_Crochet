import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import type { PortfolioDoorItem } from '../../types/portfolio';

export interface DoorOriginRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface DoorOpenTransitionProps {
  door: PortfolioDoorItem;
  originRect: DoorOriginRect | null;
  reducedMotion: boolean;
  onMidOpen: () => void;
  onComplete: () => void;
}

/**
 * Reference-matched 3D door zoom transition:
 * Isolates the clicked door at its exact screen rect, swings the door leaf
 * wide open to expose its glowing colored portal interior, zooms straight
 * through the doorway until the portal color fills the viewport, swaps routes,
 * and smoothly fades out into the destination room.
 */
export const DoorOpenTransition: React.FC<DoorOpenTransitionProps> = ({
  door,
  originRect,
  reducedMotion,
  onMidOpen,
  onComplete,
}) => {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const doorBoxRef = useRef<HTMLDivElement | null>(null);
  const leafRef = useRef<HTMLDivElement | null>(null);
  const glowFillRef = useRef<HTMLDivElement | null>(null);

  const onMidRef = useRef(onMidOpen);
  const onCompleteRef = useRef(onComplete);
  onMidRef.current = onMidOpen;
  onCompleteRef.current = onComplete;

  const rect: DoorOriginRect = originRect ?? {
    left: typeof window !== 'undefined' ? window.innerWidth / 2 - 135 : 400,
    top: typeof window !== 'undefined' ? window.innerHeight / 2 - 230 : 150,
    width: 270,
    height: 460,
  };

  useLayoutEffect(() => {
    if (reducedMotion) {
      onMidRef.current();
      onCompleteRef.current();
      return;
    }

    let swapped = false;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const deltaX = vw / 2 - centerX;
    const deltaY = vh / 2 - centerY;
    const targetScale = Math.max(vw / rect.width, vh / rect.height) * 2.6;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          onCompleteRef.current();
        },
      });

      gsap.set(backdropRef.current, { opacity: 0 });
      gsap.set(glowFillRef.current, { opacity: 0 });
      gsap.set(doorBoxRef.current, { x: 0, y: 0, scale: 1 });
      gsap.set(leafRef.current, { rotateY: 0 });

      // 1. Fade out surrounding page & swing the door leaf wide open
      tl.to(backdropRef.current, {
        opacity: 1,
        duration: 0.24,
        ease: 'power2.out',
      }).to(
        leafRef.current,
        {
          rotateY: -108,
          duration: 0.42,
          ease: 'power2.inOut',
        },
        0.04
      );

      // 2. Zoom directly into and through the glowing open doorway
      tl.to(
        doorBoxRef.current,
        {
          x: deltaX,
          y: deltaY,
          scale: targetScale,
          duration: 0.62,
          ease: 'power3.in',
        },
        0.24
      ).to(
        glowFillRef.current,
        {
          opacity: 1,
          duration: 0.24,
          ease: 'power2.in',
        },
        0.64
      );

      // 3. Swap destination page cleanly behind the full-screen doorway glow
      tl.add(() => {
        if (!swapped) {
          swapped = true;
          onMidRef.current();
        }
      });

      // 4. Dissolve the portal glow smoothly to reveal the destination room
      tl.set([backdropRef.current, doorBoxRef.current], { opacity: 0 }).to(
        glowFillRef.current,
        {
          opacity: 0,
          duration: 0.44,
          ease: 'power2.out',
        },
        '+=0.04'
      );
    }, overlayRef);

    return () => {
      ctx.revert();
    };
  }, [reducedMotion, door.id, rect.left, rect.top, rect.width, rect.height]);

  return (
    <div
      ref={overlayRef}
      className={`door-zoom-overlay door-accent-${door.accent}`}
      aria-hidden="true"
    >
      {/* Cream studio backdrop fading out other elements */}
      <div ref={backdropRef} className="door-zoom-backdrop" />

      {/* Exact clone of the clicked door positioned at its screen rect */}
      <div
        ref={doorBoxRef}
        className="door-zoom-clone"
        style={{
          left: `${rect.left}px`,
          top: `${rect.top}px`,
          width: `${rect.width}px`,
          height: `${rect.height}px`,
        }}
      >
        {/* Glowing colored portal inside the open doorway */}
        <div className="door-zoom-portal-void" />

        {/* Swinging door leaf */}
        <div ref={leafRef} className="door-leaf door-zoom-leaf">
          <span className="door-hinge door-hinge-top" />
          <span className="door-hinge door-hinge-bottom" />

          <span className="door-arch-panel">
            <span className="door-number">{door.number}</span>
            <svg
              className="door-motif-icon"
              width="34"
              height="34"
              viewBox="0 0 32 32"
              fill="none"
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

          <span className="door-lower-panel">
            <span className="door-cta-hint">Open Door</span>
          </span>

          <span className="door-lockplate">
            <span className="door-knob" />
            <span className="door-keyhole" />
          </span>
        </div>
      </div>

      {/* Full-screen doorway glow wash that dissolves into the new page */}
      <div ref={glowFillRef} className="door-zoom-glow-fill" />
    </div>
  );
};
