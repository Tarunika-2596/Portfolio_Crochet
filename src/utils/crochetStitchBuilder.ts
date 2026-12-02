import * as THREE from 'three';
import { EMBROIDERY_LETTERS } from '../data/embroideryPaths';

export interface CrochetStitchData {
  index: number;
  letterId: string;
  strokeId: string;
  isDot: boolean;
  startPos: [number, number, number];
  endPos: [number, number, number];
  midPos: [number, number, number];
  angleZ: number;
  lengthRatio: number;
  isJumpFromPrev: boolean;
  sameLetterAsPrev: boolean;
}

/**
 * Converts SVG viewBox (0..1080, 0..190) coordinates into centered 3D world space
 * where the fabric plane sits at z = 0 and +Y points upward.
 */
export function svgToWorld(svgX: number, svgY: number): [number, number] {
  const wx = (svgX - 528) * 0.01;
  const wy = (96 - svgY) * 0.01;
  return [wx, wy];
}

const CANONICAL_STITCH_LEN = 0.155;

/**
 * Samples every letter stroke from EMBROIDERY_LETTERS into discrete, evenly spaced
 * 3D crochet chain stitches so the hook visibly crochets link-by-link.
 */
export function buildCrochetStitches(): CrochetStitchData[] {
  if (typeof document === 'undefined') return [];

  const svgNs = 'http://www.w3.org/2000/svg';
  const tempPath = document.createElementNS(svgNs, 'path');

  const stitches: CrochetStitchData[] = [];
  let prevEnd: [number, number] | null = null;
  let prevLetterId = '';

  for (const letter of EMBROIDERY_LETTERS) {
    const isDot = letter.character === '.';

    for (const stroke of letter.strokes) {
      tempPath.setAttribute('d', stroke.d);
      const totalSvgLen = tempPath.getTotalLength();
      const totalWorldLen = totalSvgLen * 0.01;

      if (isDot) {
        const pt = tempPath.getPointAtLength(0);
        const [wx, wy] = svgToWorld(pt.x, pt.y + 4);
        const dist = prevEnd
          ? Math.hypot(wx - prevEnd[0], wy - prevEnd[1])
          : 0;

        stitches.push({
          index: stitches.length,
          letterId: letter.id,
          strokeId: stroke.id,
          isDot: true,
          startPos: [wx, wy, 0],
          endPos: [wx, wy, 0],
          midPos: [wx, wy, 0],
          angleZ: 0,
          lengthRatio: 1,
          isJumpFromPrev: dist > 0.05,
          sameLetterAsPrev: prevLetterId === letter.id,
        });
        prevEnd = [wx, wy];
        prevLetterId = letter.id;
        continue;
      }

      const count = Math.max(2, Math.round(totalWorldLen / CANONICAL_STITCH_LEN));
      const stepSvg = totalSvgLen / count;

      for (let i = 0; i < count; i++) {
        const p0 = tempPath.getPointAtLength(i * stepSvg);
        const p1 = tempPath.getPointAtLength(Math.min(totalSvgLen, (i + 1) * stepSvg));

        const [sx, sy] = svgToWorld(p0.x, p0.y);
        const [ex, ey] = svgToWorld(p1.x, p1.y);
        const mx = (sx + ex) * 0.5;
        const my = (sy + ey) * 0.5;

        const dx = ex - sx;
        const dy = ey - sy;
        const segLen = Math.hypot(dx, dy);
        // Local stitch geometry extends along +Y, so rotate by angle - PI/2
        const angleZ = Math.atan2(dy, dx) - Math.PI / 2;

        const jumpDist = prevEnd
          ? Math.hypot(sx - prevEnd[0], sy - prevEnd[1])
          : 0;

        stitches.push({
          index: stitches.length,
          letterId: letter.id,
          strokeId: stroke.id,
          isDot: false,
          startPos: [sx, sy, 0],
          endPos: [ex, ey, 0],
          midPos: [mx, my, 0],
          angleZ,
          lengthRatio: Math.max(0.65, segLen / CANONICAL_STITCH_LEN),
          isJumpFromPrev: i === 0 && jumpDist > 0.045,
          sameLetterAsPrev: prevLetterId === letter.id,
        });

        prevEnd = [ex, ey];
        prevLetterId = letter.id;
      }
    }
  }

  return stitches;
}

