import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import SamaDocument from "../components/SamaDocument";
import DocumentEditor from "../components/DocumentEditor";
import { SamaSeal } from "../components/Logos";
import {
  STORAGE_KEY,
  createDefaultDocument,
  type DocumentData,
  type SectionId,
} from "../data/document";

const DOC_WIDTH = 718;
const DOC_HEIGHT = 1078;

function CopyIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="8.5" y="8.5" width="11" height="11" rx="2" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M15.5 5.5v-.1A1.9 1.9 0 0 0 13.6 3.5H5.4A1.9 1.9 0 0 0 3.5 5.4v8.2a1.9 1.9 0 0 0 1.9 1.9h.1"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PrintIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M7 9V4.5h10V9M7 17.5H5.2A1.7 1.7 0 0 1 3.5 15.8v-4.6A1.7 1.7 0 0 1 5.2 9.5h13.6a1.7 1.7 0 0 1 1.7 1.7v4.6a1.7 1.7 0 0 1-1.7 1.7H17"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="7" y="13.5" width="10" height="6.5" rx="1" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="17.2" cy="12.4" r=".8" fill="currentColor" />
    </svg>
  );
}

function PencilIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path
        d="m13.3 3.2 3.5 3.5-9.7 9.7-4.4 1 1-4.4 9.6-9.8Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="m11.6 4.9 3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function CheckIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="m5 12.5 4.4 4.3L19 7.2"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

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
      logoOverrides:
        parsed.logoOverrides && typeof parsed.logoOverrides === "object"
          ? { ...defaults.logoOverrides, ...parsed.logoOverrides }
          : defaults.logoOverrides,
      logoScales:
        parsed.logoScales && typeof parsed.logoScales === "object"
          ? { ...defaults.logoScales, ...parsed.logoScales }
          : defaults.logoScales,
      transactionRows: Array.isArray(parsed.transactionRows)
        ? parsed.transactionRows
        : defaults.transactionRows,
      feeRows: Array.isArray(parsed.feeRows) ? parsed.feeRows : defaults.feeRows,
    };
  } catch {
    return defaults;
  }
}

