import * as THREE from "three";

export interface TaperedRibbonOptions {
  /** Number of longitudinal spline samples */
  lengthSegments?: number;
  /** Cross-section perimeter segments (smooth sculpted lens-bevel profile) */
  radialSegments?: number;
  /** Half-width function along normalized u in [0..1] */
  widthFn: (u: number) => number;
  /** Half-thickness function along normalized u in [0..1] */
  thicknessFn: (u: number) => number;
  /** Helical twist angle (radians) along u in [0..1] */
  twistFn?: (u: number) => number;
  /** Optional subtle organic longitudinal ripple */
  breatheAmp?: number;
  /** Optional explicit up hint vector so frame never flips wildly */
  upHint?: THREE.Vector3;
}

/**
 * Generates an organic, volumetric, chamfered-lens cross-section ribbon
 * swept cleanly along a 3D Catmull-Rom curve.
 * Unlike plain TubeGeometry or flat extruded strips, every station has:
 * - Sculpted lenticular/chamfered diamond cross-section (crisp ridge crest catching gold speculars!)
 * - Smooth width & thickness tapering (welding straight into V emblem bevel width!)
 * - Controlled helical twist giving authentic liquid-metal surface continuity
 */
export function buildTaperedRibbonGeometry(
  curve: THREE.CatmullRomCurve3,
  opts: TaperedRibbonOptions
): THREE.BufferGeometry {
  const segL = opts.lengthSegments ?? 112;
  const segR = opts.radialSegments ?? 16;
  const twistFn = opts.twistFn ?? (() => 0);
  const upHint = (opts.upHint ?? new THREE.Vector3(0, 0, 1)).clone().normalize();

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const pt = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const side = new THREE.Vector3();
  const norm = new THREE.Vector3();
  const prevSide = new THREE.Vector3();
  const vLocal = new THREE.Vector3();

  for (let i = 0; i <= segL; i++) {
    const u = i / segL;
    curve.getPointAt(u, pt);
    curve.getTangentAt(u, tan).normalize();

    // Parallel-transport frame stabilized with upHint so ribbon never kinks
    if (i === 0) {
      side.crossVectors(tan, upHint);
      if (side.lengthSq() < 1e-4) {
        side.crossVectors(tan, new THREE.Vector3(0, 1, 0));
      }
      side.normalize();
      prevSide.copy(side);
    } else {
      side.copy(prevSide).addScaledVector(tan, -prevSide.dot(tan));
      if (side.lengthSq() < 1e-5) {
        side.crossVectors(tan, upHint);
      }
      side.normalize();
      prevSide.copy(side);
    }
    norm.crossVectors(side, tan).normalize();

    const tw = twistFn(u);
    const cosT = Math.cos(tw);
    const sinT = Math.sin(tw);
    const w = opts.widthFn(u);
    const h = opts.thicknessFn(u);

    for (let j = 0; j <= segR; j++) {
      const v = j / segR;
      const theta = v * Math.PI * 2;
      // Sculpted rounded-lenticular blade cross-section (squircle p=0.78 -> crisp ridge + plump core!)
      const ca = Math.cos(theta);
      const sa = Math.sin(theta);
      const lx = Math.sign(ca) * Math.pow(Math.abs(ca), 0.78) * w;
      const ly = Math.sign(sa) * Math.pow(Math.abs(sa), 1.12) * h;

      // Apply twist in local cross-section frame
      const rx = lx * cosT - ly * sinT;
      const ry = lx * sinT + ly * cosT;

      vLocal
        .copy(pt)
        .addScaledVector(side, rx)
        .addScaledVector(norm, ry);

      positions.push(vLocal.x, vLocal.y, vLocal.z);
      uvs.push(u, v);
    }
  }

  const ring = segR + 1;
  for (let i = 0; i < segL; i++) {
    for (let j = 0; j < segR; j++) {
      const a = i * ring + j;
      const b = (i + 1) * ring + j;
      const c = (i + 1) * ring + (j + 1);
      const d = i * ring + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
