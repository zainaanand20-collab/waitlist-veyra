import * as THREE from "three";

/**
 * VEYRA V2 — LG-05 Liquid Gold & Environmental Stream Shader
 * Upgrades V1 pathShader with:
 * - Soft tapered entry/exit alpha so streams weld seamlessly into the V emblem
 * - Flowing metallic champagne-gold highlight riding spline length
 * - View-space Fresnel rim roundness
 * - Strictly clamped luminance (eliminates jagged mobile bloom dots)
 */
export function createLiquidGoldMaterial(options: {
  coreColor: string;
  rimColor: string;
  opacity?: number;
  tipIntensity?: number;
  pulseSpeed?: number;
}) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,
    uniforms: {
      uTime: { value: 0 },
      uDrawProgress: { value: 1 },
      uOpacity: { value: options.opacity ?? 1 },
      uTipIntensity: { value: options.tipIntensity ?? 0.95 },
      uColorCore: { value: new THREE.Color(options.coreColor) },
      uColorRim: { value: new THREE.Color(options.rimColor) },
      uPulseSpeed: { value: options.pulseSpeed ?? 0.26 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;

      void main() {
        vUv = uv;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPosition.xyz);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uDrawProgress;
      uniform float uOpacity;
      uniform float uTipIntensity;
      uniform vec3 uColorCore;
      uniform vec3 uColorRim;
      uniform float uPulseSpeed;

      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;

      void main() {
        float drawMask = 1.0 - smoothstep(uDrawProgress - 0.06, uDrawProgress + 0.008, vUv.x);
        if (drawMask <= 0.003 || uOpacity <= 0.003) discard;

        // Soft sculptured entry & vertex feather (never abruptly cut!)
        float tailFade = smoothstep(0.0, 0.16, vUv.x);
        float headWeld = 1.0 - smoothstep(0.91, 1.0, vUv.x) * 0.45;

        // View-dependent metallic Fresnel roundness
        float ndotv = clamp(abs(dot(normalize(vNormalView), normalize(vViewDir))), 0.0, 1.0);
        float fresnel = pow(1.0 - ndotv, 2.0);

        // Two overlapping slow travelling liquid-gold reflections
        float p1 = fract(uTime * uPulseSpeed);
        float p2 = fract(uTime * uPulseSpeed * 0.62 + 0.47);
        float shimmer = exp(-pow(vUv.x - p1, 2.0) * 52.0) * 0.42
                      + exp(-pow(vUv.x - p2, 2.0) * 38.0) * 0.24;

        // Subtle satin tip luminance while drawing (clamped to prevent aliasing)
        float tipDist = abs(vUv.x - (uDrawProgress - 0.02));
        float tipActive = smoothstep(0.02, 0.15, uDrawProgress) * (1.0 - smoothstep(0.9, 1.0, uDrawProgress));
        float tipGlow = exp(-tipDist * tipDist * 260.0) * tipActive * uTipIntensity;

        vec3 base = mix(uColorCore, uColorRim, clamp(fresnel * 0.65 + shimmer * 0.7, 0.0, 1.0));
        vec3 col = base * (0.88 + fresnel * 0.36 + shimmer) + uColorRim * tipGlow * 0.65;
        col = min(col, vec3(1.22)); // Soft HDR cap

        float edgeAA = smoothstep(0.0, 0.18, ndotv);
        float alpha = drawMask * tailFade * headWeld * (0.55 + 0.45 * edgeAA) * uOpacity;
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
      }
    `,
  });
}
