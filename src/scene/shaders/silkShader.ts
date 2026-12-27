import * as THREE from "three";

/**
 * VEYRA V3 — Olive-Free Abyssal Sapphire Silk Shader + Reading Corridor Mask
 * Fixes V2's olive/brown mud defect:
 * - Base body stays strictly cool ink-blue (#071015) <-> abyssal sapphire (#133443)
 * - Silk ridge speculars use crisp ice-teal & whisper pearl (ZERO diffuse yellow over teal!)
 * - `uTextClearMask` softens specular ridges inside active text reading corridors
 * - Embedded ring-buffer supports up to 4 damped analytical Pond Ripples
 */
export function createSilkPageMaterial() {
  return new THREE.ShaderMaterial({
    transparent: false,
    depthWrite: true,
    uniforms: {
      uTime: { value: 0 },
      uBaseColor: { value: new THREE.Color("#071015") },
      uDeepColor: { value: new THREE.Color("#133443") },
      uRimColor: { value: new THREE.Color("#4B94AC") },
      uPearlColor: { value: new THREE.Color("#EAE6DC") },
      uSheenIntensity: { value: 0.34 },
      uTextMaskLeft: { value: 0.44 },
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
        float w1 = sin(p.x * 0.36 + t * 0.28 + cos(p.y * 0.30 - t * 0.19) * 0.92);
        float w2 = cos(p.y * 0.48 - t * 0.22 + sin(p.x * 0.26 + t * 0.16) * 0.78);
        float w3 = sin((p.x - p.y * 0.85) * 0.22 + t * 0.15 + uScrollVel * 0.38) * 0.55;
        return (w1 * 0.46 + w2 * 0.34 + w3 * 0.20) * 0.58 * uMotionAmp;
      }

      float rippleSum(vec2 uv, float t) {
        float acc = 0.0;
        for (int i = 0; i < 4; i++) {
          vec4 r = uRipples[i];
          float age = t - r.z;
          if (age > 0.0 && age < 4.2 && r.w > 0.001) {
            float d = distance(uv * vec2(1.6, 1.0), r.xy * vec2(1.6, 1.0));
            float wave = sin((d - age * 0.56) * 26.0);
            float env = exp(-age * 1.18) * exp(-d * 2.1) * r.w;
            float ring = smoothstep(0.0, 0.08, age);
            acc += wave * env * ring * 0.14;
          }
        }
        return acc;
      }

      void main() {
        vUv = uv;
        vec3 pos = position;

        float hC = waveField(pos.xy, uTime);
        vec2 pUv = uv - uPointer;
        float pDist = length(pUv * vec2(1.5, 1.0));
        float pBump = exp(-pDist * pDist * 9.0) * (0.14 + uPointerVel * 0.20) * uMotionAmp;
        float rip = rippleSum(uv, uTime);

        pos.z += hC + pBump + rip;
        vHeight = hC + pBump + rip;

        float eps = 0.22;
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
      uniform vec3 uRimColor;
      uniform vec3 uPearlColor;
      uniform float uSheenIntensity;
      uniform float uTextMaskLeft;
      uniform vec2 uPointer;
      uniform vec4 uRipples[4];

      varying vec2 vUv;
      varying float vHeight;
      varying vec3 vNormalEst;

      void main() {
        vec3 N = normalize(vNormalEst);
        vec3 L1 = normalize(vec3(0.55, 0.65, 0.58));
        vec3 L2 = normalize(vec3(-0.62, -0.35, 0.70));
        vec3 V = vec3(0.0, 0.0, 1.0);

        float fold = smoothstep(-0.46, 0.52, vHeight);
        float silkBand = sin(vUv.x * 5.2 - vUv.y * 3.8 + vHeight * 3.2 + uTime * 0.14) * 0.5 + 0.5;
        vec3 body = mix(uBaseColor, uDeepColor, clamp(fold * 0.68 + silkBand * 0.24, 0.0, 1.0));

        // Reading-corridor calmness mask: keeps left editorial typography over velvety dark ink
        float readClear = smoothstep(uTextMaskLeft - 0.18, uTextMaskLeft + 0.26, vUv.x);

        // Cool crisp sapphire-ice + whisper pearl anisotropic satin ridges (ZERO olive!)
        float h1 = pow(max(0.0, dot(N, normalize(L1 + V))), 12.0);
        float h2 = pow(max(0.0, dot(N, normalize(L2 + V))), 18.0);
        vec3 sapphireCrest = uRimColor * h1 * uSheenIntensity * (0.38 + 0.62 * readClear);
        vec3 pearlGlint = uPearlColor * h2 * 0.12 * readClear;

        // Subtle cool-gold crest strictly on interactive Pond Ripples
        float ripGlow = 0.0;
        for (int i = 0; i < 4; i++) {
          vec4 r = uRipples[i];
          float age = uTime - r.z;
          if (age > 0.0 && age < 4.2 && r.w > 0.001) {
            float d = distance(vUv * vec2(1.6, 1.0), r.xy * vec2(1.6, 1.0));
            float ringDist = d - age * 0.56;
            float crest = exp(-ringDist * ringDist * 170.0) * exp(-age * 1.1) * r.w;
            ripGlow += crest;
          }
        }

        // Cool localized spotlight depth right behind sculpture zone
        float rightDepth = exp(-pow(length((vUv - vec2(0.70, 0.48)) * vec2(1.4, 1.7)), 2.0) * 1.45);
        vec3 studioPool = uDeepColor * rightDepth * 0.52;

        // Gentle cool pointer cushion luminance
        float pGlow = exp(-distance(vUv, uPointer) * 3.8) * 0.08;

        vec3 col = body + studioPool + sapphireCrest + pearlGlint + uPearlColor * pGlow + mix(uRimColor, uPearlColor, 0.55) * ripGlow * 0.48;

        // Deep abyssal outer edge vignette
        float edge = length((vUv - 0.5) * vec2(1.18, 1.24));
        col = mix(col, uBaseColor * 0.72, smoothstep(0.42, 1.08, edge));

        gl_FragColor = vec4(min(col, vec3(0.95)), 1.0);
      }
    `,
  });
}
