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
import { BolPageTwo } from '@/bill-of-lading/src/components/BolPageTwo';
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

  // Per-paragraph font-size interactive state
  const [fontMode, setFontMode] = useState(false);
  const [selectedFontSection, setSelectedFontSection] = useState<FontSectionId | null>(null);
  const [hoveredFontSection, setHoveredFontSection] = useState<FontSectionId | null>(null);

  // Live sheet heights & A4 overflow tracking
  const [sheetMetrics, setSheetMetrics] = useState({
    p1Height: SHEET_H,
    p2Height: SHEET_H,
    p1Overflow: 0,
    p2Overflow: 0,
  });

  const deskRef = useRef<HTMLDivElement>(null);
  const p1WrapRef = useRef<HTMLDivElement>(null);
  const p2WrapRef = useRef<HTMLDivElement>(null);

  // Persist edits cleanly without bloating localStorage with the bundled default image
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
      // Ignore quota errors (e.g. very large user-uploaded photo)
    }
  }, [data]);

  // Measure desk area for responsive fit-to-width scaling
  useEffect(() => {
    const el = deskRef.current;
    if (!el) return;
    const update = () => setContainerWidth(el.clientWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [drawerOpen]);

  // Measure actual A4 sheet heights (for auto-expand & A4 overflow badges)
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

  // Font-scale mutators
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

  // Keyboard shortcuts while a paragraph is selected in font mode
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
      
