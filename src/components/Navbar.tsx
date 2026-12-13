"use client";

import React, { useState } from "react";
import { ShoppingBag, ArrowRight, Menu, X } from "lucide-react";

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  onScrollTo: (id: string) => void;
}

const NAV_ITEMS = [
  { label: "SHOP", target: "order" },
  { label: "TECHNOLOGY", target: "anc" },
  { label: "SUPPORT", target: "comfort" },
  { label: "DESIGN", target: "acoustics" },
  { label: "FAQ's", target: "order" },
];

export default function Navbar({
  cartCount,
  onOpenCart,
  onScrollTo,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleMobileNav = (target: string) => {
    setMobileMenuOpen(false);
    onScrollTo(target);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-[#f5f5f3]/80 backdrop-blur-md border-b border-black/[0.05]">
      <div className="px-4 sm:px-6 md:px-12 py-3.5 md:py-5 flex items-center justify-between">
        {/* Brand */}
        <button
          onClick={() => handleMobileNav("hero")}
          className="flex items-center gap-2.5 sm:gap-3 group cursor-pointer"
          aria-label="Fynite Echo Home"
        >
          <div className="flex items-center gap-[2.5px] sm:gap-[3px] h-5 sm:h-6">
            <span className="w-[2.5px] h-2 bg-[#f97316] rounded-full transition-all duration-300 group-hover:h-4" />
            <span className="w-[2.5px] h-4 bg-[#f97316] rounded-full transition-all duration-300 group-hover:h-2" />
            <span className="w-[2.5px] h-5 sm:h-6 bg-[#f97316] rounded-full transition-all duration-300 group-hover:h-5" />
            <span className="w-[2.5px] h-3 sm:h-3.5 bg-[#f97316] rounded-full transition-all duration-300 group-hover:h-6" />
            <span className="w-[2.5px] h-2 bg-[#f97316] rounded-full transition-all duration-300 group-hover:h-3" />
          </div>
          <span className="font-display font-bold tracking-[0.12em] sm:tracking-[0.14em] text-xs sm:text-sm md:text-base text-[#111215] whitespace-nowrap">
            FYNITE ECHO
          </span>
        </button>

        {/* Center Nav (Desktop) */}
        <nav className="hidden lg:flex items-center gap-9">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.label}
              onClick={() => onScrollTo(item.target)}
              className="text-[11px] font-semibold tracking-[0.16em] text-[#111215]/75 hover:text-[#f97316] transition-colors cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-4">
          <button
            onClick={onOpenCart}
            className="relative p-2 rounded-full hover:bg-black/5 transition-colors cursor-pointer"
            aria-label="Open shopping bag"
          >
            <ShoppingBag className="w-5 h-5 text-[#111215]" strokeWidth={1.75} />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#f97316] text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
                {cartCount}
              </span>
            )}
          </button>

          <button
            onClick={onOpenCart}
            className="group flex items-center gap-1.5 sm:gap-2.5 bg-[#f97316] hover:bg-[#ea660c] text-[#111215] font-semibold text-[10px] sm:text-xs tracking-[0.08em] sm:tracking-[0.1em] uppercase pl-3.5 sm:pl-5 pr-3 sm:pr-4 py-2 sm:py-2.5 rounded-full shadow-[0_10px_25px_-8px_rgba(249,115,22,0.55)] transition-all duration-300 hover:scale-[1.02] cursor-pointer whitespace-nowrap"
          >
            <span className="text-white">ORDER NOW</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#111215] transition-transform duration-300 group-hover:translate-x-0.5" />
          </button>

          {/* Mobile Hamburger Toggle */}
          <button
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-full hover:bg-black/5 transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5 text-[#111215]" />
            ) : (
              <Menu className="w-5 h-5 text-[#111215]" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <nav className="lg:hidden px-4 pb-5 pt-2 border-t border-black/[0.05] bg-[#f5f5f3]/95 backdrop-blur-lg flex flex-col gap-1">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.label}
              onClick={() => handleMobileNav(item.target)}
              className="w-full text-left py-2.5 px-3 rounded-xl text-xs font-semibold tracking-[0.16em] text-[#111215]/80 hover:text-[#f97316] hover:bg-black/[0.03] transition-colors cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}
