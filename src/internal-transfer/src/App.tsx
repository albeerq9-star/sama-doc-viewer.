import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import SamaDocument from "./components/SamaDocument";
import DocumentEditor from "./components/DocumentEditor";
import { SamaSeal } from "./components/Logos";
import TopBand from "./components/TopBand";
import {
  CheckIcon,
  CloseIcon,
  CopyIcon,
  InfoIcon,
  PencilIcon,
  PrintIcon,
  SaveIcon,
  ShieldIcon,
} from "./components/Icons";
import {
  OVERLAY_KEYS,
  STORAGE_KEY,
  createCustomBox,
  createDefaultDocument,
  createDefaultOverlays,
  type CustomBox,
  type DocumentData,
  type OverlayItem,
  type OverlayKey,
  type SectionId,
} from "./data/document";

const DOC_WIDTH = 718;
const DOC_HEIGHT = 1078;

function loadDocument(): DocumentData {
  const defaults = createDefaultDocument();
  if (typeof window === "undefined") return defaults;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<DocumentData>;
    if (!parsed || typeof parsed !== "object") return defaults;
    return {
      ...defaults,
      ...parsed,
      from: { ...defaults.from, ...(parsed.from ?? {}) },
      to: { ...defaults.to, ...(parsed.to ?? {}) },
      logoOverrides:
        parsed.logoOverrides && typeof parsed.logoOverrides === "object"
          ? { ...defaults.logoOverrides, ...parsed.logoOverrides }
          : defaults.logoOverrides,
      logoScales:
        parsed.logoScales && typeof parsed.logoScales === "object"
          ? { ...defaults.logoScales, ...parsed.logoScales }
          : defaults.logoScales,
      textStyles: Object.fromEntries(
        Object.entries(defaults.textStyles).map(([key, value]) => [
          key,
          { ...value, ...((parsed.textStyles as Record<string, Partial<typeof value>> | undefined)?.[key] ?? {}) },
        ]),
      ) as DocumentData["textStyles"],
      boxStyles: Object.fromEntries(
        Object.entries(defaults.boxStyles).map(([key, value]) => [
          key,
          { ...value, ...((parsed.boxStyles as Record<string, Partial<typeof value>> | undefined)?.[key] ?? {}) },
        ]),
      ) as DocumentData["boxStyles"],
      customBoxes: Array.isArray(parsed.customBoxes)
        ? parsed.customBoxes
            .filter((box): box is CustomBox => Boolean(box) && typeof box === "object")
            .map((box, index) => ({ ...createCustomBox(index), ...box }))
        : [],
      overlays: OVERLAY_KEYS.reduce(
        (map, key) => {
          const saved = parsed.overlays?.[key];
          map[key] = saved && typeof saved === "object" ? { ...defaults.overlays[key], ...saved } : defaults.overlays[key];
          return map;
        },
        { ...createDefaultOverlays() },
      ),
      transactionRows: Array.isArray(parsed.transactionRows)
        ? parsed.transactionRows
        : defaults.transactionRows,
      feeRows: Array.isArray(parsed.feeRows) ? parsed.feeRows : defaults.feeRows,
    };
  } catch {
    return defaults;
  }
}

function HelpDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const steps = [
    {
      title: "افتح المشروع في Acode",
      body: "افتح مجلد المشروع من مدير الملفات داخل Acode على أندرويد.",
    },
    {
      title: "افتح ملف الواجهة الجاهز",
      body: "داخل مجلد acode ستجد ملف index.html كاملًا. اضغط عليه طويلًا ثم «فتح في المتصفح» أو استخدم معاينة HTML في Acode — لا يحتاج خادمًا.",
    },
    {
      title: "للتطوير وتثبيت الحزم",
      body: "من الطرفية المدمجة في Acode أو Termux نفّذ الأمر التالي ثم افتح رابط المعاينة:",
    },
    {
      title: "لإنشاء نسخة محدثة",
      body: "بعد أي تعديل على الكود نفّذ أمر البناء، وستتحدث النسخة المستقلة داخل مجلد acode.",
    },
  ];

  return (
    <div className="no-print fixed inset-0 z-[80] flex items-end justify-center bg-[#062e24]/45 p-3 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby="help-title">
      <button type="button" className="absolute inset-0 cursor-default" aria-label="إغلاق" onClick={onClose} />
      <div className="relative max-h-[88vh] w-full max-w-[510px] overflow-y-auto rounded-2xl border border-[#dbe6df] bg-[#fbfdfb] shadow-[0_30px_80px_-25px_rgba(6,46,36,0.6)]">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-[#e2eae5] bg-[#fbfdfb]/95 px-4 py-3 backdrop-blur">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-[9px] bg-[#0b4f3f] text-white">
              <InfoIcon className="h-[18px] w-[18px]" />
            </span>
            <div>
              <h2 id="help-title" className="text-[13px] font-bold text-[#153f33]">تشغيل الواجهة على Acode</h2>
              <p className="text-[10px] text-[#84968d]">مشروع React + Vite + Tailwind CSS جاهز للتشغيل المحلي</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#dde7e1] bg-white text-[#5d736a] transition hover:bg-[#f2f7f4]"
            aria-label="إغلاق الدليل"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="px-4 py-3.5">
          <div className="mb-3 flex items-start gap-2 rounded-lg border border-[#d7e7de] bg-[#eef6f1] px-3 py-2">
            <ShieldIcon className="mt-[1px] h-4 w-4 shrink-0 text-[#2e7c65]" />
            <p className="text-[10.5px] leading-[17px] text-[#4d6e61]">
              الواجهة تعمل بالكامل داخل المتصفح: التعديل، الحفظ المحلي، الشعارات، والطباعة أو حفظ PDF. لا تحتاج إلى خادم أو قاعدة بيانات.
            </p>
          </div>

          <ol className="space-y-2.5">
            {steps.map((step, index) => (
              <li key={step.title} className="flex gap-2.5">
                <span className="mt-[1px] flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full border border-[#c8dbd1] bg-white text-[9px] font-bold text-[#34705c]">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[11.5px] font-bold text-[#274d40]">{step.title}</p>
                  <p className="mt-[1px] text-[10.5px] leading-[17px] text-[#73867d]">{step.body}</p>
                  {index === 2 && (
                    <pre
                      dir="ltr"
                      className="doc-number mt-1.5 overflow-x-auto rounded-md border border-[#d8e4dd] bg-[#0c2d25] px-2.5 py-2 text-left text-[10px] leading-[17px] text-[#c6e6d9]"
                    >
                      <code>{`npm install\nnpm run dev -- --host 0.0.0.0`}</code>
                    </pre>
                  )}
                  {index === 3 && (
                    <pre
                      dir="ltr"
                      className="doc-number mt-1.5 overflow-x-auto rounded-md border border-[#d8e4dd] bg-[#0c2d25] px-2.5 py-2 text-left text-[10px] leading-[17px] text-[#c6e6d9]"
                    >
                      <code>{`npm run build\n# ثم افتح: acode/index.html`}</code>
                    </pre>
                  )}
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-3.5 flex items-center justify-between gap-2 rounded-lg border border-[#eee4cc] bg-[#fcf8ee] px-3 py-2">
            <p className="text-[9.5px] leading-[15px] text-[#8a7a52]">
              إن ظهرت الواجهة بمقاس صغير في Acode، استخدم زر «فتح في المتصفح» لعرض أفضل.
            </p>
            <span className="shrink-0 rounded-full border border-[#e3d7b7] bg-white px-2 py-[2px] text-[9px] font-bold text-[#9a814d]">
              RTL
            </span>
          </div>
        </div>

        <div className="sticky bottom-0 border-t border-[#e2eae5] bg-[#fbfdfb]/95 px-4 py-2.5 backdrop-blur">
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#0b4f3f] text-[11.5px] font-bold text-white transition hover:bg-[#083e31]"
          >
            <CheckIcon className="h-4 w-4" />
            وصلت، متابعة العمل
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<DocumentData>(loadDocument);
  const [fitScale, setFitScale] = useState(1);
  const [zoom, setZoom] = useState(() =>
    typeof window !== "undefined" && window.innerWidth < 700 ? 1.75 : 1,
  );
  const [paperHeight, setPaperHeight] = useState(DOC_HEIGHT);
  const [toast, setToast] = useState("");
  const [copied, setCopied] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [saved, setSaved] = useState(true);
  const [helpOpen, setHelpOpen] = useState(false);
  const [selectedOverlay, setSelectedOverlay] = useState<OverlayKey | null>(null);
  const [selectedBox, setSelectedBox] = useState<string | null>(null);
  const [focusRequest, setFocusRequest] = useState<{
    section: SectionId;
    nonce: number;
  } | null>(null);
  const storageWarningRef = useRef(false);

  useLayoutEffect(() => {
    const updateFit = () => {
      const available = viewportRef.current?.clientWidth ?? DOC_WIDTH;
      if (!available) return;
      setFitScale(Math.min(1, Math.max(0.22, (available - 1) / DOC_WIDTH)));
    };
    updateFit();
    const observer = new ResizeObserver(updateFit);
    if (viewportRef.current) observer.observe(viewportRef.current);
    window.addEventListener("resize", updateFit);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateFit);
    };
  }, []);

  useLayoutEffect(() => {
    const paper = paperRef.current;
    if (!paper) return;
    const measure = () => setPaperHeight(paper.offsetHeight || DOC_HEIGHT);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(paper);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setSaved(true);
      storageWarningRef.current = false;
    } catch {
      setSaved(false);
      if (!storageWarningRef.current) {
        setToast("تعذر حفظ التعديلات في المتصفح — قد تكون الصور كبيرة الحجم");
        storageWarningRef.current = true;
      }
    }
  }, [data]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const copyReference = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(data.reference);
      setCopied(true);
      setToast("تم نسخ الرقم المرجعي بنجاح");
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setToast(`الرقم المرجعي: ${data.reference}`);
    }
  }, [data.reference]);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const handleReset = useCallback(() => {
    const fresh = createDefaultDocument();
    setData(fresh);
    setSelectedBox(null);
    setSelectedOverlay(null);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      /* The in-memory copy is still restored if storage is unavailable. */
    }
    setToast("تمت استعادة النموذج الأصلي للوثيقة");
  }, []);

  const handleSectionFocus = useCallback((section: SectionId) => {
    setEditorOpen(true);
    setFocusRequest({ section, nonce: Date.now() });
  }, []);

  const handleOverlayChange = useCallback((key: OverlayKey, patch: Partial<OverlayItem>) => {
    setData((previous) => ({
      ...previous,
      overlays: {
        ...previous.overlays,
        [key]: { ...previous.overlays[key], ...patch },
      },
    }));
  }, []);

  const handleOverlaySelect = useCallback((key: OverlayKey) => {
    setSelectedOverlay(key);
    setEditorOpen(true);
    setFocusRequest({ section: "branding", nonce: Date.now() });
  }, []);

  const handleBoxChange = useCallback((id: string, patch: Partial<CustomBox>) => {
    setData((previous) => ({
      ...previous,
      customBoxes: previous.customBoxes.map((box) => (box.id === id ? { ...box, ...patch } : box)),
    }));
  }, []);

  const handleBoxSelect = useCallback((id: string) => {
    setSelectedBox(id);
    setEditorOpen(true);
    setFocusRequest({ section: "boxes", nonce: Date.now() });
  }, []);

  const updateZoom = (direction: number) => {
    setZoom((current) =>
      Math.min(3, Math.max(0.6, Math.round((current + direction * 0.2) * 100) / 100)),
    );
  };

  const scale = fitScale * zoom;
  const percent = Math.round(scale * 100);
  const printFit = Math.min(1, Math.round((DOC_HEIGHT / Math.max(paperHeight, DOC_HEIGHT)) * 1000) / 1000);
  const paperVars = { "--print-fit": printFit } as CSSProperties;

  return (
    <div dir="rtl" className="relative min-h-screen overflow-x-hidden bg-[#edf1ee]">
      {/* quiet background texture */}
      <div
        aria-hidden="true"
        className="no-print pointer-events-none fixed inset-0 opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(circle at 14% 8%, rgba(14,91,73,0.08), transparent 30%), radial-gradient(circle at 86% 88%, rgba(14,91,73,0.07), transparent 34%), linear-gradient(rgba(10,64,51,0.022) 1px, transparent 1px), linear-gradient(90deg, rgba(10,64,51,0.022) 1px, transparent 1px)",
          backgroundSize: "auto, auto, 42px 42px, 42px 42px",
        }}
      />

      <div className="no-print sticky top-0 z-40 shadow-[0_6px_18px_-16px_rgba(6,46,36,0.5)]">
        <TopBand />

        {/* Viewer bar — never printed */}
        <header className="border-t border-[#d6bc85]/30 bg-[#f7faf8]/93 shadow-[0_1px_0_rgba(11,79,63,0.12)] backdrop-blur-md">
        <div className="mx-auto flex h-[62px] max-w-[1220px] items-center justify-between gap-2 px-3 sm:gap-3 sm:px-7">
          <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <SamaSeal size={36} tone="solid" className="shrink-0 drop-shadow-sm" />
            <div className="min-w-0 leading-tight">
              <p className="truncate text-[11.5px] font-bold text-[#0b4b3b] sm:text-[12.5px]">البنك المركزي السعودي</p>
              <p className="mt-[2px] hidden truncate text-[11px] font-medium text-[#71827a] sm:block">
                بوابة الوثائق والمراسلات الرسمية
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-2 rounded-full border border-[#cfe0d8] bg-white/70 px-3 py-1.5 lg:flex">
            <span className="relative flex h-[6px] w-[6px]">
              <span className="absolute inline-flex h-full w-full rounded-full bg-[#2c856c] opacity-40" />
              <span className="relative inline-flex h-[6px] w-[6px] rounded-full bg-[#267a63]" />
            </span>
            <span className="text-[10.5px] font-semibold text-[#4a6058]">
              {editorOpen ? "وضع التعديل مفعّل" : "وثيقة رسمية"}
            </span>
            <span className="h-3 w-px bg-[#c7d8d1]" />
            <span dir="ltr" className="doc-number text-[10.5px] font-semibold tracking-[0.03em] text-[#788981]">
              {data.reference}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={copyReference}
              className="hidden h-9 items-center justify-center gap-1.5 rounded-full border border-[#cbdad4] bg-white/70 px-2.5 text-[11.5px] font-semibold text-[#345249] transition hover:border-[#9dc0b3] hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2d806a]/40 sm:inline-flex sm:px-3"
              aria-label="نسخ الرقم المرجعي"
            >
              {copied ? (
                <CheckIcon className="h-[14px] w-[14px] text-[#1c8064]" />
              ) : (
                <CopyIcon className="h-[14px] w-[14px] text-[#4b665c]" />
              )}
              <span>{copied ? "تم النسخ" : "نسخ المرجع"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setEditorOpen((open) => !open);
                setFocusRequest(null);
              }}
              aria-pressed={editorOpen}
              className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-full border px-2.5 text-[11.5px] font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2d806a]/30 focus-visible:ring-offset-2 sm:px-3.5 ${
                editorOpen
                  ? "border-[#0b4f3f] bg-[#0b4f3f] text-white hover:bg-[#083f33]"
                  : "border-[#a9c7bb] bg-white text-[#0b4f3f] hover:border-[#7fae9c] hover:bg-[#f3f8f5]"
              }`}
            >
              <PencilIcon className="h-[14px] w-[14px]" />
              <span className="hidden min-[420px]:inline">{editorOpen ? "إغلاق المحرر" : "تعديل الوثيقة"}</span>
              <span className="min-[420px]:hidden">{editorOpen ? "إغلاق" : "تعديل"}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-[#0b4f3f] px-3 text-[11.5px] font-semibold text-white shadow-[0_5px_14px_-6px_rgba(8,59,47,0.7)] transition hover:bg-[#083e31] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4f3f]/30 focus-visible:ring-offset-2 sm:px-4"
            >
              <PrintIcon className="h-[14px] w-[14px]" />
              <span className="hidden md:inline">طباعة / حفظ PDF</span>
              <span className="md:hidden">طباعة</span>
            </button>
          </div>
        </div>
        </header>
      </div>

      <main
        className={`print-stage relative mx-auto w-full max-w-[1180px] px-3 pb-28 pt-5 transition-[padding] sm:px-6 sm:pt-8 ${
          editorOpen ? "lg:pl-[430px]" : ""
        }`}
      >
        <div className="no-print mx-auto mb-3 flex max-w-[718px] items-center justify-between gap-2 px-0.5 sm:mb-4">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-[18px] items-center rounded-[3px] bg-[#dfeae5] px-1.5 text-[9.5px] font-bold text-[#3d6759]">
              PAGE 01
            </span>
            <span className="text-[10px] font-medium text-[#7c8c85]">{data.documentType}</span>
          </div>
          {editorOpen ? (
            <div className="flex items-center gap-1.5 rounded-full border border-[#b9d6c9] bg-[#e7f2ec] px-2 py-[3px] text-[9.5px] font-semibold text-[#2c6b56]">
              <PencilIcon className="h-2.5 w-2.5" />
              وضع التعديل — انقر الحقول واسحب العناصر
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-[10px] font-medium text-[#7c8c85]">
              <ShieldIcon className="h-3 w-3" />
              نسخة إلكترونية للعرض
            </div>
          )}
        </div>

        <div ref={viewportRef} className="w-full overflow-x-auto pb-2 [scrollbar-width:thin]">
          <div
            className="print-scale-box relative mx-auto"
            style={{ width: DOC_WIDTH * scale, height: paperHeight * scale, ...paperVars }}
          >
            <div
              ref={paperRef}
              className="print-scale-inner absolute left-0 top-0 origin-top-left"
              style={{ transform: `scale(${scale})`, ...paperVars }}
            >
              <div className="paper-shadow overflow-hidden rounded-[3px] ring-1 ring-[#173f34]/10">
                <SamaDocument
                  data={data}
                  editing={editorOpen}
                  onSectionFocus={handleSectionFocus}
                  selectedOverlay={selectedOverlay}
                  onSelectOverlay={handleOverlaySelect}
                  onOverlayChange={handleOverlayChange}
                  selectedBox={selectedBox}
                  onSelectBox={handleBoxSelect}
                  onBoxChange={handleBoxChange}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="no-print mx-auto mt-5 flex max-w-[718px] flex-col items-center gap-2.5">
          <p className="text-center text-[10px] font-medium leading-5 text-[#81918a]">
            عرض توضيحي لإشعار مصرفي — صُممت هذه الوثيقة لأغراض العرض والمراجعة البصرية.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#cbdad3] bg-white/75 px-3 py-1.5 text-[10px] font-semibold text-[#456157] transition hover:border-[#a7c5b8] hover:bg-white"
            >
              <InfoIcon className="h-3 w-3" />
              طريقة التشغيل على Acode
            </button>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d8e3dd] bg-white/50 px-3 py-1.5 text-[10px] font-medium text-[#86968f]">
              <SaveIcon className="h-3 w-3" />
              حفظ محلي تلقائي
            </span>
          </div>
          <p className="text-center text-[9.5px] font-medium text-[#97a49f] sm:hidden">
            استخدم أزرار التكبير لقراءة التفاصيل عن قرب، أو افتح المحرر لتعديل الحقول.
          </p>
        </div>
      </main>

      {/* Floating page controls */}
      <div className={`no-print fixed bottom-4 left-1/2 z-30 -translate-x-1/2 ${editorOpen ? "hidden" : ""}`}>
        <div className="flex items-center gap-1 rounded-full border border-[#cbd9d3] bg-white/95 px-1.5 py-1.5 shadow-[0_12px_35px_-12px_rgba(9,55,44,0.4)] backdrop-blur">
          <button
            type="button"
            onClick={() => updateZoom(-1)}
            disabled={zoom <= 0.6}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#315248] transition hover:bg-[#edf3f0] disabled:opacity-35"
            aria-label="تصغير"
          >
            <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
              <path d="M4.5 10h11" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="flex min-w-[70px] flex-col items-center rounded-lg px-2 py-0.5 transition hover:bg-[#edf3f0]"
            aria-label="إعادة ضبط التكبير"
          >
            <span className="doc-number text-[11.5px] font-bold leading-4 text-[#23443a]">{percent}%</span>
            <span className="text-[9px] font-medium leading-3 text-[#87958f]">ملاءمة</span>
          </button>
          <button
            type="button"
            onClick={() => updateZoom(1)}
            disabled={zoom >= 3}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#315248] transition hover:bg-[#edf3f0] disabled:opacity-35"
            aria-label="تكبير"
          >
            <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
              <path d="M10 4.5v11M4.5 10h11" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </button>
          <span className="mx-0.5 h-5 w-px bg-[#dbe5e0]" />
          <button
            type="button"
            onClick={handlePrint}
            className="flex h-8 items-center gap-1 rounded-full px-2.5 text-[10.5px] font-semibold text-[#345248] transition hover:bg-[#edf3f0]"
          >
            <PrintIcon className="h-[14px] w-[14px]" />
            طباعة
          </button>
        </div>
      </div>

      <div
        aria-live="polite"
        className={`no-print pointer-events-none fixed bottom-20 left-1/2 z-[60] -translate-x-1/2 transition-all duration-300 ${
          toast ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
        }`}
      >
        {toast && (
          <div className="flex items-center gap-2 whitespace-nowrap rounded-full bg-[#093f32] px-4 py-2 text-[11.5px] font-semibold text-white shadow-xl">
            <CheckIcon className="h-3.5 w-3.5 text-[#a8e0ca]" />
            {toast}
          </div>
        )}
      </div>

      <DocumentEditor
        data={data}
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        onChange={setData}
        onReset={handleReset}
        onPrint={handlePrint}
        focusRequest={focusRequest}
        saved={saved}
        selectedOverlay={selectedOverlay}
        onSelectOverlay={setSelectedOverlay}
        selectedBox={selectedBox}
        onSelectBox={setSelectedBox}
      />

      <HelpDialog open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}
