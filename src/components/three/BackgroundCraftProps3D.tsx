import React, { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { createSpunYarnMaterial } from '../../utils/yarnTexture';

interface BackgroundCraftProps3DProps {
  visibleRef: React.RefObject<boolean>;
  minViewportWidth?: number;
}

const YARN_WRAPS: { rot: [number, number, number]; scale: [number, number, number] }[] = [
  { rot: [0.3, 0.1, 0.0], scale: [1.0, 1.0, 1.0] },
  { rot: [1.1, 0.6, 0.4], scale: [1.02, 0.98, 1.0] },
  { rot: [2.0, -0.5, 0.9], scale: [0.99, 1.02, 1.01] },
  { rot: [0.7, 1.4, -0.6], scale: [1.03, 1.0, 0.99] },
  { rot: [-0.8, 0.9, 1.2], scale: [1.01, 1.03, 1.0] },
  { rot: [1.5, -1.1, 0.2], scale: [1.0, 0.99, 1.02] },
  { rot: [0.2, 2.1, 0.7], scale: [1.03, 1.01, 1.0] },
  { rot: [-1.4, -0.4, 1.6], scale: [0.98, 1.02, 1.01] },
];

interface YarnOrbProps {
  position: [number, number, number];
  scale: number;
  material: THREE.Material;
  coreGeo: THREE.BufferGeometry;
  wrapGeo: THREE.BufferGeometry;
  speed: number;
  phase: number;
}

const YarnOrb: React.FC<YarnOrbProps> = ({
  position,
  scale,
  material,
  coreGeo,
  wrapGeo,
  speed,
  phase,
}) => {
  const ref = useRef<THREE.Group | null>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime + phase;
    ref.current.rotation.y = Math.sin(t * speed) * 0.28 + t * 0.09;
    ref.current.rotation.x = Math.cos(t * speed * 0.8) * 0.12;
    ref.current.position.y = position[1] + Math.sin(t * 0.9) * 0.06;
  });

  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh geometry={coreGeo} material={material} castShadow receiveShadow />
      {YARN_WRAPS.map((w, i) => (
        <mesh
          key={i}
          geometry={wrapGeo}
          material={material}
          rotation={w.rot}
          scale={w.scale}
          castShadow
          receiveShadow
        />
      ))}
    </group>
  );
};

/**
 * Animated background studio props framing the outer edges of the linen fabric:
 * - Multi-color 3D yarn balls (sage green, muted rose, warm cream, terracotta)
 * - Crossed wooden knitting needles with threaded cast-on yarn loops
 * - Rotating 3D crocheted flower medallions and trailing wavy yarn ribbons
 */
