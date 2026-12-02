import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const PARTICLE_COUNT = 55;

/**
 * Soft sunlit dust and cotton fiber motes drifting gently through the warm
 * daylight over the woven fabric for cinematic depth.
 */
export const FloatingFibers3D: React.FC = () => {
  const pointsRef = useRef<THREE.Points | null>(null);

  const { geometry, material, velocities } = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const vel = new Float32Array(PARTICLE_COUNT * 3);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
      positions[i * 3 + 2] = 0.2 + Math.random() * 2.2;

      vel[i * 3] = (Math.random() - 0.5) * 0.14;
      vel[i * 3 + 1] = 0.04 + Math.random() * 0.1;
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.06;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Soft radial warm glow sprite
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255, 245, 232, 0.95)');
    grad.addColorStop(0.45, 'rgba(229, 178, 146, 0.45)');
    grad.addColorStop(1, 'rgba(229, 178, 146, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);

    const sprite = new THREE.CanvasTexture(canvas);
    const mat = new THREE.PointsMaterial({
      map: sprite,
      size: 0.11,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    return { geometry: geo, material: mat, velocities: vel };
  }, []);

  useFrame(({ clock }, delta) => {
    const pts = pointsRef.current;
    if (!pts) return;
    const pos = pts.geometry.getAttribute('position') as THREE.BufferAttribute;
    const t = clock.elapsedTime;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      let x = pos.getX(i) + velocities[i * 3] * delta + Math.sin(t * 0.7 + i) * 0.0012;
      let y = pos.getY(i) + velocities[i * 3 + 1] * delta;
      let z = pos.getZ(i) + velocities[i * 3 + 2] * delta;

      if (y > 3.4) y = -3.2;
      if (x > 7.2) x = -7.2;
      if (x < -7.2) x = 7.2;
      if (z > 2.6 || z < 0.15) velocities[i * 3 + 2] *= -1;

      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true;
  });

  return <points ref={pointsRef} geometry={geometry} material={material} />;
};
