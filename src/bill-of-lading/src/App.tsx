import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ALargeSmall,
  AlertTriangle,
  Code2,
  Languages,
  Maximize2,
  Printer,
  SlidersHorizontal,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CodeExportModal } from '@/bill-of-lading/src/components/CodeExportModal';
import { EditorDrawer, type EditorTabId } from '@/bill-of-lading/src/components/EditorDrawer';
import { FloatingFontBar } from '@/bill-of-lading/src/components/FloatingFontBar';
import { FontScaleProvider } from '@/bill-of-lading/src/components/FontScaleContext';
import { CarrierEmblem } from '@/bill-of-lading/src/components/MaritimeMarks';
import {
  createDefaultBolData,
  DEFAULT_VEHICLE_PHOTO,
  ZONE_STATUS_ORDER,
} from '@/bill-of-lading/src/data/defaultBol';
import {
  clampFontScale,
  countModifiedFontScales,
  createDefaultFontScales,
  FONT_SCALE_DEFAULT,
  FONT_SCALE_STEP,
  FONT_SECTION_MAP,
  FONT_SECTIONS,
  sanitizeFontScales,
} from '@/bill-of-lading/src/data/fontSections';
import type {
  BillOfLadingData,
  FontScales,
  FontSectionId,
  InspectionZoneId,
  LanguageMode,
} from '@/bill-of-lading/src/types/bol';

const STORAGE_KEY = 'almanar_bol_rr_gold_v1';
const SHEET_W = 794;
const SHEET_H = 1123;

type ViewMode = 'all' | 'p1' | 'p2';

function loadInitialData(): BillOfLadingData {
  const fallback = createDefaultBolData();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<BillOfLadingData>;
    const merged: BillOfLadingData = {
      ...fallback,
      ...parsed,
      carrier: { ...fallback.carrier, ...parsed.carrier },
      shipper: { ...fallback.shipper, ...parsed.shipper },
      consignee: { ...fallback.consignee, ...parsed.consignee },
      notifyParty: { ...fallback.notifyParty, ...parsed.notifyParty },
      routing: { ...fallback.routing, ...parsed.routing },
      container: { ...fallback.container, ...parsed.container },
      vehicle: {
        ...fallback.vehicle,
        ...parsed.vehicle,
        photoUrl:
          !parsed.vehicle?.photoUrl || parsed.vehicle.photoUrl === '__DEFAULT__'
            ? DEFAULT_VEHICLE_PHOTO
            : parsed.vehicle.photoUrl,
      },
      inspection: {
        ...fallback.inspection,
        ...parsed.inspection,
        zones: { ...fallback.inspection.zones, ...parsed.inspection?.zones },
        checklist: parsed.inspection?.checklist?.length
          ? parsed.inspection.checklist
          : fallback.inspection.checklist,
        accessories: parsed.inspection?.accessories?.length
          ? parsed.inspection.accessories
          : fallback.inspection.accessories,
      },
      signatory: { ...fallback.signatory, ...parsed.signatory },
      options: { ...fallback.options, ...parsed.options },
      charges: Array.isArray(parsed.charges) ? parsed.charges : fallback.charges,
      fontScales: sanitizeFontScales(parsed.fontScales),
    };
    return merged;
  } catch {
    return fallback;
  }
}