export const BackgroundCraftProps3D: React.FC<BackgroundCraftProps3DProps> = ({
  visibleRef,
  minViewportWidth = 960,
}) => {
  const rootRef = useRef<THREE.Group | null>(null);
  const needlesTopRightRef = useRef<THREE.Group | null>(null);
  const needlesBottomLeftRef = useRef<THREE.Group | null>(null);
  const flowerLeftRef = useRef<THREE.Group | null>(null);
  const flowerRightRef = useRef<THREE.Group | null>(null);
  const ribbonLeftRef = useRef<THREE.Mesh | null>(null);
  const ribbonRightRef = useRef<THREE.Mesh | null>(null);
  const scaleFactorRef = useRef(0.001);

  const { size } = useThree();

  const assets = useMemo(() => {
    const coreGeo = new THREE.SphereGeometry(0.45, 20, 20);
    const wrapGeo = new THREE.TorusGeometry(0.43, 0.066, 10, 32);

    // Knitting needle geometry: tapered wood shaft + brass finial knob
    const needleShaftPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.016, 0.14),
      new THREE.Vector2(0.032, 0.45),
      new THREE.Vector2(0.036, 1.55),
      new THREE.Vector2(0.028, 1.65),
    ];
    const needleShaftGeo = new THREE.LatheGeometry(needleShaftPts, 16);
    const knobGeo = new THREE.SphereGeometry(0.062, 16, 16);
    const castOnLoopGeo = new THREE.TorusGeometry(0.055, 0.02, 8, 18);

    // Crocheted 6-petal rosette medallion
    const petalGeo = new THREE.TorusGeometry(0.11, 0.036, 10, 22);
    const centerKnotGeo = new THREE.SphereGeometry(0.085, 16, 16);

    // Trailing curled yarn ribbons
    const leftRibbonCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-5.8, -2.0, 0.1),
      new THREE.Vector3(-5.2, -1.2, 0.14),
      new THREE.Vector3(-5.7, -0.3, 0.12),
      new THREE.Vector3(-5.3, 0.5, 0.08),
    ]);
    const leftRibbonGeo = new THREE.TubeGeometry(leftRibbonCurve, 28, 0.022, 8, false);

    const rightRibbonCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(5.6, -1.9, 0.1),
      new THREE.Vector3(5.1, -1.0, 0.14),
      new THREE.Vector3(5.7, -0.1, 0.12),
      new THREE.Vector3(5.2, 0.7, 0.08),
    ]);
    const rightRibbonGeo = new THREE.TubeGeometry(rightRibbonCurve, 28, 0.022, 8, false);

    const sageMat = createSpunYarnMaterial('#7E947B', '#C7D6C4');
    const roseMat = createSpunYarnMaterial('#C78B83', '#F0CFCB');
    const creamMat = createSpunYarnMaterial('#DFCBB2', '#FAF3E9');
    const terracottaMat = createSpunYarnMaterial(undefined, '#F3BA9F');

    const woodMat = new THREE.MeshPhysicalMaterial({
      color: '#9C6B4E',
      roughness: 0.38,
      metalness: 0.05,
      clearcoat: 0.35,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#CFA469',
      metalness: 0.82,
      roughness: 0.25,
    });

    return {
      coreGeo,
      wrapGeo,
      needleShaftGeo,
      knobGeo,
      castOnLoopGeo,
      petalGeo,
      centerKnotGeo,
      leftRibbonGeo,
      rightRibbonGeo,
      sageMat,
      roseMat,
      creamMat,
      terracottaMat,
      woodMat,
      brassMat,
    };
  }, []);

  useFrame(({ clock }, delta) => {
    const root = rootRef.current;
    if (!root) return;

    // Keep side props cleanly tucked out when horizontal margin is too narrow
    const stageApproxW = Math.min(size.width - 32, 860);
    const sideMarginPx = (size.width - stageApproxW) * 0.5;
    const hasSideSpace = size.width >= minViewportWidth && sideMarginPx >= 36;
    const responsiveScale = size.width < 1200 ? 0.85 : 1;
    const targetScale = visibleRef.current && hasSideSpace ? responsiveScale : 0.001;
    scaleFactorRef.current = THREE.MathUtils.lerp(
      scaleFactorRef.current,
      targetScale,
      Math.min(1, delta * 4.5)
    );

    const visibleNow = scaleFactorRef.current > 0.02;
    root.visible = visibleNow;
    if (!visibleNow) return;

    root.scale.setScalar(scaleFactorRef.current);

    const t = clock.elapsedTime;

    // Gentle rhythmic sway on crossed knitting needles
    if (needlesTopRightRef.current) {
      needlesTopRightRef.current.rotation.z = Math.sin(t * 1.1) * 0.06;
      needlesTopRightRef.current.position.y = 1.45 + Math.sin(t * 0.85) * 0.05;
    }
    if (needlesBottomLeftRef.current) {
      needlesBottomLeftRef.current.rotation.z = -Math.sin(t * 1.0 + 1.2) * 0.055;
      needlesBottomLeftRef.current.position.y = -2.65 + Math.cos(t * 0.9) * 0.05;
    }

    // Slow pinwheel spin on crocheted flower medallions
    if (flowerLeftRef.current) {
      flowerLeftRef.current.rotation.z = t * 0.14;
    }
    if (flowerRightRef.current) {
      flowerRightRef.current.rotation.z = -t * 0.12;
    }

    // Gentle breeze undulation on loose yarn ribbons
    if (ribbonLeftRef.current) {
      ribbonLeftRef.current.rotation.y = Math.sin(t * 1.3) * 0.06;
    }
    if (ribbonRightRef.current) {
      ribbonRightRef.current.rotation.y = Math.cos(t * 1.2) * 0.06;
    }
  });

  const renderKnittingNeedlePair = (
    yarnMat: THREE.Material,
    tiltZ: number
  ) => (
    <group rotation={[0.18, 0.1, tiltZ]}>
      {/* Needle 1 */}
      <group position={[-0.25, -0.75, 0.05]} rotation={[0, 0, -0.44]}>
        <mesh
          geometry={assets.needleShaftGeo}
          material={assets.woodMat}
          castShadow
          receiveShadow
        />
        <mesh
          position={[0, 1.68, 0]}
          geometry={assets.knobGeo}
          material={assets.brassMat}
          castShadow
        />
        {/* Cast-on yarn loops threaded along the needle */}
        {[0.58, 0.72, 0.86, 1.0].map((yPos, i) => (
          <mesh
            key={i}
            position={[0, yPos, 0]}
            rotation={[Math.PI / 2, 0.2, 0]}
            geometry={assets.castOnLoopGeo}
            material={yarnMat}
            castShadow
          />
        ))}
      </group>

      {/* Needle 2 crossing over */}
      <group position={[0.28, -0.75, 0.14]} rotation={[0, 0, 0.44]}>
        <mesh
          geometry={assets.needleShaftGeo}
          material={assets.woodMat}
          castShadow
          receiveShadow
        />
        <mesh
          position={[0, 1.68, 0]}
          geometry={assets.knobGeo}
          material={assets.brassMat}
          castShadow
        />
        {[0.62, 0.76, 0.9].map((yPos, i) => (
          <mesh
            key={i}
            position={[0, yPos, 0]}
            rotation={[Math.PI / 2, -0.2, 0]}
            geometry={assets.castOnLoopGeo}
            material={yarnMat}
            castShadow
          />
        ))}
      </group>
    </group>
  );

  const renderCrochetFlower = (
    petalMat: THREE.Material,
    centerMat: THREE.Material
  ) => (
    <group>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const angle = (i / 6) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * 0.16, Math.sin(angle) * 0.16, 0.04]}
            rotation={[0.15, 0, angle]}
            geometry={assets.petalGeo}
            material={petalMat}
            castShadow
            receiveShadow
          />
        );
      })}
      <mesh
        position={[0, 0, 0.08]}
        geometry={assets.centerKnotGeo}
        material={centerMat}
        castShadow
      />
    </group>
  );

  return (
    <group ref={rootRef} visible={false}>
      {/* Multi-color 3D yarn balls framing the outer linen margins */}
      <YarnOrb
        position={[-6.05, -1.75, 0.45]}
        scale={0.86}
        material={assets.sageMat}
        coreGeo={assets.coreGeo}
        wrapGeo={assets.wrapGeo}
        speed={0.85}
        phase={0.2}
      />
      <YarnOrb
        position={[-5.75, 1.45, 0.36]}
        scale={0.72}
        material={assets.roseMat}
        coreGeo={assets.coreGeo}
        wrapGeo={assets.wrapGeo}
        speed={0.7}
        phase={1.8}
      />
      <YarnOrb
        position={[5.85, -2.15, 0.42]}
        scale={0.84}
        material={assets.creamMat}
        coreGeo={assets.coreGeo}
        wrapGeo={assets.wrapGeo}
        speed={0.9}
        phase={3.1}
      />
      <YarnOrb
        position={[6.45, -1.15, 0.46]}
        scale={0.78}
        material={assets.terracottaMat}
        coreGeo={assets.coreGeo}
        wrapGeo={assets.wrapGeo}
        speed={0.75}
        phase={4.4}
      />

      {/* Crossed wooden knitting needles with cast-on loops */}
      <group ref={needlesTopRightRef} position={[5.95, 1.45, 0.25]} scale={0.78}>
        {renderKnittingNeedlePair(assets.roseMat, -0.18)}
      </group>
      <group ref={needlesBottomLeftRef} position={[-5.45, -2.65, 0.22]} scale={0.72}>
        {renderKnittingNeedlePair(assets.sageMat, 0.22)}
      </group>

      {/* Gently rotating 3D crocheted flower medallions */}
      <group ref={flowerLeftRef} position={[-6.35, -0.15, 0.08]} scale={0.9}>
        {renderCrochetFlower(assets.roseMat, assets.terracottaMat)}
      </group>
      <group ref={flowerRightRef} position={[6.35, 0.15, 0.08]} scale={0.88}>
        {renderCrochetFlower(assets.sageMat, assets.creamMat)}
      </group>

      {/* Softly swaying loose yarn ribbons */}
      <mesh
        ref={ribbonLeftRef}
        geometry={assets.leftRibbonGeo}
        material={assets.sageMat}
        castShadow
      />
      <mesh
        ref={ribbonRightRef}
        geometry={assets.rightRibbonGeo}
        material={assets.roseMat}
        castShadow
      />
    </group>
  );
};
