import React from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import type { CrochetStitchData } from '../../utils/crochetStitchBuilder';
import type { WorkingYarnState } from '../three/WorkingYarn3D';
import {
  CrochetLettersScene,
  type CameraRigState,
} from '../three/CrochetLettersScene';

interface EmbroideryNameProps {
  name: string;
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
 * Full-viewport 3D WebGL crochet stage enabling sweeping macro close-ups during
 * stitching and seamless alignment into the inline hero slot upon pull-back.
 */
export const EmbroideryName: React.FC<EmbroideryNameProps> = ({
  name,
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
  return (
    <>
      {/* Full-viewport 3D stage layer for cinematic macro shots */}
      <div className="crochet-fullscreen-layer" aria-hidden="true">
        <Canvas
          className="crochet-canvas"
          shadows
          dpr={[1, 2]}
          eventSource={typeof document !== 'undefined' ? document.body : undefined}
          camera={{ fov: 26, near: 0.1, far: 120, position: [-2.2, 0.4, 7.4] }}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: 'high-performance',
          }}
        >
          <CrochetLettersScene
            stitches={stitches}
            stitchMeshRefs={stitchMeshRefs}
            hookGroupRef={hookGroupRef}
            throatMarkerRef={throatMarkerRef}
            caughtLoopRef={caughtLoopRef}
            ballGroupRef={ballGroupRef}
            ballFeedMarkerRef={ballFeedMarkerRef}
            isUnwindingRef={isUnwindingRef}
            showBackgroundPropsRef={showBackgroundPropsRef}
            yarnStateRef={yarnStateRef}
            cameraRigRef={cameraRigRef}
            stageAnchorRef={stageAnchorRef}
            onSceneReady={onSceneReady}
          />
        </Canvas>
      </div>

      {/* Inline hero layout anchor where TARUNIKA B. settles after pull-back */}
      <div
        ref={stageAnchorRef}
        className="embroidery-stage"
        role="img"
        aria-label={`Hand-crocheted name: ${name}`}
      >
        <h1 className="sr-only">{name}</h1>
      </div>
    </>
  );
};
