import React, { useMemo } from 'react';
import * as THREE from 'three';
import { getYarnTextures } from '../../utils/yarnTexture';

interface CrochetHook3DProps {
  hookGroupRef: React.RefObject<THREE.Group | null>;
  throatMarkerRef: React.RefObject<THREE.Object3D | null>;
  caughtLoopRef: React.RefObject<THREE.Mesh | null>;
}

/**
 * Detailed 3D crochet hook with a curved metallic throat/beak at local (0, 0, 0),
 * brushed champagne-silver shaft, brass ferrule, and ergonomic walnut handle.
 */
export const CrochetHook3D: React.FC<CrochetHook3DProps> = ({
  hookGroupRef,
  throatMarkerRef,
  caughtLoopRef,
}) => {
  const { hookTipGeo, shaftGeo, handleGeo, ferruleGeo, loopGeo, yarnMat } =
    useMemo(() => {
      // 1. Curved hook beak + throat (local origin at the yarn-catching throat)
      const tipCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.044, -0.012, 0.018),
        new THREE.Vector3(0.032, -0.045, 0.006),
        new THREE.Vector3(0.0, -0.052, 0.0),
        new THREE.Vector3(-0.018, -0.016, 0.0),
        new THREE.Vector3(-0.008, 0.05, 0.0),
        new THREE.Vector3(0.0, 0.16, 0.0),
      ]);
      const tipGeometry = new THREE.TubeGeometry(tipCurve, 24, 0.021, 10, false);

      // 2. Tapered metallic shaft (y: 0.14 -> 0.84)
      const shaftPts = [
        new THREE.Vector2(0.021, 0.14),
        new THREE.Vector2(0.026, 0.28),
        new THREE.Vector2(0.033, 0.56),
        new THREE.Vector2(0.037, 0.84),
      ];
      const shaftGeometry = new THREE.LatheGeometry(shaftPts, 18);

      // 3. Brass collar ferrule (y: 0.83 -> 0.90)
      const ferrulePts = [
        new THREE.Vector2(0.037, 0.83),
        new THREE.Vector2(0.046, 0.84),
        new THREE.Vector2(0.046, 0.89),
        new THREE.Vector2(0.042, 0.9),
      ];
      const ferruleGeometry = new THREE.LatheGeometry(ferrulePts, 18);

      // 4. Sculpted ergonomic wood handle (y: 0.90 -> 2.02)
      const handlePts = [
        new THREE.Vector2(0.042, 0.9),
        new THREE.Vector2(0.058, 1.02),
        new THREE.Vector2(0.051, 1.18), // subtle thumb rest dip
        new THREE.Vector2(0.064, 1.42),
        new THREE.Vector2(0.068, 1.72),
        new THREE.Vector2(0.054, 1.94),
        new THREE.Vector2(0.028, 2.01),
        new THREE.Vector2(0.0, 2.025),
      ];
      const handleGeometry = new THREE.LatheGeometry(handlePts, 20);

      // 5. Small active yarn loop wrapped around the throat
      const loopCurve = new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(-0.028, 0.005, 0.0),
          new THREE.Vector3(0.0, 0.024, 0.026),
          new THREE.Vector3(0.028, 0.005, 0.0),
          new THREE.Vector3(0.0, -0.026, -0.022),
        ],
        true
      );
      const loopGeometry = new THREE.TubeGeometry(loopCurve, 20, 0.017, 7, true);

      const textures = getYarnTextures();
      const yarnMaterial = new THREE.MeshPhysicalMaterial({
        map: textures.colorMap,
        bumpMap: textures.bumpMap,
        bumpScale: 0.024,
        roughnessMap: textures.roughnessMap,
        roughness: 0.88,
        metalness: 0.0,
        sheen: 0.85,
        sheenRoughness: 0.72,
        sheenColor: new THREE.Color('#F3BA9F'),
      });

      return {
        hookTipGeo: tipGeometry,
        shaftGeo: shaftGeometry,
        handleGeo: handleGeometry,
        ferruleGeo: ferruleGeometry,
        loopGeo: loopGeometry,
        yarnMat: yarnMaterial,
      };
    }, []);

  return (
    <group ref={hookGroupRef} visible={false} rotation-order="XZY">
      {/* Marker right inside the hook throat for WorkingYarn3D */}
      <object3D ref={throatMarkerRef} position={[0.002, 0.004, 0]} />

      {/* Curved metallic crochet beak & throat */}
      <mesh geometry={hookTipGeo} castShadow>
        <meshStandardMaterial
          color="#E7DDD0"
          metalness={0.86}
          roughness={0.22}
        />
      </mesh>

      {/* Rounded beak tip */}
      <mesh position={[0.044, -0.012, 0.018]} castShadow>
        <sphereGeometry args={[0.021, 12, 12]} />
        <meshStandardMaterial
          color="#E7DDD0"
          metalness={0.86}
          roughness={0.22}
        />
      </mesh>

      {/* Metallic hook shaft */}
      <mesh geometry={shaftGeo} castShadow>
        <meshStandardMaterial
          color="#E5DACB"
          metalness={0.85}
          roughness={0.24}
        />
      </mesh>

      {/* Brushed brass ferrule */}
      <mesh geometry={ferruleGeo} castShadow>
        <meshStandardMaterial
          color="#C99D63"
          metalness={0.82}
          roughness={0.28}
        />
      </mesh>

      {/* Warm ergonomic walnut wood handle */}
      <mesh geometry={handleGeo} castShadow>
        <meshPhysicalMaterial
          color="#82533E"
          roughness={0.42}
          metalness={0.05}
          clearcoat={0.35}
          clearcoatRoughness={0.38}
        />
      </mesh>

      {/* Active yarn loop cradled in the hook throat */}
      <mesh ref={caughtLoopRef} geometry={loopGeo} material={yarnMat} castShadow />
    </group>
  );
};
