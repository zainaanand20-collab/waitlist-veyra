import * as THREE from "three";

/**
 * VEYRA V3 — Sculpted Anisotropic Liquid Gold Material Shader
 * Calibrated for beveled lenticular ribbons (`taperedRibbon.ts`):
 * - Deep bronze-gold core shadows (cool sapphire ambient bounce, ZERO olive!)
 * - Crisp longitudinal metallic ridge glint mimicking brushed studio gold
 * - Smooth tapered draw-in & weld feathering into the solid VEYRA V emblem
 */
export function createLiquidGoldMaterial(options: {
  coreColor: string;
  rimColor: string;
  shadowColor?: string;
  opacity?: number;
  tipIntensity?: number;
  pulseSpeed?: number;
  fadeMode?: "tail-start" | "tail-end" | "both";
}) {
  const fadeModeNum =
    options.fadeMode === "tail-end" ? 1 : options.fadeMode === "both" ? 2 : 0;
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    side: THREE.FrontSide,
    blending: THREE.NormalBlending,
    uniforms: {
      uTime: { value: 0 },
      uDrawProgress: { value: 1 },
      uOpacity: { value: options.opacity ?? 1 },
      uTipIntensity: { value: options.tipIntensity ?? 0.65 },
      uFadeMode: { value: fadeModeNum },
      uColorCore: { value: new THREE.Color(options.coreColor) },
      uColorRim: { value: new THREE.Color(options.rimColor) },
      uColorShadow: { value: new THREE.Color(options.shadowColor ?? "#544123") },
      uCoolBounce: { value: new THREE.Color("#2D6B82") },
      uPulseSpeed: { value: options.pulseSpeed ?? 0.16 },
      uPointer: { value: new THREE.Vector2(0, 0) },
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
      uniform float uFadeMode;
      uniform vec3 uColorCore;
      uniform vec3 uColorRim;
      uniform vec3 uColorShadow;
      uniform vec3 uCoolBounce;
      uniform float uPulseSpeed;
      uniform vec2 uPointer;

      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;

      void main() {
        float drawMask = 1.0 - smoothstep(uDrawProgress - 0.08, uDrawProgress + 0.01, vUv.x);
        if (drawMask <= 0.004 || uOpacity <= 0.004) discard;

        // Solid metallic weld at V join, graceful feather into ink at outer tip(s)
        float fadeStart = smoothstep(0.0, 0.18, vUv.x);
        float fadeEnd = smoothstep(1.0, 0.78, vUv.x);
        float tailFade = uFadeMode < 0.5 ? fadeStart : (uFadeMode < 1.5 ? fadeEnd : (fadeStart * fadeEnd));
        float tipDist = abs(vUv.x - (uDrawProgress - 0.025));
        float tipActive = smoothstep(0.02, 0.14, uDrawProgress) * (1.0 - smoothstep(0.90, 1.0, uDrawProgress));
        float tipGlow = exp(-tipDist * tipDist * 220.0) * tipActive * uTipIntensity;

        vec3 N = normalize(vNormalView);
        vec3 V = normalize(vViewDir);
        float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
        float fresnel = pow(1.0 - ndotv, 2.2);

        // Two-point museum studio rig: warm softbox top-left + cool sapphire rim bottom-right
        vec3 Lkey = normalize(vec3(-0.48 + uPointer.x * 0.35, 0.72 - uPointer.y * 0.25, 0.62));
        vec3 Lrim = normalize(vec3(0.72, -0.35, 0.45));
        float diffKey = clamp(dot(N, Lkey) * 0.5 + 0.5, 0.0, 1.0);
        float specKey = pow(max(0.0, dot(N, normalize(Lkey + V))), 32.0);
        float specRim = pow(max(0.0, dot(N, normalize(Lrim + V))), 18.0);

        // Slow travelling brushed liquid-gold glint along ribbon spine
        float p1 = fract(uTime * uPulseSpeed);
        float p2 = fract(uTime * uPulseSpeed * 0.58 + 0.51);
        float shimmer = exp(-pow(vUv.x - p1, 2.0) * 34.0) * 0.42
                      + exp(-pow(vUv.x - p2, 2.0) * 26.0) * 0.22;

        // Subtle fine brushed metal striations wrapping along u
        float grain = sin(vUv.y * 62.83) * 0.035;

        vec3 body = mix(uColorShadow, uColorCore, smoothstep(0.12, 0.88, diffKey) + grain);
        vec3 col = body
                 + uColorRim * (specKey * 0.92 + shimmer * 0.72 + tipGlow * 0.78)
                 + mix(uColorRim, uCoolBounce, 0.62) * (specRim * 0.38 + fresnel * 0.26);

        float alpha = drawMask * tailFade * uOpacity;
        gl_FragColor = vec4(min(col, vec3(1.22)), clamp(alpha, 0.0, 1.0));
      }
    `,
  });
}
