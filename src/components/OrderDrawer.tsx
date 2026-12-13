"use client";

import React, { useState } from "react";
import { X, Check, ShieldCheck, Truck, Sparkles } from "lucide-react";
import { StudioFinish } from "./HeadphoneCanvas";

interface OrderDrawerProps {
  open: boolean;
  onClose: () => void;
  finish: StudioFinish;
  onSelectFinish: (finish: StudioFinish) => void;
  cartCount: number;
  onAddToCart: () => void;
}

const FINISH_OPTIONS: {
  id: StudioFinish;
  name: string;
  subtitle: string;
  swatch: string;
}[] = [
  {
    id: "champagne",
    name: "Champagne Titanium",
    subtitle: "Warm Anodized Halo",
    swatch: "linear-gradient(135deg, #e7dfd5 0%, #9a948c 55%, #f97316 100%)",
  },
  {
    id: "obsidian",
    name: "Obsidian Copper",
    subtitle: "Deep Studio Matte",
    swatch: "linear-gradient(135deg, #25262b 0%, #111215 65%, #ea580c 100%)",
  },
  {
    id: "silver",
    name: "Glacier Silver",
    subtitle: "Cool Machined Alloy",
    swatch: "linear-gradient(135deg, #f3f4f6 0%, #b8c2cc 60%, #60a5fa 100%)",
  },
];

export default function OrderDrawer({
  open,
  onClose,
  finish,
  onSelectFinish,
  cartCount,
  onAddToCart,
}: OrderDrawerProps) {
  const [checkedOut, setCheckedOut] = useState(false);

  if (!open) return null;

  const selected =
    FINISH_OPTIONS.find((f) => f.id === finish) ?? FINISH_OPTIONS[0];

  const handleCheckout = () => {
    onAddToCart();
    setCheckedOut(true);
    setTimeout(() => {
      setCheckedOut(false);
    }, 2600);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/35 backdrop-blur-sm transition-opacity"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 w-full max-w-md bg-[#f5f5f3] h-full shadow-2xl border-l border-black/10 p-7 flex flex-col justify-between overflow-y-auto">
        <div>
          <div className="flex items-center justify-between pb-5 border-b border-black/10">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#f97316]">
                FLAGSHIP EDITION
              </p>
              <h2 className="font-display text-2xl font-bold text-[#111215] mt-0.5">
                FYNITE ECHO
              </h2>
            </div>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white border border-black/10 flex items-center justify-center hover:bg-black/5 transition-colors cursor-pointer"
              aria-label="Close drawer"
            >
              <X className="w-4 h-4 text-[#111215]" />
            </button>
          </div>

          {/* Price & Bag Status */}
          <div className="mt-6 flex items-baseline justify-between">
            <div>
              <span className="font-display text-3xl font-bold text-[#111215]">
                $449
              </span>
              <span className="text-xs text-[#5a5d65] ml-2">USD</span>
            </div>
            <span className="text-xs font-mono-spec bg-white px-3 py-1 rounded-full border border-black/10 text-[#111215]">
              {cartCount} in bag
            </span>
          </div>

          {/* Studio Lighting / Finish Selector */}
          <div className="mt-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5a5d65] mb-3">
              Studio Finish &amp; Lighting — {selected.name}
            </p>
            <div className="space-y-2.5">
              {FINISH_OPTIONS.map((opt) => {
                const active = opt.id === finish;
                return (
                  <button
                    key={opt.id}
                    onClick={() => onSelectFinish(opt.id)}
                    className={`w-full flex items-center justify-between p-3.5 rounded-2xl border transition-all cursor-pointer ${
                      active
                        ? "bg-white border-[#f97316] shadow-sm"
                        : "bg-white/60 border-black/8 hover:bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className="w-8 h-8 rounded-full border border-black/10 shadow-inner shrink-0"
                        style={{ background: opt.swatch }}
                      />
                      <div className="text-left">
                        <p className="text-sm font-semibold text-[#111215]">
                          {opt.name}
                        </p>
                        <p className="text-xs text-[#5a5d65]">{opt.subtitle}</p>
                      </div>
                    </div>
                    {active && (
                      <span className="w-6 h-6 rounded-full bg-[#f97316] text-white flex items-center justify-center">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Included in the box */}
          <div className="mt-7 bg-white rounded-2xl p-4 border border-black/8 space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5a5d65]">
              Included in Box
            </p>
            <div className="flex items-center gap-3 text-xs text-[#111215]">
              <Sparkles className="w-4 h-4 text-[#f97316] shrink-0" />
              <span>Hard-shell acoustic travel case &amp; USB-C lossless cable</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-[#111215]">
              <Truck className="w-4 h-4 text-[#f97316] shrink-0" />
              <span>Complimentary express shipping worldwide</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-[#111215]">
              <ShieldCheck className="w-4 h-4 text-[#f97316] shrink-0" />
              <span>2-year FYNITE Care acoustic warranty</span>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="pt-6 border-t border-black/10 mt-6">
          <button
            onClick={handleCheckout}
            className="w-full py-4 rounded-full bg-[#f97316] hover:bg-[#ea660c] text-white font-semibold text-sm tracking-[0.1em] uppercase shadow-[0_14px_30px_-8px_rgba(249,115,22,0.55)] transition-all cursor-pointer"
          >
            {checkedOut ? "Added to Your Bag ✓" : "Add to Bag — $449"}
          </button>
        </div>
      </aside>
    </div>
  );
}
