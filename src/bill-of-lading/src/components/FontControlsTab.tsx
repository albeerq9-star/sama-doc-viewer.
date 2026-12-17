import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AArrowDown,
  AArrowUp,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ListFilter,
  Minus,
  MousePointerClick,
  Plus,
  RotateCcw,
} from 'lucide-react';
import {
  clampFontScale,
  countModifiedFontScales,
  FONT_SCALE_DEFAULT,
  FONT_SCALE_MAX,
  FONT_SCALE_MIN,
  FONT_SCALE_PRESETS,
  FONT_SCALE_STEP,
  FONT_SECTION_MAP,
  FONT_SECTIONS,
  TERM_SECTION_IDS,
  type FontSectionMeta,
} from '../data/fontSections';
import type { FontScales, FontSectionId } from '../types/bol';

interface Props {
  fontScales: FontScales;
  includePage2: boolean;
  autoExpandPages: boolean;
  onToggleAutoExpand: () => void;
  fontMode: boolean;
  onToggleFontMode: () => void;
  selectedSection: FontSectionId | null;
  onFocusSection: (id: FontSectionId) => void;
  onHoverSection: (id: FontSectionId | null) => void;
  onSetSectionScale: (id: FontSectionId, value: number) => void;
  onSetManyScales: (ids: FontSectionId[], value: number) => void;
  onShiftManyScales: (ids: FontSectionId[] | 'all', delta: number) => void;
  onSetAllScales: (value: number) => void;
  onResetAllFonts: () => void;
  pageOverflow: { p1: number; p2: number };
}

function sliderTrackStyle(value: number): React.CSSProperties {
  const ratio = ((value - FONT_SCALE_MIN) / (FONT_SCALE_MAX - FONT_SCALE_MIN)) * 100;
  return {
    background: `linear-gradient(to right, #9A7B38 0%, #9A7B38 ${ratio}%, #D8D3C8 ${ratio}%, #D8D3C8 100%)`,
  };
}

interface RowProps {
  meta: FontSectionMeta;
  value: number;
  selected: boolean;
  compact?: boolean;
  rowRef?: (el: HTMLDivElement | null) => void;
  onFocus: () => void;
  onHover: (hovering: boolean) => void;
  onChange: (val: number) => void;
}

