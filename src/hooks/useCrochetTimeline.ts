import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import * as THREE from 'three';
import type { CrochetStitchData } from '../utils/crochetStitchBuilder';
import type { WorkingYarnState } from '../components/three/WorkingYarn3D';
import type { CameraRigState } from '../components/three/CrochetLettersScene';

export type FilmPhase = 'opening' | 'stitching' | 'pullback' | 'complete';

export interface FilmTelemetry {
  phase: FilmPhase;
  currentLetter: string;
  completedStitches: number;
  totalStitches: number;
}

export interface IntroRefs {
  titleContainer: React.RefObject<HTMLDivElement | null>;
  bio: React.RefObject<HTMLParagraphElement | null>;
  divider: React.RefObject<HTMLDivElement | null>;
  dividerLeft: React.RefObject<SVGPathElement | null>;
  dividerRight: React.RefObject<SVGPathElement | null>;
  dividerBloom: React.RefObject<SVGGElement | null>;
  tagline: React.RefObject<HTMLParagraphElement | null>;
  cta: React.RefObject<HTMLDivElement | null>;
  letterboxTop: React.RefObject<HTMLDivElement | null>;
  letterboxBottom: React.RefObject<HTMLDivElement | null>;
  cornerMotifs: React.RefObject<HTMLDivElement | null>;
}

interface UseCrochetTimelineProps {
  stitches: CrochetStitchData[];
  reducedMotion: boolean;
  sceneReady: boolean;
}

const LETTER_CHAR_MAP: Record<string, string> = {
  'letter-t': 'T',
  'letter-a1': 'A',
  'letter-r': 'R',
  'letter-u': 'U',
  'letter-n': 'N',
  'letter-i': 'I',
  'letter-k': 'K',
  'letter-a2': 'A',
  'letter-b': 'B',
  'letter-dot': '.',
};

/**
 * Orchestrates a multi-shot cinematic 3D crocheting film followed by a
 * staggered reveal of all handmade UI components, with skip & replay controls.
 */
