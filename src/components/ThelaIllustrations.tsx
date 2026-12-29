"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/constants";
import { getCartStyle } from "@/lib/marketTheme";

/* -------------------------------------------------------------------------- */
/* 1. Cute Minimal Thela Logo Icon (Navbar / Footer)                          */
/* -------------------------------------------------------------------------- */
export function ThelaLogoIcon({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Awning */}
      <path
        d="M8 10H40L43 18C43 20.2 41.2 22 39 22C36.8 22 35 20.2 35 18C35 20.2 33.2 22 31 22C28.8 22 27 20.2 27 18C27 20.2 25.2 22 23 22C20.8 22 19 20.2 19 18C19 20.2 17.2 22 15 22C12.8 22 11 20.2 11 18C11 20.2 9.2 22 7 22C5.8 22 5 21.1 5 20L8 10Z"
        fill="#E85D04"
        stroke="#1F1A17"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Stripe highlight */}
      <path d="M18 10H24L25 18H19L18 10Z" fill="#FFF9EE" />
      <path d="M30 10H36L37 18H31L30 10Z" fill="#FFF9EE" />
      {/* Poles */}
      <line x1="11" y1="21" x2="11" y2="29" stroke="#1F1A17" strokeWidth="2.6" />
      <line x1="37" y1="21" x2="37" y2="29" stroke="#1F1A17" strokeWidth="2.6" />
      {/* Cart Body */}
      <rect
        x="8"
        y="28"
        width="32"
        height="10"
        rx="2"
        fill="#FFB800"
        stroke="#1F1A17"
        strokeWidth="2.6"
      />
      {/* Handle */}
      <path
        d="M40 31H44.5C45.3 31 46 30.3 46 29.5"
        stroke="#1F1A17"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {/* Wheels */}
      <circle
        cx="16"
        cy="40"
        r="5"
        fill="#FFF9EE"
        stroke="#1F1A17"
        strokeWidth="2.6"
      />
      <circle cx="16" cy="40" r="1.5" fill="#1F1A17" />
      <circle
        cx="32"
        cy="40"
        r="5"
        fill="#FFF9EE"
        stroke="#1F1A17"
        strokeWidth="2.6"
      />
      <circle cx="32" cy="40" r="1.5" fill="#1F1A17" />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Mini Cart Avatar (Directory cards & Category picker)                    */
