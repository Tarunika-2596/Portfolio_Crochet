import * as THREE from 'three';

export interface YarnTextureSet {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

let cachedTextures: YarnTextureSet | null = null;

/**
 * Generates seamless procedural textures simulating 3-ply twisted terracotta
 * cotton/wool crochet yarn with subtle fiber striations.
 */
export function getYarnTextures(): YarnTextureSet {
  if (cachedTextures) return cachedTextures;

  const width = 256;
  const height = 256;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rCtx = roughCanvas.getContext('2d')!;

  const cImg = cCtx.createImageData(width, height);
  const bImg = bCtx.createImageData(width, height);
  const rImg = rCtx.createImageData(width, height);

  // Deterministic pseudo-random grain for subtle natural wool/cotton fuzz
  const hash = (x: number, y: number) => {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const v = y / height;

      // Helical 3-ply twist pattern along tube U and circumference V
      const twistPhase = (u * 5.0 + v * 3.0) * Math.PI * 2;
      const plyWave = 0.5 + 0.5 * Math.sin(twistPhase);
      const fineStriation = 0.5 + 0.5 * Math.sin((u * 18.0 + v * 11.0) * Math.PI * 2);
      const fiberNoise = hash(x, y);

      // Base terracotta palette (#913B27 -> #C9694F)
      const shade = 0.62 + 0.28 * plyWave + 0.08 * fineStriation + (fiberNoise - 0.5) * 0.1;
      const r = Math.min(255, Math.max(0, Math.round(182 * shade + 14)));
      const g = Math.min(255, Math.max(0, Math.round(84 * shade + 8)));
      const b = Math.min(255, Math.max(0, Math.round(60 * shade + 6)));

      const idx = (y * width + x) * 4;
      cImg.data[idx] = r;
      cImg.data[idx + 1] = g;
      cImg.data[idx + 2] = b;
      cImg.data[idx + 3] = 255;

      // Bump height: deep grooves between plies + soft micro-fibers
      const bumpVal = Math.min(
        255,
        Math.max(0, Math.round(70 + 145 * Math.pow(plyWave, 0.75) + 25 * fineStriation + (fiberNoise - 0.5) * 28))
      );
      bImg.data[idx] = bumpVal;
      bImg.data[idx + 1] = bumpVal;
      bImg.data[idx + 2] = bumpVal;
      bImg.data[idx + 3] = 255;

      // Matte cotton/wool roughness (higher in grooves, slightly softer on ply crests)
      const roughVal = Math.min(
        255,
        Math.max(185, Math.round(242 - 34 * plyWave + (fiberNoise - 0.5) * 18))
      );
      rImg.data[idx] = roughVal;
      rImg.data[idx + 1] = roughVal;
      rImg.data[idx + 2] = roughVal;
      rImg.data[idx + 3] = 255;
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const setup = (canvas: HTMLCanvasElement, repeatU: number, isColor = false) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatU, 1);
    if (isColor) {
      tex.colorSpace = THREE.SRGBColorSpace;
    }
    tex.needsUpdate = true;
    return tex;
  };

  cachedTextures = {
    colorMap: setup(colorCanvas, 2, true),
    bumpMap: setup(bumpCanvas, 2, false),
    roughnessMap: setup(roughCanvas, 2, false),
  };

  return cachedTextures;
}

/**
 * Creates a physical spun-yarn material in any palette color while reusing the
 * procedural helical ply bump and roughness maps.
 */
export function createSpunYarnMaterial(
  colorHex?: string,
  sheenHex = '#F5DFCE'
): THREE.MeshPhysicalMaterial {
  const textures = getYarnTextures();
  return new THREE.MeshPhysicalMaterial({
    map: colorHex ? undefined : textures.colorMap,
    color: colorHex ? new THREE.Color(colorHex) : new THREE.Color('#FFFFFF'),
    bumpMap: textures.bumpMap,
    bumpScale: 0.026,
    roughnessMap: textures.roughnessMap,
    roughness: 0.88,
    metalness: 0.0,
    sheen: 0.86,
    sheenRoughness: 0.72,
    sheenColor: new THREE.Color(sheenHex),
  });
}

/**
 * Allocates a reusable tubular BufferGeometry for per-frame curve updates
 * without allocating memory inside the render loop.
 */
export function createDynamicTubeGeometry(
  tubularSegments: number,
  radialSegments: number
): THREE.BufferGeometry {
  const vertexCount = (tubularSegments + 1) * (radialSegments + 1);
  const positions = new Float32Array(vertexCount * 3);
  const normals = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);
  const indices: number[] = [];

  for (let i = 0; i <= tubularSegments; i++) {
    for (let j = 0; j <= radialSegments; j++) {
      const uvIdx = (i * (radialSegments + 1) + j) * 2;
      uvs[uvIdx] = i / tubularSegments;
      uvs[uvIdx + 1] = j / radialSegments;
    }
  }

  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * (radialSegments + 1) + j;
      const b = (i + 1) * (radialSegments + 1) + j;
      const c = (i + 1) * (radialSegments + 1) + (j + 1);
      const d = i * (radialSegments + 1) + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  return geometry;
}

const _pt = new THREE.Vector3();
const _tan = new THREE.Vector3();
const _norm = new THREE.Vector3();
const _binorm = new THREE.Vector3();
const _upHint = new THREE.Vector3(0, 0, 1);
const _altHint = new THREE.Vector3(0, 1, 0);

/**
 * Updates a pre-allocated tubular BufferGeometry along a 3D curve in-place.
 */
export function updateDynamicTubeGeometry(
  geometry: THREE.BufferGeometry,
  curve: THREE.Curve<THREE.Vector3>,
  tubularSegments: number,
  radialSegments: number,
  radius: number
): void {
  const posAttr = geometry.getAttribute('position') as THREE.BufferAttribute;
  const normAttr = geometry.getAttribute('normal') as THREE.BufferAttribute;

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    curve.getPoint(t, _pt);
    curve.getTangent(t, _tan);
    if (_tan.lengthSq() < 1e-8) {
      _tan.set(1, 0, 0);
    } else {
      _tan.normalize();
    }

    const hint = Math.abs(_tan.dot(_upHint)) > 0.92 ? _altHint : _upHint;
    _binorm.crossVectors(_tan, hint).normalize();
    _norm.crossVectors(_binorm, _tan).normalize();

    // Subtle taper at very tips
    const r = radius;
    for (let j = 0; j <= radialSegments; j++) {
      const theta = (j / radialSegments) * Math.PI * 2;
      const sin = Math.sin(theta);
      const cos = -Math.cos(theta);

      const nx = cos * _norm.x + sin * _binorm.x;
      const ny = cos * _norm.y + sin * _binorm.y;
      const nz = cos * _norm.z + sin * _binorm.z;

      const idx = i * (radialSegments + 1) + j;
      normAttr.setXYZ(idx, nx, ny, nz);
      posAttr.setXYZ(idx, _pt.x + r * nx, _pt.y + r * ny, _pt.z + r * nz);
    }
  }

  posAttr.needsUpdate = true;
  normAttr.needsUpdate = true;
  geometry.computeBoundingSphere();
}
