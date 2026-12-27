import * as THREE from "three";

/**
 * Custom GLSL shader for VEYRA's converging luminous ribbon/tube paths.
 * Supports smooth draw progression (uDrawProgress), bright leading tip,
 * subtle travelling energy glint, and view-space Fresnel rim glow.
 */
export function createPathShaderMaterial(options: {
  coreColor: string;
  rimColor: string;
  opacity?: number;
  tipIntensity?: number;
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
      uTipIntensity: { value: options.tipIntensity ?? 1.35 },
      uColorCore: { value: new THREE.Color(options.coreColor) },
      uColorRim: { value: new THREE.Color(options.rimColor) },
      uPulseSpeed: { value: 0.42 },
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
        // Clip tube smoothly along u axis (vUv.x: 0 = tail/start, 1 = vertex/end)
        float edgeMask = 1.0 - smoothstep(uDrawProgress - 0.035, uDrawProgress + 0.005, vUv.x);
        if (edgeMask <= 0.002 || uOpacity <= 0.002) discard;

        // Soft tail fade so entry feels sculptural, not chopped
        float tailFade = smoothstep(0.0, 0.14, vUv.x);

        // View-dependent Fresnel edge sheen for true 3D roundness
        float ndotv = clamp(abs(dot(normalize(vNormalView), normalize(vViewDir))), 0.0, 1.0);
        float fresnel = pow(1.0 - ndotv, 2.2);

        // Subtle travelling specular pulse moving toward vertex
        float pulsePos = fract(uTime * uPulseSpeed);
        float pulseDist = abs(vUv.x - pulsePos);
        float pulse = exp(-pulseDist * pulseDist * 85.0) * 0.42;

        // Bright controlled leading tip while drawing
        float tipDist = abs(vUv.x - (uDrawProgress - 0.015));
        float tipActive = smoothstep(0.02, 0.12, uDrawProgress) * (1.0 - smoothstep(0.92, 1.0, uDrawProgress));
        float tipGlow = exp(-tipDist * tipDist * 450.0) * tipActive * uTipIntensity;

        vec3 baseCol = mix(uColorCore, uColorRim, clamp(fresnel * 0.72 + pulse * 0.65, 0.0, 1.0));
        vec3 finalCol = baseCol * (0.85 + fresnel * 0.55 + pulse) + uColorRim * tipGlow;

        float alpha = edgeMask * (0.35 + 0.65 * tailFade) * uOpacity;
        gl_FragColor = vec4(finalCol, clamp(alpha, 0.0, 1.0));
      }
    `,
  });
}

/**
 * Volumetric-feeling radial environment halo plane for dark Ink depth layering.
 */
export function createAmbientHaloMaterial(innerColor: string, outerColor: string) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uInner: { value: new THREE.Color(innerColor) },
      uOuter: { value: new THREE.Color(outerColor) },
      uIntensity: { value: 0.42 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uInner;
      uniform vec3 uOuter;
      uniform float uIntensity;
      varying vec2 vUv;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        float falloff = pow(clamp(1.0 - d, 0.0, 1.0), 2.1);
        vec3 col = mix(uOuter, uInner, falloff);
        gl_FragColor = vec4(col, falloff * uIntensity);
      }
    `,
  });
}
