"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import {
  ArrowDown,
  ArrowRight,
  AudioWaveform,
  BatteryCharging,
  Disc3,
  Orbit,
  Play,
  RotateCcw,
  Sliders,
  Sparkles,
} from "lucide-react";
import HeadphoneCanvas, { StudioFinish } from "@/components/HeadphoneCanvas";
import Navbar from "@/components/Navbar";
import CalloutOverlay from "@/components/CalloutOverlay";
import OrderDrawer from "@/components/OrderDrawer";

gsap.registerPlugin(ScrollTrigger);

const CHAPTERS = [
  { id: "hero", label: "Overview" },
  { id: "anc", label: "Noise Cancelling" },
  { id: "comfort", label: "Memory Foam" },
  { id: "acoustics", label: "Hi-Res Audio" },
  { id: "order", label: "Studio & Order" },
];

type AncMode = "anc" | "transparency" | "off";

export default function HomePage() {
  const [loadProgress, setLoadProgress] = useState(0);
  const [modelReady, setModelReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeChapter, setActiveChapter] = useState(0);
  const [orbitEnabled, setOrbitEnabled] = useState(false);
  const [finish, setFinish] = useState<StudioFinish>("champagne");
  const [ancMode, setAncMode] = useState<AncMode>("anc");
  const [cartCount, setCartCount] = useState(2);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [perfModalOpen, setPerfModalOpen] = useState(false);

  const pageRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const handleLoadProgress = useCallback((pct: number) => {
    setLoadProgress(pct);
  }, []);

  const handleModelReady = useCallback(() => {
    setModelReady(true);
  }, []);

  const handleLoadError = useCallback((msg: string) => {
    setLoadError(msg);
  }, []);

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { duration: 1.2 });
    } else {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  // Initialize Lenis smooth scrolling synced with GSAP ScrollTrigger
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Pause Lenis when 360° orbit or modals are open
  useEffect(() => {
    if (!lenisRef.current) return;
    if (orbitEnabled || drawerOpen || perfModalOpen) {
      lenisRef.current.stop();
    } else {
      lenisRef.current.start();
    }
  }, [orbitEnabled, drawerOpen, perfModalOpen]);

  // GSAP ScrollTrigger for active chapter tracking & text reveals
  useEffect(() => {
    const ctx = gsap.context(() => {
      CHAPTERS.forEach((chap, idx) => {
        const el = document.getElementById(chap.id);
        if (!el) return;

        ScrollTrigger.create({
          trigger: el,
          start: "top 55%",
          end: "bottom 45%",
          onEnter: () => setActiveChapter(idx),
          onEnterBack: () => setActiveChapter(idx),
        });

        const reveals = el.querySelectorAll(".reveal-up");
        if (reveals.length > 0 && idx > 0) {
          gsap.fromTo(
            reveals,
            { y: 36, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.85,
              stagger: 0.1,
              ease: "power3.out",
              scrollTrigger: {
                trigger: el,
                start: "top 72%",
                toggleActions: "play none none reverse",
              },
            }
          );
        }
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={pageRef} className="relative min-h-screen studio-grain">
      {/* Preloader Overlay */}
      {!modelReady && !loadError && (
        <div className="fixed inset-0 z-50 bg-[#f5f5f3] flex flex-col items-center justify-center px-6">
          <div className="flex items-center gap-1.5 mb-5">
            <span className="w-1 h-4 bg-[#f97316] rounded-full animate-pulse" />
            <span className="w-1 h-8 bg-[#f97316] rounded-full animate-pulse delay-75" />
            <span className="w-1 h-11 bg-[#f97316] rounded-full animate-pulse delay-150" />
            <span className="w-1 h-6 bg-[#f97316] rounded-full animate-pulse delay-200" />
            <span className="w-1 h-4 bg-[#f97316] rounded-full animate-pulse delay-300" />
          </div>
          <p className="font-display text-lg font-bold tracking-[0.2em] text-[#111215]">
            FYNITE ECHO
          </p>
          <p className="text-xs text-[#5a5d65] mt-1 font-mono-spec">
            CALIBRATING 3D ACOUSTIC STAGE · {loadProgress}%
          </p>
          <div className="w-56 h-[3px] bg-black/10 rounded-full overflow-hidden mt-4">
            <div
              className="h-full bg-[#f97316] transition-all duration-200"
              style={{ width: `${loadProgress}%` }}
            />
          </div>
        </div>
      )}

      {loadError && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-red-600 text-white text-xs px-4 py-2 rounded-full shadow-lg">
          {loadError}
        </div>
      )}

      {/* Fixed Giant Background Watermark */}
      <div className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center overflow-hidden select-none">
        <span className="font-display font-extrabold text-[22vw] leading-none tracking-[-0.04em] text-black/[0.038]">
          FYNITE
        </span>
      </div>

      {/* Fixed 3D WebGL Stage */}
      <HeadphoneCanvas
        onLoadProgress={handleLoadProgress}
        onModelReady={handleModelReady}
        onLoadError={handleLoadError}
        orbitEnabled={orbitEnabled}
        finish={finish}
      />

      {/* Top Navigation */}
      <Navbar
        cartCount={cartCount}
        onOpenCart={() => setDrawerOpen(true)}
        onScrollTo={scrollToSection}
      />

      {/* Hero Stepped Callouts */}
      <CalloutOverlay
        visible={activeChapter === 0 && !orbitEnabled && modelReady}
        onSelectFeature={scrollToSection}
      />

      {/* Right-Edge Vertical Progress Dots */}
      <div className="fixed right-6 top-1/2 -translate-y-1/2 z-30 hidden md:flex flex-col items-center gap-3">
        {CHAPTERS.map((chap, idx) => {
          const active = activeChapter === idx;
          return (
            <button
              key={chap.id}
              onClick={() => scrollToSection(chap.id)}
              title={chap.label}
              aria-label={`Jump to ${chap.label}`}
              className="group relative flex items-center justify-center w-4 h-4 cursor-pointer"
            >
              <span
                className={`rounded-full transition-all duration-300 ${
                  active
                    ? "w-2.5 h-2.5 bg-[#f97316] shadow-[0_0_10px_rgba(249,115,22,0.7)]"
                    : "w-1.5 h-1.5 bg-black/25 group-hover:bg-black/60"
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Right-Edge Vertical Scroll Rail */}
      <button
        onClick={() =>
          scrollToSection(
            activeChapter < CHAPTERS.length - 1
              ? CHAPTERS[activeChapter + 1].id
              : "hero"
          )
        }
        className="fixed right-0 bottom-0 z-30 hidden md:flex flex-col items-center justify-center gap-4 w-12 h-44 bg-black/[0.04] hover:bg-black/[0.08] backdrop-blur-sm border-l border-t border-black/[0.06] transition-colors cursor-pointer"
      >
        <span className="[writing-mode:vertical-rl] rotate-180 text-[10px] font-semibold tracking-[0.22em] text-[#5a5d65] uppercase">
          {activeChapter < CHAPTERS.length - 1
            ? "SCROLL TO EXPLORE"
            : "BACK TO TOP"}
        </span>
        <ArrowDown
          className={`w-3.5 h-3.5 text-[#f97316] transition-transform duration-300 ${
            activeChapter === CHAPTERS.length - 1 ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Floating Bottom Controls (Mobile + Desktop) */}
      <div className="fixed bottom-4 sm:bottom-6 left-4 sm:left-6 right-4 sm:right-auto z-30 flex items-center justify-between sm:justify-start gap-2 pointer-events-none">
        <button
          onClick={() => setOrbitEnabled((prev) => !prev)}
          className={`pointer-events-auto flex items-center gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full text-[11px] sm:text-xs font-semibold tracking-wide border transition-all cursor-pointer shadow-sm ${
            orbitEnabled
              ? "bg-[#111215] text-white border-[#111215]"
              : "bg-white/88 backdrop-blur-md text-[#111215] border-black/10 hover:border-[#f97316]"
          }`}
        >
          {orbitEnabled ? (
            <>
              <RotateCcw className="w-3.5 h-3.5 text-[#f97316]" />
              <span>Exit 360°</span>
            </>
          ) : (
            <>
              <Orbit className="w-3.5 h-3.5 text-[#f97316]" />
              <span>360° Orbit</span>
            </>
          )}
        </button>

        {/* Mobile Chapter Dots */}
        <div className="pointer-events-auto flex md:hidden items-center gap-2 px-3 py-2 rounded-full bg-white/85 backdrop-blur-md border border-black/10 shadow-sm">
          {CHAPTERS.map((chap, idx) => {
            const active = activeChapter === idx;
            return (
              <button
                key={chap.id}
                onClick={() => scrollToSection(chap.id)}
                aria-label={`Jump to ${chap.label}`}
                className={`rounded-full transition-all duration-300 cursor-pointer ${
                  active ? "w-4 h-1.5 bg-[#f97316]" : "w-1.5 h-1.5 bg-black/25"
                }`}
              />
            );
          })}
        </div>

        {/* Mobile Performance Telemetry Trigger */}
        <button
          onClick={() => setPerfModalOpen(true)}
          aria-label="Acoustic Telemetry"
          className="pointer-events-auto flex lg:hidden items-center justify-center w-9 h-9 rounded-full bg-[#121316] text-white border border-white/10 shadow-md cursor-pointer"
        >
          <Play className="w-3.5 h-3.5 text-[#f97316] fill-[#f97316] ml-0.5" />
        </button>
      </div>

      {/* Bottom-Right Dark Performance Card (matches inspiration) */}
      <button
        onClick={() => setPerfModalOpen(true)}
        className="fixed bottom-6 right-16 z-30 hidden lg:flex items-center gap-3.5 bg-[#121316] hover:bg-[#1b1d22] text-white p-2 pr-5 rounded-2xl shadow-xl border border-white/10 transition-all hover:-translate-y-0.5 cursor-pointer"
      >
        <div className="relative w-14 h-12 rounded-xl overflow-hidden bg-gradient-to-br from-[#f97316]/80 via-[#7c2d12] to-[#111215] flex items-center justify-center shrink-0">
          <AudioWaveform className="w-6 h-6 text-white/90" />
          <span className="absolute inset-0 flex items-center justify-center bg-black/20">
            <span className="w-6 h-6 rounded-full bg-[#f97316] flex items-center justify-center shadow-md">
              <Play className="w-2.5 h-2.5 text-white fill-white ml-0.5" />
            </span>
          </span>
        </div>
        <div className="text-left">
          <p className="text-[10px] tracking-[0.18em] text-white/60 uppercase">
            ENGINEERED
          </p>
          <p className="text-xs font-semibold tracking-[0.06em] text-white uppercase">
            FOR PERFORMANCE
          </p>
        </div>
      </button>

      {/* Scrollable 5-Chapter Stage */}
      <main id="scroll-stage" className="relative z-20 pointer-events-none">
        {/* CHAPTER 1: HERO */}
        <section
          id="hero"
          className="min-h-[100dvh] flex items-end md:items-center px-4 sm:px-6 md:px-14 lg:px-20 pt-56 md:pt-24 pb-20 md:pb-16"
        >
          <div className="pointer-events-auto w-full md:w-auto max-w-md bg-white/75 md:bg-transparent backdrop-blur-md md:backdrop-blur-none p-6 sm:p-7 md:p-0 rounded-3xl md:rounded-none border border-black/[0.06] md:border-none shadow-[0_20px_50px_-20px_rgba(0,0,0,0.08)] md:shadow-none">
            <p className="text-[11px] sm:text-xs font-semibold tracking-[0.22em] text-[#f97316] uppercase mb-2 sm:mb-3">
              NEW ARRIVAL
            </p>
            <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-[64px] leading-[1.03] tracking-[-0.03em] text-[#111215]">
              Hear Beyond
              <br />
              Limits.
            </h1>
            <p className="mt-3 sm:mt-5 text-sm sm:text-base text-[#5a5d65] leading-relaxed max-w-xs">
              Engineered for those who demand more from every beat.
            </p>

            <div className="mt-6 sm:mt-8 flex items-center gap-4">
              <button
                onClick={() => scrollToSection("anc")}
                className="group inline-flex items-center gap-3 pl-5 pr-2 py-2 rounded-full bg-white/95 border border-black/15 hover:border-[#f97316] shadow-sm transition-all cursor-pointer"
              >
                <span className="text-xs font-semibold tracking-[0.12em] uppercase text-[#111215]">
                  EXPLORE NOW
                </span>
                <span className="w-8 h-8 rounded-full bg-[#f97316] text-white flex items-center justify-center transition-transform duration-300 group-hover:translate-x-0.5">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* CHAPTER 2: ADAPTIVE NOISE CANCELLING */}
        <section
          id="anc"
          className="min-h-[100dvh] flex items-end md:items-center px-4 sm:px-6 md:px-14 lg:px-20 pt-56 pb-20 md:py-24"
        >
          <div className="pointer-events-auto w-full md:w-auto max-w-md bg-white/82 backdrop-blur-md p-6 sm:p-8 rounded-3xl border border-black/[0.06] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.08)]">
            <p className="reveal-up text-[11px] font-semibold tracking-[0.2em] text-[#f97316] uppercase">
              01 · ACOUSTIC ISOLATION
            </p>
            <h2 className="reveal-up font-display font-bold text-3xl sm:text-4xl text-[#111215] mt-2 leading-tight">
              Adaptive Noise Cancelling.
            </h2>
            <p className="reveal-up mt-4 text-sm text-[#5a5d65] leading-relaxed">
              Eight precision beamforming microphones sample ambient frequencies
              48,000 times per second, sculpting an oasis of pure studio silence.
            </p>

            {/* Interactive ANC Mode Switcher */}
            <div className="reveal-up mt-6">
              <p className="text-[10px] font-mono-spec uppercase tracking-[0.16em] text-[#8c9099] mb-2.5">
                Interactive Acoustic Profile
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "anc", label: "Studio ANC", stat: "-48 dB" },
                    { id: "transparency", label: "Ambient", stat: "Natural" },
                    { id: "off", label: "Passive", stat: "-18 dB" },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    onClick={() => setAncMode(mode.id)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      ancMode === mode.id
                        ? "bg-[#111215] text-white border-[#111215]"
                        : "bg-white text-[#111215] border-black/10 hover:border-[#f97316]"
                    }`}
                  >
                    <p className="text-xs font-semibold">{mode.label}</p>
                    <p
                      className={`text-[11px] font-mono-spec mt-0.5 ${
                        ancMode === mode.id
                          ? "text-[#f97316]"
                          : "text-[#5a5d65]"
                      }`}
                    >
                      {mode.stat}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CHAPTER 3: PREMIUM MEMORY FOAM */}
        <section
          id="comfort"
          className="min-h-[100dvh] flex items-end md:items-center justify-end px-4 sm:px-6 md:px-14 lg:px-20 pt-56 pb-20 md:py-24"
        >
          <div className="pointer-events-auto w-full md:w-auto max-w-md bg-white/82 backdrop-blur-md p-6 sm:p-8 rounded-3xl border border-black/[0.06] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.08)]">
            <p className="reveal-up text-[11px] font-semibold tracking-[0.2em] text-[#f97316] uppercase">
              02 · ERGONOMIC ARCHITECTURE
            </p>
            <h2 className="reveal-up font-display font-bold text-3xl sm:text-4xl text-[#111215] mt-2 leading-tight">
              Zero-Pressure Memory Foam.
            </h2>
            <p className="reveal-up mt-4 text-sm text-[#5a5d65] leading-relaxed">
              Dual-density viscoelastic cushions wrapped in breathable acoustic
              protein leather contour effortlessly to your profile for all-day
              listening.
            </p>

            <div className="reveal-up grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-black/10">
              <div>
                <p className="font-mono-spec text-xl font-semibold text-[#111215]">
                  240g
                </p>
                <p className="text-[11px] text-[#5a5d65]">Featherweight</p>
              </div>
              <div>
                <p className="font-mono-spec text-xl font-semibold text-[#111215]">
                  14°
                </p>
                <p className="text-[11px] text-[#5a5d65]">Pivot Gimbal</p>
              </div>
              <div>
                <p className="font-mono-spec text-xl font-semibold text-[#f97316]">
                  100%
                </p>
                <p className="text-[11px] text-[#5a5d65]">Acoustic Seal</p>
              </div>
            </div>
          </div>
        </section>

        {/* CHAPTER 4: HI-RES SOUND QUALITY */}
        <section
          id="acoustics"
          className="min-h-[100dvh] flex items-end md:items-center px-4 sm:px-6 md:px-14 lg:px-20 pt-56 pb-20 md:py-24"
        >
          <div className="pointer-events-auto w-full md:w-auto max-w-md bg-[#111215]/92 text-white backdrop-blur-md p-6 sm:p-8 rounded-3xl border border-white/10 shadow-2xl">
            <p className="reveal-up text-[11px] font-semibold tracking-[0.2em] text-[#f97316] uppercase">
              03 · REFERENCE TRANSDUCERS
            </p>
            <h2 className="reveal-up font-display font-bold text-3xl sm:text-4xl mt-2 leading-tight">
              Hi-Res Spatial Sound.
            </h2>
            <p className="reveal-up mt-4 text-sm text-white/70 leading-relaxed">
              Custom 40mm beryllium-coated dynamic drivers deliver sub-bass
              authority and crystalline highs with ultra-low harmonic distortion.
            </p>

            <div className="reveal-up mt-6 space-y-3">
              <div className="flex items-center justify-between py-2.5 border-b border-white/10 text-xs">
                <span className="flex items-center gap-2 text-white/70">
                  <Disc3 className="w-4 h-4 text-[#f97316]" /> Driver Architecture
                </span>
                <span className="font-mono-spec font-semibold">
                  40mm Beryllium
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5 border-b border-white/10 text-xs">
                <span className="flex items-center gap-2 text-white/70">
                  <Sliders className="w-4 h-4 text-[#f97316]" /> Frequency Response
                </span>
                <span className="font-mono-spec font-semibold">
                  20 Hz – 40 kHz
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5 text-xs">
                <span className="flex items-center gap-2 text-white/70">
                  <BatteryCharging className="w-4 h-4 text-[#f97316]" /> Studio
                  Endurance
                </span>
                <span className="font-mono-spec font-semibold">
                  60 Hours ANC
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* CHAPTER 5: STUDIO FINISH & ORDER */}
        <section
          id="order"
          className="min-h-[100dvh] flex items-end md:items-center px-4 sm:px-6 md:px-14 lg:px-20 pt-56 pb-24 md:py-24"
        >
          <div className="pointer-events-auto w-full md:w-auto max-w-md bg-white/85 backdrop-blur-md p-6 sm:p-8 rounded-3xl border border-black/[0.06] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.08)]">
            <div className="reveal-up inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f97316]/10 text-[#f97316] text-[11px] font-semibold tracking-[0.15em] uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ready for Studio</span>
            </div>
            <h2 className="reveal-up font-display font-bold text-3xl sm:text-4xl text-[#111215] mt-3 leading-tight">
              FYNITE ECHO
            </h2>
            <p className="reveal-up mt-3 text-sm text-[#5a5d65] leading-relaxed">
              Select a studio lighting finish below or enable 360° Free Orbit to
              inspect every contour of the hardware.
            </p>

            {/* Studio Finish Swatches */}
            <div className="reveal-up flex items-center gap-3 mt-6">
              {(
                [
                  {
                    id: "champagne",
                    label: "Champagne",
                    bg: "linear-gradient(135deg, #e7dfd5 0%, #9a948c 60%, #f97316 100%)",
                  },
                  {
                    id: "obsidian",
                    label: "Obsidian",
                    bg: "linear-gradient(135deg, #2b2d33 0%, #111215 70%, #f97316 100%)",
                  },
                  {
                    id: "silver",
                    label: "Silver",
                    bg: "linear-gradient(135deg, #f3f4f6 0%, #b8c2cc 65%, #60a5fa 100%)",
                  },
                ] as const
              ).map((sw) => (
                <button
                  key={sw.id}
                  onClick={() => setFinish(sw.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs font-medium transition-all cursor-pointer ${
                    finish === sw.id
                      ? "bg-[#111215] text-white border-[#111215]"
                      : "bg-white text-[#111215] border-black/10 hover:border-[#f97316]"
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-black/15"
                    style={{ background: sw.bg }}
                  />
                  <span>{sw.label}</span>
                </button>
              ))}
            </div>

            <div className="reveal-up mt-7 flex flex-wrap items-center gap-3">
              <button
                onClick={() => setDrawerOpen(true)}
                className="flex-1 min-w-[170px] py-3.5 px-6 rounded-full bg-[#f97316] hover:bg-[#ea660c] text-white font-semibold text-xs tracking-[0.12em] uppercase shadow-[0_12px_25px_-8px_rgba(249,115,22,0.55)] transition-all cursor-pointer"
              >
                ORDER NOW — $449
              </button>
              <button
                onClick={() => setOrbitEnabled((v) => !v)}
                className="py-3.5 px-5 rounded-full bg-white border border-black/15 hover:border-[#f97316] text-xs font-semibold text-[#111215] transition-all cursor-pointer"
              >
                {orbitEnabled ? "Lock Scroll" : "Inspect 360°"}
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Order Configurator Drawer */}
      <OrderDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        finish={finish}
        onSelectFinish={setFinish}
        cartCount={cartCount}
        onAddToCart={() => setCartCount((c) => c + 1)}
      />

      {/* Engineered For Performance Modal */}
      {perfModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
          <div
            onClick={() => setPerfModalOpen(false)}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          />
          <div className="relative z-10 w-full max-w-lg bg-[#111215] text-white rounded-3xl p-8 border border-white/10 shadow-2xl">
            <p className="text-[11px] font-semibold tracking-[0.2em] text-[#f97316] uppercase">
              ACOUSTIC TELEMETRY
            </p>
            <h3 className="font-display text-2xl font-bold mt-2">
              Engineered for Performance.
            </h3>
            <p className="text-sm text-white/70 mt-3 leading-relaxed">
              FYNITE ECHO pairs lossless USB-C &amp; aptX Lossless wireless
              playback with real-time spatial head tracking.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3 text-xs">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                <p className="text-white/50">THD @ 1kHz</p>
                <p className="font-mono-spec text-lg font-semibold text-[#f97316] mt-1">
                  &lt; 0.08%
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                <p className="text-white/50">Bluetooth Latency</p>
                <p className="font-mono-spec text-lg font-semibold text-white mt-1">
                  24 ms
                </p>
              </div>
            </div>
            <button
              onClick={() => setPerfModalOpen(false)}
              className="mt-6 w-full py-3 rounded-full bg-[#f97316] hover:bg-[#ea660c] text-white text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer"
            >
              Close Telemetry
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
