---
name: 3d-scroll-product-website
description: Blueprint for building responsive, studio-grade 3D scroll-interactive product websites using Next.js, Three.js, GSAP ScrollTrigger + matchMedia, and editorial UI/UX patterns.
---

# 3D Scroll-Interactive Product Website Skill

Use this skill whenever building an interactive 3D product showcase website (headphones, hardware, wearables, automotive, electronics, etc.) with **Next.js**, **Three.js**, **GSAP**, and **Tailwind CSS**.

---

## 1. Core Tech Stack & Dependencies

Install the following packages in a Next.js App Router + TypeScript + Tailwind CSS project:

```json
{
  "dependencies": {
    "gsap": "^3.12.7",
    "lenis": "^1.3.1",
    "lucide-react": "^0.475.0",
    "next": "^15.2.3",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "three": "^0.174.0"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4.0.14",
    "@types/node": "^22.13.10",
    "@types/react": "^19.0.10",
    "@types/react-dom": "^19.0.4",
    "@types/three": "^0.174.0",
    "tailwindcss": "^4.0.14",
    "typescript": "^5.8.2"
  }
}
```

### Recommended Project Structure
```text
public/
  models/
    product.glb          # Place the 3D GLB/GLTF asset here
src/
  app/
    globals.css          # Theme CSS variables, studio radial gradient, custom scrollbar
    layout.tsx           # Google Fonts (Display + Sans + Mono) & metadata
    page.tsx             # 5-chapter scroll stage, preloader, floating controls, modals
  components/
    ProductCanvas.tsx    # Fixed WebGL Three.js stage + GSAP matchMedia ScrollTrigger
    Navbar.tsx           # Fixed glassmorphic header + mobile hamburger dropdown
    CalloutOverlay.tsx   # Desktop SVG stepped leader lines + mobile compact pills
    OrderDrawer.tsx      # Slide-over product configurator & cart drawer
```

---

## 2. Three.js Studio Stage Architecture (`ProductCanvas.tsx`)

### A. Renderer & Tone Mapping
Always configure `WebGLRenderer` for physically plausible studio product rendering:
- `antialias: true`, `alpha: true`, `powerPreference: "high-performance"`
- `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))` (prevents GPU overload on 3x/4x mobile screens)
- `renderer.toneMapping = THREE.ACESFilmicToneMapping`
- `renderer.toneMappingExposure = 1.15`
- `renderer.outputColorSpace = THREE.SRGBColorSpace`
- `renderer.shadowMap.enabled = true`, `THREE.PCFSoftShadowMap`

### B. Studio Reflections & Three-Point Lighting
Real-world materials (brushed aluminum, anodized metal, leather, glass) look flat without an environment map:
1. **Studio Environment**: Use `RoomEnvironment` + `PMREMGenerator`:
   ```ts
   const pmremGenerator = new THREE.PMREMGenerator(renderer);
   const roomEnv = new RoomEnvironment();
   const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
   scene.environment = envTarget.texture;
   scene.environmentIntensity = 0.85;
   ```
2. **Three-Point Lighting**:
   - `AmbientLight(0xffffff, 0.55)` for soft base fill
   - Warm `DirectionalLight(0xfff8f0, 2.4)` as key light with `castShadow = true`
   - Cool `DirectionalLight(0xdbe8ff, 1.1)` as opposite fill light
   - Colored accent `PointLight` (e.g. `#f97316` Signal Orange) for dramatic rim highlights
   - Ground contact shadow catcher: `PlaneGeometry(18, 18)` with `ShadowMaterial({ opacity: 0.09 })` at `y = -1.75`

### C. Optimizing & Loading `.glb` Models Safely
- **Compress Large `.glb` Files First**: Always optimize large `.glb` assets with Draco geometry compression and WebP textures before shipping:
  ```bash
  npx @gltf-transform/cli optimize public/models/product.glb public/models/product.opt.glb --compress draco --texture-compress webp --texture-size 1024
  ```
  *(This typically shrinks 50+ MB models down to ~1–3 MB for instant mobile loading.)*
