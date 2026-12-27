import * as THREE from "three";

/**
 * VEYRA V2 — Pour Scroll Liquid Ribbon Shader
 * Continuous metallic gold & deep-teal river whose organic wave meniscus
 * fills smoothly with scroll progress (100% reversible, zero ice cubes!).
 */
export function createPourScrollMaterial(options: {
  goldColor: string;
  tealColor: string;
  ivoryColor: string;
}) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uPourProgress: { value: 0.0 },
      uScrollVel: { value: 0.0 },
      uOpacity: { value: 0.72 },
      uGold: { value: new THREE.Color(options.goldColor) },
      uTeal: { value: new THREE.Color(options.tealColor) },
      uIvory: { value: new THREE.Color(options.ivoryColor) },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uScrollVel;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;

      void main() {
        vUv = uv;
        vec3 p = position;
        float flow = sin(uv.x * 16.0 - uTime * 1.15) * 0.032
                   + cos(uv.x * 9.0 + uTime * 0.65) * 0.018;
        p.y += flow + uScrollVel * sin(uv.x * 3.14159) * 0.04;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uPourProgress;
      uniform vec3 uGold;
      uniform vec3 uTeal;
      uniform vec3 uIvory;
      uniform float uOpacity;

      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;

      void main() {
        // Organic curved liquid meniscus boundary along u (no flat hard edge)
        float meniscus = sin(vUv.y * 12.566 + uTime * 2.1) * 0.016
                       + cos(vUv.y * 6.283 - uTime * 1.4) * 0.012;
        float fill = 1.0 - smoothstep(uPourProgress + meniscus - 0.08, uPourProgress + meniscus + 0.015, vUv.x);
        if (fill <= 0.004 || uOpacity <= 0.004) discard;

        float ndotv = clamp(abs(dot(normalize(vNormalView), normalize(vViewDir))), 0.0, 1.0);
        float fresnel = pow(1.0 - ndotv, 1.85);

        // Dual tone convergence: teal base merging cleanly into champagne gold
        float mixG = smoothstep(0.08, 0.92, vUv.x + sin(uTime * 0.35 + vUv.y * 3.14) * 0.14);
        vec3 col = mix(uTeal, uGold, mixG * 0.85);
        float crest = exp(-pow(vUv.x - (uPourProgress - 0.03), 2.0) * 140.0) * 0.45;
        col = mix(col, uIvory, clamp(fresnel * 0.45 + crest, 0.0, 0.85));

        float ends = smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.92, vUv.x);
        float alpha = fill * ends * uOpacity * (0.45 + 0.55 * fresnel);
        gl_FragColor = vec4(min(col, vec3(1.18)), clamp(alpha, 0.0, 0.92));
      }
    `,
  });
}
