import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  CloudCheck,
  Download,
  Eye,
  EyeOff,
  FileImage,
  Palette,
  FileText,
  Info,
  LoaderCircle,
  Minus,
  PanelRightOpen,
  Plus,
  Printer,
  RotateCcw,
  Scan,
  Share2,
  Sparkles,
  X,
} from "lucide-react";
import { toBlob } from "html-to-image";
import EditorPanel from "./components/EditorPanel";
import DocumentPage from "./components/DocumentPage";
import I18nDocument from "./components/I18nDocument";
import LanguagePicker from "./components/LanguagePicker";
import { DEFAULT_ASSETS, DEFAULT_DESIGN, formatAmount } from "./lib/defaults";
import { DEFAULT_LANG, LANGUAGES, PACKS, defaultContents, getPack, packContent } from "./lib/languages";
import { mergeShared, numberToArabicWords, numberToEnglishWords, sharedFromContent, sharedFromContents, type SharedData } from "./lib/shared";
import { pickTranslatablePatch, translateText, translatableSnapshot, type TranslatablePatch } from "./lib/translate";

import type { AssetKey, Assets, Design, DocContent, EditorTab } from "./types";
import { cn } from "./utils/cn";

const STORAGE_KEY = "midad-studio-document-v1";

/** يبني التاريخ تلقائيًا بلغة النموذج عند إفراغ حقل التاريخ */
function autoDate(lang: string): string {
  const now = new Date();
  try {
    return new Intl.DateTimeFormat(lang === "en" ? "en-GB" : lang, {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(now);
  } catch {
    return `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}`;
  }
}
const PAGE_WIDTH = 794;

type PersistedState = { contents: Record<string, DocContent>; shared?: SharedData; design: Design; assets: Assets; lang: string; autoTranslate?: boolean };
export type TranslationState = { status: "idle" | "syncing" | "done" | "error"; completed: number; total: number; error?: string; source?: string };
type ToastKind = "success" | "error" | "info";
type ToastState = { id: number; message: string; kind: ToastKind } | null;

function readSavedState(): PersistedState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedState> & {
      content?: DocContent;
      contentEn?: DocContent;
      docLang?: string;
    };
    if (!parsed || typeof parsed !== "object") return null;
    const base = defaultContents();
    const savedContents = parsed.contents && typeof parsed.contents === "object" ? parsed.contents : {};
    const contents: Record<string, DocContent> = { ...base };
    for (const pack of PACKS) {
      const saved = savedContents[pack.code];
      if (saved && typeof saved === "object") {
        contents[pack.code] = { ...base[pack.code], ...saved, beneficiary: { ...base[pack.code].beneficiary, ...(saved.beneficiary ?? {}) } };
      }
    }
    if (!parsed.contents) {
      if (parsed.content) contents.ar = { ...base.ar, ...parsed.content, beneficiary: { ...base.ar.beneficiary, ...(parsed.content.beneficiary ?? {}) } };
      if (parsed.contentEn) contents.en = { ...base.en, ...parsed.contentEn, beneficiary: { ...base.en.beneficiary, ...(parsed.contentEn.beneficiary ?? {}) } };
    }
    const candidate = parsed.lang ?? parsed.docLang;
    const lang = LANGUAGES.some((item) => item.code === candidate) ? (candidate as string) : DEFAULT_LANG;
    return {
      contents,
      design: { ...DEFAULT_DESIGN, ...(parsed.design ?? {}) },
      shared:
        parsed.shared && typeof parsed.shared === "object" && parsed.shared.beneficiary
          ? { ...sharedFromContents(contents), ...parsed.shared, beneficiary: { ...sharedFromContents(contents).beneficiary, ...parsed.shared.beneficiary } }
          : sharedFromContents(contents),
      assets: parsed.assets && typeof parsed.assets === "object" ? parsed.assets : {},
      lang,
      autoTranslate: parsed.autoTranslate !== false,
    };
  } catch {
    return null;
  }
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("تعذر قراءة الملف"));
    reader.readAsDataURL(file);
  });
}

async function prepareImage(file: File): Promise<string> {
  const original = await fileToDataUrl(file);
  if (file.type === "image/svg+xml") return original;
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error("صيغة الصورة غير مدعومة"));
      element.src = original;
    });
    const maxSide = 1400;
    const ratio = Math.min(1, maxSide / Math.max(image.width, image.height));
    if (ratio === 1 && original.length < 420_000) return original;
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * ratio));
    canvas.height = Math.max(1, Math.round(image.height * ratio));
    const context = canvas.getContext("2d");
    if (!context) return original;
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const webp = canvas.toDataURL("image/webp", 0.86);
    return webp.startsWith("data:image/webp") && webp.length < original.length ? webp : original;
  } catch {
    return original;
  }
}

