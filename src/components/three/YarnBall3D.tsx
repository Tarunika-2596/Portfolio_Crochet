import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getYarnTextures } from '../../utils/yarnTexture';

interface YarnBall3DProps {
  ballGroupRef: React.RefObject<THREE.Group | null>;
  feedMarkerRef: React.RefObject<THREE.Object3D | null>;
  isUnwindingRef: React.RefObject<boolean>;
}

interface WrapSpec {
  rot: [number, number, number];
  scale: [number, number, number];
}

const WRAP_SPECS: WrapSpec[] = [
  { rot: [0.3, 0.1, 0.0], scale: [1.0, 1.0, 1.0] },
  { rot: [1.1, 0.6, 0.4], scale: [1.02, 0.98, 1.0] },
  { rot: [2.0, -0.5, 0.9], scale: [0.99, 1.02, 1.01] },
  { rot: [0.7, 1.4, -0.6], scale: [1.03, 1.0, 0.99] },
  { rot: [-0.8, 0.9, 1.2], scale: [1.01, 1.03, 1.0] },
  { rot: [1.5, -1.1, 0.2], scale: [1.0, 0.99, 1.02] },
  { rot: [0.2, 2.1, 0.7], scale: [1.03, 1.01, 1.0] },
  { rot: [-1.4, -0.4, 1.6], scale: [0.98, 1.02, 1.01] },
  { rot: [2.4, 0.8, -0.9], scale: [1.02, 1.01, 0.99] },
  { rot: [0.9, -1.7, 1.1], scale: [1.01, 1.02, 1.02] },
];

/**
 * Tactile 3D wound ball of terracotta crochet yarn resting on the craft surface.
 * Gently rocks and rotates as the working yarn unwinds during stitching.
 */
export const YarnBall3D: React.FC<YarnBall3DProps> = ({
  ballGroupRef,
  feedMarkerRef,
  isUnwindingRef,
}) => {
  const innerSpinRef = useRef<THREE.Group | null>(null);

  const { coreGeo, wrapGeo, material } = useMemo(() => {
    const textures = getYarnTextures();
    const mat = new THREE.MeshPhysicalMaterial({
      map: textures.colorMap,
      bumpMap: textures.bumpMap,
      bumpScale: 0.026,
      roughnessMap: textures.roughnessMap,
      roughness: 0.9,
      metalness: 0.0,
      sheen: 0.85,
      sheenRoughness: 0.74,
      sheenColor: new THREE.Color('#F3BA9F'),
    });

    return {
      coreGeo: new THREE.SphereGeometry(0.46, 24, 24),
      wrapGeo: new THREE.TorusGeometry(0.44, 0.068, 12, 36),
      material: mat,
    };
  }, []);

  useFrame(({ clock }, delta) => {
    if (!innerSpinRef.current) return;
    if (isUnwindingRef.current) {
      innerSpinRef.current.rotation.y += delta * 1.15;
      innerSpinRef.current.rotation.x = Math.sin(clock.elapsedTime * 3.5) * 0.08;
    } else {
      innerSpinRef.current.rotation.x = THREE.MathUtils.lerp(
        innerSpinRef.current.rotation.x,
        0,
        0.06
      );
    }
  });

  return (
    <group
      ref={ballGroupRef}
      position={[4.95, -1.45, 0.45]}
      visible={false}
    >
      <object3D ref={feedMarkerRef} position={[-0.42, 0.22, 0.25]} />

      <group ref={innerSpinRef}>
        <mesh geometry={coreGeo} material={material} castShadow receiveShadow />
        {WRAP_SPECS.map((spec, idx) => (
          <mesh
            key={idx}
            geometry={wrapGeo}
            material={material}
            rotation={spec.rot}
            scale={spec.scale}
            castShadow
            receiveShadow
          />
        ))}
      </group>
    </group>
  );
};