/**
 * Merges multiple indexed BufferGeometries sharing position, normal, and uv attributes.
 */
function mergeGeometries(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  let totalVerts = 0;
  let totalIndices = 0;

  for (const g of geos) {
    totalVerts += g.getAttribute('position').count;
    totalIndices += g.index ? g.index.count : 0;
  }

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const indices = new Uint32Array(totalIndices);

  let vertOffset = 0;
  let idxOffset = 0;

  for (const g of geos) {
    const pos = g.getAttribute('position') as THREE.BufferAttribute;
    const norm = g.getAttribute('normal') as THREE.BufferAttribute;
    const uv = g.getAttribute('uv') as THREE.BufferAttribute;

    positions.set(pos.array as Float32Array, vertOffset * 3);
    normals.set(norm.array as Float32Array, vertOffset * 3);
    uvs.set(uv.array as Float32Array, vertOffset * 2);

    if (g.index) {
      const idxArr = g.index.array;
      for (let i = 0; i < idxArr.length; i++) {
        indices[idxOffset + i] = idxArr[i] + vertOffset;
      }
      idxOffset += idxArr.length;
    }

    vertOffset += pos.count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  merged.setIndex(new THREE.BufferAttribute(indices, 1));
  merged.computeBoundingSphere();
  return merged;
}

/**
 * Creates a sculpted 3D interlocking V-braid crochet chain stitch unit
 * extending from y = 0 to y = CANONICAL_STITCH_LEN along +Y, lifted in +Z.
 */
export function createChainStitchGeometry(): THREE.BufferGeometry {
  const L = CANONICAL_STITCH_LEN;
  const W = 0.05;
  const r = 0.025;

  // Left V-braid lobe
  const leftCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.009, -0.015, 0.018),
    new THREE.Vector3(-W * 0.96, L * 0.34, 0.054),
    new THREE.Vector3(-W * 0.62, L * 0.82, 0.038),
    new THREE.Vector3(0.0, L * 1.07, 0.016),
  ]);

  // Right V-braid lobe
  const rightCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.009, -0.015, 0.018),
    new THREE.Vector3(W * 0.96, L * 0.34, 0.054),
    new THREE.Vector3(W * 0.62, L * 0.82, 0.038),
    new THREE.Vector3(0.0, L * 1.07, 0.016),
  ]);

  // Base cinch collar wrapping the throat of the link
  const collarCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-W * 0.6, L * 0.05, 0.018),
    new THREE.Vector3(0.0, L * 0.15, 0.048),
    new THREE.Vector3(W * 0.6, L * 0.05, 0.018),
  ]);

  const leftTube = new THREE.TubeGeometry(leftCurve, 12, r, 7, false);
  const rightTube = new THREE.TubeGeometry(rightCurve, 12, r, 7, false);
  const collarTube = new THREE.TubeGeometry(collarCurve, 8, r * 0.85, 6, false);

  return mergeGeometries([leftTube, rightTube, collarTube]);
}

/**
 * Creates a plump coiled 3D crochet puff/French-knot cluster for the final period.
 */
export function createPuffKnotGeometry(): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  const turns = 2.1;
  const steps = 26;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * Math.PI * 2 * turns;
    const rad = 0.012 + (1 - t) * 0.042;
    const z = 0.022 + Math.sin(t * Math.PI) * 0.045;
    pts.push(new THREE.Vector3(Math.cos(angle) * rad, Math.sin(angle) * rad, z));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, 28, 0.024, 8, false);
}
