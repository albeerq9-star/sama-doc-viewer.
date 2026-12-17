import React from 'react';
import {
  AArrowDown,
  AArrowUp,
  Check,
  List,
  MousePointerClick,
  RotateCcw,
} from 'lucide-react';
import {
  clampFontScale,
  FONT_SCALE_DEFAULT,
  FONT_SCALE_MAX,
  FONT_SCALE_MIN,
  FONT_SCALE_STEP,
  FONT_SECTION_MAP,
} from '../data/fontSections';
import type { FontScales, FontSectionId } from '../types/bol';

interface Props {
  visible: boolean;
  drawerOpen: boolean;
  drawerOnFonts: boolean;
  selectedSection: FontSectionId | null;
  fontScales: FontScales;
  onChangeScale: (id: FontSectionId, value: number) => void;
  onShiftAll: (delta: number) => void;
  onOpenFontsList: () => void;
  onDone: () => void;
}

export const FloatingFontBar: React.FC<Props> = ({
  visible,
  drawerOpen,
  drawerOnFonts,
  selectedSection,
  fontScales,
  onChangeScale,
  onShiftAll,
  onOpenFontsList,
  onDone,
}) => {
  if (!visible) return null;

  const meta = selectedSection ? FONT_SECTION_MAP[selectedSection] : null;
  const value = selectedSection ? fontScales[selectedSection] ?? FONT_SCALE_DEFAULT : FONT_SCALE_DEFAULT;
  const modified = value !== FONT_SCALE_DEFAULT;
  const ratio = ((value - FONT_SCALE_MIN) / (FONT_SCALE_MAX - FONT_SCALE_MIN)) * 100;

  return (
    <div
      dir="rtl"
      className={`no-print pointer-events-none fixed bottom-3 sm:bottom-4 left-3 right-3 sm:left-40 z-30 flex justify-center transition-all ${
        drawerOpen ? 'lg:right-[412px]' : 'sm:right-4'
      }`}
    >
      <div
        role="region"
        aria-label="شريط التحكم بحجم خط الفقرة"
        className="pointer-events-auto w-full sm:w-auto max-w-[680px] rounded-xl bg-[#0F2238]/96 backdrop-blur-md text-white border border-[#C4A04E]/60 shadow-[0_12px_32px_rgba(15,34,56,0.34)] px-3 py-2.5 sm:px-3.5 sm:py-2"
      >
        {meta && selectedSection ? (
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
            {/* Selected paragraph title */}
            <div className="flex items-center justify-between sm:justify-start gap-2 min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#9A7B38] text-white shrink-0">
                  ص{meta.page}
                </span>
                <span className="text-[12px] font-bold text-[#F9F6EE] truncate max-w-[200px] sm:max-w-[220px]">
                  {meta.labelAr}
                </span>
              </div>

              {/* Mobile quick actions */}
              <div className="flex sm:hidden items-center gap-1 shrink-0">
                {!drawerOnFonts && (
                  <button
                    type="button"
                    onClick={onOpenFontsList}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-[#F2E1A9] cursor-pointer"
                  >
                    <List className="w-3 h-3" />
                    <span>الكل</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onDone}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#E6CC84] text-[#0F2238] text-[11px] font-bold cursor-pointer"
                >
                  <Check className="w-3 h-3 stroke-[2.5]" />
                  <span>تم</span>
                </button>
              </div>
            </div>

            {/* Slider + A- / A+ */}
            <div dir="ltr" className="flex items-center gap-1.5 flex-1 sm:flex-initial">
              <button
                type="button"
                onClick={() => onChangeScale(selectedSection, clampFontScale(value - FONT_SCALE_STEP))}
                disabled={value <= FONT_SCALE_MIN}
                aria-label="تصغير خط الفقرة المحددة"
                title="تصغير 5% (-)"
                className="h-7 px-1.5 rounded-md bg-white/10 hover:bg-white/20 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center text-white transition cursor-pointer"
              >
                <AArrowDown className="w-4 h-4" />
              </button>

              <input
                type="range"
                min={FONT_SCALE_MIN}
                max={FONT_SCALE_MAX}
                step={FONT_SCALE_STEP}
                value={value}
                aria-label={`حجم خط ${meta.labelAr}`}
                onChange={(e) =>
                  onChangeScale(selectedSection, clampFontScale(Number(e.target.value)))
                }
                className="font-slider flex-1 sm:w-28"
                style={{
                  background: `linear-gradient(to right, #E6CC84 0%, #E6CC84 ${ratio}%, rgba(255,255,255,0.22) ${ratio}%, rgba(255,255,255,0.22) 100%)`,
                }}
              />

              <button
                type="button"
                onClick={() => onChangeScale(selectedSection, clampFontScale(value + FONT_SCALE_STEP))}
                disabled={value >= FONT_SCALE_MAX}
                aria-label="تكبير خط الفقرة المحددة"
                title="تكبير 5% (+)"
                className="h-7 px-1.5 rounded-md bg-white/10 hover:bg-white/20 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center text-[#F2E1A9] transition cursor-pointer"
              >
                <AArrowUp className="w-4 h-4" />
              </button>

              <span
                className={`font-mono-code text-[11.5px] font-semibold min-w-[46px] text-center px-1.5 py-0.5 rounded ${
                  modified ? 'bg-[#9A7B38]/40 text-[#F2E1A9] border border-[#E6CC84]/50' : 'text-white/90'
                }`}
              >
                {value}%
              </span>

              <button
                type="button"
                onClick={() => onChangeScale(selectedSection, FONT_SCALE_DEFAULT)}
                disabled={!modified}
                aria-label="إرجاع حجم خط الفقرة إلى 100%"
                title="إرجاع إلى 100%"
                className="h-7 w-7 rounded-md bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center text-[#E6CC84] transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Desktop list & done buttons */}
            <div className="hidden sm:flex items-center gap-1.5 border-s border-white/15 ps-2.5 shrink-0">
              {!drawerOnFonts && (
                <button
                  type="button"
                  onClick={onOpenFontsList}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-[#F2E1A9] transition cursor-pointer"
                >
                  <List className="w-3.5 h-3.5" />
                  <span>القائمة</span>
                </button>
              )}
              <button
                type="button"
                onClick={onDone}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#E6CC84] hover:bg-[#F2E1A9] text-[#0F2238] text-[11.5px] font-bold transition cursor-pointer"
              >
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>تم</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 text-[12px] text-[#F9F6EE] min-w-0">
              <MousePointerClick className="w-4 h-4 text-[#E6CC84] shrink-0" />
              <span className="truncate">انقر على أي فقرة في الوثيقة لتكبير أو تصغير خطها</span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => onShiftAll(-FONT_SCALE_STEP)}
                title="تصغير جميع الفقرات 5%"
                aria-label="تصغير جميع الفقرات"
                className="h-7 px-2 rounded-md bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-white inline-flex items-center gap-1 cursor-pointer"
              >
                <AArrowDown className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">الكل</span>
              </button>
              <button
                type="button"
                onClick={() => onShiftAll(FONT_SCALE_STEP)}
                title="تكبير جميع الفقرات 5%"
                aria-label="تكبير جميع الفقرات"
                className="h-7 px-2 rounded-md bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-[#F2E1A9] inline-flex items-center gap-1 cursor-pointer"
              >
                <AArrowUp className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">الكل</span>
              </button>
              {!drawerOnFonts && (
                <button
                  type="button"
                  onClick={onOpenFontsList}
                  className="h-7 px-2 rounded-md bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-[#F2E1A9] inline-flex items-center gap-1 cursor-pointer"
                >
                  <List className="w-3.5 h-3.5" />
                  <span>القائمة</span>
                </button>
              )}
              <button
                type="button"
                onClick={onDone}
                className="h-7 px-2.5 rounded-md bg-[#E6CC84] hover:bg-[#F2E1A9] text-[#0F2238] text-[11.5px] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>تم</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