export default function SamaViewer() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);

  const [data, setData] = useState<DocumentData>(loadDocument);
  const [fitScale, setFitScale] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [paperHeight, setPaperHeight] = useState(DOC_HEIGHT);
  const [toast, setToast] = useState("");
  const [copied, setCopied] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [saved, setSaved] = useState(true);
  const [focusRequest, setFocusRequest] = useState<{
    section: SectionId;
    nonce: number;
  } | null>(null);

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
    } catch {
      setSaved(false);
      setToast("تعذر حفظ التعديلات في المتصفح — قد تكون الصور كبيرة الحجم");
    }
  }, [data]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2800);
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
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      /* storage may be unavailable — the in-memory copy is still restored */
    }
    setToast("تمت استعادة النموذج الأصلي للوثيقة");
  }, []);

  const handleSectionFocus = useCallback((section: SectionId) => {
    setEditorOpen(true);
    setFocusRequest({ section, nonce: Date.now() });
  }, []);

  const updateZoom = (direction: number) => {
    setZoom((current) =>
      Math.min(1.8, Math.max(0.6, Math.round((current + direction * 0.15) * 100) / 100))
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

      {/* Viewer bar — never printed */}
      <header className="no-print sticky top-0 z-40 border-t-[3px] border-[#0b4f3f] bg-[#f7faf8]/92 shadow-[0_1px_0_rgba(11,79,63,0.12)] backdrop-blur-md">
        <div className="mx-auto flex h-[62px] max-w-[1220px] items-center justify-between gap-2 px-3 sm:gap-3 sm:px-7">
          <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <SamaSeal size={36} tone="solid" className="drop-shadow-sm" />
            <div className="min-w-0 leading-tight">
              <p className="truncate text-[10.5px] font-bold text-[#0b4b3b] sm:text-[12.5px]">
                البنك المركزي السعودي
              </p>
              <p className="mt-[2px] hidden truncate text-[10px] font-medium text-[#71827a] xs:block sm:block">
                بوابة الوثائق والمراسلات الرسمية
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-2 rounded-full border border-[#cfe0d8] bg-white/70 px-3 py-1.5 lg:flex">
            <span className="relative flex h-[6px] w-[6px]">
              <span className="absolute inline-flex h-full w-full rounded-full bg-[#2c856c] opacity-40" />
              <span className="relative inline-flex h-[6px] w-[6px] rounded-full bg-[#267a63]" />
            </span>
            <span className="text-[9.5px] font-semibold text-[#4a6058]">
              {editorOpen ? "وضع التعديل مفعّل" : "وثيقة رسمية"}
            </span>
            <span className="h-3 w-px bg-[#c7d8d1]" />
            <span dir="ltr" className="doc-number text-[9.5px] font-semibold tracking-[0.03em] text-[#788981]">
              {data.reference}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={copyReference}
              className="hidden h-9 items-center justify-center gap-1.5 rounded-full border border-[#cbdad4] bg-white/70 px-2.5 text-[10.5px] font-semibold text-[#345249] transition hover:border-[#9dc0b3] hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2d806a]/40 sm:inline-flex sm:px-3"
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
              className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-full border px-2.5 text-[10.5px] font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2d806a]/30 focus-visible:ring-offset-2 sm:px-3.5 ${
                editorOpen
                  ? "border-[#0b4f3f] bg-[#0b4f3f] text-white hover:bg-[#083f33]"
                  : "border-[#a9c7bb] bg-white text-[#0b4f3f] hover:border-[#7fae9c] hover:bg-[#f3f8f5]"
              }`}
            >
              <PencilIcon className="h-[14px] w-[14px]" />
              <span>{editorOpen ? "إغلاق المحرر" : "تعديل الوثيقة"}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-[#0b4f3f] px-3 text-[10.5px] font-semibold text-white shadow-[0_5px_14px_-6px_rgba(8,59,47,0.7)] transition hover:bg-[#083e31] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4f3f]/30 focus-visible:ring-offset-2 sm:px-4"
            >
              <PrintIcon className="h-[14px] w-[14px]" />
              <span className="hidden md:inline">طباعة / حفظ PDF</span>
              <span className="md:hidden">طباعة</span>
            </button>
          </div>
        </div>
      </header>

      <main
        className={`print-stage relative mx-auto w-full max-w-[1180px] px-3 pb-28 pt-5 transition-[padding] sm:px-6 sm:pt-8 ${
          editorOpen ? "lg:pl-[430px]" : ""
        }`}
      >
        <div className="no-print mx-auto mb-3 flex max-w-[718px] items-center justify-between gap-2 px-0.5 sm:mb-4">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-[18px] items-center rounded-[3px] bg-[#dfeae5] px-1.5 text-[8.5px] font-bold text-[#3d6759]">
              PAGE 01
            </span>
            <span className="text-[9px] font-medium text-[#7c8c85]">إشعار تحويل داخلي</span>
          </div>
          {editorOpen ? (
            <div className="flex items-center gap-1.5 rounded-full border border-[#b9d6c9] bg-[#e7f2ec] px-2 py-[3px] text-[8.5px] font-semibold text-[#2c6b56]">
              <PencilIcon className="h-2.5 w-2.5" />
              وضع التعديل — انقر على أي قسم
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-[9px] font-medium text-[#7c8c85]">
              <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
                <path
                  d="M8 1.6 13 3.7v3.6c0 3.1-2.1 5.9-5 6.9-2.9-1-5-3.8-5-6.9V3.7L8 1.6Z"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
                <path d="m5.7 7.9 1.5 1.5 3-3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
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
                />
              </div>
            </div>
          </div>
        </div>

        <div className="no-print mx-auto mt-5 flex max-w-[718px] flex-col items-center gap-2">
          <p className="text-center text-[9px] font-medium leading-5 text-[#81918a]">
            عرض توضيحي لإشعار مصرفي — صُمم هذا المستند لأغراض العرض والمراجعة البصرية.
          </p>
          <p className="text-center text-[8.5px] font-medium text-[#97a49f] sm:hidden">
            استخدم أزرار التكبير لقراءة التفاصيل عن قرب
          </p>
        </div>
      </main>

      {/* Floating page controls */}
      <div
        className={`no-print fixed bottom-4 left-1/2 z-30 -translate-x-1/2 ${
          editorOpen ? "hidden" : ""
        }`}
      >
        <div className="flex items-center gap-1 rounded-full border border-[#cbd9d3] bg-white/95 px-1.5 py-1.5 shadow-[0_12px_35px_-12px_rgba(9,55,44,0.4)] backdrop-blur">
          <button
            type="button"
            onClick={() => updateZoom(-1)}
            disabled={zoom <= 0.6}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#315248] transition hover:bg-[#edf3f0] disabled:opacity-35"
            aria-label="تصغير"
          >
            <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none">
              <path d="M4.5 10h11" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="flex min-w-[70px] flex-col items-center rounded-lg px-2 py-0.5 transition hover:bg-[#edf3f0]"
            aria-label="إعادة ضبط التكبير"
          >
            <span className="doc-number text-[10.5px] font-bold leading-4 text-[#23443a]">{percent}%</span>
            <span className="text-[8px] font-medium leading-3 text-[#87958f]">ملاءمة</span>
          </button>
          <button
            type="button"
            onClick={() => updateZoom(1)}
            disabled={zoom >= 1.8}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#315248] transition hover:bg-[#edf3f0] disabled:opacity-35"
            aria-label="تكبير"
          >
            <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none">
              <path d="M10 4.5v11M4.5 10h11" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </button>
          <span className="mx-0.5 h-5 w-px bg-[#dbe5e0]" />
          <button
            type="button"
            onClick={handlePrint}
            className="flex h-8 items-center gap-1 rounded-full px-2.5 text-[9.5px] font-semibold text-[#345248] transition hover:bg-[#edf3f0]"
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
          <div className="flex items-center gap-2 whitespace-nowrap rounded-full bg-[#093f32] px-4 py-2 text-[10.5px] font-semibold text-white shadow-xl">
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
      />
    </div>
  );
}
