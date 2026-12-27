import * as THREE from "three";

/**
 * VEYRA V3 — LG-06 Optical Glass Flank Prism Arc Shader
 * Zero-FBO analytical Fresnel + internal sapphire caustics + dual warm/cool specular crests.
 * Designed for sculpted curved arcs flanking (NEVER covering!) the solid VEYRA V emblem.
 * Runs in 1 draw call at 120 FPS even on mobile / Iris Xe without offscreen RenderTarget stalls.
 */
export function createGlassArcMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0.0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uTint: { value: new THREE.Color("#1E5569") },
      uCoolEdge: { value: new THREE.Color("#A8DCEB") },
      uWarmEdge: { value: new THREE.Color("#F3E8BC") },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      varying vec2 vUv;

      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uOpacity;
      uniform vec2 uPointer;
      uniform vec3 uTint;
      uniform vec3 uCoolEdge;
      uniform vec3 uWarmEdge;

      varying vec3 vNormalView;
      varying vec3 vViewDir;
      varying vec2 vUv;

      void main() {
        if (uOpacity <= 0.004) discard;

        vec3 N = normalize(vNormalView);
        vec3 V = normalize(vViewDir);
        float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);

        // Crisp smooth anti-aliased convex optical Fresnel rim (zero dashed stipple!)
        float fresnel = pow(1.0 - ndotv, 2.1);
        float softEdge = smoothstep(0.0, 0.24, ndotv);

        // Pointer-coupled key softbox reflection travelling naturally across glass bevel
        vec3 L1 = normalize(vec3(-0.62 + uPointer.x * 0.45, 0.72 - uPointer.y * 0.35, 0.60));
        vec3 L2 = normalize(vec3(0.70, -0.45, 0.55));
        float spec1 = pow(max(0.0, dot(N, normalize(L1 + V))), 38.0);
        float spec2 = pow(max(0.0, dot(N, normalize(L2 + V))), 22.0);

        // Slow travelling internal caustic glint along arc length
        float causticWave = sin(vUv.x * 6.283 - uTime * 0.55) * 0.5 + 0.5;
        float caustic = pow(causticWave, 2.6) * fresnel * 0.48;

        // Taper arc ends smoothly into transparent glass tips
        float tipMask = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);

        vec3 rimMix = mix(uCoolEdge, uWarmEdge, clamp(0.26 + spec1 * 0.78 + causticWave * 0.28, 0.0, 1.0));
        vec3 col = uTint * (0.42 + 0.44 * fresnel)
                 + rimMix * (fresnel * 0.72)
                 + uWarmEdge * spec1 * 1.05
                 + uCoolEdge * (spec2 * 0.62 + caustic);

        float alpha = tipMask * (0.14 + fresnel * 0.62 + spec1 * 0.42) * (0.35 + 0.65 * softEdge) * uOpacity;
        gl_FragColor = vec4(min(col, vec3(1.22)), clamp(alpha, 0.0, 0.90));
      }
    `,
  });
}