- **Preload in `<head>`**: Add `<link rel="preload" href="/models/product.glb" as="fetch" crossOrigin="anonymous" />` in `layout.tsx`.
- **Reliable Progress Bar on CDNs (Vercel/Cloudflare)**: Compressed CDNs often omit `Content-Length` (`xhr.total === 0` in `GLTFLoader.load`). Instead, fetch with `ReadableStream` (`response.body.getReader()`) and a known byte-size fallback (`0% → 92%` download, `95%` parse, `100%` ready), then call `loader.parse(buffer, "", ...)`.
- Configure `DRACOLoader` (`https://www.gstatic.com/draco/versioned/decoders/1.5.7/`) on `GLTFLoader`.
- **Auto-Center & Normalize Scale**: Never assume a `.glb` model's native origin or unit scale. Compute `THREE.Box3().setFromObject(model)`:
  ```ts
  const box = new THREE.Box3().setFromObject(model);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  const normScale = targetSize / maxDim;
  model.scale.setScalar(normScale);
  model.position.set(
    -center.x * normScale,
    -center.y * normScale,
    -center.z * normScale
  );
  ```
- **Two-Layer Pivot Hierarchy**:
  - `scrollGroup` (controlled exclusively by GSAP ScrollTrigger)
  - `floatGroup` inside `scrollGroup` (controlled by the `requestAnimationFrame` loop for idle sine-wave floating + smooth mouse parallax)
  - `model` inside `floatGroup`
  This prevents GSAP scroll tweens and idle/parallax animations from fighting over the same `.position` / `.rotation` properties.

---

## 3. Responsive GSAP Scroll Choreography (`gsap.matchMedia()`)

> **CRITICAL RULE:** Never build a single static `gsap.context()` timeline on mount using initial `window.innerWidth`. If you do, resizing the browser or switching between Mobile and Desktop in DevTools will leave the 3D model stuck in the old coordinates until a manual page refresh.

Always use **`gsap.matchMedia()`** + **`invalidateOnRefresh: true`** + dynamic resizing:

1. **Define 3 Breakpoints in `gsap.matchMedia()`**:
   - `"(max-width: 767px)"` → **Mobile**:
     - Keep `x: 0` (centered horizontally)
     - Elevate `y` (`0.50` to `0.58`) so the 3D product sits in the **upper half** of portrait screens above bottom-aligned glass cards
     - Use smaller `targetSize` (e.g. `1.95`), wider camera FOV (`40°`), and further camera `z` (`7.2`) so the product never clips horizontally
   - `"(min-width: 768px) and (max-width: 1023px)"` → **Tablet**:
     - Centered `x: 0`, moderate `y` (`0.25`), `targetSize = 2.3`, `z = 6.6`
   - `"(min-width: 1024px)"` → **Desktop**:
     - Alternate `x` left/right (`0.45` → `1.15` → `-1.15` → `0.95` → `0.90`) to create asymmetric editorial balance with left/right text cards
     - `targetSize = 2.75`, `fov = 36°`, `z = 6.2`
2. **Update Scale & Camera on Resize**:
   - In `handleResize`, update `camera.fov`, `camera.position.z`, `camera.aspect`, `renderer.setSize(w, h)`, call `applyModelScale(w)`, and call `ScrollTrigger.refresh()`.
3. **Lenis Smooth Scroll Synced with GSAP**:
   - Initialize `Lenis` in `page.tsx`, wire `lenis.on("scroll", ScrollTrigger.update)`, and drive `lenis.raf(time * 1000)` inside `gsap.ticker.add(...)` with `gsap.ticker.lagSmoothing(0)` so scroll scrubbing is silky-smooth on both desktop and mobile.
   - Call `lenis.stop()` when `360° Orbit` or modals/drawers are open, and `lenis.start()` when closed.
4. **Interactive 360° Free Orbit Mode**:
   - Include an `OrbitControls` toggle (`360° Orbit` / `Exit 360°`).
   - When `orbitEnabled` is `false`: set `pointer-events-none` on the canvas container so page scrolling works seamlessly.
   - When `orbitEnabled` is `true`: set `pointer-events-auto touch-none` on the canvas container so touch-drag rotates the 3D model without scrolling the page, and pause idle float/parallax.