const FontSectionRow: React.FC<RowProps> = ({
  meta,
  value,
  selected,
  compact = false,
  rowRef,
  onFocus,
  onHover,
  onChange,
}) => {
  const modified = value !== FONT_SCALE_DEFAULT;

  return (
    <div
      ref={rowRef}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      className={`rounded-md border transition-colors ${
        compact ? 'px-2.5 py-1.5' : 'px-2.5 py-2'
      } ${
        selected
          ? 'bg-[#F6F1E3] border-[#9A7B38] ring-1 ring-[#9A7B38]/60'
          : modified
          ? 'bg-[#FDFBF5] border-[#C4A04E]/65 hover:border-[#9A7B38]'
          : 'bg-white border-[#E2DDD0] hover:border-[#B8B0A0]'
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <button
          type="button"
          onClick={onFocus}
          className="text-start text-[11.5px] font-semibold text-[#0F2238] hover:text-[#745A20] truncate cursor-pointer flex-1 min-w-0"
          title="انقر لتحديد هذه الفقرة والانتقال إليها في الوثيقة"
        >
          {meta.labelAr}
        </button>

        <div className="flex items-center gap-1 shrink-0">
          {modified && (
            <button
              type="button"
              onClick={() => onChange(FONT_SCALE_DEFAULT)}
              title="إرجاع إلى 100%"
              aria-label={`إرجاع حجم خط ${meta.labelAr} إلى 100%`}
              className="p-0.5 rounded text-[#745A20] hover:bg-[#EAE3CE] transition cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          )}
          <span
            dir="ltr"
            className={`font-mono-code text-[10.5px] font-semibold px-1.5 py-[1px] rounded min-w-[42px] text-center ${
              modified
                ? 'bg-[#0F2238] text-[#F2E1A9]'
                : 'bg-[#F1EFE9] text-[#526071]'
            }`}
          >
            {value}%
          </span>
        </div>
      </div>

      <div dir="ltr" className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onChange(clampFontScale(value - FONT_SCALE_STEP))}
          disabled={value <= FONT_SCALE_MIN}
          aria-label={`تصغير خط ${meta.labelAr}`}
          className="w-6 h-6 rounded border border-[#CBD2DC] bg-[#FAF9F5] hover:bg-[#EAE6DC] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-[#0F2238] shrink-0 cursor-pointer transition"
        >
          <Minus className="w-3 h-3" />
        </button>
        <input
          type="range"
          min={FONT_SCALE_MIN}
          max={FONT_SCALE_MAX}
          step={FONT_SCALE_STEP}
          value={value}
          aria-label={`حجم خط ${meta.labelAr}`}
          onChange={(e) => onChange(clampFontScale(Number(e.target.value)))}
          className="font-slider flex-1 min-w-0"
          style={sliderTrackStyle(value)}
        />
        <button
          type="button"
          onClick={() => onChange(clampFontScale(value + FONT_SCALE_STEP))}
          disabled={value >= FONT_SCALE_MAX}
          aria-label={`تكبير خط ${meta.labelAr}`}
          className="w-6 h-6 rounded border border-[#CBD2DC] bg-[#FAF9F5] hover:bg-[#EAE6DC] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-[#0F2238] shrink-0 cursor-pointer transition"
        >
          <Plus className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};

export const FontControlsTab: React.FC<Props> = ({
  fontScales,
  includePage2,
  autoExpandPages,
  onToggleAutoExpand,
  fontMode,
  onToggleFontMode,
  selectedSection,
  onFocusSection,
  onHoverSection,
  onSetSectionScale,
  onSetManyScales,
  onShiftManyScales,
  onSetAllScales,
  onResetAllFonts,
  pageOverflow,
}) => {
  const [pageFilter, setPageFilter] = useState<1 | 2>(1);
  const [onlyModified, setOnlyModified] = useState(false);
  const [termsExpanded, setTermsExpanded] = useState(false);
  const rowRefs = useRef<Partial<Record<FontSectionId, HTMLDivElement | null>>>({});

  const totalModified = useMemo(() => countModifiedFontScales(fontScales), [fontScales]);
  const p1Modified = useMemo(() => countModifiedFontScales(fontScales, 1), [fontScales]);
  const p2Modified = useMemo(() => countModifiedFontScales(fontScales, 2), [fontScales]);

  const effectivePage: 1 | 2 = includePage2 ? pageFilter : 1;

  // Check if all sections currently share one uniform value (for preset highlight)
  const uniformValue = useMemo(() => {
    const first = fontScales[FONT_SECTIONS[0].id] ?? FONT_SCALE_DEFAULT;
    return FONT_SECTIONS.every((s) => (fontScales[s.id] ?? FONT_SCALE_DEFAULT) === first)
      ? first
      : null;
  }, [fontScales]);

  // Terms master stats
  const termsStats = useMemo(() => {
    const vals = TERM_SECTION_IDS.map((id) => fontScales[id] ?? FONT_SCALE_DEFAULT);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const avg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length / 5) * 5;
    const modifiedCount = vals.filter((v) => v !== FONT_SCALE_DEFAULT).length;
    return { isUniform: min === max, value: min === max ? min : avg, min, max, modifiedCount };
  }, [fontScales]);

  // Sync page filter, terms accordion, and scroll position when a section is clicked on the sheet
  useEffect(() => {
    if (!selectedSection) return;
    const meta = FONT_SECTION_MAP[selectedSection];
    if (!meta) return;
    if (meta.page === 2 && !includePage2) return;
    setPageFilter(meta.page);
    if (meta.isTermClause) {
      setTermsExpanded(true);
    }
    if (onlyModified && (fontScales[selectedSection] ?? FONT_SCALE_DEFAULT) === FONT_SCALE_DEFAULT) {
      setOnlyModified(false);
    }
    const timer = window.setTimeout(() => {
      rowRefs.current[selectedSection]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
    return () => window.clearTimeout(timer);
    // Only react when selectedSection changes so dragging sliders never jumps scroll
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSection, includePage2]);

  useEffect(() => {
    if (totalModified === 0 && onlyModified) setOnlyModified(false);
  }, [totalModified, onlyModified]);

  const groupedSections = useMemo(() => {
    const items = FONT_SECTIONS.filter((s) => {
      if (s.page !== effectivePage) return false;
      if (s.isTermClause) return false;
      if (onlyModified && (fontScales[s.id] ?? FONT_SCALE_DEFAULT) === FONT_SCALE_DEFAULT) {
        return false;
      }
      return true;
    });
    const map = new Map<string, FontSectionMeta[]>();
    for (const item of items) {
      const list = map.get(item.group) ?? [];
      list.push(item);
      map.set(item.group, list);
    }
    return Array.from(map.entries());
  }, [effectivePage, onlyModified, fontScales]);

  const termItems = useMemo(
    () =>
      FONT_SECTIONS.filter(
        (s) =>
          s.isTermClause &&
          (!onlyModified || (fontScales[s.id] ?? FONT_SCALE_DEFAULT) !== FONT_SCALE_DEFAULT)
      ),
    [onlyModified, fontScales]
  );

  const pageIds = useMemo(
    () => FONT_SECTIONS.filter((s) => s.page === effectivePage).map((s) => s.id),
    [effectivePage]
  );

  const currentOverflow = effectivePage === 1 ? pageOverflow.p1 : pageOverflow.p2;

  return (
    <div className="space-y-4">
      {/* Direct interactive selection toggle */}
      <button
        type="button"
        onClick={onToggleFontMode}
        className={`w-full flex items-center justify-between gap-2.5 p-2.5 rounded-md border text-start transition cursor-pointer ${
          fontMode
            ? 'bg-[#0F2238] border-[#0F2238] text-white shadow-xs'
            : 'bg-white border-[#CBD2DC] text-[#0F2238] hover:border-[#9A7B38]'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={`w-8 h-8 rounded-md flex items-center justify-center shrink-0 ${
              fontMode ? 'bg-[#9A7B38] text-white' : 'bg-[#F6F1E3] text-[#745A20]'
            }`}
          >
            <MousePointerClick className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-[12px] font-bold leading-tight">
              التحديد المباشر على الوثيقة
            </div>
            <div
              className={`text-[10.5px] leading-snug mt-0.5 ${
                fontMode ? 'text-[#E9DFC6]/85' : 'text-[#64748B]'
              }`}
            >
              {fontMode
                ? 'مفعّل — انقر أي فقرة في الورقة لتغيير حجم خطها'
                : 'انقر لتفعيل اختيار الفقرات مباشرةً من الورقة'}
            </div>
          </div>
        </div>
        <span
          className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
            fontMode
              ? 'bg-[#E6CC84] text-[#0F2238]'
              : 'bg-[#F1EFE9] text-[#526071]'
          }`}
        >
          {fontMode ? 'مفعّل' : 'إيقاف'}
        </span>
      </button>

      {/* Global quick controls */}
      <div className="p-3 rounded-md bg-white border border-[#DDD8CE] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11.5px] font-bold text-[#0F2238]">
            تحكم سريع بجميع الفقرات
          </span>
          {totalModified > 0 && (
            <button
              type="button"
              onClick={onResetAllFonts}
              className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#745A20] hover:text-[#0F2238] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>إعادة ضبط الخطوط ({totalModified})</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => onShiftManyScales('all', FONT_SCALE_STEP)}
            className="inline-flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md border border-[#9A7B38]/70 bg-[#F6F1E3] hover:bg-[#EFE6CD] text-[11.5px] font-semibold text-[#0F2238] transition cursor-pointer"
          >
            <AArrowUp className="w-4 h-4 text-[#745A20]" />
            <span>تكبير الكل</span>
            <span className="font-mono-code text-[10px] text-[#745A20]" dir="ltr">+5%</span>
          </button>
          <button
            type="button"
            onClick={() => onShiftManyScales('all', -FONT_SCALE_STEP)}
            className="inline-flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md border border-[#CBD2DC] bg-[#FAF9F5] hover:bg-[#EFECE3] text-[11.5px] font-semibold text-[#0F2238] transition cursor-pointer"
          >
            <AArrowDown className="w-4 h-4 text-[#526071]" />
            <span>تصغير الكل</span>
            <span className="font-mono-code text-[10px] text-[#64748B]" dir="ltr">-5%</span>
          </button>
        </div>

        <div dir="ltr" className="grid grid-cols-5 gap-1">
          {FONT_SCALE_PRESETS.map((preset) => {
            const active = uniformValue === preset;
            return (
              <button
                key={preset}
                type="button"
                onClick={() => onSetAllScales(preset)}
                className={`py-1 rounded border font-mono-code text-[10.5px] font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-[#0F2238] text-[#F2E1A9] border-[#0F2238]'
                    : 'bg-[#FAF9F5] text-[#475569] border-[#D8D3C8] hover:border-[#9A7B38] hover:text-[#0F2238]'
                }`}
              >
                {preset}%
              </button>
            );
          })}
        </div>

        {/* Auto-expand toggle */}
        <label className="flex items-start justify-between gap-2 pt-2 border-t border-[#ECE8DF] cursor-pointer">
          <div className="leading-tight">
            <div className="text-[11.5px] font-semibold text-[#1A2433]">
              تمديد الصفحة تلقائياً عند التكبير
            </div>
            <div className="text-[10px] text-[#64748B] mt-0.5">
              يمنع قصّ النصوص إذا تجاوزت ارتفاع ورقة A4
            </div>
          </div>
          <input
            type="checkbox"
            checked={autoExpandPages}
            onChange={onToggleAutoExpand}
            className="mt-0.5 w-4 h-4 accent-[#0F2238] rounded cursor-pointer shrink-0"
          />
        </label>
      </div>

      {/* Page selector + modified filter */}
      <div className="space-y-2">
        {includePage2 && (
          <div className="grid grid-cols-2 gap-1 p-0.5 rounded-md bg-[#EAE6DC] border border-[#D4CFC4]">
            {(
              [
                { page: 1 as const, label: 'صفحة 1: البوليصة', count: p1Modified },
                { page: 2 as const, label: 'صفحة 2: الفحص والشروط', count: p2Modified },
              ]
            ).map((item) => (
              <button
                key={item.page}
                type="button"
                onClick={() => setPageFilter(item.page)}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-[5px] text-[11px] font-semibold transition cursor-pointer ${
                  effectivePage === item.page
                    ? 'bg-white text-[#0F2238] shadow-2xs'
                    : 'text-[#526071] hover:text-[#0F2238]'
                }`}
              >
                <span className="truncate">{item.label}</span>
                {item.count > 0 && (
                  <span className="font-mono-code text-[9.5px] font-bold px-1.5 rounded-full bg-[#F6F1E3] text-[#745A20] border border-[#C4A04E]/60">
                    {item.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}

        {/* Live A4 fit status for active page */}
        <div
          className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md border text-[10.5px] ${
            currentOverflow > 2
              ? 'bg-[#FDF5E6] border-[#B47412]/45 text-[#875408]'
              : 'bg-[#ECF5F3] border-[#1B5E52]/30 text-[#154A40]'
          }`}
        >
          <span className="flex items-center gap-1.5 min-w-0">
            {currentOverflow > 2 ? (
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="leading-tight">
              {currentOverflow > 2 ? (
                <>
                  صفحة {effectivePage} {autoExpandPages ? 'أطول من A4 بـ ' : 'تتجاوز A4 بـ '}
                  <span className="font-mono-code font-semibold" dir="ltr">+{currentOverflow}px</span>
                  {autoExpandPages ? ' (مُمَدَّدة)' : ' (قد تُقصّ)'}
                </>
              ) : (
                `صفحة ${effectivePage} مناسبة تماماً لورقة A4 واحدة`
              )}
            </span>
          </span>
          {currentOverflow > 2 && (
            <button
              type="button"
              onClick={() => onShiftManyScales(pageIds, -FONT_SCALE_STEP)}
              className="shrink-0 px-1.5 py-0.5 rounded bg-white border border-[#B47412]/45 text-[10px] font-bold text-[#875408] hover:bg-[#F8EBD0] cursor-pointer"
            >
              تقليص -5%
            </button>
          )}
        </div>

        {/* Filter modified only */}
        {totalModified > 0 && (
          <div className="flex items-center justify-between">
            <span className="text-[10.5px] text-[#64748B]">
              المدى: <span className="font-mono-code" dir="ltr">70% – 200%</span> لكل فقرة
            </span>
            <button
              type="button"
              onClick={() => setOnlyModified((v) => !v)}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10.5px] font-semibold transition cursor-pointer ${
                onlyModified
                  ? 'bg-[#0F2238] text-[#F2E1A9] border-[#0F2238]'
                  : 'bg-white text-[#526071] border-[#CBD2DC] hover:border-[#9A7B38]'
              }`}
            >
              <ListFilter className="w-3 h-3" />
              <span>المعدّلة فقط</span>
            </button>
          </div>
        )}
      </div>

      {/* Grouped per-paragraph controls */}
      <div className="space-y-4">
        {groupedSections
          .filter(([groupName]) => !(effectivePage === 2 && groupName === 'التذييل'))
          .map(([groupName, items]) => (
            <div key={groupName}>
              <div className="text-[11px] font-bold text-[#526071] pb-1 mb-2 border-b border-[#E2DDD0] flex items-center justify-between">
                <span>{groupName}</span>
                <span className="font-mono-code text-[10px] text-[#94A3B8]">{items.length}</span>
              </div>
              <div className="space-y-1.5">
                {items.map((meta) => (
                  <FontSectionRow
                    key={meta.id}
                    meta={meta}
                    value={fontScales[meta.id] ?? FONT_SCALE_DEFAULT}
                    selected={selectedSection === meta.id}
                    rowRef={(el) => {
                      rowRefs.current[meta.id] = el;
                    }}
                    onFocus={() => onFocusSection(meta.id)}
                    onHover={(h) => onHoverSection(h ? meta.id : null)}
                    onChange={(val) => onSetSectionScale(meta.id, val)}
                  />
                ))}
              </div>
            </div>
          ))}

        {/* Page 2: Terms & Conditions (master + each of 8 clauses individually) */}
        {effectivePage === 2 && (!onlyModified || termItems.length > 0) && (
          <div>
            <div className="text-[11px] font-bold text-[#526071] pb-1 mb-2 border-b border-[#E2DDD0] flex items-center justify-between">
              <span>د. الشروط والأحكام</span>
              <span className="text-[10px] text-[#745A20] font-semibold">8 بنود مستقلة</span>
            </div>

            {/* Master slider for all terms */}
            <div
              className={`rounded-md border px-2.5 py-2 mb-2 ${
                termsStats.modifiedCount > 0
                  ? 'bg-[#FDFBF5] border-[#C4A04E]/65'
                  : 'bg-white border-[#E2DDD0]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <button
                  type="button"
                  onClick={() => onFocusSection('p2_terms_head')}
                  className="text-start text-[11.5px] font-bold text-[#0F2238] hover:text-[#745A20] cursor-pointer"
                >
                  جميع بنود الشروط معاً (1–8)
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  {termsStats.modifiedCount > 0 && (
                    <button
                      type="button"
                      onClick={() => onSetManyScales(TERM_SECTION_IDS, FONT_SCALE_DEFAULT)}
                      title="إرجاع جميع بنود الشروط إلى 100%"
                      className="p-0.5 rounded text-[#745A20] hover:bg-[#EAE3CE] cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </button>
                  )}
                  <span
                    dir="ltr"
                    className={`font-mono-code text-[10.5px] font-semibold px-1.5 py-[1px] rounded text-center ${
                      termsStats.modifiedCount > 0
                        ? 'bg-[#0F2238] text-[#F2E1A9]'
                        : 'bg-[#F1EFE9] text-[#526071]'
                    }`}
                  >
                    {termsStats.isUniform
                      ? `${termsStats.value}%`
                      : `${termsStats.min}–${termsStats.max}%`}
                  </span>
                </div>
              </div>

              <div dir="ltr" className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onShiftManyScales(TERM_SECTION_IDS, -FONT_SCALE_STEP)}
                  aria-label="تصغير جميع بنود الشروط"
                  className="w-6 h-6 rounded border border-[#CBD2DC] bg-[#FAF9F5] hover:bg-[#EAE6DC] flex items-center justify-center text-[#0F2238] shrink-0 cursor-pointer"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <input
                  type="range"
                  min={FONT_SCALE_MIN}
                  max={FONT_SCALE_MAX}
                  step={FONT_SCALE_STEP}
                  value={termsStats.value}
                  aria-label="حجم خط جميع بنود الشروط"
                  onChange={(e) =>
                    onSetManyScales(TERM_SECTION_IDS, clampFontScale(Number(e.target.value)))
                  }
                  className="font-slider flex-1 min-w-0"
                  style={sliderTrackStyle(termsStats.value)}
                />
                <button
                  type="button"
                  onClick={() => onShiftManyScales(TERM_SECTION_IDS, FONT_SCALE_STEP)}
                  aria-label="تكبير جميع بنود الشروط"
                  className="w-6 h-6 rounded border border-[#CBD2DC] bg-[#FAF9F5] hover:bg-[#EAE6DC] flex items-center justify-center text-[#0F2238] shrink-0 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setTermsExpanded((v) => !v)}
                className="mt-2 pt-1.5 border-t border-[#ECE8DF] w-full flex items-center justify-between text-[11px] font-semibold text-[#745A20] hover:text-[#0F2238] cursor-pointer"
              >
                <span>التحكم بكل بند على حدة</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    termsExpanded || onlyModified ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>

            {(termsExpanded || onlyModified) && (
              <div className="space-y-1.5 ps-2 border-s-2 border-[#C4A04E]/50">
                {termItems.map((meta) => (
                  <FontSectionRow
                    key={meta.id}
                    meta={meta}
                    compact
                    value={fontScales[meta.id] ?? FONT_SCALE_DEFAULT}
                    selected={selectedSection === meta.id}
                    rowRef={(el) => {
                      rowRefs.current[meta.id] = el;
                    }}
                    onFocus={() => onFocusSection(meta.id)}
                    onHover={(h) => onHoverSection(h ? meta.id : null)}
                    onChange={(val) => onSetSectionScale(meta.id, val)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Page 2 footer group kept in natural bottom order after Terms */}
        {effectivePage === 2 &&
          groupedSections
            .filter(([groupName]) => groupName === 'التذييل')
            .map(([groupName, items]) => (
              <div key={groupName}>
                <div className="text-[11px] font-bold text-[#526071] pb-1 mb-2 border-b border-[#E2DDD0] flex items-center justify-between">
                  <span>{groupName}</span>
                  <span className="font-mono-code text-[10px] text-[#94A3B8]">{items.length}</span>
                </div>
                <div className="space-y-1.5">
                  {items.map((meta) => (
                    <FontSectionRow
                      key={meta.id}
                      meta={meta}
                      value={fontScales[meta.id] ?? FONT_SCALE_DEFAULT}
                      selected={selectedSection === meta.id}
                      rowRef={(el) => {
                        rowRefs.current[meta.id] = el;
                      }}
                      onFocus={() => onFocusSection(meta.id)}
                      onHover={(h) => onHoverSection(h ? meta.id : null)}
                      onChange={(val) => onSetSectionScale(meta.id, val)}
                    />
                  ))}
                </div>
              </div>
            ))}

        {onlyModified && groupedSections.length === 0 && (effectivePage !== 2 || termItems.length === 0) && (
          <div className="text-center py-6 px-3 rounded-md bg-white border border-dashed border-[#CBD2DC] text-[11.5px] text-[#64748B]">
            لا توجد فقرات معدّلة في الصفحة {effectivePage}.
          </div>
        )}
      </div>
    </div>
  );
};