/* -------------------------------------------------------------------------- */
export function MiniCartAvatar({
  category,
  className = "h-12 w-12",
}: {
  category: string;
  className?: string;
}) {
  const s = getCartStyle(category);
  return (
    <div
      className={cn(
        "shrink-0 rounded-2xl border-2 border-[#1F1A17] flex items-center justify-center p-1.5 shadow-[2px_2px_0_#1F1A17]",
        className
      )}
      style={{ backgroundColor: s.chipBg }}
    >
      <svg viewBox="0 0 64 64" fill="none" className="w-full h-full">
        {/* Striped awning */}
        <path
          d="M10 14H54L58 24H6L10 14Z"
          fill={s.awningA}
          stroke="#1F1A17"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M21 14H31L32 24H20L21 14Z" fill={s.awningB} />
        <path d="M39 14H48L50 24H39L39 14Z" fill={s.awningB} />
        {/* Scallops */}
        {[12, 25, 38, 51].map((cx) => (
          <circle
            key={cx}
            cx={cx}
            cy="24"
            r="6.2"
            fill={cx === 25 || cx === 51 ? s.awningB : s.awningA}
            stroke="#1F1A17"
            strokeWidth="2.5"
          />
        ))}
        {/* Poles */}
        <line x1="14" y1="28" x2="14" y2="39" stroke="#1F1A17" strokeWidth="3" />
        <line x1="50" y1="28" x2="50" y2="39" stroke="#1F1A17" strokeWidth="3" />
        {/* Goods hint */}
        {category === "Street Food" && (
          <>
            <rect x="20" y="33" width="14" height="6" rx="2" fill="#FFF9EE" stroke="#1F1A17" strokeWidth="2.2" />
            <circle cx="40" cy="36" r="4" fill="#10B981" stroke="#1F1A17" strokeWidth="2" />
          </>
        )}
        {category === "Vegetables" && (
          <>
            <circle cx="24" cy="36" r="4.5" fill="#E85D04" stroke="#1F1A17" strokeWidth="2" />
            <circle cx="32" cy="34" r="4.5" fill="#10B981" stroke="#1F1A17" strokeWidth="2" />
            <circle cx="40" cy="36" r="4.5" fill="#FFB800" stroke="#1F1A17" strokeWidth="2" />
          </>
        )}
        {category === "Tea & Snacks" && (
          <>
            <rect x="22" y="30" width="9" height="9" rx="2" fill="#FFF9EE" stroke="#1F1A17" strokeWidth="2.2" />
            <path d="M35 33H43L41.5 39H36.5L35 33Z" fill="#FFB800" stroke="#1F1A17" strokeWidth="2" />
          </>
        )}
        {category === "Flowers" && (
          <>
            <circle cx="23" cy="35" r="4.5" fill="#FFB800" stroke="#1F1A17" strokeWidth="2" />
            <circle cx="32" cy="34" r="4.5" fill="#FFF9EE" stroke="#1F1A17" strokeWidth="2" />
            <circle cx="41" cy="35" r="4.5" fill="#F43F5E" stroke="#1F1A17" strokeWidth="2" />
          </>
        )}
        {category === "Handicrafts" && (
          <>
            <rect x="21" y="31" width="9" height="8" rx="1.5" fill="#FFB800" stroke="#1F1A17" strokeWidth="2" />
            <circle cx="39" cy="34" r="5" fill="#E85D04" stroke="#1F1A17" strokeWidth="2" />
          </>
        )}
        {category === "Repairs" && (
          <>
            <rect x="21" y="33" width="22" height="5" rx="1.5" fill="#FFB800" stroke="#1F1A17" strokeWidth="2" />
            <circle cx="26" cy="35.5" r="1.3" fill="#1F1A17" />
          </>
        )}
        {/* Body */}
        <rect
          x="10"
          y="39"
          width="44"
          height="12"
          rx="3"
          fill={s.body}
          stroke="#1F1A17"
          strokeWidth="3"
        />
        {/* Wheels */}
        <circle cx="21" cy="53" r="6.5" fill="#FFF9EE" stroke="#1F1A17" strokeWidth="3" />
        <circle cx="21" cy="53" r="2" fill="#1F1A17" />
        <circle cx="43" cy="53" r="6.5" fill="#FFF9EE" stroke="#1F1A17" strokeWidth="3" />
        <circle cx="43" cy="53" r="2" fill="#1F1A17" />
      </svg>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Interactive Cartoonish 3D Indian Street Cart (Thela) Hero               */
/* -------------------------------------------------------------------------- */
export function InteractiveThelaHero({
  category,
  vendorCount = 0,
}: {
  category: string;
  vendorCount?: number;
}) {
  const s = getCartStyle(category);
  const stageRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 11,
      ry: (px - 0.5) * 14,
    });
  };

  return (
    <div
      ref={stageRef}
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      style={{ perspective: "1100px" }}
      className="relative w-full max-w-[520px] mx-auto select-none"
    >
      {/* Main 3D tilted toy-like street cart container */}
      <motion.div
        animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
        transition={{ type: "spring", stiffness: 200, damping: 20, mass: 0.6 }}
        className="relative rounded-[32px] border-2 border-[#1F1A17] bg-[#FDEFD1] p-5 sm:p-6 shadow-[7px_7px_0_#1F1A17] overflow-hidden"
      >
        {/* Cheerful subtle sky / paper clouds backdrop */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#DBEAFE]/75 to-transparent" />
        <div className="pointer-events-none absolute top-5 left-8 h-6 w-16 rounded-full bg-white/90 border-2 border-[#1F1A17]/20" />
        <div className="pointer-events-none absolute top-11 left-16 h-5 w-12 rounded-full bg-white/90 border-2 border-[#1F1A17]/20" />
        <div className="pointer-events-none absolute top-8 right-12 h-5 w-14 rounded-full bg-white/85 border-2 border-[#1F1A17]/20" />

        {/* Morphing Illustrated Thela SVG */}
        <AnimatePresence mode="wait">
          <motion.div
            key={category}
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="relative z-10"
          >
            <svg
              viewBox="0 0 460 350"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-full h-auto drop-shadow-sm"
              role="img"
              aria-label={`Illustrated ${category} Indian street vendor cart`}
            >
              {/* Ground Street Strip & Soft Comic Shadow */}
              <ellipse cx="228" cy="316" rx="164" ry="18" fill="#1F1A17" fillOpacity="0.16" />
              <line x1="28" y1="316" x2="432" y2="316" stroke="#1F1A17" strokeWidth="3" strokeLinecap="round" />
              <rect x="64" y="324" width="44" height="5" rx="2.5" fill="#1F1A17" fillOpacity="0.15" />
              <rect x="190" y="324" width="60" height="5" rx="2.5" fill="#1F1A17" fillOpacity="0.15" />
              <rect x="330" y="324" width="38" height="5" rx="2.5" fill="#1F1A17" fillOpacity="0.15" />

              {/* 3D Rear Support Pole & Back Frame */}
              <rect x="334" y="96" width="12" height="122" fill="#92400E" stroke="#1F1A17" strokeWidth="3" />
              <rect x="108" y="96" width="12" height="122" fill="#92400E" stroke="#1F1A17" strokeWidth="3" />

              {/* Hanging Festive Lanterns (swaying gently) */}
              <g className="lantern-sway" style={{ transformOrigin: "82px 118px" }}>
                <line x1="82" y1="112" x2="82" y2="128" stroke="#1F1A17" strokeWidth="2.5" />
                <ellipse cx="82" cy="138" rx="9" ry="11" fill="#FFB800" stroke="#1F1A17" strokeWidth="2.5" />
                <line x1="74" y1="138" x2="90" y2="138" stroke="#E85D04" strokeWidth="2" />
                <rect x="78" y="148" width="8" height="5" rx="1" fill="#E85D04" stroke="#1F1A17" strokeWidth="1.8" />
              </g>
              <g className="lantern-sway" style={{ transformOrigin: "372px 118px", animationDelay: "1.1s" }}>
                <line x1="372" y1="112" x2="372" y2="128" stroke="#1F1A17" strokeWidth="2.5" />
                <ellipse cx="372" cy="138" rx="9" ry="11" fill="#FFB800" stroke="#1F1A17" strokeWidth="2.5" />
                <line x1="364" y1="138" x2="380" y2="138" stroke="#E85D04" strokeWidth="2" />
                <rect x="368" y="148" width="8" height="5" rx="1" fill="#E85D04" stroke="#1F1A17" strokeWidth="1.8" />
              </g>

              {/* Animated Steam Puffs for Hot Food & Chai */}
              {s.hasSteam && (
                <g>
                  <circle className="steam-puff-1" cx="176" cy="166" r="10" fill="#FFFFFF" fillOpacity="0.9" stroke="#1F1A17" strokeWidth="1.5" strokeOpacity="0.25" />
                  <circle className="steam-puff-2" cx="204" cy="160" r="12" fill="#FFFFFF" fillOpacity="0.9" stroke="#1F1A17" strokeWidth="1.5" strokeOpacity="0.25" />
                  <circle className="steam-puff-3" cx="272" cy="164" r="9" fill="#FFFFFF" fillOpacity="0.9" stroke="#1F1A17" strokeWidth="1.5" strokeOpacity="0.25" />
                </g>
              )}

              {/* Counter Goods per Category */}
              {category === "Street Food" && (
                <g>
                  {/* Large Dosa Tawa */}
                  <rect x="136" y="196" width="94" height="14" rx="4" fill="#334155" stroke="#1F1A17" strokeWidth="3" />
                  <ellipse cx="183" cy="195" rx="34" ry="8" fill="#FDE68A" stroke="#1F1A17" strokeWidth="2.5" />
                  {/* Stacked Idli / Plates */}
                  <rect x="248" y="182" width="44" height="28" rx="6" fill="#E2E8F0" stroke="#1F1A17" strokeWidth="3" />
                  <ellipse cx="270" cy="182" rx="22" ry="6" fill="#FFFFFF" stroke="#1F1A17" strokeWidth="2.5" />
                  {/* Chutney bowls */}
                  <path d="M298 192H328L323 210H303L298 192Z" fill="#10B981" stroke="#1F1A17" strokeWidth="2.8" />
                  <ellipse cx="313" cy="192" rx="15" ry="4" fill="#6EE7B7" stroke="#1F1A17" strokeWidth="2" />
                </g>
              )}

              {category === "Vegetables" && (
                <g>
                  {/* Crate 1: Tomatoes */}
                  <rect x="132" y="190" width="60" height="22" rx="3" fill="#B45309" stroke="#1F1A17" strokeWidth="2.8" />
                  {[144, 158, 172, 182].map((x) => (
                    <circle key={x} cx={x} cy="186" r="10" fill="#EF4444" stroke="#1F1A17" strokeWidth="2.5" />
                  ))}
                  {/* Crate 2: Greens */}
                  <rect x="200" y="188" width="64" height="24" rx="3" fill="#B45309" stroke="#1F1A17" strokeWidth="2.8" />
                  {[214, 232, 248].map((x, i) => (
                    <circle key={x} cx={x} cy={i === 1 ? 178 : 184} r="13" fill="#10B981" stroke="#1F1A17" strokeWidth="2.5" />
                  ))}
                  {/* Crate 3: Lemons & Onions */}
                  <rect x="272" y="190" width="56" height="22" rx="3" fill="#B45309" stroke="#1F1A17" strokeWidth="2.8" />
                  {[284, 300, 316].map((x) => (
                    <circle key={x} cx={x} cy="186" r="9.5" fill="#FFB800" stroke="#1F1A17" strokeWidth="2.5" />
                  ))}
                </g>
              )}

              {category === "Tea & Snacks" && (
                <g>
                  {/* Brass Samovar / Chai Kettle */}
                  <rect x="148" y="170" width="54" height="42" rx="10" fill="#D97706" stroke="#1F1A17" strokeWidth="3" />
                  <rect x="158" y="160" width="34" height="12" rx="4" fill="#FFB800" stroke="#1F1A17" strokeWidth="2.8" />
                  <path d="M202 184H218V194H202" stroke="#1F1A17" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  {/* Cutting Chai Glasses Rack */}
                  <rect x="228" y="194" width="60" height="18" rx="3" fill="#FFF9EE" stroke="#1F1A17" strokeWidth="2.8" />
                  {[238, 256, 274].map((x) => (
                    <path key={x} d={`M${x} 178H${x + 11}L${x + 9.5} 195H${x + 1.5}L${x} 178Z`} fill="#E85D04" stroke="#1F1A17" strokeWidth="2.2" />
                  ))}
                  {/* Bun Maska / Samosa Dome */}
                  <path d="M294 210C294 188 326 188 326 210Z" fill="#FFB800" stroke="#1F1A17" strokeWidth="2.8" />
                </g>
              )}

              {category === "Flowers" && (
                <g>
                  {/* Hanging Jasmine Garlands along Awning */}
                  {[126, 166, 206, 246, 286, 326].map((x) => (
                    <g key={x}>
                      <circle cx={x} cy="126" r="7" fill="#FFF9EE" stroke="#1F1A17" strokeWidth="2" />
                      <circle cx={x} cy="138" r="7" fill="#FFB800" stroke="#1F1A17" strokeWidth="2" />
                      <circle cx={x} cy="150" r="6" fill="#E85D04" stroke="#1F1A17" strokeWidth="2" />
                    </g>
                  ))}
                  {/* Flower Baskets */}
                  <path d="M138 190H214L204 212H148L138 190Z" fill="#D97706" stroke="#1F1A17" strokeWidth="2.8" />
                  {[152, 168, 184, 198].map((x) => (
                    <circle key={x} cx={x} cy="186" r="10" fill="#FFB800" stroke="#1F1A17" strokeWidth="2.3" />
                  ))}
                  <path d="M242 190H318L308 212H252L242 190Z" fill="#D97706" stroke="#1F1A17" strokeWidth="2.8" />
                  {[256, 272, 288, 302].map((x) => (
                    <circle key={x} cx={x} cy="186" r="10" fill="#F472B6" stroke="#1F1A17" strokeWidth="2.3" />
                  ))}
                </g>
              )}

              {category === "Handicrafts" && (
                <g>
                  {/* Stacked Channapatna Wooden Toys */}
                  <rect x="142" y="186" width="38" height="24" rx="4" fill="#3B82F6" stroke="#1F1A17" strokeWidth="2.8" />
                  <rect x="149" y="168" width="24" height="18" rx="4" fill="#FFB800" stroke="#1F1A17" strokeWidth="2.8" />
                  <circle cx="161" cy="159" r="9" fill="#E85D04" stroke="#1F1A17" strokeWidth="2.6" />
                  {/* Painted Clay Pots */}
                  <ellipse cx="234" cy="196" rx="22" ry="18" fill="#E85D04" stroke="#1F1A17" strokeWidth="3" />
                  <rect x="220" y="172" width="28" height="10" rx="3" fill="#FFB800" stroke="#1F1A17" strokeWidth="2.6" />
                  <ellipse cx="292" cy="198" rx="18" ry="14" fill="#10B981" stroke="#1F1A17" strokeWidth="3" />
                  <rect x="280" y="179" width="24" height="8" rx="3" fill="#FFF9EE" stroke="#1F1A17" strokeWidth="2.5" />
                </g>
              )}

              {/* Front Awning Poles */}
              <rect x="92" y="106" width="10" height="108" fill="#D97706" stroke="#1F1A17" strokeWidth="3" />
              <rect x="356" y="106" width="10" height="108" fill="#D97706" stroke="#1F1A17" strokeWidth="3" />

              {/* Cartoonish 3D Canopy Roof + Striped Scallops */}
              <path
                d="M78 44H382L404 98H56L78 44Z"
                fill={s.awningA}
                stroke="#1F1A17"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
              {/* Alternating awning stripes */}
              {[124, 210, 296].map((x) => (
                <path
                  key={x}
                  d={`M${x} 44H${x + 42}L${x + 46} 98H${x - 4}L${x} 44Z`}
                  fill={s.awningB}
                  stroke="#1F1A17"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
              ))}
              {/* Scalloped front valances */}
              {[78, 121, 164, 207, 250, 293, 336, 379].map((cx, i) => (
                <path
                  key={cx}
                  d={`M${cx - 21.5} 98H${cx + 21.5}V107C${cx + 21.5} 118.8 ${cx + 11.8} 126 ${cx} 126C${cx - 11.8} 126 ${cx - 21.5} 118.8 ${cx - 21.5} 107V98Z`}
                  fill={i % 2 === 1 ? s.awningB : s.awningA}
                  stroke="#1F1A17"
                  strokeWidth="3"
                />
              ))}

              {/* 3D Push Handle Bar */}
              <path
                d="M366 226H406C414 226 420 220 420 212"
                stroke="#1F1A17"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <circle cx="420" cy="212" r="6" fill="#E85D04" stroke="#1F1A17" strokeWidth="3" />

              {/* 3D Wooden Counter Top Lip */}
              <rect
                x="78"
                y="208"
                width="302"
                height="16"
                rx="5"
                fill="#B45309"
                stroke="#1F1A17"
                strokeWidth="3.5"
              />

              {/* Cart Side Depth Panel (3D Perspective Illusion!) */}
              <path
                d="M356 224H376V278H356V224Z"
                fill="#1F1A17"
                fillOpacity="0.22"
                stroke="#1F1A17"
                strokeWidth="3"
                strokeLinejoin="round"
              />

              {/* Main Colorful Cart Body */}
              <rect
                x="88"
                y="224"
                width="268"
                height="62"
                rx="8"
                fill={s.body}
                stroke="#1F1A17"
                strokeWidth="3.5"
              />

              {/* Front Signboard Plaque */}
              <rect
                x="130"
                y="236"
                width="184"
                height="36"
                rx="8"
                fill="#FFF9EE"
                stroke="#1F1A17"
                strokeWidth="3"
              />
              <text
                x="222"
                y="259"
                textAnchor="middle"
                fill="#1F1A17"
                fontFamily="JetBrains Mono, monospace"
                fontSize="13.5"
                fontWeight="700"
                letterSpacing="1"
              >
                {s.signText}
              </text>

              {/* Corner Rivets */}
              <circle cx="102" cy="238" r="3" fill="#1F1A17" />
              <circle cx="102" cy="272" r="3" fill="#1F1A17" />
              <circle cx="342" cy="238" r="3" fill="#1F1A17" />
              <circle cx="342" cy="272" r="3" fill="#1F1A17" />

              {/* Left Spoked Wheel (gently spinning) */}
              <g style={{ transformOrigin: "148px 286px" }} className="wheel-spin">
                <circle cx="148" cy="286" r="28" fill="#1F1A17" />
                <circle cx="148" cy="286" r="21" fill="#FFF9EE" stroke="#1F1A17" strokeWidth="3" />
                <line x1="148" y1="265" x2="148" y2="307" stroke="#1F1A17" strokeWidth="3" />
                <line x1="127" y1="286" x2="169" y2="286" stroke="#1F1A17" strokeWidth="3" />
                <line x1="133" y1="271" x2="163" y2="301" stroke="#1F1A17" strokeWidth="2.5" />
                <line x1="163" y1="271" x2="133" y2="301" stroke="#1F1A17" strokeWidth="2.5" />
                <circle cx="148" cy="286" r="7" fill="#E85D04" stroke="#1F1A17" strokeWidth="2.5" />
              </g>

              {/* Right Spoked Wheel (gently spinning) */}
              <g style={{ transformOrigin: "298px 286px" }} className="wheel-spin">
                <circle cx="298" cy="286" r="28" fill="#1F1A17" />
                <circle cx="298" cy="286" r="21" fill="#FFF9EE" stroke="#1F1A17" strokeWidth="3" />
                <line x1="298" y1="265" x2="298" y2="307" stroke="#1F1A17" strokeWidth="3" />
                <line x1="277" y1="286" x2="319" y2="286" stroke="#1F1A17" strokeWidth="3" />
                <line x1="283" y1="271" x2="313" y2="301" stroke="#1F1A17" strokeWidth="2.5" />
                <line x1="313" y1="271" x2="283" y2="301" stroke="#1F1A17" strokeWidth="2.5" />
                <circle cx="298" cy="286" r="7" fill="#E85D04" stroke="#1F1A17" strokeWidth="2.5" />
              </g>
            </svg>
          </motion.div>
        </AnimatePresence>

        {/* Actionable Footer Bar wired to real DB count & routes */}
        <div className="mt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border-2 border-[#1F1A17] bg-[#FFF9EE] px-4 py-3">
          <div>
            <p className="font-display text-sm font-extrabold text-[#1F1A17]">
              {category}
              <span className="ml-2 font-mono text-[11px] font-bold text-[#10B981]">
                {vendorCount} registered
              </span>
            </p>
            <p className="text-xs font-medium text-[#1F1A17]/70">{s.tagline}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={`/directory?category=${encodeURIComponent(category)}`}
              className="sticker-btn inline-flex items-center gap-1 rounded-xl bg-white px-3 py-1.5 text-xs font-extrabold text-[#1F1A17]"
            >
              Browse
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href={`/register?category=${encodeURIComponent(category)}`}
              className="sticker-btn inline-flex items-center gap-1 rounded-xl bg-[#FFB800] px-3 py-1.5 text-xs font-extrabold text-[#1F1A17]"
            >
              + Register
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
