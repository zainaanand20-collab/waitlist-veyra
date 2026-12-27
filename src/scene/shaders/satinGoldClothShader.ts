import * as THREE from "three";

/**
 * VEYRA V4 — Direction C Anisotropic Brushed Satin Gold Silk Shader
 * Recreates the warm watch-macro brushed champagne gold draping of Direction C:
 * - Organic zero-gravity wave breathing + pointer ripple warp in vertex shader
 * - Finite-difference perturbed surface normals so curved softbox speculars glide over folds!
 * - Micro-fine longitudinal brushed satin hairlines (high-freq along width, stretched along length)
 * - 3 calibrated studio softboxes + cool sapphire bounce in shadows (ZERO brown/olive mud!)
 * - Feathered draw-in with luminous leading crest (zero blunt cut-offs during Awakening)
 */
export function createSatinGoldClothMaterial(options: {
  coreColor?: string;
  highlightColor?: string;
  shadowColor?: string;
  phase?: number;
  waveAmp?: number;
  opacity?: number;
}) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    side: THREE.FrontSide,
    uniforms: {
      uTime: { value: 0 },
      uDrawProgress: { value: 1 },
      uOpacity: { value: options.opacity ?? 1 },
      uPhase: { value: options.phase ?? 0 },
      uWaveAmp: { value: options.waveAmp ?? 0.042 },
      uRippleStrength: { value: 0 },
      uBottomFade: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uColorCore: { value: new THREE.Color(options.coreColor ?? "#CFB072") },
      uColorHi: { value: new THREE.Color(options.highlightColor ?? "#F6ECC2") },
      uColorShadow: { value: new THREE.Color(options.shadowColor ?? "#6E5326") },
      uCoolBounce: { value: new THREE.Color("#2D7690") },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uPhase;
      uniform float uWaveAmp;
      uniform float uRippleStrength;
      uniform vec2 uPointer;

      attribute float aEdge;

      varying vec2 vUv;
      varying float vEdge;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      varying vec3 vWorldPos;

      float waveOffset(float u, float v, float t) {
        // Keep apex (u -> 1) firmly anchored so left & right wings kiss seamlessly!
        float anchor = smoothstep(1.0, 0.72, u);
        float w1 = sin(u * 6.2 - t * 0.75 + uPhase + (v - 0.5) * 2.4) * uWaveAmp;
        float w2 = cos(u * 3.4 + t * 0.48 - uPhase * 0.6) * (uWaveAmp * 0.65);
        float ripple = sin((u * 14.0 - t * 5.2)) * exp(-pow(u - 0.52, 2.0) * 6.0) * uRippleStrength * 0.055;
        return (w1 + w2 + ripple) * anchor;
      }

      void main() {
        vUv = uv;
        vEdge = aEdge;

        float d = waveOffset(uv.x, uv.y, uTime);
        // Perturb normal via finite difference along u and v so speculars ripple organically!
        float du = 0.02;
        float dv = 0.04;
        float dU = (waveOffset(uv.x + du, uv.y, uTime) - d) / du;
        float dV = (waveOffset(uv.x, uv.y + dv, uTime) - d) / dv;

        // Subtle pointer attraction lean in upper free-flowing region
        float ptrPin = smoothstep(0.95, 0.15, uv.x);
        vec3 displaced = position + normal * d;
        displaced.x += uPointer.x * 0.045 * ptrPin;
        displaced.z += uPointer.y * 0.028 * ptrPin;

        // Blend base sculpted normal with dynamic wave gradient
        vec3 waveN = normalize(normal + vec3(-dU * 0.09, -dV * 0.03, 0.0));

        vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
        vWorldPos = worldPos.xyz;
        vec4 mvPos = viewMatrix * worldPos;
        vNormalView = normalize(normalMatrix * waveN);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uDrawProgress;
      uniform float uOpacity;
      uniform float uBottomFade;
      uniform vec2 uPointer;
      uniform vec3 uColorCore;
      uniform vec3 uColorHi;
      uniform vec3 uColorShadow;
      uniform vec3 uCoolBounce;

      varying vec2 vUv;
      varying float vEdge;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      varying vec3 vWorldPos;

      // Subtle deterministic micro-grain (simulates brushed satin metal hairlines!)
      float hash(float n) { return fract(sin(n) * 43758.5453123); }

      void main() {
        float drawMask = 1.0 - smoothstep(uDrawProgress - 0.14, uDrawProgress + 0.015, vUv.x);
        if (drawMask <= 0.004 || uOpacity <= 0.004) discard;

        // Navbar veil so ribbons NEVER intrude behind top nav links during any beat!
        float navShield = smoothstep(1.72, 1.28, vWorldPos.y);
        // Optional closing footer veil so Ch 6 fades gracefully above footer boundary (ZERO clip!)
        float footShield = mix(1.0, smoothstep(-1.42, -0.45, vWorldPos.y), uBottomFade);
        float entryFade = smoothstep(0.0, 0.28, vUv.x);
        float tipFeather = smoothstep(1.0, 0.96, vUv.x);
        float tipActive = smoothstep(0.04, 0.14, uDrawProgress) * (1.0 - smoothstep(0.88, 0.99, uDrawProgress));
        float tipDist = abs(vUv.x - (uDrawProgress - 0.04));
        float tipCrest = exp(-tipDist * tipDist * 140.0) * tipActive * 0.48;

        vec3 N = normalize(vNormalView);
        vec3 V = normalize(vViewDir);
        float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
        float fresnel = pow(1.0 - ndotv, 2.7);

        // Crisper watch-dial anisotropic brushed satin grain with sharper sheen separation
        float fineA = sin(vUv.y * 235.0 + sin(vUv.x * 11.0) * 1.5) * 0.5 + 0.5;
        float fineB = hash(floor(vUv.y * 280.0));
        float fineC = sin(vUv.y * 48.0 + vUv.x * 5.0) * 0.5 + 0.5;
        float grain = (fineA * 0.54 + fineB * 0.28 + fineC * 0.18 - 0.5) * 0.22;

        // Stronger sculptural fold trough ambient occlusion (removes overly soft midtone!)
        float acrossShade = 0.56 + 0.44 * pow(max(0.0, sin(vUv.y * 3.14159)), 0.85);
        float silkCrease = 0.72 + 0.28 * sin(vUv.x * 10.5 + vUv.y * 5.8 - uTime * 0.35);

        // 3 sculpted studio softboxes — crisp metallic contrast, dark bronze troughs, bright champagne crests!
        vec3 Lkey = normalize(vec3(-0.62 + uPointer.x * 0.34, 0.58 - uPointer.y * 0.22, 0.52));
        vec3 Lsoft = normalize(vec3(0.30, 0.48, 0.82));
        vec3 Lrim = normalize(vec3(0.84, -0.26, 0.36));

        vec3 Na = normalize(N + vec3(grain * 0.24, grain * 0.06, 0.0));

        float wrapKey = clamp((dot(Na, Lkey) + 0.18) / 1.18, 0.0, 1.0);
        float specMetallic = pow(max(0.0, dot(Na, normalize(Lkey + V))), 13.0);
        float specTight = pow(max(0.0, dot(Na, normalize(Lsoft + V))), 44.0);
        float specRim = pow(max(0.0, dot(N, normalize(Lrim + V))), 28.0);
        float bevelEdgeGlint = pow(vEdge, 1.6) * (0.35 + 0.65 * fresnel);

        // Slow travelling champagne sheen wave along brushed grain
        float sheenPos = fract(uTime * 0.088);
        float sheenBand = exp(-pow(vUv.x - sheenPos, 2.0) * 24.0) * 0.24;

        vec3 baseTone = mix(uColorShadow, uColorCore, smoothstep(0.18, 0.82, wrapKey) * acrossShade * silkCrease);
        baseTone += uColorCore * (grain * 0.55) + uColorHi * (specMetallic * 0.44 + sheenBand);

        vec3 col = baseTone
                 + uColorHi * (specTight * 0.82 + tipCrest * 0.72 + bevelEdgeGlint * 0.40)
                 + mix(uColorHi, uCoolBounce, 0.68) * (fresnel * 0.32 + specRim * 0.46);

        // Crisp restrained filmic roll-off (shiny champagne peaks without lemon blowout!)
        col = col / (vec3(1.0) + col * 0.15);

        float alpha = drawMask * entryFade * navShield * footShield * (0.45 + 0.55 * tipFeather) * uOpacity;
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
      }
    `,
  });
}
