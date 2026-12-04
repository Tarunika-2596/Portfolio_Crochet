import React, { useEffect, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { BackgroundCraftProps3D } from './BackgroundCraftProps3D';
import { FloatingFibers3D } from './FloatingFibers3D';

/**
 * Keeps the Home page 3D background camera framed at a consistent horizontal
 * world span so side yarn balls and knitting needles frame the content cleanly.
 */
const HomeBackgroundCamera: React.FC = () => {
  const { camera, size } = useThree();

  useEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    const aspect = size.width / Math.max(1, size.height);
    const fovRad = (persp.fov * Math.PI) / 180;
    const desiredWorldW = 14.8;
    const camZ = Math.max(14, desiredWorldW / (2 * Math.tan(fovRad / 2) * aspect));

    persp.position.set(0, -0.15, camZ);
    persp.lookAt(0, -0.15, 0);
    persp.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  return null;
};

/**
 * Subtle animated 3D craft background layer for the Second Page (Portfolio Home):
 * multi-color yarn balls, crossed wooden knitting needles, crocheted flowers,
 * swaying yarn ribbons, and drifting sunlit fibers.
 */
export const HomeCraftScene3D: React.FC<{ reducedMotion: boolean }> = ({
  reducedMotion,
}) => {
  const visibleRef = useRef(true);

  if (reducedMotion) {
    return null;
  }

  return (
    <div className="crochet-fullscreen-layer home-craft-layer" aria-hidden="true">
      <Canvas
        className="crochet-canvas"
        shadows
        dpr={[1, 2]}
        camera={{ fov: 26, near: 0.1, far: 120, position: [0, -0.15, 20] }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance',
        }}
      >
        <HomeBackgroundCamera />

        <ambientLight intensity={0.78} color="#FFF9F0" />
        <hemisphereLight args={['#FFFDF8', '#D7C3AC', 0.56]} />
        <directionalLight
          position={[-3.0, 3.8, 6.0]}
          intensity={1.35}
          color="#FFF6EA"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-8}
          shadow-camera-right={8}
          shadow-camera-top={5}
          shadow-camera-bottom={-5}
          shadow-camera-near={1}
          shadow-camera-far={18}
          shadow-bias={-0.0004}
          shadow-radius={3}
        />
        <directionalLight
          position={[3.8, -2.2, 3.2]}
          intensity={0.35}
          color="#F5DFC9"
        />

        <mesh position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[24, 14]} />
          <shadowMaterial transparent opacity={0.18} color="#3B251B" />
        </mesh>

        <FloatingFibers3D />
        <BackgroundCraftProps3D
          visibleRef={visibleRef}
          minViewportWidth={880}
        />
      </Canvas>
    </div>
  );
};
