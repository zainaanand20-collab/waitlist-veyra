import * as THREE from "three";

export interface SilkDrapeOptions {
  /** Longitudinal spline samples (higher = silkier curvature) */
  lengthSegments?: number;
  /** Perimeter cross-section samples (closed thick rounded sheet!) */
  radialSegments?: number;
  /** Half-width across the sheet along u in [0..1] */
  widthFn: (u: number) => number;
  /** Half-thickness (blown-glass rounded meniscus edge thickness) along u */
  thicknessFn: (u: number) => number;
  /** Twist angle (radians) along length u */
  twistFn?: (u: number) => number;
  /** Graceful dish/arch camber depth across width v in [-1..1] */
  camberFn?: (u: number) => number;
  /** Secondary graceful S-fold wave across width v */
  foldFn?: (u: number, xNorm: number) => number;
  /** Optional stabilized up hint */
  upHint?: THREE.Vector3;
}

/**
 * VEYRA V4 — Continuous Sculpted Silk & Blown-Glass Sheet Geometry
 * Builds a watertight, closed, cambered ribbon sheet with plump rounded meniscus rims
 * (zero flat paper edges, zero polygonal kinks, zero detached joints!).
 *
 * UV convention:
 * - uv.x = u in [0..1] longitudinally (0 = upper entry, 1 = apex convergence tip)
 * - uv.y = xNorm mapped cleanly to [0..1] across sheet width (enables crisp longitudinal
 *          anisotropic brushed-satin grain stretching along the drape!).
 */
export function buildSilkDrapeGeometry(
  curve: THREE.CatmullRomCurve3,
  opts: SilkDrapeOptions
): THREE.BufferGeometry {
  const segL = opts.lengthSegments ?? 128;
  const segR = opts.radialSegments ?? 32;
  const twistFn = opts.twistFn ?? (() => 0);
  const camberFn = opts.camberFn ?? (() => 0);
  const foldFn = opts.foldFn ?? (() => 0);
  const upHint = (opts.upHint ?? new THREE.Vector3(0, 0, 1)).clone().normalize();

  const positions: number[] = [];
  const uvs: number[] = [];
  const edgeFactors: number[] = [];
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
    const t = opts.thicknessFn(u);
    const cam = camberFn(u);

    for (let j = 0; j <= segR; j++) {
      const s = j / segR;
      const theta = s * Math.PI * 2;
      const ct = Math.cos(theta);
      const st = Math.sin(theta);

      // Rounded broad sheet cross-section: wide flat-to-cambered face, plump glass meniscus rim!
      const lx = Math.sign(ct) * Math.pow(Math.abs(ct), 0.88) * w;
      const thicknessProfile = Math.sign(st) * Math.pow(Math.abs(st), 0.56) * t;
      // Smooth transverse arch + sculptural fold ripple
      const archZ = (1 - ct * ct) * cam + foldFn(u, ct);
      const ly = thicknessProfile + archZ;

      const rx = lx * cosT - ly * sinT;
      const ry = lx * sinT + ly * cosT;

      vLocal
        .copy(pt)
        .addScaledVector(side, rx)
        .addScaledVector(norm, ry);

      positions.push(vLocal.x, vLocal.y, vLocal.z);
      // Width UV smoothly spans [0..1] across sheet face (no seam spike in grain!)
      uvs.push(u, ct * 0.5 + 0.5);
      // 1 near meniscus edges, 0 across broad interior sheet (used for blown-glass lip thickness!)
      edgeFactors.push(Math.pow(Math.abs(ct), 2.2));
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
  geo.setAttribute("aEdge", new THREE.Float32BufferAttribute(edgeFactors, 1));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
