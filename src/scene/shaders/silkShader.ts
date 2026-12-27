import * as THREE from "three";

/**
 * VEYRA V2 — Silk Page + Analytical Pond Ripple Shader
 * Domain-warped organic deep-teal fabric waves that breathe calmly,
 * respond to pointer proximity & velocity, and interpolate seamlessly
 * across Sunset Scroll palette keyframes (Ink -> Deep Teal -> Gold -> Ivory).
 */
export function createSilkPageMaterial() {
  return new THREE.ShaderMaterial({
    transparent: false,
    depthWrite: true,
    uniforms: {
      uTime: { value: 0 },
      uBaseColor: { value: new THREE.Color("#0E1A20") },
      uDeepColor: { value: new THREE.Color("#163947") },
      uSheenColor: { value: new THREE.Color("#C9A96B") },
      uIvoryColor: { value: new THREE.Color("#EDE5D2") },
      uIvoryMix: { value: 0.0 },
      uSheenIntensity: { value: 0.36 },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      uPointerVel: { value: 0.0 },
      uScrollVel: { value: 0.0 },
      uMotionAmp: { value: 1.0 },
      uRipples: {
        value: [
          new THREE.Vector4(0.5, 0.5, -99, 0),
          new THREE.Vector4(0.5, 0.5, -99, 0),
          new THREE.Vector4(0.5, 0.5, -99, 0),
          new THREE.Vector4(0.5, 0.5, -99, 0),
        ],
      },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform vec2 uPointer;
      uniform float uPointerVel;
      uniform float uScrollVel;
      uniform float uMotionAmp;
      uniform vec4 uRipples[4];

      varying vec2 vUv;
      varying float vHeight;
      varying vec3 vNormalEst;

      float waveField(vec2 p, float t) {
        // Low-frequency domain-warped silk folds (zero chaotic jitter)
        float w1 = sin(p.x * 0.42 + t * 0.34 + cos(p.y * 0.36 - t * 0.22) * 0.85);
        float w2 = cos(p.y * 0.55 - t * 0.26 + sin(p.x * 0.31 + t * 0.19) * 0.72);
        float w3 = sin((p.x + p.y) * 0.28 + t * 0.18 + uScrollVel * 0.45) * 0.55;
        return (w1 * 0.44 + w2 * 0.34 + w3 * 0.22) * 0.48 * uMotionAmp;
      }

      float rippleSum(vec2 uv, float t) {
        float acc = 0.0;
        for (int i = 0; i < 4; i++) {
          vec4 r = uRipples[i];
          float age = t - r.z;
          if (age > 0.0 && age < 4.5 && r.w > 0.001) {
            float d = distance(uv * vec2(1.6, 1.0), r.xy * vec2(1.6, 1.0));
            float wave = sin((d - age * 0.58) * 28.0);
            float env = exp(-age * 1.15) * exp(-d * 2.2) * r.w;
            // Smooth ring mask so center doesn't spike harshly
            float ring = smoothstep(0.0, 0.08, age) * smoothstep(0.0, 0.04, abs(d - age * 0.58) + 0.03);
            acc += wave * env * ring * 0.12;
          }
        }
        return acc;
      }

      void main() {
        vUv = uv;
        vec3 pos = position;

        float hC = waveField(pos.xy, uTime);
        // Pointer silk cushion displacement
        vec2 pUv = uv - uPointer;
        float pDist = length(pUv * vec2(1.5, 1.0));
        float pBump = exp(-pDist * pDist * 9.5) * (0.14 + uPointerVel * 0.22) * uMotionAmp;
        float rip = rippleSum(uv, uTime);

        pos.z += hC + pBump + rip;
        vHeight = hC + pBump + rip;

        // Finite-difference normal approximation for silky specular fold lighting
        float eps = 0.18;
        float hx = waveField(pos.xy + vec2(eps, 0.0), uTime);
        float hy = waveField(pos.xy + vec2(0.0, eps), uTime);
        vNormalEst = normalize(vec3(-(hx - hC) / eps, -(hy - hC) / eps, 1.0));

        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uBaseColor;
      uniform vec3 uDeepColor;
      uniform vec3 uSheenColor;
      uniform vec3 uIvoryColor;
      uniform float uIvoryMix;
      uniform float uSheenIntensity;
      uniform vec2 uPointer;
      uniform vec4 uRipples[4];

      varying vec2 vUv;
      varying float vHeight;
      varying vec3 vNormalEst;

      void main() {
        vec3 N = normalize(vNormalEst);
        vec3 L1 = normalize(vec3(-0.45, 0.62, 0.65));
        vec3 L2 = normalize(vec3(0.68, -0.25, 0.68));
        vec3 V = vec3(0.0, 0.0, 1.0);

        // Domain-warped subtle tonal striations resembling brushed liquid silk
        float fold = smoothstep(-0.38, 0.42, vHeight);
        float silkBand = sin(vUv.x * 6.0 + vUv.y * 4.0 + vHeight * 3.8 + uTime * 0.15) * 0.5 + 0.5;
        vec3 body = mix(uBaseColor, uDeepColor, clamp(fold * 0.72 + silkBand * 0.24, 0.0, 1.0));

        // Soft anisotropic specular crests in champagne gold + pale teal
        float h1 = pow(max(0.0, dot(N, normalize(L1 + V))), 10.0);
        float h2 = pow(max(0.0, dot(N, normalize(L2 + V))), 14.0);
        vec3 goldCrest = uSheenColor * h1 * uSheenIntensity;
        vec3 rimCrest = mix(uDeepColor * 1.45, uIvoryColor * 0.45, 0.35) * h2 * 0.42;

        // Subtle optical glint riding analytical Pond Ripples
        float ripGlow = 0.0;
        for (int i = 0; i < 4; i++) {
          vec4 r = uRipples[i];
          float age = uTime - r.z;
          if (age > 0.0 && age < 4.5 && r.w > 0.001) {
            float d = distance(vUv * vec2(1.6, 1.0), r.xy * vec2(1.6, 1.0));
            float ringDist = d - age * 0.58;
            float crest = exp(-ringDist * ringDist * 190.0) * exp(-age * 1.05) * r.w;
            ripGlow += crest;
          }
        }

        // Gentle radial center-weighted breathing glow near pointer
        float pGlow = exp(-distance(vUv, uPointer) * 3.6) * 0.07;

        vec3 darkFinal = body + goldCrest + rimCrest + (uSheenColor * ripGlow * 0.45) + uSheenColor * pGlow;

        // Soft edge vignette so edges melt calmly into ink abyss
        float edge = length((vUv - 0.5) * vec2(1.18, 1.25));
        darkFinal = mix(darkFinal, uBaseColor * 0.68, smoothstep(0.45, 1.08, edge));

        // Sunset Scroll transition into soft luminous Ivory clearing
        vec3 ivorySilk = mix(uIvoryColor * 0.94, vec3(0.97, 0.95, 0.90), fold * 0.7 + silkBand * 0.25);
        vec3 finalCol = mix(darkFinal, ivorySilk + uSheenColor * ripGlow * 0.14, clamp(uIvoryMix, 0.0, 1.0));

        // Clamp HDR ceiling cleanly to avoid unwanted Bloom blow-out
        gl_FragColor = vec4(min(finalCol, vec3(1.18)), 1.0);
      }
    `,
  });
}
