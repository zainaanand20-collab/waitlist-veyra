import * as THREE from "three";

/**
 * VEYRA V4 — Direction C Blown Venetian Smoked-Sapphire Glass Drape Shader
 * Designed specifically for thick closed curved glass sheets wrapping around satin gold:
 * - Crystal clear center window so brushed champagne gold gleams crisply through glass!
 * - Deep Beer-Lambert smoked teal-sapphire absorption at thick edges & tight folds (`aEdge` + Fresnel)
 * - Dual razor-clean meniscus pearl specular crests (cool ice-teal <-> warm champagne caustic)
 * - Elongated white softbox reflections & subtle internal caustic wave gliding down glass folds
 * - Zero rainbow neon, zero stippled dashes, zero FBO stall!
 */
export function createBlownGlassSheetMaterial(options: {
  phase?: number;
  waveAmp?: number;
  tintHex?: string;
  opacity?: number;
}) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uDrawProgress: { value: 1 },
      uOpacity: { value: options.opacity ?? 0 },
      uPhase: { value: options.phase ?? 0 },
      uWaveAmp: { value: options.waveAmp ?? 0.055 },
      uRippleStrength: { value: 0 },
      uBottomFade: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uDeepTint: { value: new THREE.Color(options.tintHex ?? "#0F4558") },
      uCoolPearl: { value: new THREE.Color("#C4ECF7") },
      uWarmCaustic: { value: new THREE.Color("#F4E7BC") },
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

      float glassWave(float u, float v, float t) {
        float anchor = smoothstep(1.0, 0.70, u);
        float w1 = sin(u * 5.2 - t * 0.62 + uPhase + (v - 0.5) * 2.8) * uWaveAmp;
        float w2 = cos(u * 2.8 + t * 0.42 + uPhase * 0.5) * (uWaveAmp * 0.7);
        float ripple = sin(u * 13.0 - t * 4.8) * exp(-pow(u - 0.48, 2.0) * 5.5) * uRippleStrength * 0.068;
        return (w1 + w2 + ripple) * anchor;
      }

      void main() {
        vUv = uv;
        vEdge = aEdge;

        float d = glassWave(uv.x, uv.y, uTime);
        float du = 0.02;
        float dU = (glassWave(uv.x + du, uv.y, uTime) - d) / du;

        float ptrPin = smoothstep(0.95, 0.12, uv.x);
        vec3 displaced = position + normal * d;
        displaced.x += uPointer.x * 0.062 * ptrPin;
        displaced.z += uPointer.y * 0.036 * ptrPin;

        vec3 waveN = normalize(normal + vec3(-dU * 0.10, 0.0, 0.0));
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
      uniform vec3 uDeepTint;
      uniform vec3 uCoolPearl;
      uniform vec3 uWarmCaustic;

      varying vec2 vUv;
      varying float vEdge;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      varying vec3 vWorldPos;

      void main() {
        float drawMask = 1.0 - smoothstep(uDrawProgress - 0.14, uDrawProgress + 0.02, vUv.x);
        if (drawMask <= 0.004 || uOpacity <= 0.004) discard;

        // Navbar veil + optional closing footer veil + silky anti-aliased edge clarity
        float navShield = smoothstep(1.72, 1.28, vWorldPos.y);
        float footShield = mix(1.0, smoothstep(-1.42, -0.45, vWorldPos.y), uBottomFade);
        float entryFade = smoothstep(0.0, 0.26, vUv.x);
        float tipFeather = smoothstep(1.0, 0.93, vUv.x);

        vec3 N = normalize(vNormalView);
        vec3 V = normalize(vViewDir);
        float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
        float aaEdge = smoothstep(0.0, 0.14, ndotv);

        // Richer volumetric Beer-Lambert sapphire-teal wall depth
        float fresnel = pow(1.0 - ndotv, 2.15);
        float meniscusRim = pow(1.0 - ndotv, 3.6) * (0.50 + 0.50 * vEdge);
        float thickBody = clamp(fresnel * 0.78 + vEdge * 0.36, 0.0, 1.0);

        // Controlled studio softbox highlights (crisp glass lip, ZERO harsh glare!)
        vec3 Lkey = normalize(vec3(-0.56 + uPointer.x * 0.42, 0.68 - uPointer.y * 0.32, 0.62));
        vec3 Lrim = normalize(vec3(0.72, -0.36, 0.50));
        float specSharp = pow(max(0.0, dot(N, normalize(Lkey + V))), 58.0);
        float specBroad = pow(max(0.0, dot(N, normalize(Lkey + V))), 16.0);
        float specCool = pow(max(0.0, dot(N, normalize(Lrim + V))), 26.0);

        // Subtle internal caustic depth wave
        float caustic = pow(sin(vUv.x * 7.2 - uTime * 0.46 + vUv.y * 2.2) * 0.5 + 0.5, 2.8) * thickBody * 0.38;

        vec3 edgeColor = mix(uCoolPearl, uWarmCaustic, clamp(0.18 + specBroad * 0.66 + caustic * 0.85, 0.0, 1.0));

        vec3 col = uDeepTint * (0.68 + thickBody * 1.15)
                 + edgeColor * (fresnel * 0.82 + meniscusRim * 0.80 + caustic)
                 + vec3(0.94, 0.98, 1.0) * specSharp * 0.78
                 + uCoolPearl * specCool * 0.52;

        float alpha = (0.09 + thickBody * 0.52 + meniscusRim * 0.38 + specSharp * 0.36)
                    * drawMask * entryFade * navShield * footShield * (0.35 + 0.65 * tipFeather) * (0.28 + 0.72 * aaEdge) * uOpacity;

        gl_FragColor = vec4(min(col, vec3(0.96)), clamp(alpha, 0.0, 0.86));
      }
    `,
  });
}
