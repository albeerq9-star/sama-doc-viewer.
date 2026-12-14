import { SamaSeal } from "./Logos";

/**
 * Flowing top frame inspired by Saudi Central Bank stationery:
 * deep green field, gold movement ribbons and a quiet geometric texture.
 * It is part of the sticky app chrome, so the editor never overlaps it.
 */
export default function TopBand() {
  return (
    <div className="no-print sama-topband relative h-[44px] overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 16% 20%, #d6bc85 0, transparent 32%), radial-gradient(circle at 82% 10%, #8ccbb2 0, transparent 38%), repeating-linear-gradient(120deg, rgba(255,255,255,0.16) 0 1px, transparent 1px 11px)",
        }}
      />
      <div aria-hidden="true" className="topband-shine pointer-events-none absolute inset-y-0 -left-1/3 w-1/2 skew-x-12" />

      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[14px] w-full"
        viewBox="0 0 1440 20"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="topband-gold" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#8a6a34" stopOpacity="0.05" />
            <stop offset="25%" stopColor="#d6bc85" stopOpacity="0.9" />
            <stop offset="55%" stopColor="#f6ecd4" stopOpacity="0.98" />
            <stop offset="80%" stopColor="#c9a865" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#8a6a34" stopOpacity="0.05" />
          </linearGradient>
          <linearGradient id="topband-mint" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#8fd0b7" stopOpacity="0" />
            <stop offset="45%" stopColor="#a8dcc7" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#8fd0b7" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M0 10 C 240 -2, 420 18, 700 8 S 1120 -4, 1440 10 V20 H0 Z" fill="url(#topband-mint)" opacity="0.55" />
        <path d="M0 16 C 260 7, 520 19, 760 13 S 1180 5, 1440 14" fill="none" stroke="url(#topband-gold)" strokeWidth="1.8" />
        <path d="M0 19 C 300 13, 600 20, 900 16 S 1260 11, 1440 18" fill="none" stroke="#f3e7cb" strokeOpacity="0.4" strokeWidth="0.8" />
      </svg>

      <div className="relative z-10 mx-auto flex h-full max-w-[1220px] items-center justify-between gap-2 px-3 sm:px-7">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full border border-[#d6bc85]/60 bg-[#f8f5ea] shadow-[0_2px_7px_-3px_rgba(0,0,0,0.5)]">
            <SamaSeal size={21} tone="outline" />
          </span>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-[9px] font-semibold tracking-[0.12em] text-[#e5d5ae] sm:text-[9.5px]">
              منظومة الوثائق المصرفية الرسمية
            </p>
            <p className="truncate text-[10.5px] font-bold text-white sm:text-[12px]">
              وثيقة تحويل داخلية معتمدة
            </p>
          </div>
        </div>

        <div className="hidden items-center gap-2 sm:flex">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-2 py-1 text-[8.5px] font-semibold text-[#e9f4ee] backdrop-blur-sm">
            <span className="h-[4px] w-[4px] rounded-full bg-[#a8e0ca]" />
            هوية بصرية مستوحاة من وثائق البنك المركزي السعودي
          </span>
          <span dir="ltr" className="doc-number inline-flex items-center gap-1.5 rounded-full border border-[#d6bc85]/40 bg-[#062e24]/35 px-2 py-[3px] text-[8px] font-bold tracking-[0.06em] text-[#efdfb9]">
            SAMA STYLE · 2026
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:hidden">
          <span className="inline-flex items-center gap-1 rounded-full border border-[#d6bc85]/40 bg-white/10 px-1.5 py-[3px] text-[8px] font-bold text-[#f0e3c4]">
            <span className="h-[3px] w-[3px] rounded-full bg-[#d6bc85]" />
            معتمد
          </span>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-px bg-[#d6bc85]/50" />
    </div>
  );
}
