import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createChainStitchGeometry,
  createPuffKnotGeometry,
  type CrochetStitchData,
} from '../../utils/crochetStitchBuilder';
import { getYarnTextures } from '../../utils/yarnTexture';
import { CrochetHook3D } from './CrochetHook3D';
import { WorkingYarn3D, type WorkingYarnState } from './WorkingYarn3D';
import { YarnBall3D } from './YarnBall3D';
import { FloatingFibers3D } from './FloatingFibers3D';
import { BackgroundCraftProps3D } from './BackgroundCraftProps3D';

export interface CameraRigState {
  posX: number;
  posY: number;
  posZ: number;
  lookX: number;
  lookY: number;
  lookZ: number;
  blendToHero: number; // 0 = cinematic tracking shot, 1 = DOM-aligned hero position
}

interface CrochetLettersSceneProps {
  stitches: CrochetStitchData[];
  stitchMeshRefs: React.RefObject<(THREE.Mesh | null)[]>;
  hookGroupRef: React.RefObject<THREE.Group | null>;
  throatMarkerRef: React.RefObject<THREE.Object3D | null>;
  caughtLoopRef: React.RefObject<THREE.Mesh | null>;
  ballGroupRef: React.RefObject<THREE.Group | null>;
  ballFeedMarkerRef: React.RefObject<THREE.Object3D | null>;
  isUnwindingRef: React.RefObject<boolean>;
  showBackgroundPropsRef: React.RefObject<boolean>;
  yarnStateRef: React.RefObject<WorkingYarnState>;
  cameraRigRef: React.RefObject<CameraRigState>;
  stageAnchorRef: React.RefObject<HTMLDivElement | null>;
  onSceneReady: () => void;
}

/**
 * Smoothly blends between the cinematic macro tracking camera (Shots 1–3)
 * and the exact DOM-projected hero slot inside `.embroidery-stage` (Shot 4),
 * with subtle interactive cursor parallax once settled.
 */
const CinematicCameraDirector: React.FC<{
  cameraRigRef: React.RefObject<CameraRigState>;
  stageAnchorRef: React.RefObject<HTMLDivElement | null>;
}> = ({ cameraRigRef, stageAnchorRef }) => {
  const { camera, size, pointer } = useThree();
  const targetPos = useMemo(() => new THREE.Vector3(0, 0, 8), []);
  const targetLook = useMemo(() => new THREE.Vector3(0, 0, 0), []);
  const smoothLook = useMemo(() => new THREE.Vector3(0, 0, 0), []);
  const initializedRef = useRef(false);

  useFrame(() => {
    const persp = camera as THREE.PerspectiveCamera;
    const rig = cameraRigRef.current;
    if (!rig) return;

    // Compute exact hero camera coordinates aligned to `.embroidery-stage` DOM rect
    const aspect = size.width / Math.max(1, size.height);
    const fovRad = (persp.fov * Math.PI) / 180;
    const halfTan = Math.tan(fovRad / 2);

    let heroZ = 9.4;
    let heroLookY = -0.35;

    const anchorEl = stageAnchorRef.current;
    if (anchorEl) {
      const rect = anchorEl.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const widthRatio = Math.max(0.25, rect.width / size.width);
        const desiredWorldW = 9.9;
        const visibleW = desiredWorldW / widthRatio;
        heroZ = Math.max(7.2, visibleW / (2 * halfTan * aspect));
        const visibleH = 2 * heroZ * halfTan;

        const rectCenterY = rect.top + rect.height / 2;
        const ndcCenterY = (size.height / 2 - rectCenterY) / (size.height / 2);
        heroLookY = 0.04 - ndcCenterY * (visibleH / 2);
      }
    }

    const b = rig.blendToHero;
    const parallaxX = b > 0.9 ? pointer.x * 0.14 : 0;
    const parallaxY = b > 0.9 ? pointer.y * 0.08 : 0;
    const cinematicZ = aspect < 1.1 ? Math.max(rig.posZ, 3.8 / Math.max(0.45, aspect)) : rig.posZ;

    targetPos.set(
      THREE.MathUtils.lerp(rig.posX, parallaxX, b),
      THREE.MathUtils.lerp(rig.posY, heroLookY + parallaxY, b),
      THREE.MathUtils.lerp(cinematicZ, heroZ, b)
    );

    targetLook.set(
      THREE.MathUtils.lerp(rig.lookX, 0, b),
      THREE.MathUtils.lerp(rig.lookY, heroLookY, b),
      THREE.MathUtils.lerp(rig.lookZ, 0, b)
    );

    if (!initializedRef.current) {
      persp.position.copy(targetPos);
      smoothLook.copy(targetLook);
      initializedRef.current = true;
    } else {
      const followRate = b < 0.95 ? 0.14 : 0.08;
      persp.position.lerp(targetPos, followRate);
      smoothLook.lerp(targetLook, followRate);
    }

    persp.lookAt(smoothLook);
    persp.updateProjectionMatrix();
  });

  return null;
};