export function App() {
  const [data, setData] = useState<BillOfLadingData>(loadInitialData);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<EditorTabId>('vehicle');
  const [codeOpen, setCodeOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('all');
  const [manualZoom, setManualZoom] = useState<number | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(1200);

  const [fontMode, setFontMode] = useState(false);
  const [selectedFontSection, setSelectedFontSection] = useState<FontSectionId | null>(null);
  const [hoveredFontSection, setHoveredFontSection] = useState<FontSectionId | null>(null);

  const [sheetMetrics, setSheetMetrics] = useState({
    p1Height: SHEET_H,
    p2Height: SHEET_H,
    p1Overflow: 0,
    p2Overflow: 0,
  });

  const deskRef = useRef<HTMLDivElement>(null);
  const p1WrapRef = useRef<HTMLDivElement>(null);
  const p2WrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const toSave: BillOfLadingData = {
        ...data,
        vehicle: {
          ...data.vehicle,
          photoUrl:
            data.vehicle.photoUrl === DEFAULT_VEHICLE_PHOTO
              ? '__DEFAULT__'
              : data.vehicle.photoUrl,
        },
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch {
      // Ignore storage quota errors
    }
  }, [data]);

  useEffect(() => {
    const el = deskRef.current;
    if (!el) return;
    const update = () => setContainerWidth(el.clientWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [drawerOpen]);

  const measureSheets = useCallback(() => {
    const readOne = (wrap: HTMLDivElement | null, prevH: number, prevOv: number) => {
      const sheet = wrap?.querySelector<HTMLElement>('.a4-sheet');
      const inner = wrap?.querySelector<HTMLElement>('.bol-inner-frame');
      if (!sheet || sheet.offsetHeight === 0) return { h: prevH, ov: prevOv };
      const h = Math.max(SHEET_H, Math.round(sheet.offsetHeight));
      const innerOv = inner ? Math.max(0, Math.round(inner.scrollHeight - inner.clientHeight)) : 0;
      const ov = Math.max(h - SHEET_H, innerOv);
      return { h, ov };
    };

    setSheetMetrics((prev) => {
      const m1 = readOne(p1WrapRef.current, prev.p1Height, prev.p1Overflow);
      const m2 = data.options.includePage2
        ? readOne(p2WrapRef.current, prev.p2Height, prev.p2Overflow)
        : { h: SHEET_H, ov: 0 };
      if (
        m1.h === prev.p1Height &&
        m2.h === prev.p2Height &&
        m1.ov === prev.p1Overflow &&
        m2.ov === prev.p2Overflow
      ) {
        return prev;
      }
      return { p1Height: m1.h, p2Height: m2.h, p1Overflow: m1.ov, p2Overflow: m2.ov };
    });
  }, [data.options.includePage2]);

  useEffect(() => {
    measureSheets();
    const ro = new ResizeObserver(measureSheets);
    const s1 = p1WrapRef.current?.querySelector('.a4-sheet');
    const s2 = p2WrapRef.current?.querySelector('.a4-sheet');
    if (s1) ro.observe(s1);
    if (s2) ro.observe(s2);
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) measureSheets();
    });
    return () => {
      cancelled = true;
      ro.disconnect();
    };
  }, [measureSheets, data, viewMode]);

  const fitScale = useMemo(() => {
    const padding = containerWidth < 640 ? 24 : 56;
    const avail = Math.max(280, containerWidth - padding);
    return Math.min(1, avail / SHEET_W);
  }, [containerWidth]);

  const scale = manualZoom ?? fitScale;
  const scaledW = Math.round(SHEET_W * scale);
  const p1ScaledH = Math.round(sheetMetrics.p1Height * scale);
  const p2ScaledH = Math.round(sheetMetrics.p2Height * scale);
  const p1Expanded = data.options.autoExpandPages && sheetMetrics.p1Height > SHEET_H + 2;
  const p2Expanded = data.options.autoExpandPages && sheetMetrics.p2Height > SHEET_H + 2;

  const modifiedFontsCount = useMemo(
    () => countModifiedFontScales(data.fontScales),
    [data.fontScales]
  );

  const handleSetSectionScale = useCallback((id: FontSectionId, value: number) => {
    const next = clampFontScale(value);
    setData((prev) => {
      if (prev.fontScales[id] === next) return prev;
      return { ...prev, fontScales: { ...prev.fontScales, [id]: next } };
    });
  }, []);

  const handleSetManyScales = useCallback((ids: FontSectionId[], value: number) => {
    const next = clampFontScale(value);
    setData((prev) => {
      const updated: FontScales = { ...prev.fontScales };
      for (const id of ids) updated[id] = next;
      return { ...prev, fontScales: updated };
    });
  }, []);

  const handleShiftManyScales = useCallback((ids: FontSectionId[] | 'all', delta: number) => {
    const targetIds = ids === 'all' ? FONT_SECTIONS.map((s) => s.id) : ids;
    setData((prev) => {
      const updated: FontScales = { ...prev.fontScales };
      for (const id of targetIds) {
        updated[id] = clampFontScale((updated[id] ?? FONT_SCALE_DEFAULT) + delta);
      }
      return { ...prev, fontScales: updated };
    });
  }, []);

  const handleSetAllScales = useCallback((value: number) => {
    const next = clampFontScale(value);
    setData((prev) => {
      const updated = {} as FontScales;
      for (const s of FONT_SECTIONS) updated[s.id] = next;
      return { ...prev, fontScales: updated };
    });
  }, []);

  const handleResetAllFonts = useCallback(() => {
    setData((prev) => ({ ...prev, fontScales: createDefaultFontScales() }));
  }, []);

  const handleFocusFontSection = useCallback(
    (id: FontSectionId) => {
      const meta = FONT_SECTION_MAP[id];
      if (!meta) return;
      setFontMode(true);
      setSelectedFontSection(id);
      if (meta.page === 2 && viewMode === 'p1') setViewMode('p2');
      if (meta.page === 1 && viewMode === 'p2') setViewMode('p1');
      window.setTimeout(() => {
        const matches = document.querySelectorAll<HTMLElement>(`[data-font-section="${id}"]`);
        const target =
          Array.from(matches).find((el) => el.hasAttribute('data-font-badge')) ??
          matches[matches.length - 1];
        target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 60);
    },
    [viewMode]
  );

  useEffect(() => {
    if (!fontMode || codeOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        if (selectedFontSection) {
          setSelectedFontSection(null);
        } else {
          setFontMode(false);
        }
        return;
      }

      if (isTyping || !selectedFontSection || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        handleShiftManyScales([selectedFontSection], FONT_SCALE_STEP);
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        handleShiftManyScales([selectedFontSection], -FONT_SCALE_STEP);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fontMode, codeOpen, selectedFontSection, handleShiftManyScales]);

  const handleToolbarFontClick = () => {
    const isDesktop = window.innerWidth >= 1024;
    if (isDesktop) {
      if (fontMode && drawerOpen && drawerTab === 'fonts') {
        setFontMode(false);
        setSelectedFontSection(null);
        setHoveredFontSection(null);
        setDrawerOpen(false);
      } else {
        setFontMode(true);
        setDrawerTab('fonts');
        setDrawerOpen(true);
      }
    } else {
      setFontMode((prev) => {
        if (prev) {
          setSelectedFontSection(null);
          setHoveredFontSection(null);
        }
        return !prev;
      });
    }
  };

  const handleToolbarEditClick = () => {
    if (drawerOpen) {
      if (drawerTab === 'fonts') {
        setDrawerTab('vehicle');
        setFontMode(false);
        setHoveredFontSection(null);
      } else {
        setDrawerOpen(false);
      }
    } else {
      if (drawerTab === 'fonts') setDrawerTab('vehicle');
      setDrawerOpen(true);
    }
  };

  const handleDrawerTabChange = (nextTab: EditorTabId) => {
    setDrawerTab(nextTab);
    if (nextTab === 'fonts') {
      setFontMode(true);
    } else {
      setHoveredFontSection(null);
      setFontMode(false);
    }
  };

  const handleExitFontMode = () => {
    setFontMode(false);
    setSelectedFontSection(null);
    setHoveredFontSection(null);
  };

  const handleCycleZone = useCallback((id: InspectionZoneId) => {
    setData((prev) => {
      const current = prev.inspection.zones[id] || 'OK';
      const next =
        ZONE_STATUS_ORDER[(ZONE_STATUS_ORDER.indexOf(current) + 1) % ZONE_STATUS_ORDER.length];
      return {
        ...prev,
        inspection: {
          ...prev.inspection,
          zones: { ...prev.inspection.zones, [id]: next },
        },
      };
    });
  }, []);

  const handleToggleChecklist = useCallback(
    (group: 'checklist' | 'accessories', id: string) => {
      setData((prev) => ({
        ...prev,
        inspection: {
          ...prev.inspection,
          [group]: prev.inspection[group].map((item) =>
            item.id === id ? { ...item, checked: !item.checked } : item
          ),
        },
      }));
    },
    []
  );

  const handleReset = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setData(createDefaultBolData());
    setSelectedFontSection(null);
  }, []);

  const cycleLanguage = () => {
    const order: LanguageMode[] = ['bilingual', 'ar', 'en'];
    const next = order[(order.indexOf(data.languageMode) + 1) % order.length];
    setData((prev) => ({ ...prev, languageMode: next }));
  };

  const langBadge =
    data.languageMode === 'bilingual'
      ? 'عربي / EN'
      : data.languageMode === 'ar'
      ? 'عربي'
      : 'EN';

  const showP1OnScreen = viewMode === 'all' || viewMode === 'p1' || !data.options.includePage2;
  const showP2OnScreen = data.options.includePage2 && (viewMode === 'all' || viewMode === 'p2');

  const adjustZoom = (delta: number) => {
    const next = Math.min(1.4, Math.max(0.4, Math.round((scale + delta) * 20) / 20));
    setManualZoom(next);
  };

  const fontContextValue = useMemo(
    () => ({
      fontScales: data.fontScales,
      fontMode,
      selectedSection: selectedFontSection,
      hoveredSection: hoveredFontSection,
      onSelectSection: (id: FontSectionId) => setSelectedFontSection(id),
    }),
    [data.fontScales, fontMode, selectedFontSection, hoveredFontSection]
  );

  const isFontsActive = fontMode || (drawerOpen && drawerTab === 'fonts');

  return (
    <div dir="rtl" className="min-h-screen flex flex-col bg-[#E6E3DC]">
      <header className="no-print sticky top-0 z-30 h-14 bg-[#F9F8F4]/95 backdrop-blur-md border-b border-[#CFCAC0] px-3 sm:px-5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <CarrierEmblem className="w-8 h-8 shrink-0" />
          <div className="min-w-0 leading-tight">
            <div className="text-[13px] sm:text-[14.5px] font-bold text-[#0F2238] truncate">
              <span className="sm:hidden">بوليصة الشحن</span>
              <span className="hidden sm:inline">بوليصة شحن سيارة دولية</span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-[#526071] truncate">
              <span>
                {data.vehicle.makeAr} {data.vehicle.modelAr.split('(')[0].trim()}
              </span>
              <span
                className="inline-block w-2 h-2 rounded-full border border-[#0F2238]/25 shrink-0"
                style={{ backgroundColor: data.vehicle.colorHex }}
              />
              <span className="truncate">{data.vehicle.colorAr}</span>
              <span className="text-[#9A7B38]">•</span>
              <span className="font-mono-code text-[10.5px] shrink-0" dir="ltr">
                {data.routing.polCode} → {data.routing.podCode}
              </span>
            </div>
          </div>
        </div>

        {data.options.includePage2 && (
          <div className="hidden lg:inline-flex items-center rounded-md bg-[#EAE6DC] p-0.5 border border-[#D4CFC4] shrink-0">
            {(
              [
                { id: 'all', label: 'الصفحتان' },
                { id: 'p1', label: '1. البوليصة' },
                { id: 'p2', label: '2. الفحص والشروط' },
              ] as { id: ViewMode; label: string }[]
            ).map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setViewMode(v.id)}
                className={`px-2.5 py-1 rounded-[5px] text-[11.5px] font-semibold transition cursor-pointer ${
                  viewMode === v.id
                    ? 'bg-white text-[#0F2238] shadow-xs'
                    : 'text-[#526071] hover:text-[#0F2238]'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={cycleLanguage}
            title="تبديل لغة الوثيقة"
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#CBC5B9] bg-white text-[12px] font-semibold text-[#334155] hover:border-[#0F2238] hover:text-[#0F2238] transition cursor-pointer"
          >
            <Languages className="w-3.5 h-3.5 text-[#745A20]" />
            <span>{langBadge}</span>
          </button>

          <button
            type="button"
            aria-label="حجم الخطوط"
            aria-pressed={isFontsActive}
            title="التحكم بحجم الخط لكل فقرة على حدة"
            onClick={handleToolbarFontClick}
            className={`relative inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md border text-[12px] font-semibold transition cursor-pointer ${
              isFontsActive
                ? 'border-[#9A7B38] bg-[#F6F1E3] text-[#0F2238] ring-1 ring-[#9A7B38]/40'
                : 'border-[#CBC5B9] bg-white text-[#0F2238] hover:border-[#0F2238]'
            }`}
          >
            <ALargeSmall className="w-4 h-4 text-[#745A20]" />
            <span className="hidden sm:inline">
              <span className="hidden xl:inline">حجم </span>الخطوط
            </span>
            {modifiedFontsCount > 0 && (
              <span
                className="font-mono-code text-[9.5px] font-bold leading-none px-1 py-0.5 rounded-full bg-[#0F2238] text-[#F2E1A9]"
                dir="ltr"
              >
                {modifiedFontsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            aria-label="تعديل البيانات"
            onClick={handleToolbarEditClick}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md border text-[12px] font-semibold transition cursor-pointer ${
              drawerOpen && drawerTab !== 'fonts'
                ? 'border-[#9A7B38] bg-[#F6F1E3] text-[#0F2238]'
                : 'border-[#CBC5B9] bg-white text-[#0F2238] hover:border-[#0F2238]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">تعديل</span>
            <span className="hidden xl:inline">البيانات</span>
          </button>

          <button
            type="button"
            aria-label="كود HTML"
            onClick={() => setCodeOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md border border-[#CBC5B9] bg-white text-[12px] font-semibold text-[#0F2238] hover:border-[#0F2238] transition cursor-pointer"
          >
            <Code2 className="w-3.5 h-3.5 text-[#745A20]" />
            <span className="hidden md:inline">كود HTML</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-md bg-[#0F2238] text-white text-[12px] font-semibold hover:bg-[#193556] transition shadow-xs cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-[#E6CC84]" />
            <span className="sm:hidden">طباعة</span>
            <span className="hidden sm:inline">طباعة / PDF</span>
          </button>
        </div>
      </header>

      {drawerOpen && (
        <div
          className="no-print fixed inset-0 z-30 bg-[#0F2238]/35 lg:hidden"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      <div className="flex-1 flex min-w-0">
        <EditorDrawer
          open={drawerOpen}
          onClose={() => {
            setDrawerOpen(false);
            setHoveredFontSection(null);
          }}
          activeTab={drawerTab}
          onTabChange={handleDrawerTabChange}
          data={data}
          onChange={setData}
          onReset={handleReset}
          fontMode={fontMode}
          onToggleFontMode={() =>
            setFontMode((prev) => {
              if (prev) setSelectedFontSection(null);
              return !prev;
            })
          }
          selectedFontSection={selectedFontSection}
          onFocusFontSection={handleFocusFontSection}
          onHoverFontSection={setHoveredFontSection}
          onSetSectionScale={handleSetSectionScale}
          onSetManyScales={handleSetManyScales}
          onShiftManyScales={handleShiftManyScales}
          onSetAllScales={handleSetAllScales}
          onResetAllFonts={handleResetAllFonts}
          pageOverflow={{ p1: sheetMetrics.p1Overflow, p2: sheetMetrics.p2Overflow }}
        />

        <main
          ref={deskRef}
          className={`desk-surface flex-1 min-w-0 overflow-x-auto px-3 sm:px-7 pt-5 sm:pt-7 ${
            fontMode ? 'pb-28 sm:pb-24' : 'pb-5 sm:pb-7'
          }`}
        >
          {data.options.includePage2 && (
            <div className="no-print flex lg:hidden items-center justify-center mb-4">
              <div className="inline-flex items-center rounded-md bg-[#F9F8F4] p-0.5 border border-[#CFCAC0]">
                {(
                  [
                    { id: 'all', label: 'الصفحتان' },
                    { id: 'p1', label: 'البوليصة' },
                    { id: 'p2', label: 'الفحص والشروط' },
                  ] as { id: ViewMode; label: string }[]
                ).map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setViewMode(v.id)}
                    className={`px-3 py-1 rounded-[5px] text-[11.5px] font-semibold transition cursor-pointer ${
                      viewMode === v.id
                        ? 'bg-[#0F2238] text-white'
                        : 'text-[#526071]'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <FontScaleProvider value={fontContextValue}>
            <div
              className="print-stack flex flex-col items-center gap-7 mx-auto"
              style={{ minWidth: scaledW }}
            >
              <div
                className={`print-page-wrap ${showP1OnScreen ? 'flex flex-col items-center' : 'hidden print-only-show'}`}
              >
                <div
                  className="no-print flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#526071] mb-1.5 px-0.5"
                  style={{ width: scaledW }}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="font-medium truncate">
                      الصفحة 1 — بوليصة الشحن البحري (A4)
                    </span>
                    {sheetMetrics.p1Overflow > 2 && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-[1px] rounded bg-[#FDF5E6] border border-[#B47412]/45 text-[#875408] text-[10px] font-semibold shrink-0">
                        <AlertTriangle className="w-3 h-3" />
                        <span>
                          {data.options.autoExpandPages ? 'مُمَدَّدة' : 'تجاوزت A4'}{' '}
                          <span className="font-mono-code" dir="ltr">
                            (+{sheetMetrics.p1Overflow}px)
                          </span>
                        </span>
                      </span>
                    )}
                  </span>
                  <span className="font-mono-code text-[10.5px] shrink-0" dir="ltr">
                    {data.blNumber}
                  </span>
                </div>
                <div
                  className={`sheet-scale-box ${p1Expanded ? 'is-expanded' : ''}`}
                  style={{ width: scaledW, height: p1ScaledH }}
                >
                  <div
                    ref={p1WrapRef}
                    className={`sheet-scale-inner ${p1Expanded ? 'is-expanded' : ''}`}
                    style={{
                      width: SHEET_W,
                      height: sheetMetrics.p1Height,
                      transform: `scale(${scale})`,
                      transformOrigin: 'top right',
                    }}
                  />
                </div>
              </div>

              {data.options.includePage2 && (
                <div
                  className={`print-page-wrap ${showP2OnScreen ? 'flex flex-col items-center' : 'hidden print-only-show'}`}
                >
                  <div
                    className="no-print flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#526071] mb-1.5 px-0.5"
                    style={{ width: scaledW }}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="font-medium truncate">
                        الصفحة 2 — محضر فحص المركبة والشروط (A4)
                      </span>
                      {sheetMetrics.p2Overflow > 2 && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-[1px] rounded bg-[#FDF5E6] border border-[#B47412]/45 text-[#875408] text-[10px] font-semibold shrink-0">
                          <AlertTriangle className="w-3 h-3" />
                          <span>
                            {data.options.autoExpandPages ? 'مُمَدَّدة' : 'تجاوزت A4'}{' '}
                            <span className="font-mono-code" dir="ltr">
                              (+{sheetMetrics.p2Overflow}px)
                            </span>
                          </span>
                        </span>
                      )}
                    </span>
                    <span className="font-mono-code text-[10.5px] shrink-0 whitespace-nowrap" dir="ltr">
                      {data.inspection.reportNo}
                    </span>
                  </div>
                  <div
                    className={`sheet-scale-box ${p2Expanded ? 'is-expanded' : ''}`}
                    style={{ width: scaledW, height: p2ScaledH }}
                  >
                    <div
                      ref={p2WrapRef}
                      className={`sheet-scale-inner ${p2Expanded ? 'is-expanded' : ''}`}
                      style={{
                        width: SHEET_W,
                        height: sheetMetrics.p2Height,
                        transform: `scale(${scale})`,
                        transformOrigin: 'top right',
                      }}
                    >
                      <div className="p-6 text-right text-sm text-[#0F2238] space-y-3">
                        <div className="font-bold text-base border-b border-[#CFCAC0] pb-2">
                          محضر فحص المركبة والشروط — {data.inspection.reportNo}
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          {Object.entries(data.inspection.zones).map(([zone, status]) => (
                            <button
                              key={zone}
                              type="button"
                              onClick={() => handleCycleZone(zone as InspectionZoneId)}
                              className="flex items-center justify-between px-2.5 py-1.5 rounded border border-[#CFCAC0] bg-[#F9F8F4] cursor-pointer"
                            >
                              <span className="font-semibold">{zone}</span>
                              <span className="font-mono-code">{status}</span>
                            </button>
                          ))}
                        </div>
                        <div className="space-y-1.5 pt-2">
                          {data.inspection.checklist.map((item) => (
                            <label
                              key={item.id}
                              className="flex items-center gap-2 text-xs cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={item.checked}
                                onChange={() => handleToggleChecklist('checklist', item.id)}
                              />
                              <span>{item.labelAr}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </FontScaleProvider>
        </main>
      </div>

      <FloatingFontBar
        visible={fontMode}
        drawerOpen={drawerOpen}
        drawerOnFonts={drawerOpen && drawerTab === 'fonts'}
        selectedSection={selectedFontSection}
        fontScales={data.fontScales}
        onChangeScale={handleSetSectionScale}
        onShiftAll={(delta) => handleShiftManyScales('all', delta)}
        onOpenFontsList={() => {
          setDrawerTab('fonts');
          setDrawerOpen(true);
        }}
        onDone={handleExitFontMode}
      />

      <div
        dir="ltr"
        className={`no-print fixed left-4 z-20 inline-flex items-center gap-0.5 rounded-full bg-[#F9F8F4]/95 backdrop-blur-md border border-[#C8C2B6] shadow-md px-1.5 py-1 text-[#0F2238] transition-all ${
          fontMode ? 'bottom-[108px] sm:bottom-4' : 'bottom-4'
        }`}
        aria-label="التحكم بالتكبير"
      >
        <button
          type="button"
          onClick={() => adjustZoom(-0.1)}
          aria-label="تصغير"
          className="p-1 rounded-full hover:bg-[#EAE6DC] transition cursor-pointer"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setManualZoom(manualZoom === null ? 1 : null)}
          title="ملاءمة العرض / 100%"
          className="font-mono-code text-[11px] font-semibold px-1.5 py-0.5 rounded hover:bg-[#EAE6DC] transition cursor-pointer min-w-[44px] text-center"
        >
          {Math.round(scale * 100)}%
        </button>
        <button
          type="button"
          onClick={() => adjustZoom(0.1)}
          aria-label="تكبير"
          className="p-1 rounded-full hover:bg-[#EAE6DC] transition cursor-pointer"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        {manualZoom !== null && (
          <button
            type="button"
            onClick={() => setManualZoom(null)}
            aria-label="ملاءمة تلقائية"
            title="ملاءمة تلقائية"
            className="p-1 rounded-full hover:bg-[#EAE6DC] text-[#745A20] transition cursor-pointer"
          >
            <Maximize2 className="w-3 h-3" />
          </button>
        )}
      </div>

      <CodeExportModal open={codeOpen} onClose={() => setCodeOpen(false)} data={data} />
    </div>
  );
}

export default App;