export function useCrochetTimeline({
  stitches,
  reducedMotion,
  sceneReady,
}: UseCrochetTimelineProps) {
  const stitchMeshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const hookGroupRef = useRef<THREE.Group | null>(null);
  const throatMarkerRef = useRef<THREE.Object3D | null>(null);
  const caughtLoopRef = useRef<THREE.Mesh | null>(null);
  const ballGroupRef = useRef<THREE.Group | null>(null);
  const ballFeedMarkerRef = useRef<THREE.Object3D | null>(null);
  const isUnwindingRef = useRef<boolean>(false);
  const showBackgroundPropsRef = useRef<boolean>(reducedMotion);

  const yarnStateRef = useRef<WorkingYarnState>({
    active: false,
    showStitchStrand: false,
    anchorPos: new THREE.Vector3(),
    tension: 0.7,
    yarnOverPhase: 0,
    opacity: 1,
  });

  const cameraRigRef = useRef<CameraRigState>({
    posX: -2.2,
    posY: 0.4,
    posZ: 7.4,
    lookX: -2.2,
    lookY: 0.1,
    lookZ: 0,
    blendToHero: reducedMotion ? 1 : 0,
  });

  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const [telemetry, setTelemetry] = useState<FilmTelemetry>({
    phase: reducedMotion ? 'complete' : 'opening',
    currentLetter: 'T',
    completedStitches: reducedMotion ? stitches.length : 0,
    totalStitches: stitches.length,
  });

  const titleContainerRef = useRef<HTMLDivElement | null>(null);
  const bioRef = useRef<HTMLParagraphElement | null>(null);
  const dividerRef = useRef<HTMLDivElement | null>(null);
  const dividerLeftRef = useRef<SVGPathElement | null>(null);
  const dividerRightRef = useRef<SVGPathElement | null>(null);
  const dividerBloomRef = useRef<SVGGElement | null>(null);
  const taglineRef = useRef<HTMLParagraphElement | null>(null);
  const ctaRef = useRef<HTMLDivElement | null>(null);
  const letterboxTopRef = useRef<HTMLDivElement | null>(null);
  const letterboxBottomRef = useRef<HTMLDivElement | null>(null);
  const cornerMotifsRef = useRef<HTMLDivElement | null>(null);

  const introRefs: IntroRefs = {
    titleContainer: titleContainerRef,
    bio: bioRef,
    divider: dividerRef,
    dividerLeft: dividerLeftRef,
    dividerRight: dividerRightRef,
    dividerBloom: dividerBloomRef,
    tagline: taglineRef,
    cta: ctaRef,
    letterboxTop: letterboxTopRef,
    letterboxBottom: letterboxBottomRef,
    cornerMotifs: cornerMotifsRef,
  };

  useLayoutEffect(() => {
    if (stitches.length === 0) return;

    const titleItems = titleContainerRef.current
      ? Array.from(titleContainerRef.current.querySelectorAll('.title-pill'))
      : [];

    // Synchronously prepare initial hidden state before first paint
    if (!reducedMotion) {
      gsap.set(titleItems, { opacity: 0, y: 12, scale: 0.94 });
      gsap.set(bioRef.current, { opacity: 0, y: 14 });
      gsap.set(dividerRef.current, { opacity: 0 });
      gsap.set(dividerBloomRef.current, { scale: 0.2, opacity: 0, transformOrigin: '50% 50%' });
      gsap.set(taglineRef.current, { opacity: 0, y: 10 });
      gsap.set(ctaRef.current, { opacity: 0, y: 14, scale: 0.96 });
      gsap.set(cornerMotifsRef.current, { opacity: 0 });
      gsap.set(letterboxTopRef.current, { yPercent: 0 });
      gsap.set(letterboxBottomRef.current, { yPercent: 0 });

      if (dividerLeftRef.current) {
        const len = dividerLeftRef.current.getTotalLength();
        dividerLeftRef.current.style.strokeDasharray = `${len}`;
        dividerLeftRef.current.style.strokeDashoffset = `${len}`;
      }
      if (dividerRightRef.current) {
        const len = dividerRightRef.current.getTotalLength();
        dividerRightRef.current.style.strokeDasharray = `${len}`;
        dividerRightRef.current.style.strokeDashoffset = `${len}`;
      }
    }

    if (!sceneReady) return;

    if (reducedMotion) {
      stitches.forEach((st, idx) => {
        const mesh = stitchMeshRefs.current[idx];
        if (!mesh) return;
        mesh.visible = true;
        mesh.scale.set(1, st.lengthRatio, 1);
      });

      if (hookGroupRef.current) hookGroupRef.current.visible = false;
      if (ballGroupRef.current) ballGroupRef.current.visible = false;
      isUnwindingRef.current = false;
      showBackgroundPropsRef.current = true;
      yarnStateRef.current.active = false;
      cameraRigRef.current.blendToHero = 1;

      gsap.set(
        [
          ...titleItems,
          bioRef.current,
          dividerRef.current,
          dividerBloomRef.current,
          taglineRef.current,
          ctaRef.current,
          cornerMotifsRef.current,
        ].filter(Boolean),
        { clearProps: 'all', opacity: 1, y: 0, scale: 1 }
      );
      gsap.set(letterboxTopRef.current, { yPercent: -105 });
      gsap.set(letterboxBottomRef.current, { yPercent: 105 });
      setTelemetry({
        phase: 'complete',
        currentLetter: 'B',
        completedStitches: stitches.length,
        totalStitches: stitches.length,
      });
      return;
    }

    const setHookPose = (params: {
      x: number;
      y: number;
      z: number;
      rotX: number;
      rotY: number;
      rotZ: number;
      visible: boolean;
      showCaughtLoop: boolean;
    }) => {
      const hook = hookGroupRef.current;
      if (hook) {
        hook.visible = params.visible;
        hook.position.set(params.x, params.y, params.z);
        hook.rotation.set(params.rotX, params.rotY, params.rotZ);
      }
      if (caughtLoopRef.current) {
        caughtLoopRef.current.visible = params.showCaughtLoop;
      }
    };

    const resetStitchMeshes = () => {
      stitches.forEach((st, idx) => {
        const mesh = stitchMeshRefs.current[idx];
        if (!mesh) return;
        mesh.visible = false;
        mesh.scale.set(0.01, st.lengthRatio * 0.01, 0.01);
      });
    };

    resetStitchMeshes();

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onStart: () => {
          resetStitchMeshes();
          isUnwindingRef.current = false;
          showBackgroundPropsRef.current = false;
          cameraRigRef.current.blendToHero = 0;
          setTelemetry({
            phase: 'opening',
            currentLetter: 'T',
            completedStitches: 0,
            totalStitches: stitches.length,
          });
        },
      });
      timelineRef.current = tl;

      const first = stitches[0];

      // SHOT 1: Establishing atmospheric linen frame -> smooth dolly into macro close-up
      const camShot1 = {
        posX: first.startPos[0] + 1.8,
        posY: 0.45,
        posZ: 7.4,
        lookX: first.startPos[0] + 0.8,
        lookY: 0.05,
        lookZ: 0,
      };

      tl.to(camShot1, {
        posX: first.startPos[0] * 0.62 + 0.28,
        posY: first.startPos[1] * 0.45 - 0.08,
        posZ: 5.25,
        lookX: first.startPos[0] * 0.68,
        lookY: first.startPos[1] * 0.6 + 0.05,
        lookZ: 0.04,
        duration: 0.36,
        ease: 'power2.inOut',
        onStart: () => {
          if (ballGroupRef.current) {
            ballGroupRef.current.visible = true;
            ballGroupRef.current.position.set(4.95, -1.45, 0.45);
            ballGroupRef.current.scale.set(1, 1, 1);
          }
        },
        onUpdate: () => {
          Object.assign(cameraRigRef.current, camShot1, { blendToHero: 0 });
        },
      });

      // Hook descends into the macro shot with trailing terracotta yarn
      const entry = {
        x: first.startPos[0] - 1.15,
        y: first.startPos[1] + 1.05,
        z: 1.15,
        rotX: 0.42,
        rotY: -0.2,
        rotZ: -0.62,
      };

      tl.to(
        entry,
        {
          x: first.startPos[0],
          y: first.startPos[1],
          z: 0.16,
          rotX: 0.52,
          rotY: 0.1,
          rotZ: -0.58,
          duration: 0.26,
          ease: 'power2.out',
          onStart: () => {
            yarnStateRef.current.active = true;
            yarnStateRef.current.showStitchStrand = false;
            yarnStateRef.current.opacity = 1;
            yarnStateRef.current.anchorPos.set(
              first.startPos[0],
              first.startPos[1],
              0.02
            );
            isUnwindingRef.current = true;
            setTelemetry((prev) => ({ ...prev, phase: 'stitching' }));
          },
          onUpdate: () => {
            setHookPose({
              ...entry,
              visible: true,
              showCaughtLoop: true,
            });
          },
        },
        '-=0.22'
      );

      // SHOT 2: Macro Tracking Close-Up across every braided stitch of TARUNIKA.B
      let lastReportedLetter = '';

      stitches.forEach((st, idx) => {
        if (idx > 0 && st.isJumpFromPrev) {
          const prev = stitches[idx - 1];
          const jumpState = { t: 0 };
          const jumpDur = st.sameLetterAsPrev ? 0.025 : 0.045;
          const liftZ = st.sameLetterAsPrev ? 0.34 : 0.48;

          tl.to(jumpState, {
            t: 1,
            duration: jumpDur,
            ease: 'power1.inOut',
            onUpdate: () => {
              const p = jumpState.t;
              const arc = Math.sin(p * Math.PI);
              const x = prev.endPos[0] + (st.startPos[0] - prev.endPos[0]) * p;
              const y = prev.endPos[1] + (st.startPos[1] - prev.endPos[1]) * p;
              const z = 0.16 + arc * liftZ;

              setHookPose({
                x,
                y,
                z,
                rotX: 0.46 - arc * 0.14,
                rotY: 0.1,
                rotZ: -0.58 + arc * 0.12,
                visible: true,
                showCaughtLoop: true,
              });

              yarnStateRef.current.showStitchStrand = false;

              // Moderate cinematic tracking across jumps
              cameraRigRef.current.posX = x * 0.62 + 0.28;
              cameraRigRef.current.posY = y * 0.45 - 0.08;
              cameraRigRef.current.posZ = 5.35 + arc * 0.25;
              cameraRigRef.current.lookX = x * 0.68;
              cameraRigRef.current.lookY = y * 0.6 + 0.05;
              cameraRigRef.current.lookZ = 0.04;
            },
          });
        }

        const stitchDur = st.isDot ? 0.08 : idx < 4 ? 0.018 : 0.011;
        const stitchProxy = { p: 0 };

        tl.to(stitchProxy, {
          p: 1,
          duration: stitchDur,
          ease: 'none',
          onStart: () => {
            const ch = LETTER_CHAR_MAP[st.letterId] ?? '';
            if (ch !== lastReportedLetter || idx % 4 === 0 || idx === stitches.length - 1) {
              lastReportedLetter = ch;
              setTelemetry({
                phase: 'stitching',
                currentLetter: ch,
                completedStitches: idx,
                totalStitches: stitches.length,
              });
            }
          },
          onUpdate: () => {
            const p = stitchProxy.p;
            const mesh = stitchMeshRefs.current[idx];

            let hx: number;
            let hy: number;
            let hz: number;
            let rotX: number;
            let rotY: number;
            let rotZ: number;
            let yarnOver = 0;
            let tension = 0.7;

            if (p < 0.32) {
              const u = p / 0.32;
              hx = st.startPos[0];
              hy = st.startPos[1];
              hz = 0.14 - u * 0.1;
              rotX = 0.5 + u * 0.22;
              rotY = 0.05;
              rotZ = -0.58 - u * 0.1;
              tension = 0.55;
            } else if (p < 0.65) {
              const u = (p - 0.32) / 0.33;
              const twist = Math.sin(u * Math.PI);
              hx = st.startPos[0] + (st.midPos[0] - st.startPos[0]) * u;
              hy = st.startPos[1] + (st.midPos[1] - st.startPos[1]) * u;
              hz = 0.04 + u * 0.16;
              rotX = 0.72 - u * 0.22;
              rotY = 0.05 + twist * 0.65;
              rotZ = -0.68 + twist * 0.22;
              yarnOver = u;
              tension = 0.75 + u * 0.2;
            } else {
              const u = (p - 0.65) / 0.35;
              hx = st.midPos[0] + (st.endPos[0] - st.midPos[0]) * u;
              hy = st.midPos[1] + (st.endPos[1] - st.midPos[1]) * u;
              hz = 0.2 - Math.sin(u * Math.PI) * 0.04;
              rotX = 0.5;
              rotY = 0.05;
              rotZ = -0.56;
              yarnOver = 0;
              tension = 0.95 - u * 0.2;
            }

            setHookPose({
              x: hx,
              y: hy,
              z: hz,
              rotX,
              rotY,
              rotZ,
              visible: true,
              showCaughtLoop: true,
            });

            yarnStateRef.current.showStitchStrand = true;
            yarnStateRef.current.anchorPos.set(
              st.startPos[0],
              st.startPos[1],
              0.025
            );
            yarnStateRef.current.yarnOverPhase = yarnOver;
            yarnStateRef.current.tension = tension;

            // Moderate cinematic dolly gently tracking the active stitch
            const progressRatio = idx / Math.max(1, stitches.length - 1);
            const camZ = st.isDot
              ? 4.95
              : 5.25 + Math.sin(progressRatio * Math.PI) * 0.35;
            cameraRigRef.current.posX = hx * 0.62 + 0.28;
            cameraRigRef.current.posY = hy * 0.45 - 0.08;
            cameraRigRef.current.posZ = camZ;
            cameraRigRef.current.lookX = hx * 0.68;
            cameraRigRef.current.lookY = hy * 0.6 + 0.05;
            cameraRigRef.current.lookZ = 0.04;

            if (mesh) {
              if (p > 0.3) {
                mesh.visible = true;
                const g = (p - 0.3) / 0.7;
                const pop =
                  g < 0.7
                    ? (g / 0.7) * 1.18
                    : 1.18 - ((g - 0.7) / 0.3) * 0.18;
                const xyScale = Math.min(1.08, 0.25 + g * 0.85);
                mesh.scale.set(
                  xyScale,
                  st.lengthRatio * Math.min(1.04, 0.2 + g * 0.85),
                  pop
                );
              } else {
                mesh.visible = false;
              }
            }
          },
          onComplete: () => {
            const mesh = stitchMeshRefs.current[idx];
            if (mesh) {
              mesh.visible = true;
              mesh.scale.set(1, st.lengthRatio, 1);
            }
          },
        });
      });

      // SHOT 3: Final fastening knot pull, hook + yarn ball exit, & wide hero dolly pull-back
      const last = stitches[stitches.length - 1];
      const finish = {
        x: last.endPos[0],
        y: last.endPos[1],
        z: 0.18,
        rotX: 0.5,
        rotY: 0.1,
        rotZ: -0.56,
        opacity: 1,
      };

      tl.to(finish, {
        x: last.endPos[0] + 0.18,
        y: last.endPos[1] + 0.25,
        z: 0.48,
        rotX: 0.36,
        rotZ: -0.42,
        duration: 0.14,
        ease: 'power2.out',
        onStart: () => {
          setTelemetry({
            phase: 'pullback',
            currentLetter: 'B',
            completedStitches: stitches.length,
            totalStitches: stitches.length,
          });
        },
        onUpdate: () => {
          setHookPose({
            ...finish,
            visible: true,
            showCaughtLoop: true,
          });
          yarnStateRef.current.anchorPos.set(
            last.endPos[0],
            last.endPos[1],
            0.03
          );
          yarnStateRef.current.showStitchStrand = true;
          yarnStateRef.current.tension = 0.98;
          yarnStateRef.current.yarnOverPhase = 0;
        },
      });

      const pullbackProxy = { blend: 0 };

      tl.to(finish, {
        x: last.endPos[0] + 2.1,
        y: last.endPos[1] + 1.2,
        z: 1.4,
        rotX: 0.24,
        rotZ: -0.28,
        opacity: 0,
        duration: 0.28,
        ease: 'power2.in',
        onUpdate: () => {
          setHookPose({
            ...finish,
            visible: finish.opacity > 0.04,
            showCaughtLoop: finish.opacity > 0.25,
          });
          yarnStateRef.current.opacity = finish.opacity;
          yarnStateRef.current.showStitchStrand = finish.opacity > 0.45;
          if (ballGroupRef.current) {
            const s = Math.max(0.01, finish.opacity);
            ballGroupRef.current.scale.set(s, s, s);
          }
        },
        onComplete: () => {
          if (hookGroupRef.current) hookGroupRef.current.visible = false;
          if (ballGroupRef.current) ballGroupRef.current.visible = false;
          isUnwindingRef.current = false;
          yarnStateRef.current.active = false;
        },
      }).to(
        pullbackProxy,
        {
          blend: 1,
          duration: 0.58,
          ease: 'power3.inOut',
          onStart: () => {
            showBackgroundPropsRef.current = true;
          },
          onUpdate: () => {
            cameraRigRef.current.blendToHero = pullbackProxy.blend;
          },
        },
        '-=0.22'
      );

      // Retract cinematic letterbox bars & reveal corner hand-stitched motifs
      tl.to(
        letterboxTopRef.current,
        { yPercent: -105, duration: 0.36, ease: 'power3.inOut' },
        '-=0.48'
      )
        .to(
          letterboxBottomRef.current,
          { yPercent: 105, duration: 0.36, ease: 'power3.inOut' },
          '<'
        )
        .to(
          cornerMotifsRef.current,
          { opacity: 1, duration: 0.55, ease: 'power2.out' },
          '-=0.4'
        );

      // SHOT 4: Coordinated sequential reveal of rich introduction components
      tl.to(
        titleItems,
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.38,
          stagger: 0.1,
          ease: 'back.out(1.3)',
        },
        '-=0.35'
      )
        .to(
          bioRef.current,
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            ease: 'power2.out',
          },
          '-=0.18'
        )
        .to(
          dividerRef.current,
          {
            opacity: 1,
            duration: 0.25,
          },
          '-=0.3'
        )
        .to(
          dividerBloomRef.current,
          {
            scale: 1,
            opacity: 1,
            duration: 0.45,
            ease: 'back.out(1.6)',
          },
          '<'
        )
        .to(
          [dividerLeftRef.current, dividerRightRef.current].filter(Boolean),
          {
            strokeDashoffset: 0,
            duration: 0.55,
            ease: 'power2.out',
          },
          '-=0.3'
        )
        .to(
          taglineRef.current,
          {
            opacity: 1,
            y: 0,
            duration: 0.52,
            ease: 'power2.out',
          },
          '-=0.25'
        )
        .to(
          ctaRef.current,
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.58,
            ease: 'back.out(1.3)',
            onComplete: () => {
              setTelemetry({
                phase: 'complete',
                currentLetter: 'B',
                completedStitches: stitches.length,
                totalStitches: stitches.length,
              });
            },
          },
          '-=0.2'
        );
    });

    return () => {
      timelineRef.current = null;
      ctx.revert();
    };
  }, [stitches, reducedMotion, sceneReady]);

  const skipIntro = useCallback(() => {
    const tl = timelineRef.current;
    if (tl) {
      tl.progress(1);
    }
  }, []);

  const replayIntro = useCallback(() => {
    const tl = timelineRef.current;
    if (tl) {
      tl.restart();
    }
  }, []);

  return {
    stitchMeshRefs,
    hookGroupRef,
    throatMarkerRef,
    caughtLoopRef,
    ballGroupRef,
    ballFeedMarkerRef,
    isUnwindingRef,
    showBackgroundPropsRef,
    yarnStateRef,
    cameraRigRef,
    introRefs,
    telemetry,
    skipIntro,
    replayIntro,
  };
}
