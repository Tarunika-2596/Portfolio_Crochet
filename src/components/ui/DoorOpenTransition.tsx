import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import type { PortfolioDoorItem } from '../../types/portfolio';

interface DoorOpenTransitionProps {
  door: PortfolioDoorItem;
  reducedMotion: boolean;
  onMidOpen: () => void;
  onComplete: () => void;
}

/**
 * 3D-perspective swinging double-door transition:
 * Fades in the tall colored studio doorway, swings both leaves open outward to
 * reveal a winding stitched roadmap path receding into the room, swaps routes,
 * and glides forward onto the interactive journey map.
 */
export const DoorOpenTransition: React.FC<DoorOpenTransitionProps> = ({
  door,
  reducedMotion,
  onMidOpen,
  onComplete,
}) => {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const leftLeafRef = useRef<HTMLDivElement | null>(null);
  const rightLeafRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLDivElement | null>(null);
  const roadPathRef = useRef<SVGPathElement | null>(null);

  const onMidRef = useRef(onMidOpen);
  const onCompleteRef = useRef(onComplete);
  onMidRef.current = onMidOpen;
  onCompleteRef.current = onComplete;

  useLayoutEffect(() => {
    if (reducedMotion) {
      onMidRef.current();
      onCompleteRef.current();
      return;
    }

    const roadEl = roadPathRef.current;
    if (roadEl) {
      const len = roadEl.getTotalLength();
      roadEl.style.strokeDasharray = `${len}`;
      roadEl.style.strokeDashoffset = `${len}`;
    }

    let swapped = false;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          onCompleteRef.current();
        },
      });

      gsap.set(overlayRef.current, { opacity: 0 });
      gsap.set(frameRef.current, { scale: 0.94 });
      gsap.set([leftLeafRef.current, rightLeafRef.current], { rotateY: 0 });

      // 1. Bring tall colored studio doorway into view
      tl.to(overlayRef.current, {
        opacity: 1,
        duration: 0.2,
        ease: 'power2.out',
      }).to(
        frameRef.current,
        {
          scale: 1,
          duration: 0.22,
          ease: 'power2.out',
        },
        '<'
      );

      // 2. Swing both hinged doors wide open, revealing the winding road inside
      tl.to(
        labelRef.current,
        {
          opacity: 0,
          duration: 0.16,
        },
        '+=0.04'
      )
        .to(
          leftLeafRef.current,
          {
            rotateY: -108,
            duration: 0.65,
            ease: 'power3.inOut',
          },
          '<'
        )
        .to(
          rightLeafRef.current,
          {
            rotateY: 108,
            duration: 0.65,
            ease: 'power3.inOut',
          },
          '<'
        );

      if (roadEl) {
        tl.to(
          roadEl,
          {
            strokeDashoffset: 0,
            duration: 0.52,
            ease: 'power2.out',
          },
          '-=0.45'
        );
      }

      // 3. Swap page behind the open threshold and glide forward into the roadmap
      tl.add(() => {
        if (!swapped) {
          swapped = true;
          onMidRef.current();
        }
      }, '-=0.25')
        .to(
          frameRef.current,
          {
            scale: 1.54,
            duration: 0.48,
            ease: 'power2.in',
          },
          '-=0.18'
        )
        .to(
          overlayRef.current,
          {
            opacity: 0,
            duration: 0.34,
            ease: 'power2.inOut',
          },
          '-=0.28'
        );
    }, overlayRef);

    return () => {
      ctx.revert();
    };
  }, [reducedMotion, door.id]);

  return (
    <div
      ref={overlayRef}
      className={`door-portal-overlay door-portal-${door.accent}`}
      aria-hidden="true"
    >
      <div ref={frameRef} className="door-portal-frame">
        {/* Winding stitched roadmap preview visible inside the opened doorway */}
        <svg
          className="door-portal-road-svg"
          viewBox="0 0 200 300"
          preserveAspectRatio="xMidYMid slice"
        >
          <path
            d="M 100 296 C 145 250, 55 205, 102 155 C 145 108, 70 72, 100 32"
            fill="none"
            stroke="#E5D1B6"
            strokeWidth="16"
            strokeLinecap="round"
            opacity="0.55"
          />
          <path
            ref={roadPathRef}
            d="M 100 296 C 145 250, 55 205, 102 155 C 145 108, 70 72, 100 32"
            fill="none"
            stroke="#B85A40"
            strokeWidth="3.2"
            strokeDasharray="6 5"
            strokeLinecap="round"
          />
          <circle cx="102" cy="155" r="5.5" fill="#7E947B" />
          <circle cx="88" cy="96" r="4.8" fill="#C78B83" />
          <circle cx="100" cy="36" r="4.2" fill="#B85A40" />
        </svg>

        <div ref={leftLeafRef} className="door-portal-leaf door-portal-left">
          <div className="door-portal-panel" />
          <div className="door-portal-lower-panel" />
          <span className="door-hinge door-hinge-top" />
          <span className="door-hinge door-hinge-bottom" />
          <span className="door-portal-knob door-portal-knob-left" />
        </div>

        <div ref={rightLeafRef} className="door-portal-leaf door-portal-right">
          <div className="door-portal-panel" />
          <div className="door-portal-lower-panel" />
          <span className="door-hinge door-hinge-top door-hinge-right" />
          <span className="door-hinge door-hinge-bottom door-hinge-right" />
          <span className="door-portal-knob door-portal-knob-right" />
        </div>

        <div ref={labelRef} className="door-portal-plaque">
          <span className="door-portal-num">{door.number}</span>
          <span className="door-portal-title">{door.title}</span>
        </div>
      </div>
    </div>
  );
};
