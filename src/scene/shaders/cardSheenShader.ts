import * as THREE from "three";

/**
 * Single controlled diagonal metallic sheen sweep across the Founding Member Card.
 * Used ONCE during Chapter 7 reveal (or gentle highlight). No flashy rainbow/glitch effects.
 */
export function createCardSheenMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uProgress: { value: -0.6 }, // sweeps from -0.6 to 1.6
      uIntensity: { value: 0.0 },
      uColor: { value: new THREE.Color("#EBE0A0") },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uProgress;
      uniform float uIntensity;
      uniform vec3 uColor;
      varying vec2 vUv;

      void main() {
        if (uIntensity <= 0.001) discard;
        // Diagonal metallic band coordinate
        float diag = vUv.x * 0.78 + vUv.y * 0.42;
        float dist = diag - uProgress;
        float core = exp(-dist * dist * 58.0);
        float halo = exp(-dist * dist * 12.0) * 0.35;
        float band = (core + halo) * uIntensity;
        // Slight vignette inside rounded card boundary
        vec2 edge = abs(vUv - 0.5) * 2.0;
        float mask = 1.0 - smoothstep(0.86, 1.0, max(edge.x, edge.y));
        gl_FragColor = vec4(uColor * 1.15, clamp(band * mask, 0.0, 0.85));
      }
    `,
  });
}
