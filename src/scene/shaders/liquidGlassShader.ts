import * as THREE from "three";

/**
 * VEYRA V2 — LG-01 True WebGL Optical Refraction Lens Shader
 * Renders a convex rounded-SDF lens sampling an offscreen scene render target (`uBgTex`):
 * - Analytical rounded-box SDF heightfield & surface normal
 * - Refracted background lookup + gentle convex magnification (1.045×)
 * - Subtle edge-only RGB chromatic dispersion (zero rainbow soup!)
 * - Warm champagne-gold & ivory Fresnel rim + soft internal teal scattering
 * - Pointer velocity-responsive squircle breathing
 */
export function createOpticalLensMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uBgTex: { value: null as THREE.Texture | null },
      uHasBgTex: { value: 0.0 },
      uResolution: { value: new THREE.Vector2(1440, 900) },
      uTime: { value: 0 },
      uOpacity: { value: 0.0 },
      uSquish: { value: new THREE.Vector2(0, 0) },
      uIorOffset: { value: 0.048 },
      uChromatic: { value: 0.008 },
      uGoldRim: { value: new THREE.Color("#EBE0A0") },
      uIvoryRim: { value: new THREE.Color("#F4EFE3") },
      uTealScatter: { value: new THREE.Color("#1F4A5A") },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec4 vScreenPos;
      void main() {
        vUv = uv;
        vec4 clipPos = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        vScreenPos = clipPos;
        gl_Position = clipPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uBgTex;
      uniform float uHasBgTex;
      uniform vec2 uResolution;
      uniform float uTime;
      uniform float uOpacity;
      uniform vec2 uSquish;
      uniform float uIorOffset;
      uniform float uChromatic;
      uniform vec3 uGoldRim;
      uniform vec3 uIvoryRim;
      uniform vec3 uTealScatter;

      varying vec2 vUv;
      varying vec4 vScreenPos;

      float sdRoundedBox(vec2 p, vec2 b, float r) {
        vec2 q = abs(p) - b + r;
        return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
      }

      void main() {
        if (uOpacity <= 0.004) discard;

        // Centered local lens coordinates [-1..1] with velocity-aware subtle stretch
        vec2 p = (vUv - 0.5) * 2.0;
        p.x *= 1.0 - abs(uSquish.x) * 0.06;
        p.y *= 1.0 - abs(uSquish.y) * 0.06;

        // Gentle rounded optical medallion / droplet shape
        float d = sdRoundedBox(p, vec2(0.84, 0.84), 0.62);
        if (d > 0.015) discard;

        float mask = 1.0 - smoothstep(-0.02, 0.015, d);

        // Convex dome thickness & bezel gradient (bevel steep near d=0, calm dome interior)
        float depth = clamp(-d / 0.84, 0.0, 1.0);
        float dome = sqrt(max(0.0, 1.0 - pow(1.0 - depth, 2.6)));
        float bezel = pow(1.0 - depth, 2.4);

        // Analytic SDF gradient -> curved normal
        float eps = 0.015;
        vec2 grad = vec2(
          sdRoundedBox(p + vec2(eps, 0.0), vec2(0.84, 0.84), 0.62) - sdRoundedBox(p - vec2(eps, 0.0), vec2(0.84, 0.84), 0.62),
          sdRoundedBox(p + vec2(0.0, eps), vec2(0.84, 0.84), 0.62) - sdRoundedBox(p - vec2(0.0, eps), vec2(0.84, 0.84), 0.62)
        );
        vec2 n2 = normalize(grad + 1e-5);
        vec3 N = normalize(vec3(n2 * bezel * 0.92, 0.42 + dome * 0.58));

        // Screen-space UV of underlying background render target
        vec2 screenUv = (vScreenPos.xy / max(vScreenPos.w, 1e-4)) * 0.5 + 0.5;
        vec2 lensCenterOffset = p * 0.016 * dome; // subtle convex magnification
        vec2 refractShift = -n2 * (bezel * uIorOffset);

        vec3 refracted;
        if (uHasBgTex > 0.5) {
          float ca = bezel * uChromatic;
          float r = texture2D(uBgTex, clamp(screenUv + refractShift * (1.0 + ca * 14.0) - lensCenterOffset, 0.002, 0.998)).r;
          float g = texture2D(uBgTex, clamp(screenUv + refractShift - lensCenterOffset, 0.002, 0.998)).g;
          float b = texture2D(uBgTex, clamp(screenUv + refractShift * (1.0 - ca * 14.0) - lensCenterOffset, 0.002, 0.998)).b;
          refracted = vec3(r, g, b);
        } else {
          // Analytical optical fallback (Medium tier — skips extra FBO pass)
          refracted = mix(uTealScatter * 0.55, uTealScatter * 1.15, dome * 0.6 + 0.25);
        }

        // Physical Fresnel rim sheen + grazing specular glints
        float ndotv = clamp(N.z, 0.0, 1.0);
        float fresnel = pow(1.0 - ndotv, 3.2);
        vec3 lightDir = normalize(vec3(-0.55, 0.72, 0.45));
        float spec = pow(max(0.0, dot(reflect(-lightDir, N), vec3(0.0, 0.0, 1.0))), 28.0);
        float subtleSweep = sin(p.x * 2.2 + p.y * 1.6 + uTime * 0.65) * 0.5 + 0.5;

        vec3 scatter = uTealScatter * (0.14 + bezel * 0.22);
        vec3 rim = mix(uIvoryRim, uGoldRim, 0.35 + subtleSweep * 0.35) * (fresnel * 0.78 + spec * 0.55);

        // Crisp hairline optical rim edge
        float edgeRing = exp(-pow(d + 0.025, 2.0) * 1400.0);
        vec3 col = refracted * (uHasBgTex > 0.5 ? 1.06 : 0.85) + scatter + rim + uGoldRim * edgeRing * 0.42;

        float alpha = mask * uOpacity * (uHasBgTex > 0.5 ? 0.92 : 0.46 + fresnel * 0.42 + edgeRing * 0.35);
        gl_FragColor = vec4(min(col, vec3(1.22)), clamp(alpha, 0.0, 0.96));
      }
    `,
  });
}
