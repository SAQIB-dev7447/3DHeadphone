"use client";

import React from "react";
import { Activity, Layers, Volume2 } from "lucide-react";

interface CalloutOverlayProps {
  visible: boolean;
  onSelectFeature: (sectionId: string) => void;
}

export default function CalloutOverlay({
  visible,
  onSelectFeature,
}: CalloutOverlayProps) {
  return (
    <>
      {/* Desktop Stepped Architectural Callouts */}
      <div
        className={`pointer-events-none fixed inset-0 z-20 hidden lg:block transition-all duration-500 ${
          visible ? "opacity-100 scale-100" : "opacity-0 scale-95"
        }`}
      >
        {/* 1. Adaptive Noise Cancelling (Top-Left of model) */}
        <button
          onClick={() => onSelectFeature("anc")}
          className="pointer-events-auto group absolute top-[26%] left-[31%] flex items-center gap-3 cursor-pointer"
        >
          <div className="text-right">
            <p className="text-xs font-semibold text-[#111215] group-hover:text-[#f97316] transition-colors">
              Adaptive
            </p>
            <p className="text-xs text-[#5a5d65]">Noise Cancelling</p>
          </div>

          <div className="relative w-8 h-8 rounded-full bg-white shadow-md border border-black/5 flex items-center justify-center group-hover:border-[#f97316]/50 transition-colors">
            <Activity className="w-3.5 h-3.5 text-[#f97316]" />
          </div>

          <svg
            width="88"
            height="68"
            viewBox="0 0 88 68"
            fill="none"
            className="overflow-visible -ml-1 mt-10"
          >
            <path
              d="M0 4 H44 V60 H82"
              stroke="rgba(17,18,21,0.28)"
              strokeWidth="1"
            />
            <circle cx="82" cy="60" r="3.5" fill="#f97316" />
            <circle
              cx="82"
              cy="60"
              r="7"
              stroke="#f97316"
              strokeOpacity="0.35"
              strokeWidth="1"
            />
          </svg>
        </button>

        {/* 2. Premium Memory Foam (Top-Right of model) */}
        <button
          onClick={() => onSelectFeature("comfort")}
          className="pointer-events-auto group absolute top-[21%] right-[13%] flex items-center gap-3 cursor-pointer"
        >
          <svg
            width="115"
            height="46"
            viewBox="0 0 115 46"
            fill="none"
            className="overflow-visible -mr-1 mb-4"
          >
            <path
              d="M115 38 H66 V6 H4"
              stroke="rgba(17,18,21,0.28)"
              strokeWidth="1"
            />
            <circle cx="4" cy="6" r="3.5" fill="#f97316" />
            <circle
              cx="4"
              cy="6"
              r="7"
              stroke="#f97316"
              strokeOpacity="0.35"
              strokeWidth="1"
            />
          </svg>

          <div className="relative w-8 h-8 rounded-full bg-white shadow-md border border-black/5 flex items-center justify-center group-hover:border-[#f97316]/50 transition-colors">
            <Layers className="w-3.5 h-3.5 text-[#f97316]" />
          </div>

          <div className="text-left">
            <p className="text-xs font-semibold text-[#111215] group-hover:text-[#f97316] transition-colors">
              Premium
            </p>
            <p className="text-xs text-[#5a5d65]">Memory Foam</p>
          </div>
        </button>

        {/* 3. Hi-Res Sound Quality (Middle-Right of model) */}
        <button
          onClick={() => onSelectFeature("acoustics")}
          className="pointer-events-auto group absolute top-[50%] right-[15%] flex items-center gap-3 cursor-pointer"
        >
          <svg
            width="96"
            height="54"
            viewBox="0 0 96 54"
            fill="none"
            className="overflow-visible -mr-1 mt-6"
          >
            <path
              d="M96 8 H46 V48 H4"
              stroke="rgba(17,18,21,0.28)"
              strokeWidth="1"
            />
            <circle cx="4" cy="48" r="3.5" fill="#f97316" />
            <circle
              cx="4"
              cy="48"
              r="7"
              stroke="#f97316"
              strokeOpacity="0.35"
              strokeWidth="1"
            />
          </svg>

          <div className="relative w-8 h-8 rounded-full bg-white shadow-md border border-black/5 flex items-center justify-center group-hover:border-[#f97316]/50 transition-colors">
            <Volume2 className="w-3.5 h-3.5 text-[#f97316]" />
          </div>

          <div className="text-left">
            <p className="text-xs font-semibold text-[#111215] group-hover:text-[#f97316] transition-colors">
              Hi-Res
            </p>
            <p className="text-xs text-[#5a5d65]">Sound Quality</p>
          </div>
        </button>
      </div>

      {/* Mobile / Tablet Compact Feature Callout Pills */}
      <div
        className={`pointer-events-none fixed top-[70px] left-0 right-0 z-20 flex lg:hidden justify-center gap-2 px-4 transition-all duration-300 ${
          visible
            ? "opacity-100 translate-y-0"
            : "opacity-0 -translate-y-2 pointer-events-none"
        }`}
      >
        <button
          onClick={() => onSelectFeature("anc")}
          className="pointer-events-auto flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-black/10 shadow-sm text-[11px] font-medium text-[#111215] cursor-pointer"
        >
          <Activity className="w-3 h-3 text-[#f97316]" />
          <span>ANC</span>
        </button>
        <button
          onClick={() => onSelectFeature("comfort")}
          className="pointer-events-auto flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-black/10 shadow-sm text-[11px] font-medium text-[#111215] cursor-pointer"
        >
          <Layers className="w-3 h-3 text-[#f97316]" />
          <span>Memory Foam</span>
        </button>
        <button
          onClick={() => onSelectFeature("acoustics")}
          className="pointer-events-auto flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-black/10 shadow-sm text-[11px] font-medium text-[#111215] cursor-pointer"
        >
          <Volume2 className="w-3 h-3 text-[#f97316]" />
          <span>Hi-Res</span>
        </button>
      </div>
    </>
  );
}