function BrandMark({ color }: { color: string }) {
  return (
    <span
      className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[12px] shadow-[0_4px_12px_rgba(24,55,42,0.2)]"
      style={{ background: `linear-gradient(145deg, ${color}, color-mix(in srgb, ${color} 72%, #10281e))` }}
    >
      <svg viewBox="0 0 28 28" className="h-[21px] w-[21px]" aria-hidden="true">
        <path d="M7 3.5h9.5l5.5 5.6V23a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 23V5A1.5 1.5 0 0 1 8 3.5z" fill="rgba(255,255,255,0.15)" stroke="#fff" strokeWidth="1.2" />
        <path d="M16.5 3.5V9h5.4" fill="none" stroke="#fff" strokeWidth="1.2" />
        <path d="M10 13h8M10 16.4h8M10 19.8h5.5" stroke="#f4dfb2" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export default function App() {
  const [initial] = useState(readSavedState);
  const [contents, setContents] = useState<Record<string, DocContent>>(initial?.contents ?? defaultContents());
  const [lang, setLang] = useState(initial?.lang ?? DEFAULT_LANG);
  const [shared, setShared] = useState<SharedData>(initial?.shared ?? sharedFromContent(defaultContents().ar));
  const [autoTranslate, setAutoTranslate] = useState(initial?.autoTranslate ?? true);
  const [translation, setTranslation] = useState<TranslationState>({ status: "idle", completed: 0, total: 0 });
  const [design, setDesign] = useState<Design>(initial?.design ?? DEFAULT_DESIGN);
  const [assets, setAssets] = useState<Assets>(initial?.assets ?? DEFAULT_ASSETS);
  const pack = getPack(lang);
  const mergedContent = mergeShared(contents[lang] ?? packContent(pack), shared);
  const activeContent: DocContent = mergedContent.date.trim()
    ? mergedContent
    : { ...mergedContent, date: autoDate(lang) };
  const [zoom, setZoom] = useState(1);
  const [pageHeight, setPageHeight] = useState(1123);
  const [saveState, setSaveState] = useState<"saved" | "saving" | "error">("saved");
  const [previewMode, setPreviewMode] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [exporting, setExporting] = useState<"png" | "share" | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [welcomeOpen, setWelcomeOpen] = useState(() => {
    try {
      return localStorage.getItem("midad-welcome-dismissed") !== "1";
    } catch {
      return true;
    }
  });
  const [panelTab, setPanelTab] = useState<{ tab: EditorTab; signal: number }>({ tab: "content", signal: 0 });
  const [toast, setToast] = useState<ToastState>(null);

  const pageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const exportMenuRef = useRef<HTMLDivElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveWarnedRef = useRef(false);
  const contentsRef = useRef(contents);
  const sharedRef = useRef(shared);
  const pendingTranslateRef = useRef<{ source: string; keys: Set<string> } | null>(null);
  const translateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const translationRunRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    contentsRef.current = contents;
  }, [contents]);

  useEffect(() => {
    sharedRef.current = shared;
  }, [shared]);

  const showToast = useCallback((message: string, kind: ToastKind = "success") => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message, kind });
    toastTimer.current = setTimeout(() => setToast(null), 3400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
      if (translateTimerRef.current) clearTimeout(translateTimerRef.current);
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    const element = pageRef.current;
    if (!element) return;
    const measure = () => setPageHeight(Math.max(1123, element.offsetHeight));
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    measure();
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = `${pack.english} · Midad | مِداد`;
  }, [lang, pack.english]);

  const fitToWidth = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const styles = window.getComputedStyle(canvas);
    const available =
      canvas.clientWidth - parseFloat(styles.paddingLeft || "0") - parseFloat(styles.paddingRight || "0") - 12;
    const next = Math.max(0.3, Math.min(1.1, available / PAGE_WIDTH));
    setZoom(Math.floor(next * 100) / 100);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(fitToWidth, 120);
    return () => window.clearTimeout(timer);
  }, [fitToWidth]);

  useEffect(() => {
    const timer = window.setTimeout(fitToWidth, 160);
    return () => window.clearTimeout(timer);
  }, [previewMode, fitToWidth]);

  useEffect(() => {
    setSaveState("saving");
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ contents, shared, design, assets, lang, autoTranslate }));
        setSaveState("saved");
        saveWarnedRef.current = false;
      } catch {
        setSaveState("error");
        if (!saveWarnedRef.current) {
          saveWarnedRef.current = true;
          showToast("تم حفظ التعديلات لهذه الجلسة، لكن مساحة جهازك لا تكفي للحفظ الدائم. جرّب صورًا أصغر.", "error");
        }
      }
    }, 650);
    return () => window.clearTimeout(timer);
  }, [contents, shared, design, assets, lang, autoTranslate, showToast]);

  useEffect(() => {
    if (!exportOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) setExportOpen(false);
    };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setExportOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onEscape);
    };
  }, [exportOpen]);

  const runTranslation = useCallback(async (source: string, keys: string[], snapshot: TranslatablePatch) => {
    const targets = LANGUAGES.filter((item) => item.code !== source);
    const jobs: { lang: string; key: keyof TranslatablePatch; text: string }[] = [];
    for (const target of targets) {
      for (const key of keys) {
        const text = snapshot[key as keyof TranslatablePatch];
        if (typeof text === "string" && text.trim()) {
          jobs.push({ lang: target.code, key: key as keyof TranslatablePatch, text });
        }
      }
    }
    if (!jobs.length) {
      setTranslation({ status: "done", completed: 0, total: 0, source });
      return;
    }
    const run = ++translationRunRef.current;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setTranslation({ status: "syncing", completed: 0, total: jobs.length, source });

    const grouped = new Map<string, TranslatablePatch>();
    let completed = 0;
    let failures = 0;
    let cursor = 0;
    const concurrency = Math.min(4, jobs.length);

    const worker = async () => {
      while (cursor < jobs.length) {
        if (run !== translationRunRef.current || controller.signal.aborted) return;
        const job = jobs[cursor];
        cursor += 1;
        try {
          const translated = await translateText(job.text, source, job.lang, controller.signal);
          if (run !== translationRunRef.current) return;
          const existing = grouped.get(job.lang) ?? {};
          existing[job.key] = translated;
          grouped.set(job.lang, { ...existing });
          setContents((previous) => ({
            ...previous,
            [job.lang]: { ...(previous[job.lang] ?? packContent(getPack(job.lang))), ...existing },
          }));
        } catch (error) {
          if ((error as Error)?.name === "AbortError" || run !== translationRunRef.current) return;
          failures += 1;
        }
        completed += 1;
        setTranslation({ status: "syncing", completed, total: jobs.length, source });
      }
    };

    await Promise.all(Array.from({ length: concurrency }, () => worker()));
    if (run !== translationRunRef.current) return;
    setTranslation({
      status: failures ? "error" : "done",
      completed,
      total: jobs.length,
      source,
      error: failures
        ? `تعذرت ترجمة ${failures} من ${jobs.length} حقلًا (قد يكون ذلك بسبب حدود الخدمة). أعد المحاولة بعد قليل.`
        : undefined,
    });
  }, []);

  const flushTranslation = useCallback(() => {
    const pending = pendingTranslateRef.current;
    pendingTranslateRef.current = null;
    if (!pending) return;
    const sourceContent = contentsRef.current[pending.source];
    if (!sourceContent) return;
    const snapshot = translatableSnapshot(getPack(pending.source), mergeShared(sourceContent, sharedRef.current));
    const keys = Array.from(pending.keys).filter((key) => {
      const value = snapshot[key as keyof TranslatablePatch];
      return typeof value === "string" && value.trim().length > 0;
    });
    void runTranslation(pending.source, keys, snapshot);
  }, [runTranslation]);

  const queueTranslation = useCallback(
    (source: string, keys: string[]) => {
      if (!autoTranslate || !keys.length) return;
      const current = pendingTranslateRef.current;
      const merged = new Set(current && current.source === source ? Array.from(current.keys) : []);
      for (const key of keys) merged.add(key);
      pendingTranslateRef.current = { source, keys: merged };
      if (translateTimerRef.current) clearTimeout(translateTimerRef.current);
      translateTimerRef.current = setTimeout(() => {
        translateTimerRef.current = null;
        flushTranslation();
      }, 1100);
    },
    [autoTranslate, flushTranslation]
  );

  const translateEverything = useCallback(() => {
    const snapshot = translatableSnapshot(pack, activeContent);
    const keys = Object.keys(snapshot).filter((key) => {
      const value = snapshot[key as keyof TranslatablePatch];
      return typeof value === "string" && value.trim().length > 0;
    });
    runTranslation(lang, keys, snapshot);
  }, [activeContent, lang, pack, runTranslation]);

  const updateBeneficiary = (patch: Partial<DocContent["beneficiary"]>) => {
    setShared((previous) => ({ ...previous, beneficiary: { ...previous.beneficiary, ...patch } }));
    if (patch.amount !== undefined) {
      setTranslation((previous) => ({ ...previous }));
      const numeric = Number(patch.amount.replace(/[^\d]/g, "")) || 0;
      const arabicWords = numberToArabicWords(numeric);
      const englishWords = numberToEnglishWords(numeric);
      setContents((previous) => ({
        ...previous,
        ar: { ...(previous.ar ?? packContent(getPack("ar"))), amountWords: arabicWords },
        en: { ...(previous.en ?? packContent(getPack("en"))), amountWords: englishWords },
      }));
      if (autoTranslate) {
        pendingTranslateRef.current = { source: "en", keys: new Set(["amountWords"]) };
        if (translateTimerRef.current) clearTimeout(translateTimerRef.current);
        translateTimerRef.current = setTimeout(() => {
          translateTimerRef.current = null;
          const snapshot: TranslatablePatch = { amountWords: englishWords };
          const keys = ["amountWords"];
          const run = () => runTranslation("en", keys, snapshot);
          run();
        }, 1100);
      }
    }
  };

  const updateContent = (patch: Partial<DocContent>) => {
    const { beneficiary, refNumber, day, date, ...rest } = patch;
    const sharedPatch: Partial<SharedData> = {};
    if (refNumber !== undefined) sharedPatch.refNumber = refNumber;
    if (day !== undefined) sharedPatch.day = day;
    if (date !== undefined) sharedPatch.date = date;
    if (Object.keys(sharedPatch).length) {
      setShared((previous) => ({ ...previous, ...sharedPatch }));
    }
    if (beneficiary) updateBeneficiary(beneficiary);
    if (Object.keys(rest).length) {
      setContents((previous) => ({
        ...previous,
        [lang]: { ...(previous[lang] ?? packContent(getPack(lang))), ...rest },
      }));
      const translatable = pickTranslatablePatch(rest as Partial<DocContent>);
      queueTranslation(lang, Object.keys(translatable));
    }
  };

  const updateDesign = (patch: Partial<Design>) => setDesign((previous) => ({ ...previous, ...patch }));

  const handleAssetUpload = async (key: AssetKey, file: File) => {
    if (!["image/png", "image/jpeg", "image/webp", "image/svg+xml"].includes(file.type)) {
      showToast("يرجى اختيار صورة بصيغة PNG أو JPG أو WEBP أو SVG.", "error");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      showToast("حجم الصورة كبير. الحد الأقصى 8 ميجابايت.", "error");
      return;
    }
    try {
      const source = await prepareImage(file);
      setAssets((previous) => ({ ...previous, [key]: source }));
      showToast("تم استبدال العنصر بنجاح، ويمكنك ضبط حجمه من تبويب التصميم.");
    } catch {
      showToast("تعذر تجهيز الصورة. جرّب صورة أخرى.", "error");
    }
  };

  const handleAssetReset = (key: AssetKey) => {
    setAssets((previous) => {
      const next = { ...previous };
      delete next[key];
      return next;
    });
    showToast("تمت استعادة العنصر الافتراضي.");
  };

  const resetDocument = () => {
    const fresh = defaultContents();
    setContents(fresh);
    setShared(sharedFromContent(fresh.ar));
    setLang(DEFAULT_LANG);
    setDesign(DEFAULT_DESIGN);
    setAssets(DEFAULT_ASSETS);
    setResetOpen(false);
    pendingTranslateRef.current = null;
    setTranslation({ status: "idle", completed: 0, total: 0 });
    showToast("تمت استعادة جميع اللغات إلى النموذج الافتراضي.");
  };

  const changeZoom = (delta: number) => {
    setZoom((previous) => Math.max(0.3, Math.min(1.5, Number((previous + delta).toFixed(2)))));
  };

  const renderDocumentBlob = useCallback(async () => {
    const node = pageRef.current;
    if (!node) throw new Error("الوثيقة غير جاهزة");
    await document.fonts.ready;
    const blob = await toBlob(node, {
      pixelRatio: 2,
      cacheBust: true,
      backgroundColor: design.paper,
    });
    if (!blob) throw new Error("تعذر إنشاء الصورة");
    return blob;
  }, [design.paper]);

  const fileName = `grant-approval-${lang}-${activeContent.refNumber.replace(/[^\w-]/g, "") || "document"}.png`;

  const downloadPng = async () => {
    try {
      setExporting("png");
      setExportOpen(false);
      const blob = await renderDocumentBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 2000);
      showToast("تم تنزيل الوثيقة بصيغة PNG بدقة عالية.");
    } catch {
      showToast("تعذر تصدير الصورة. جرّب طباعة PDF أو استخدم متصفح Chrome.", "error");
    } finally {
      setExporting(null);
    }
  };

  const printDocument = () => {
    setExportOpen(false);
    window.setTimeout(() => window.print(), 120);
  };

  const shareDocument = async () => {
    try {
      setExporting("share");
      setExportOpen(false);
      const blob = await renderDocumentBlob();
      const file = new File([blob], fileName, { type: "image/png" });
      const navigatorWithShare = navigator as Navigator & {
        canShare?: (data: { files?: File[] }) => boolean;
        share?: (data: { files?: File[]; title?: string; text?: string }) => Promise<void>;
      };
      if (navigatorWithShare.canShare?.({ files: [file] }) && navigatorWithShare.share) {
        await navigatorWithShare.share({
          files: [file],
          title: activeContent.subject,
          text: `${activeContent.subject} — ${activeContent.orgAr}`,
        });
        showToast("تمت مشاركة الوثيقة.");
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = fileName;
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 2000);
        showToast("المشاركة المباشرة غير متاحة على هذا المتصفح، فتم تنزيل الصورة بدلًا منها.", "info");
      }
    } catch (error) {
      if ((error as Error)?.name !== "AbortError") {
        showToast("تعذرت المشاركة. يمكنك تنزيل الصورة بدلًا منها.", "error");
      }
    } finally {
      setExporting(null);
    }
  };

  const openPanelTab = (tab: EditorTab) => {
    setPanelTab((previous) => ({ tab, signal: previous.signal + 1 }));
    setPreviewMode(false);
    setSheetOpen(true);
  };

  const dismissWelcome = () => {
    setWelcomeOpen(false);
    try {
      localStorage.setItem("midad-welcome-dismissed", "1");
    } catch {
      /* ignore */
    }
  };

  const panel = (isSheet = false) => (
    <EditorPanel
      content={activeContent}
      lang={lang}
      languages={LANGUAGES}
      onLangChange={setLang}
      design={design}
      assets={assets}
      onContentChange={updateContent}
      onBeneficiaryChange={updateBeneficiary}
      onDesignChange={updateDesign}
      onAssetUpload={handleAssetUpload}
      onAssetReset={handleAssetReset}
      onResetDocument={() => setResetOpen(true)}
      autoTranslate={autoTranslate}
      onAutoTranslateChange={setAutoTranslate}
      translation={translation}
      onTranslateAll={translateEverything}
      onClose={isSheet ? () => setSheetOpen(false) : undefined}
      sheet={isSheet}
      initialTab={panelTab.tab}
      tabsSignal={panelTab.signal}
    />
  );

  return (
    <div className="app-shell flex h-[100dvh] flex-col overflow-hidden bg-[#efede6]" dir="rtl">
      <header className="no-print z-40 flex h-[62px] shrink-0 items-center justify-between gap-3 border-b border-[#e0dcd0] bg-[#fbfaf6]/95 px-3 shadow-[0_1px_0_rgba(255,255,255,0.8)_inset] backdrop-blur sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <BrandMark color={design.accent} />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="text-[18px] font-extrabold leading-none tracking-[-0.02em] text-[#1e2e27]">مِداد</h1>
              <span className="mt-0.5 hidden rounded-[5px] bg-[#e7efe9] px-1.5 py-[2px] text-[7.5px] font-extrabold uppercase tracking-[0.14em] text-[#4b715c] sm:inline-block">
                Studio
              </span>
            </div>
            <p className="mt-[5px] hidden truncate text-[9.5px] font-medium text-[#969b92] sm:block">استوديو الوثائق العربية الرسمية</p>
          </div>
        </div>

        <div className="hidden items-center gap-2 rounded-full border border-[#e6e2d7] bg-white/70 px-3 py-1.5 xl:flex">
          <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[#eaf1ec] text-[#51725f]">
            <FileText size={11.5} />
          </span>
          <span dir="auto" className="max-w-[280px] truncate text-[11px] font-semibold text-[#526059]">{activeContent.subject}</span>
          <span className="rounded-md bg-[#f0eee5] px-1.5 py-0.5 text-[8.5px] font-bold text-[#8c9187]">{lang.toUpperCase()} · A4</span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div
            className={cn(
              "hidden items-center gap-1.5 rounded-lg px-2 py-1.5 text-[10px] font-semibold md:flex",
              saveState === "error" ? "text-[#a9573f]" : "text-[#7e8981]"
            )}
            aria-live="polite"
          >
            {saveState === "saving" ? (
              <LoaderCircle size={13} className="animate-spin" />
            ) : saveState === "error" ? (
              <AlertCircle size={13} />
            ) : (
              <CloudCheck size={14} className="text-[#5b9273]" />
            )}
            <span>{saveState === "saving" ? "جارٍ الحفظ" : saveState === "error" ? "تعذر الحفظ الدائم" : "محفوظ على جهازك"}</span>
          </div>
          <LanguagePicker lang={lang} onChange={setLang} accent={design.accent} />
          <button
            type="button"
            onClick={() => setPreviewMode((previous) => !previous)}
            className="flex h-9 items-center gap-1.5 rounded-[10px] border border-[#dfdbcf] bg-[#fdfcf8] px-2.5 text-[11px] font-bold text-[#5f6d64] transition hover:border-[#cfcabb] hover:bg-white active:scale-[0.98]"
            aria-label={previewMode ? "إظهار المحرر" : "معاينة الوثيقة"}
          >
            {previewMode ? <EyeOff size={14} /> : <Eye size={14} />}
            <span className="hidden sm:inline">{previewMode ? "إظهار المحرر" : "معاينة"}</span>
          </button>

          <div className="relative" ref={exportMenuRef}>
            <button
              type="button"
              onClick={() => setExportOpen((previous) => !previous)}
              className="flex h-9 items-center gap-1.5 rounded-[10px] px-2.5 text-[11px] font-bold text-white shadow-[0_3px_9px_rgba(31,72,53,0.18)] transition hover:brightness-[1.06] active:scale-[0.98] sm:px-3"
              style={{ backgroundColor: design.accent }}
              aria-expanded={exportOpen}
              aria-haspopup="menu"
            >
              {exporting ? <LoaderCircle size={14} className="animate-spin" /> : <Download size={14} />}
              <span>تصدير</span>
              <ChevronDown size={12} className={cn("transition", exportOpen && "rotate-180")} />
            </button>

            {exportOpen && (
              <div
                role="menu"
                className="export-menu absolute left-0 top-[calc(100%+8px)] z-50 w-[252px] overflow-hidden rounded-2xl border border-[#e2ddd0] bg-[#fffefb] shadow-[0_18px_50px_rgba(33,48,38,0.2)]"
              >
                <div className="border-b border-[#eee9dd] bg-[#f8f6f0] px-3.5 py-2.5">
                  <p className="text-[11.5px] font-extrabold text-[#34443b]">تصدير الوثيقة</p>
                  <p className="mt-0.5 text-[9.5px] text-[#92978e]">جاهزة للمشاركة والطباعة بدقة عالية</p>
                </div>
                <div className="p-1.5">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={downloadPng}
                    disabled={exporting !== null}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-right transition hover:bg-[#f3f1e9] disabled:opacity-50"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#eaf1ec] text-[#3e7256]">
                      <FileImage size={15} />
                    </span>
                    <span className="flex-1">
                      <span className="block text-[11px] font-bold text-[#3d4b43]">تحميل صورة PNG</span>
                      <span className="mt-0.5 block text-[9px] text-[#9a9d94]">بدقة مضاعفة ومناسبة للتابلت</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={printDocument}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-right transition hover:bg-[#f3f1e9]"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f1ece0] text-[#8c7242]">
                      <Printer size={15} />
                    </span>
                    <span className="flex-1">
                      <span className="block text-[11px] font-bold text-[#3d4b43]">طباعة / حفظ PDF</span>
                      <span className="mt-0.5 block text-[9px] text-[#9a9d94]">اختر «حفظ كـ PDF» من نافذة الطباعة</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={shareDocument}
                    disabled={exporting !== null}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-right transition hover:bg-[#f3f1e9] disabled:opacity-50"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#eef0ee] text-[#5e6d64]">
                      <Share2 size={15} />
                    </span>
                    <span className="flex-1">
                      <span className="block text-[11px] font-bold text-[#3d4b43]">مشاركة الوثيقة</span>
                      <span className="mt-0.5 block text-[9px] text-[#9a9d94]">عبر تطبيقات جهازك اللوحي</span>
                    </span>
                  </button>
                </div>
                <p className="border-t border-[#eee9dd] bg-[#fbf9f3] px-3.5 py-2 text-[8.5px] leading-relaxed text-[#9a9b91]">
                  {lang === "ar"
                    ? "نموذج للتصميم والتحرير. تأكد من صلاحيتك النظامية قبل إصدار أو مشاركة أي وثيقة رسمية."
                    : "Template for design purposes only. This is not an official Alwaleed Philanthropies document."}
                </p>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <main className="flex min-w-0 flex-1 flex-col">
          <div className="toolbar-sticky no-print flex min-h-[50px] shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#dedacd] bg-[#f7f5ef] px-3 py-2 sm:px-4">
            <div className="flex min-w-0 items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#e4dfd2] bg-white text-[#66786d] shadow-sm">
                <FileText size={13.5} />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p dir="auto" className="max-w-[300px] truncate text-[11.5px] font-bold text-[#3d4b44]">{activeContent.subject}</p>
                  <span className="hidden rounded-[4px] border border-[#e4dfd3] bg-[#fdfcf8] px-1 py-[1px] text-[8px] font-semibold text-[#91968c] sm:inline">
                    {lang.toUpperCase()} · A4
                  </span>
                </div>
                <p className="mt-0.5 text-[8.5px] text-[#989c93]">
                  {lang === "ar" ? "معاينة مباشرة · A4 عمودي" : `${pack.english} official document · Live preview`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <div className="flex h-8 items-center rounded-lg border border-[#e1ddd0] bg-white px-1 shadow-sm">
                <button
                  type="button"
                  onClick={() => changeZoom(-0.1)}
                  disabled={zoom <= 0.3}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-[#6f7870] transition hover:bg-[#f3f1e9] disabled:opacity-35"
                  aria-label="تصغير"
                >
                  <Minus size={13} />
                </button>
                <button
                  type="button"
                  onClick={fitToWidth}
                  className="min-w-[46px] px-1 text-center text-[10.5px] font-bold tabular-nums text-[#4f5f56] transition hover:text-[#1f4e37]"
                  aria-label="ملاءمة عرض الصفحة"
                >
                  {Math.round(zoom * 100)}%
                </button>
                <button
                  type="button"
                  onClick={() => changeZoom(0.1)}
                  disabled={zoom >= 1.5}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-[#6f7870] transition hover:bg-[#f3f1e9] disabled:opacity-35"
                  aria-label="تكبير"
                >
                  <Plus size={13} />
                </button>
              </div>
              <button
                type="button"
                onClick={fitToWidth}
                className="flex h-8 items-center gap-1.5 rounded-lg border border-[#e1ddd0] bg-white px-2 text-[10px] font-semibold text-[#69756d] shadow-sm transition hover:bg-[#faf8f2]"
              >
                <Scan size={12.5} />
                <span className="hidden sm:inline">ملاءمة العرض</span>
              </button>
              <button
                type="button"
                onClick={() => setSheetOpen(true)}
                className="flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[10.5px] font-bold text-white shadow-sm transition hover:brightness-110 lg:hidden"
                style={{ backgroundColor: design.accent }}
              >
                <PanelRightOpen size={13} />
                تحرير
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode((previous) => !previous)}
                className="hidden h-8 items-center gap-1.5 rounded-lg border border-[#e1ddd0] bg-white px-2 text-[10px] font-semibold text-[#69756d] shadow-sm transition hover:bg-[#faf8f2] xl:flex"
              >
                {previewMode ? <EyeOff size={12.5} /> : <Eye size={12.5} />}
                {previewMode ? "إظهار المحرر" : "عرض أوسع"}
              </button>
            </div>
          </div>

          <div ref={canvasRef} className="canvas-scroll relative min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto px-3 py-4 sm:px-5 sm:py-5">
            {welcomeOpen && !previewMode && (
              <div className="no-print relative mx-auto mb-3 w-full max-w-[794px] overflow-hidden rounded-2xl border border-[#dfe5d8] bg-[#fbfcf7] shadow-[0_4px_16px_rgba(46,63,50,0.06)]">
                <div className="flex flex-wrap items-start gap-x-3 gap-y-2 px-3.5 py-3 pr-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#eaf1e7] text-[#4a7757]">
                    <Sparkles size={15} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11.5px] font-extrabold text-[#33473b]">
                      {lang === "ar" ? "وثيقتك جاهزة للتخصيص" : `${pack.native} document ready`}
                    </p>
                    <p className="mt-0.5 text-[10px] leading-relaxed text-[#86907f]">
                      {lang === "ar"
                        ? "عدّل النصوص مباشرة، واستبدل الشعار والصورة والأختام من جهازك، واختر ألوانك وحجم كل عنصر."
                        : `تحرير الوثيقة باللغة ${pack.native}، مع استبدال الشعار والصورة والأختام وضبط الألوان والأحجام.`}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openPanelTab("assets")}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#d9e2d5] bg-white px-2 py-1.5 text-[9.5px] font-bold text-[#4b6353] transition hover:border-[#bfd0bd] hover:bg-[#f4f8f1]"
                      >
                        <FileImage size={11} />
                        استبدال الشعار والأختام
                      </button>
                      <button
                        type="button"
                        onClick={() => openPanelTab("design")}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#d9e2d5] bg-white px-2 py-1.5 text-[9.5px] font-bold text-[#4b6353] transition hover:border-[#bfd0bd] hover:bg-[#f4f8f1]"
                      >
                        <Palette size={11} />
                        الألوان والأحجام
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={dismissWelcome}
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[#9aa695] transition hover:bg-[#edf2e8] hover:text-[#5a6f5f]"
                    aria-label="إخفاء بطاقة الترحيب"
                  >
                    <X size={13} />
                  </button>
                </div>
              </div>
            )}

            <div className="no-print mx-auto mb-3 flex w-fit items-center gap-2 rounded-full border border-[#dfdacd] bg-[#fdfcf8]/90 px-3 py-1 text-[9px] font-semibold text-[#828980] shadow-sm backdrop-blur">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#67a17c]" />
              <span>معاينة مباشرة</span>
              <span className="text-[#c2bdae]">•</span>
              <span>التعديلات تُحفظ تلقائيًا</span>
            </div>

            <div
              dir="ltr"
              className="mx-auto transition-[width,height] duration-200"
              style={{ width: PAGE_WIDTH * zoom, height: pageHeight * zoom }}
            >
              <div
                dir="ltr"
                className="origin-top-left"
                style={{ width: PAGE_WIDTH, transform: `scale(${zoom})`, transformOrigin: "top left" }}
              >
                {lang === "ar" ? (
                  <DocumentPage content={activeContent} design={design} assets={assets} documentRef={pageRef} />
                ) : (
                  <I18nDocument content={activeContent} pack={pack} design={design} assets={assets} documentRef={pageRef} />
                )}
              </div>
            </div>

            <div className="no-print mx-auto mt-4 mb-2 flex w-fit max-w-full items-center justify-center gap-1.5 rounded-full bg-[#e8e5db]/80 px-3 py-1.5 text-center text-[8.5px] font-medium text-[#92968d]">
              <Sparkles size={10} />
              <span>غيّر الشعارات والأختام والألوان من لوحة الخصائص</span>
              <span className="hidden sm:inline">·</span>
              <span className="hidden sm:inline">قيمة المنحة: {formatAmount(activeContent.beneficiary.amount)} دولار</span>
            </div>
          </div>
        </main>

        {!previewMode && <div className="no-print hidden lg:flex">{panel()}</div>}
      </div>

      {sheetOpen && (
        <div className="no-print fixed inset-0 z-[70] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-[#18251f]/35 backdrop-blur-[2px]"
            onClick={() => setSheetOpen(false)}
            aria-label="إغلاق لوحة التحرير"
          />
          <div className="editor-sheet absolute inset-y-0 right-0 w-[min(420px,94vw)] overflow-hidden bg-[#f7f5ef] shadow-[-24px_0_70px_rgba(25,40,31,0.24)]">
            {panel(true)}
          </div>
        </div>
      )}

      {resetOpen && (
        <div className="no-print fixed inset-0 z-[90] flex items-center justify-center p-4">
          <button
            type="button"
            className="absolute inset-0 bg-[#18251f]/40 backdrop-blur-[3px]"
            onClick={() => setResetOpen(false)}
            aria-label="إغلاق"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-title"
            className="modal-in relative w-full max-w-[386px] overflow-hidden rounded-[22px] border border-[#e4dfd2] bg-[#fffefb] shadow-[0_30px_90px_rgba(25,40,31,0.3)]"
          >
            <button
              type="button"
              onClick={() => setResetOpen(false)}
              className="absolute left-3 top-3 flex h-7 w-7 items-center justify-center rounded-lg text-[#8b9188] transition hover:bg-[#f2efe7]"
              aria-label="إلغاء"
            >
              <X size={15} />
            </button>
            <div className="px-6 pb-5 pt-6 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f5ece5] text-[#a05e46]">
                <RotateCcw size={22} />
              </span>
              <h3 id="reset-title" className="mt-3 text-[16px] font-extrabold text-[#2d3b34]">استعادة النموذج الافتراضي؟</h3>
              <p className="mt-2 text-[11.5px] leading-[1.9] text-[#848b83]">
                سيتم مسح كل تعديلات النصوص والشعارات والصور والأختام التي رفعتها، والعودة إلى تصميم النموذج الأساسي.
              </p>
              <div className="mt-5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setResetOpen(false)}
                  className="h-10 rounded-xl border border-[#e2ddd1] bg-white text-[11.5px] font-bold text-[#667168] transition hover:bg-[#f8f6f0]"
                >
                  الاحتفاظ بالنسخة
                </button>
                <button
                  type="button"
                  onClick={resetDocument}
                  className="h-10 rounded-xl bg-[#a3523a] text-[11.5px] font-bold text-white shadow-sm transition hover:bg-[#914630]"
                >
                  نعم، استعادة
                </button>
              </div>
              <p className="mt-3 flex items-center justify-center gap-1 text-[9px] text-[#a6a89f]">
                <Info size={10} /> لن يمكن التراجع بعد الاستعادة.
              </p>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className={cn(
            "toast-in no-print fixed bottom-5 left-1/2 z-[110] flex w-[calc(100%-32px)] max-w-[420px] -translate-x-1/2 items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-[11px] font-semibold shadow-[0_16px_40px_rgba(30,44,35,0.25)] backdrop-blur",
            toast.kind === "success" && "border-[#bcd5c5] bg-[#f4fbf6]/95 text-[#336348]",
            toast.kind === "error" && "border-[#e2c1b4] bg-[#fff8f4]/95 text-[#8f4a33]",
            toast.kind === "info" && "border-[#cecdbc] bg-[#faf9f2]/95 text-[#64685d]"
          )}
        >
          {toast.kind === "success" ? (
            <CheckCircle2 size={17} className="shrink-0" />
          ) : toast.kind === "error" ? (
            <AlertCircle size={17} className="shrink-0" />
          ) : (
            <Info size={17} className="shrink-0" />
          )}
          <span className="flex-1 leading-relaxed">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md opacity-60 transition hover:bg-black/5 hover:opacity-100"
            aria-label="إغلاق التنبيه"
          >
            <X size={12} />
          </button>
        </div>
      )}
    </div>
  );
}
