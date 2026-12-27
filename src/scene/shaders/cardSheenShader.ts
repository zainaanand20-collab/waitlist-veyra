import * as THREE from "three";

/**
 * VEYRA V2 — Broad Softbox Diagonal Sheen + Feathered Radial Contact Shadow
 * Fixes V1 defects:
 * - Zero harsh dead-center circular yellow dot hotspot
 * - Replaces hard horizontal `floorMat` band with silky feathered studio shadow
 */
export function createCardSheenMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uProgress: { value: -0.6 },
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
        if (uIntensity <= 0.002) discard;
        // Wide softbox sweep across bevelled face (never a sharp pinpoint dot)
        float diag = vUv.x * 0.72 + vUv.y * 0.46;
        float dist = diag - uProgress;
        float core = exp(-dist * dist * 22.0) * 0.62;
        float soft = exp(-dist * dist * 6.5) * 0.28;
        vec2 edge = abs(vUv - 0.5) * 2.0;
        float mask = 1.0 - smoothstep(0.84, 1.0, max(edge.x, edge.y));
        gl_FragColor = vec4(uColor, clamp((core + soft) * uIntensity * mask, 0.0, 0.55));
      }
    `,
  });
}

export function createContactShadowMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uOpacity: { value: 0.0 },
      uSpread: { value: 1.0 },
      uColor: { value: new THREE.Color("#03080B") },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      uniform float uSpread;
      uniform vec3 uColor;
      varying vec2 vUv;
      void main() {
        vec2 p = (vUv - 0.5) * vec2(2.0, 2.0) / max(uSpread, 0.5);
        float d = length(p);
        float alpha = pow(clamp(1.0 - d, 0.0, 1.0), 2.8) * uOpacity;
        if (alpha <= 0.003) discard;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });
}