---

## 4. UI/UX & Editorial Design Guidelines

### A. Typography & Color System
- **Avoid generic fonts** (`Inter`, `Roboto`, `Arial`). Pair a characterful display font (`Syne` or `Clash Display`), a crisp geometric sans (`Plus Jakarta Sans`), and a monospace technical font (`JetBrains Mono`) for acoustic/hardware specs.
- **Studio Surface Palette**:
  - Background: Warm Alabaster (`#f5f5f3`) with a soft radial studio gradient
  - Primary Ink: Deep Obsidian (`#111215`)
  - Muted Ink: `#5a5d65`
  - Signal Accent: Vibrant Orange (`#f97316`) for CTAs, active progress dots, anchor points, and rim lighting

### B. Signature Visual Elements
1. **Giant Background Watermark**: Fixed full-screen brand text (`text-[22vw] font-extrabold text-black/[0.038] select-none`) behind the 3D canvas for depth.
2. **Stepped Architectural Callouts (`CalloutOverlay.tsx`)**:
   - **Desktop (`lg:block`)**: Thin SVG elbow leader lines (`1px` `rgba(17,18,21,0.28)`) terminating in an accent dot + halo ring, paired with circular icon badges. Fade out automatically after the Hero chapter.
   - **Mobile (`lg:hidden`)**: Compact horizontal pill badges below the navbar so mobile users can still tap features to jump to sections without cluttering the 3D viewport.
3. **Scrollable 5-Chapter Story**:
   - **Chapter 1 (Hero)**: Eyebrow (`NEW ARRIVAL`), bold headline, concise value prop, `EXPLORE NOW` pill button.
   - **Chapter 2 (Feature 1 + Interactive Control)**: e.g., Adaptive Noise Cancelling with live mode switcher (`Studio ANC -48 dB` / `Ambient` / `Passive`).
   - **Chapter 3 (Feature 2 + Key Metrics)**: e.g., Ergonomics/Memory Foam with 3-column monospace specs (`240g`, `14°`, `100%`).
   - **Chapter 4 (Dark Contrast Feature)**: High-contrast obsidian card (`bg-[#111215]/92 text-white`) showcasing core engineering specs.
   - **Chapter 5 (Studio Finish & Order)**: Interactive lighting/finish swatches (`Champagne`, `Obsidian`, `Silver`) that smoothly tween Three.js light colors/intensities with GSAP, plus `ORDER NOW` & `Inspect 360°` buttons.
4. **Mobile-First Chapter Alignment**:
   - Use `min-h-[100dvh] flex items-end md:items-center pt-56 pb-20 md:py-24` so cards dock cleanly in the lower half on mobile while the 3D model floats above them.
   - Include a mobile hamburger menu in `Navbar.tsx` and a compact bottom bar with `360° Orbit`, chapter dots, and a quick-access performance telemetry button.
5. **Cleanup**:
   - Always dispose `OrbitControls`, `DRACOLoader`, `PMREMGenerator`, `RoomEnvironment`, `envTarget`, `renderer`, and revert `gsap.matchMedia()` / `gsap.context()` in `useEffect` cleanup functions.

---

## 5. Build, Verification & Deployment Checklist

1. **Next.js Config**: Set `images: { unoptimized: true }` in `next.config.ts` if serving static assets cleanly.
2. **Production Build**: Run `npm run build` to verify TypeScript types, ESLint, and Next.js static generation. *(Note: `next/font/google` requires outbound network access at build time to self-host fonts.)*
3. **Run Localhost**: Start with `npm run start` (or `npm run dev` during active development) and test:
   - Model loading preloader reaches `100%` and dismisses cleanly.
   - Scrolling smoothly scrubs the 3D model through all 5 chapters.
   - Resizing between Desktop (`>=1024px`), Tablet (`768px–1023px`), and Mobile (`<768px`) dynamically updates model scale, camera framing, and GSAP scroll positions **without refreshing the page**.
   - `360° Orbit` drag/touch rotation works and cleanly hands control back when exited.
