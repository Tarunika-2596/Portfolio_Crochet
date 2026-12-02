import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createDynamicTubeGeometry,
  getYarnTextures,
  updateDynamicTubeGeometry,
} from '../../utils/yarnTexture';

export interface WorkingYarnState {
  active: boolean;
  showStitchStrand: boolean;
  anchorPos: THREE.Vector3;
  tension: number; // 0 = slack, 1 = taut
  yarnOverPhase: number; // 0..1 circular wrap around hook throat
  opacity: number;
}

interface WorkingYarn3DProps {
  throatMarkerRef: React.RefObject<THREE.Object3D | null>;
  ballFeedMarkerRef: React.RefObject<THREE.Object3D | null>;
  yarnStateRef: React.RefObject<WorkingYarnState>;
}

const TUBULAR_SEGMENTS = 24;
const RADIAL_SEGMENTS = 7;

/**
 * Renders the live 3D spun working yarn:
 * 1) The active stitch strand connecting the hook throat to the stitch being formed.
 * 2) The supply strand unwinding from the 3D yarn ball directly to the hook throat.
 */
export const WorkingYarn3D: React.FC<WorkingYarn3DProps> = ({
  throatMarkerRef,
  ballFeedMarkerRef,
  yarnStateRef,
}) => {
  const stitchMeshRef = useRef<THREE.Mesh | null>(null);
  const supplyMeshRef = useRef<THREE.Mesh | null>(null);

  const { stitchGeo, supplyGeo, material } = useMemo(() => {
    const textures = getYarnTextures();
    const mat = new THREE.MeshPhysicalMaterial({
      map: textures.colorMap,
      bumpMap: textures.bumpMap,
      bumpScale: 0.025,
      roughnessMap: textures.roughnessMap,
      roughness: 0.88,
      metalness: 0.0,
      sheen: 0.88,
      sheenRoughness: 0.7,
      sheenColor: new THREE.Color('#F3BA9F'),
      transparent: true,
      opacity: 1,
    });

    return {
      stitchGeo: createDynamicTubeGeometry(TUBULAR_SEGMENTS, RADIAL_SEGMENTS),
      supplyGeo: createDynamicTubeGeometry(TUBULAR_SEGMENTS, RADIAL_SEGMENTS),
      material: mat,
    };
  }, []);

  const throatWorld = useMemo(() => new THREE.Vector3(), []);
  const feedWorld = useMemo(() => new THREE.Vector3(4.5, -1.2, 0.55), []);
  const stitchCtrl1 = useMemo(() => new THREE.Vector3(), []);
  const stitchCtrl2 = useMemo(() => new THREE.Vector3(), []);
  const supplyCtrl1 = useMemo(() => new THREE.Vector3(), []);
  const supplyCtrl2 = useMemo(() => new THREE.Vector3(), []);

  const stitchCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
      ]),
    []
  );

  const supplyCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
      ]),
    []
  );

  useFrame(({ clock }) => {
    const state = yarnStateRef.current;
    const throatObj = throatMarkerRef.current;
    if (!state || !throatObj || !state.active) {
      if (stitchMeshRef.current) stitchMeshRef.current.visible = false;
      if (supplyMeshRef.current) supplyMeshRef.current.visible = false;
      return;
    }

    material.opacity = state.opacity;
    throatObj.getWorldPosition(throatWorld);

    if (ballFeedMarkerRef.current) {
      ballFeedMarkerRef.current.getWorldPosition(feedWorld);
    }

    // 1. Active loop strand from fabric stitch anchor -> hook throat
    if (stitchMeshRef.current) {
      const dist = state.anchorPos.distanceTo(throatWorld);
      if (state.showStitchStrand && dist > 0.02) {
        stitchMeshRef.current.visible = true;
        const sag = (1 - state.tension) * 0.14;
        const wrapAngle = state.yarnOverPhase * Math.PI * 2;
        const wrapRadius = Math.sin(state.yarnOverPhase * Math.PI) * 0.068;

        stitchCtrl1.lerpVectors(state.anchorPos, throatWorld, 0.35);
        stitchCtrl1.y -= sag;
        stitchCtrl1.z += 0.06;

        stitchCtrl2.lerpVectors(state.anchorPos, throatWorld, 0.78);
        stitchCtrl2.x += Math.cos(wrapAngle) * wrapRadius;
        stitchCtrl2.y -= sag * 0.4;
        stitchCtrl2.z += Math.sin(wrapAngle) * wrapRadius + 0.04;

        stitchCurve.points[0].copy(state.anchorPos);
        stitchCurve.points[1].copy(stitchCtrl1);
        stitchCurve.points[2].copy(stitchCtrl2);
        stitchCurve.points[3].copy(throatWorld);

        updateDynamicTubeGeometry(
          stitchGeo,
          stitchCurve,
          TUBULAR_SEGMENTS,
          RADIAL_SEGMENTS,
          0.019
        );
      } else {
        stitchMeshRef.current.visible = false;
      }
    }

    // 2. Supply strand unwinding from the 3D yarn ball to the hook throat
    if (supplyMeshRef.current) {
      supplyMeshRef.current.visible = true;
      const t = clock.elapsedTime;
      const gentleSway = Math.sin(t * 2.2) * 0.05;
      const sagAmount = (1 - state.tension) * 0.25 + 0.15;

      supplyCtrl1.lerpVectors(throatWorld, feedWorld, 0.32);
      supplyCtrl1.y -= sagAmount * 0.7 - gentleSway * 0.4;
      supplyCtrl1.z += 0.12;

      supplyCtrl2.lerpVectors(throatWorld, feedWorld, 0.72);
      supplyCtrl2.y -= sagAmount * 0.95 + gentleSway;
      supplyCtrl2.z += 0.18;

      supplyCurve.points[0].copy(throatWorld);
      supplyCurve.points[1].copy(supplyCtrl1);
      supplyCurve.points[2].copy(supplyCtrl2);
      supplyCurve.points[3].copy(feedWorld);

      updateDynamicTubeGeometry(
        supplyGeo,
        supplyCurve,
        TUBULAR_SEGMENTS,
        RADIAL_SEGMENTS,
        0.02
      );
    }
  });

  return (
    <group>
      <mesh
        ref={stitchMeshRef}
        geometry={stitchGeo}
        material={material}
        castShadow
        visible={false}
        frustumCulled={false}
      />
      <mesh
        ref={supplyMeshRef}
        geometry={supplyGeo}
        material={material}
        castShadow
        visible={false}
        frustumCulled={false}
      />
    </group>
  );
};
