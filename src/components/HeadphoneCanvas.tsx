"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export type StudioFinish = "champagne" | "obsidian" | "silver";

interface HeadphoneCanvasProps {
  onLoadProgress: (progress: number) => void;
  onModelReady: () => void;
  onLoadError: (msg: string) => void;
  orbitEnabled: boolean;
  finish: StudioFinish;
}

export default function HeadphoneCanvas({
  onLoadProgress,
  onModelReady,
  onLoadError,
  orbitEnabled,
  finish,
}: HeadphoneCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const rimLightRef = useRef<THREE.PointLight | null>(null);
  const keyLightRef = useRef<THREE.DirectionalLight | null>(null);
  const modelRootRef = useRef<THREE.Group | null>(null);
  const orbitEnabledRef = useRef(orbitEnabled);

  useEffect(() => {
    orbitEnabledRef.current = orbitEnabled;
    if (controlsRef.current) {
      controlsRef.current.enabled = orbitEnabled;
      controlsRef.current.enableZoom = orbitEnabled;
    }
  }, [orbitEnabled]);

  useEffect(() => {
    if (!rimLightRef.current || !keyLightRef.current) return;
    if (finish === "champagne") {
      gsap.to(rimLightRef.current.color, {
        r: 1.0,
        g: 0.48,
        b: 0.12,
        duration: 0.8,
      });
      gsap.to(rimLightRef.current, { intensity: 7, duration: 0.8 });
      gsap.to(keyLightRef.current.color, {
        r: 1.0,
        g: 0.97,
        b: 0.93,
        duration: 0.8,
      });
    } else if (finish === "obsidian") {
      gsap.to(rimLightRef.current.color, {
        r: 1.0,
        g: 0.35,
        b: 0.05,
        duration: 0.8,
      });
      gsap.to(rimLightRef.current, { intensity: 11, duration: 0.8 });
      gsap.to(keyLightRef.current.color, {
        r: 0.88,
        g: 0.9,
        b: 0.98,
        duration: 0.8,
      });
    } else {
      gsap.to(rimLightRef.current.color, {
        r: 0.65,
        g: 0.82,
        b: 1.0,
        duration: 0.8,
      });
      gsap.to(rimLightRef.current, { intensity: 6, duration: 0.8 });
      gsap.to(keyLightRef.current.color, {
        r: 1.0,
        g: 1.0,
        b: 1.0,
        duration: 0.8,
      });
    }
  }, [finish]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    // Scene
    const scene = new THREE.Scene();

    // Camera
    const isMobile = width < 768;
    const isTablet = width >= 768 && width < 1024;
    const camera = new THREE.PerspectiveCamera(
      isMobile ? 40 : 36,
      width / height,
      0.1,
      100
    );
    camera.position.set(0, 0.15, isMobile ? 7.2 : isTablet ? 6.6 : 6.2);

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Studio Environment (gives realistic reflections to metal & earcups)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.85;

    // Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.55);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff8f0, 2.4);
    keyLight.position.set(4, 6, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);
    keyLightRef.current = keyLight;

    const fillLight = new THREE.DirectionalLight(0xdbe8ff, 1.1);
    fillLight.position.set(-5, 2, 3);
    scene.add(fillLight);

    // Signature Signal Orange Rim Light
    const rimLight = new THREE.PointLight(0xf97316, 7, 14);
    rimLight.position.set(2.2, -0.4, 2.0);
    scene.add(rimLight);
    rimLightRef.current = rimLight;

    // Subtle ground shadow catcher
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 18),
      new THREE.ShadowMaterial({ opacity: 0.09 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.75;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    // OrbitControls (enabled on demand)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 3.2;
    controls.maxDistance = 9.0;
    controls.enabled = orbitEnabledRef.current;
    controlsRef.current = controls;

    // Pivot hierarchy: scrollGroup (GSAP controlled) -> floatGroup (idle + parallax) -> model
    const scrollGroup = new THREE.Group();
    const floatGroup = new THREE.Group();
    scrollGroup.add(floatGroup);
    scene.add(scrollGroup);
    modelRootRef.current = scrollGroup;

    // Initial hero pose
    scrollGroup.position.set(
      isMobile || isTablet ? 0 : 0.45,
      isMobile ? 0.55 : isTablet ? 0.25 : 0.05,
      0
    );
    scrollGroup.rotation.set(0.14, -0.48, -0.06);

    // Load OIP.glb
    const loader = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath(
      "https://www.gstatic.com/draco/versioned/decoders/1.5.7/"
    );
    loader.setDRACOLoader(dracoLoader);

    let mm: gsap.MatchMedia | null = null;
    let loadedModel: THREE.Object3D | null = null;
    const modelCenter = new THREE.Vector3();
    let modelMaxDim = 1;

    const applyModelScale = (w: number) => {
      if (!loadedModel) return;
      const mob = w < 768;
      const tab = w >= 768 && w < 1024;
      const targetSize = mob ? 1.95 : tab ? 2.3 : 2.75;
      const normScale = targetSize / modelMaxDim;
      loadedModel.scale.setScalar(normScale);
      loadedModel.position.set(
        -modelCenter.x * normScale,
        -modelCenter.y * normScale,
        -modelCenter.z * normScale
      );
    };

    const FALLBACK_MODEL_BYTES = 58317344;

    const loadModelWithProgress = async () => {
      try {
        const res = await fetch("/models/OIP.glb");
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        const contentLengthHeader = res.headers.get("Content-Length");
        const totalBytes = contentLengthHeader
          ? parseInt(contentLengthHeader, 10)
          : FALLBACK_MODEL_BYTES;

        let buffer: ArrayBuffer;

        if (res.body) {
          const reader = res.body.getReader();
          const chunks: Uint8Array[] = [];
          let received = 0;

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (value) {
              chunks.push(value);
              received += value.byteLength;
              const pct = Math.min(92, Math.round((received / totalBytes) * 92));
              onLoadProgress(pct);
            }
          }

          const merged = new Uint8Array(received);
          let offset = 0;
          for (const chunk of chunks) {
            merged.set(chunk, offset);
            offset += chunk.byteLength;
          }
          buffer = merged.buffer;
        } else {
          buffer = await res.arrayBuffer();
        }

        onLoadProgress(95);

        loader.parse(
          buffer,
          "",
          (gltf) => {
            const model = gltf.scene;

            // Auto-center and normalize scale
            const box = new THREE.Box3().setFromObject(model);
            const size = new THREE.Vector3();
            box.getSize(size);
            box.getCenter(modelCenter);

            modelMaxDim = Math.max(size.x, size.y, size.z) || 1;
            loadedModel = model;
            applyModelScale(container.clientWidth || window.innerWidth);

            model.traverse((child) => {
              if ((child as THREE.Mesh).isMesh) {
                const mesh = child as THREE.Mesh;
                mesh.castShadow = true;
                mesh.receiveShadow = true;
              }
            });

            floatGroup.add(model);
            onLoadProgress(100);
            onModelReady();

            // Setup responsive GSAP MatchMedia + ScrollTrigger Choreography
            mm = gsap.matchMedia();

            const buildTimeline = (mode: "mobile" | "tablet" | "desktop") => {
              const isMob = mode === "mobile";
              const isDesk = mode === "desktop";

              // Set initial hero pose for this breakpoint
              gsap.set(scrollGroup.position, {
                x: isDesk ? 0.45 : 0,
                y: isMob ? 0.55 : mode === "tablet" ? 0.25 : 0.05,
                z: 0,
              });
              gsap.set(scrollGroup.rotation, {
                x: 0.14,
                y: -0.48,
                z: -0.06,
              });

              const tl = gsap.timeline({
                scrollTrigger: {
                  trigger: "#scroll-stage",
                  start: "top top",
                  end: "bottom bottom",
                  scrub: 1.15,
                  invalidateOnRefresh: true,
                },
              });

              // Chapter 1 -> Chapter 2 (ANC): Rotate to show outer earcup
              tl.to(
                scrollGroup.position,
                {
                  x: isDesk ? 1.15 : 0,
                  y: isMob ? 0.58 : 0.08,
                  z: isMob ? 0.35 : 0.65,
                  ease: "power2.inOut",
                  duration: 1,
                },
                0
              )
                .to(
                  scrollGroup.rotation,
                  {
                    x: 0.08,
                    y: 0.85,
                    z: 0.05,
                    ease: "power2.inOut",
                    duration: 1,
                  },
                  0
                )
                // Chapter 2 -> Chapter 3 (Memory Foam): Reveal plush inner earpads & headband
                .to(
                  scrollGroup.position,
                  {
                    x: isDesk ? -1.15 : 0,
                    y: isMob ? 0.55 : -0.05,
                    z: isMob ? 0.45 : 0.8,
                    ease: "power2.inOut",
                    duration: 1,
                  },
                  1
                )
                .to(
                  scrollGroup.rotation,
                  {
                    x: 0.32,
                    y: -1.35,
                    z: -0.1,
                    ease: "power2.inOut",
                    duration: 1,
                  },
                  1
                )
                // Chapter 3 -> Chapter 4 (Hi-Res Acoustics): Dramatic macro angle
                .to(
                  scrollGroup.position,
                  {
                    x: isDesk ? 0.95 : 0,
                    y: isMob ? 0.5 : -0.12,
                    z: isMob ? 0.75 : 1.25,
                    ease: "power2.inOut",
                    duration: 1,
                  },
                  2
                )
                .to(
                  scrollGroup.rotation,
                  {
                    x: -0.18,
                    y: 2.35,
                    z: 0.14,
                    ease: "power2.inOut",
                    duration: 1,
                  },
                  2
                )
                // Chapter 4 -> Chapter 5 (Order / Showcase): Balanced 360 hero pose
                .to(
                  scrollGroup.position,
                  {
                    x: isDesk ? 0.9 : 0,
                    y: isMob ? 0.52 : 0.05,
                    z: 0.2,
                    ease: "power2.inOut",
                    duration: 1,
                  },
                  3
                )
                .to(
                  scrollGroup.rotation,
                  {
                    x: 0.12,
                    y: 5.75,
                    z: -0.04,
                    ease: "power2.inOut",
                    duration: 1,
                  },
                  3
                );
            };

            mm.add("(max-width: 767px)", () => {
              buildTimeline("mobile");
            });
            mm.add("(min-width: 768px) and (max-width: 1023px)", () => {
              buildTimeline("tablet");
            });
            mm.add("(min-width: 1024px)", () => {
              buildTimeline("desktop");
            });
          },
          (err) => {
            console.error("GLB parse error:", err);
            onLoadError("Failed to parse 3D model (/models/OIP.glb).");
          }
        );
      } catch (err) {
        console.error("GLB fetch error:", err);
        onLoadError("Failed to load 3D model (/models/OIP.glb).");
      }
    };

    loadModelWithProgress();

    // Subtle pointer parallax
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const handlePointerMove = (e: PointerEvent) => {
      mouse.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", handlePointerMove);

    // Resize handler
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const mob = w < 768;
      camera.fov = mob ? 40 : 36;
      camera.position.z = mob ? 7.2 : w < 1024 ? 6.6 : 6.2;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      applyModelScale(w);
      ScrollTrigger.refresh();
    };
    window.addEventListener("resize", handleResize);

    // Render loop
    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      mouse.x += (mouse.targetX - mouse.x) * 0.05;
      mouse.y += (mouse.targetY - mouse.y) * 0.05;

      if (!orbitEnabledRef.current) {
        floatGroup.position.y = Math.sin(t * 1.4) * 0.055;
        floatGroup.rotation.y = mouse.x * 0.14;
        floatGroup.rotation.x = mouse.y * 0.08;
      } else {
        controls.update();
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", handleResize);
      if (mm) mm.revert();
      controls.dispose();
      dracoLoader.dispose();
      pmremGenerator.dispose();
      roomEnv.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onLoadError, onLoadProgress, onModelReady]);

  return (
    <div
      ref={containerRef}
      className={`fixed inset-0 z-10 transition-all duration-300 ${
        orbitEnabled
          ? "pointer-events-auto touch-none cursor-grab active:cursor-grabbing"
          : "pointer-events-none"
      }`}
    />
  );
}