/**
 * Full-viewport 3D crochet studio scene featuring macro tracking shots,
 * 3D spun yarn ball, floating sunlit cotton fibers, braided stitches,
 * ergonomic crochet hook, and live working yarn.
 */
export const CrochetLettersScene: React.FC<CrochetLettersSceneProps> = ({
  stitches,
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
  stageAnchorRef,
  onSceneReady,
}) => {
  useLayoutEffect(() => {
    onSceneReady();
  }, [onSceneReady]);

  const { chainGeo, knotGeo, yarnMaterial } = useMemo(() => {
    const textures = getYarnTextures();
    const mat = new THREE.MeshPhysicalMaterial({
      map: textures.colorMap,
      bumpMap: textures.bumpMap,
      bumpScale: 0.028,
      roughnessMap: textures.roughnessMap,
      roughness: 0.88,
      metalness: 0.0,
      sheen: 0.88,
      sheenRoughness: 0.72,
      sheenColor: new THREE.Color('#F3BA9F'),
    });

    return {
      chainGeo: createChainStitchGeometry(),
      knotGeo: createPuffKnotGeometry(),
      yarnMaterial: mat,
    };
  }, []);

  return (
    <>
      <CinematicCameraDirector
        cameraRigRef={cameraRigRef}
        stageAnchorRef={stageAnchorRef}
      />

      {/* Warm natural studio lighting */}
      <ambientLight intensity={0.76} color="#FFF9F0" />
      <hemisphereLight args={['#FFFDF8', '#D7C3AC', 0.58]} />
      <directionalLight
        position={[-3.0, 3.8, 5.8]}
        intensity={1.4}
        color="#FFF6EA"
        castShadow
        shadow-mapSize={[2048, 1024]}
        shadow-camera-left={-6.8}
        shadow-camera-right={6.8}
        shadow-camera-top={3.2}
        shadow-camera-bottom={-3.2}
        shadow-camera-near={1}
        shadow-camera-far={16}
        shadow-bias={-0.0004}
        shadow-radius={3}
      />
      <directionalLight
        position={[3.8, -2.2, 3.2]}
        intensity={0.38}
        color="#F5DFC9"
      />

      {/* Transparent fabric shadow receiver at z = 0 */}
      <mesh position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 12]} />
        <shadowMaterial transparent opacity={0.22} color="#3B251B" />
      </mesh>

      {/* Atmospheric sunlit floating cotton motes */}
      <FloatingFibers3D />

      {/* Animated background studio yarn balls, knitting needles & crochet flowers */}
      <BackgroundCraftProps3D visibleRef={showBackgroundPropsRef} />

      {/* Crocheted 3D braided chain stitches */}
      <group>
        {stitches.map((st, idx) => (
          <mesh
            key={`${st.strokeId}-${idx}`}
            ref={(el) => {
              stitchMeshRefs.current[idx] = el;
            }}
            geometry={st.isDot ? knotGeo : chainGeo}
            material={yarnMaterial}
            position={st.startPos}
            rotation={[0, 0, st.angleZ]}
            scale={[1, st.lengthRatio, 1]}
            visible={false}
            castShadow
            receiveShadow
          />
        ))}
      </group>

      {/* Resting 3D terracotta yarn ball unwinding into the hook */}
      <YarnBall3D
        ballGroupRef={ballGroupRef}
        feedMarkerRef={ballFeedMarkerRef}
        isUnwindingRef={isUnwindingRef}
      />

      {/* Live 3D working yarn */}
      <WorkingYarn3D
        throatMarkerRef={throatMarkerRef}
        ballFeedMarkerRef={ballFeedMarkerRef}
        yarnStateRef={yarnStateRef}
      />

      {/* Ergonomic 3D crochet hook */}
      <CrochetHook3D
        hookGroupRef={hookGroupRef}
        throatMarkerRef={throatMarkerRef}
        caughtLoopRef={caughtLoopRef}
      />
    </>
  );
};
