# VEYRA V2 — Shader & Persistent Rendering Architecture

---

## 1. Persistent Single-Canvas Strategy

Keep V1's single `<VeyraCanvas />` mounted once in `RootLayout` via `CanvasLoader` (`next/dynamic`, `ssr: false`). **Never mount a second WebGL context per section.**

- **Deferred mount fix (solving V1's `3.76s` SwiftShader LCP stall!):** `CanvasLoader` immediately renders the static ultra-light SVG `FallbackStage` + full HTML hero content first, then schedules dynamic WebGL `<Canvas>` mount after `requestIdleCallback` (with `120ms` fallback timeout) so **First Contentful Paint & LCP land on HTML typography immediately** rather than waiting for shader compilation.
- **Suspended routes:** `/admin` and `/privacy` keep `<VeyraCanvas />` completely unmounted (saving GPU/battery).
- **Context loss & tab visibility:** Handle `webglcontextlost` / `webglcontextrestored` cleanly; pause `useFrame` ambient clocks on `document.hidden === true`.

---

## 2. Custom GLSL Shaders (Zero Heavy Navier-Stokes FBO!)

All shaders target WebGL2 with graceful WebGL1 compatibility, clamped `ACESFilmic` headroom (`<= 1.24` max luminance unless intentional bloom glint) to eliminate V1's jagged bloom dots.

### 2.1 `src/scene/shaders/silkShader.ts` — Silk Page Backdrop
- **Geometry:** Subdivided plane (`64×48` Ultra/High, `40×30` Medium, `20×14` Low) positioned behind primary stage actors (`z = -4.2`).
- **Vertex shader:** Low-frequency 3-octave domain-warped sine/simplex displacement + Gaussian damped pointer ripple impulse (`uPointerUv`, `uPointerVel`) + subtle `uScrollVelocity` crest tilt.
- **Fragment shader:** Analytical finite-difference normal estimate (`dFdx`/`dFdy` or neighbor wave gradient) driving soft anisotropic **Deep Teal `#1F4A5A` → Ink `#0E1A20` → subtle Champagne Gold rim `#C9A96B`** sheen blended smoothly by `Sunset Scroll` uniforms (`uBaseColor`, `uSilkHighlight`, `uIvoryMix`).
- **Cost:** ~1 draw call, zero texture lookups, `O(1)` fragment math.

### 2.2 `src/scene/shaders/pourShader.ts` — Pour Scroll Liquid River
- **Geometry:** Sculpted continuous spline ribbon mesh (`TubeGeometry` / ribbon strip along `CatmullRomCurve3`) extending cleanly through Ch 0 → Ch 6 coordinates in Z-depth behind typography.
- **Shader logic:**
  - `uPourProgress` (`0..1` driven by `ScrollTrigger`) reveals the molten liquid stream smoothly with a **curved organic wave meniscus** (multi-sine crest — zero ice cubes, zero hard cut!).
  - Dual-stream interpolation: `uSeparation` spreads gold (Experience) and teal-ivory (Opportunity) horizontally in Ch 2, then coalesces along Ch 4–6.
  - Travelling anisotropic sheen pulse (`uTime * 0.28`) clamped to `< 1.20` HDR so it glows satin-luminous without aliasing.

### 2.3 `src/scene/shaders/liquidGoldShader.ts` — `LG-05` Streams & Emblem Accent
- Upgraded replacement for V1's `pathShader.ts`:
  - Tapered ribbon geometry endings (`radius * smoothstep(0, 0.08, u) * smoothstep(1, 0.94, u)`) so ribbons enter cleanly from screen edges and **weld invisibly into the V emblem vertex** instead of poking flatly in front of it!
  - View-dependent Fresnel sheen blending `#C9A96B` → `#EBE0A0` → `#F4EFE3`.
  - Soft edge-antialiased alpha (`fwidth` smooth border) eliminating V1's stippled ribbon edges on low DPR.

### 2.4 `src/scene/shaders/rippleShader.ts` — Analytical Pond Ripple
- Reusable GLSL include function injected into `silkShader` and `liquidGlassShader`:
  - Uniform array `uRipples[4]` (`vec4(uv.x, uv.y, startTime, amplitude)`).
  - Each ripple computes `sin((dist - age * speed) * freq) * exp(-age * decay) * exp(-dist * falloff)`.
  - Zero ping-pong fluid simulation FBOs — predictable `~0.1 ms` GPU cost even on mobile!
  - Used for: pointer clicks/taps on Hero optical stage + **one restrained convergence ripple** on Ch 7 Reveal.

### 2.5 `src/scene/shaders/liquidGlassShader.ts` — `LG-01` Clear Optical Lens
- **Ultra / High tier:** Dedicated convex rounded-SDF slab floating subtly behind/beside Hero V (follows pointer smoothly, pointer-events `none`).
  - Samples a **single half-resolution offscreen render target** (`THREE.WebGLRenderTarget`, `0.5×` viewport on High, `0.75×` on Ultra, updated **only** when lens is visible in Ch 0/1 or Ch 7!).
  - Computes analytic rounded-box SDF heightfield `h(p)` → surface normal `n(p)`.
  - Bent refractive UV (`uv - n.xy * refractionStrength * bezelFactor`) with subtle convex magnification (`1.045×`) and edge-only RGB dispersion (`0.008–0.012`).
  - Fresnel reflection rim tinted toward `#F4EFE3` / `#EBE0A0` + smooth internal scattering teal bounce.
  - **Self-exclusion:** Hide lens mesh during FBO refraction capture pass to avoid feedback artefacts.
- **Medium tier:** Uses Fresnel/specular approximation + procedural background gradient sampling (skips extra scene render pass to keep integrated/mid-range mobile locked >= 30–60 FPS).
- **Low / Fallback tier:** Skips WebGL lens; lightweight DOM SVG/CSS optical highlight ring only.

### 2.6 `src/scene/shaders/cardSheenShader.ts` — Upgraded Single Sheen + Soft Contact Shadow
- Fix V1 defects:
  - Replace hard circular yellow dot hotspot on `FoundingCard3D` with **broad softbox gradient reflection** (wider anisotropic diagonal sweep across card width, clamped intensity `0.55`).
  - Replace hard opaque rectangular `floorMat` with a **feathered radial alpha contact-shadow shader** that softens and widens automatically when the card tilts/flips!
  - Fix top-edge stippled aliasing on mobile: slightly smoother `bevelSize: 0.016`, `bevelSegments: 6` (Ultra/High) / `3` (Low), `edgeMat.roughness: 0.36` (up from `0.28`), and bloom `luminanceThreshold: 1.28` + `intensity: 0.14` (down from `0.22`).

---

## 3. Adaptive 5-Tier Quality System (`src/scene/gpu-tier.ts`)

Replaces V1's coarse 3-tier (`high | low | fallback`) detector with **5 hysteresis-guarded tiers**:

| Tier | Detection Baseline | DPR | Refraction FBO (`LG-01`) | Silk Grid | Postprocessing | Motes | Knot Asset |
|---|---|---|---|---|---|---|---|
| **`ultra`** | Desktop `>=1280px`, cores `>=8`, mem `>=8GB`, WebGL2, not SwiftShader | `[1, 2]` | `0.75×` res RT | `64×48` | `Bloom` (mild `0.14`) + `Vignette` | `120` | `quantum_knot_opt.glb` |
| **`high`** | Desktop/laptop or flagship tablet/phone, WebGL2 | `[1, 1.75]` | `0.5×` res RT | `48×36` | `Bloom` (mild `0.12`) | `85` | `quantum_knot_opt.glb` |
| **`medium`** | Integrated GPU / mid-range mobile (`cores 4–6`, `innerWidth < 1024`) | `[1, 1.5]` | Analytical Fresnel only (no FBO) | `32×24` | None (tone mapping only) | `50` | `torus_knot_opt.glb` |
| **`low`** | Constrained device (`mem <= 4GB` or `saveData` or downgraded) | `[1, 1.25]` | Disabled | `18×12` slow drift | None | `0` | `torus_knot_opt.glb` (or hidden) |
| **`fallback`** | No WebGL, context lost, or error boundary tripped | N/A | CSS/SVG approximation | Static draped SVG | None | `0` | Static SVG V emblem |

### Dynamic Hysteresis Downgrade (Zero Oscillation)
- Maintain a 90-frame rolling EMA of `rawDt` inside `SceneDirector` (starting after first `2.0s` warmup so initial compile doesn't falsely downgrade!).
- If sustained EMA frame time exceeds **`42 ms` (`< 24 FPS`) for 3 consecutive seconds**, downgrade **one tier downward** (`ultra → high → medium → low`).
- **One-way per session** (no flapping up and down causing visible shader pops!). Users can never lose functionality regardless of tier.
- SwiftShader / software renderer detection (`WEBGL_debug_renderer_info` matching `/swiftshader|llvmpipe|software/i`) defaults cleanly to `medium` (or explicit `?quality=ultra` / test override hook ONLY for QA inspection of shaders, never visible debug UI!).

---

## 4. Resource Hygiene & Disposal
- Every `ShaderMaterial`, `BufferGeometry`, `WebGLRenderTarget`, `PMREMGenerator`, `CanvasTexture`, and HDRI `Texture` is disposed deterministically in `useEffect` cleanups.
- `gsap.context().revert()` clears every ScrollTrigger on route unmount.
- Zero per-frame object allocations inside `useFrame` (pre-allocated module-level `Vector3`, `Color`, `Matrix4` scratch refs).
