import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  logoSlots,
  type DocumentData,
  type DocumentRow,
  type LogoSlot,
  type SectionId,
} from "../data/document";

type FocusRequest = { section: SectionId; nonce: number } | null;

type EditorProps = {
  data: DocumentData;
  open: boolean;
  onClose: () => void;
  onChange: (next: DocumentData) => void;
  onReset: () => void;
  onPrint: () => void;
  focusRequest: FocusRequest;
  saved: boolean;
};

const groupMeta: { id: SectionId; title: string; hint: string }[] = [
  { id: "header", title: "الترويسة", hint: "التاريخ، الرقم المرجعي، الإدارة" },
  { id: "addressee", title: "المرسل إليه", hint: "البنك، القسم، عنوان الإشعار" },
  { id: "body", title: "نص الخطاب", hint: "التحية، المقدمة، المستفيد، الختام" },
  { id: "transaction", title: "المعاملة", hint: "بنود الجدول الأول" },
  { id: "fees", title: "الرسوم", hint: "الجدول الثاني والنص المحيط" },
  { id: "note", title: "الملاحظة", hint: "التنبيه القانوني أسفل الوثيقة" },
  { id: "footer", title: "التذييل", hint: "الأرقام، العناوين، بيانات الختم" },
  { id: "brand", title: "الشعارات", hint: "رفع واستبدال الشعارات والختومات" },
];

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

async function prepareImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("الملف المختار ليس صورة.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("حجم الصورة كبير. الحد الأقصى 10 ميجابايت.");
  }

  const source = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("تعذر قراءة ملف الصورة."));
    reader.readAsDataURL(file);
  });

  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("تعذر فتح الصورة. جرّب ملفاً آخر."));
    img.src = source;
  });

  const MAX = 620;
  const ratio = Math.min(1, MAX / Math.max(image.width || 1, image.height || 1));
  const width = Math.max(1, Math.round((image.width || MAX) * ratio));
  const height = Math.max(1, Math.round((image.height || MAX) * ratio));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("تعذر تجهيز الصورة.");
  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(image, 0, 0, width, height);

  const keepsTransparency =
    file.type === "image/png" || file.type === "image/svg+xml" || file.type === "image/webp";
  return keepsTransparency ? canvas.toDataURL("image/png") : canvas.toDataURL("image/jpeg", 0.9);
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

function CloseIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function CheckIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path d="m4 10.5 4 4L16 6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function TrashIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path d="M4.5 5.5h11M8 5.5V3.8h4v1.7M6 5.5l.7 10a1.4 1.4 0 0 0 1.4 1.3h3.8a1.4 1.4 0 0 0 1.4-1.3l.7-10" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8.4 8.5v5M11.6 8.5v5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

function PlusIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path d="M10 4.5v11M4.5 10h11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function Field({
  label,
  value,
  onChange,
  multiline = false,
  rows = 3,
  ltr = false,
  hint,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  rows?: number;
  ltr?: boolean;
  hint?: string;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 flex items-center justify-between gap-2">
        <span className="text-[10.5px] font-semibold text-[#3b574d]">{label}</span>
        {hint && <span className="text-[8.5px] font-medium text-[#9aa8a2]">{hint}</span>}
      </span>
      {multiline ? (
        <textarea
          value={value}
          rows={rows}
          dir={ltr ? "ltr" : "rtl"}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          className={`w-full resize-y rounded-lg border border-[#d5e2dc] bg-white px-2.5 py-2 text-[11.5px] leading-[1.8] text-[#243b32] outline-none transition placeholder:text-[#b6c2bd] focus:border-[#3f8b73] focus:ring-2 focus:ring-[#2c806a]/15 ${
            ltr ? "text-left" : "text-right"
          }`}
        />
      ) : (
        <input
          value={value}
          dir={ltr ? "ltr" : "rtl"}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          className={`h-[34px] w-full rounded-lg border border-[#d5e2dc] bg-white px-2.5 text-[11.5px] text-[#243b32] outline-none transition placeholder:text-[#b6c2bd] focus:border-[#3f8b73] focus:ring-2 focus:ring-[#2c806a]/15 ${
            ltr ? "text-left doc-number" : "text-right"
          }`}
        />
      )}
    </label>
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-[3px] text-[9px] font-semibold transition ${
        checked
          ? "border-[#b9d8cc] bg-[#e6f2ed] text-[#1c6a55]"
          : "border-[#e1e8e4] bg-white text-[#8b9a94]"
      }`}
      aria-pressed={checked}
    >
      <span
        className={`flex h-[10px] w-[10px] items-center justify-center rounded-full border ${
          checked ? "border-[#1c8064] bg-[#1c8064]" : "border-[#c6d2cd] bg-white"
        }`}
      >
        {checked && <CheckIcon className="h-[7px] w-[7px] text-white" />}
      </span>
      {label}
    </button>
  );
}

function RowsEditor({
  rows,
  onChange,
  idPrefix,
}: {
  rows: DocumentRow[];
  onChange: (rows: DocumentRow[]) => void;
  idPrefix: string;
}) {
  const updateRow = (id: string, patch: Partial<DocumentRow>) =>
    onChange(rows.map((row) => (row.id === id ? { ...row, ...patch } : row)));

  const addRow = () =>
    onChange([
      ...rows,
      {
        id: `${idPrefix}-${Date.now()}`,
        label: "بيان جديد",
        value: "القيمة",
      },
    ]);

  const removeRow = (id: string) => {
    if (rows.length <= 1) return;
    onChange(rows.filter((row) => row.id !== id));
  };

  return (
    <div className="space-y-2">
      {rows.map((row, index) => (
        <div
          key={row.id}
          className="rounded-lg border border-[#dfe9e4] bg-[#f8fbf9] p-2.5"
        >
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="inline-flex h-[17px] min-w-[17px] items-center justify-center rounded-[4px] bg-[#e2efe9] px-1 text-[8.5px] font-bold text-[#3c6f5f]">
              {index + 1}
            </span>
            <div className="flex items-center gap-1">
              <Toggle
                checked={Boolean(row.ltr)}
                onChange={(ltr) => updateRow(row.id, { ltr })}
                label="اتجاه LTR"
              />
              <Toggle
                checked={Boolean(row.emphasis)}
                onChange={(emphasis) => updateRow(row.id, { emphasis })}
                label="إبراز"
              />
              <button
                type="button"
                onClick={() => removeRow(row.id)}
                disabled={rows.length <= 1}
                className="flex h-[19px] w-[19px] items-center justify-center rounded-[4px] text-[#a06363] transition hover:bg-[#f6e7e7] disabled:cursor-not-allowed disabled:opacity-35"
                aria-label={`حذف البند ${index + 1}`}
                title="حذف البند"
              >
                <TrashIcon className="h-[12px] w-[12px]" />
              </button>
            </div>
          </div>
          <div className="space-y-1.5">
            <Field
              label="اسم البند"
              value={row.label}
              onChange={(label) => updateRow(row.id, { label })}
            />
            <Field
              label="القيمة"
              value={row.value}
              ltr={Boolean(row.ltr)}
              onChange={(value) => updateRow(row.id, { value })}
            />
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={addRow}
        className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#bcd4c9] bg-[#f4f9f6] py-[7px] text-[10px] font-semibold text-[#2f6d59] transition hover:border-[#8ebdac] hover:bg-[#ecf5f0]"
      >
        <PlusIcon className="h-3 w-3" />
        إضافة بند جديد
      </button>
    </div>
  );
}

function ImageSlot({
  title,
  hint,
  aspect,
  value,
  scale,
  onApply,
  onClear,
  onScale,
}: {
  title: string;
  hint: string;
  aspect: string;
  value?: string;
  scale: number;
  onApply: (source: string) => void;
  onClear: () => void;
  onScale: (scale: number) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const prepared = await prepareImage(file);
      onApply(prepared);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "تعذر رفع الصورة.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="rounded-lg border border-[#dfe9e4] bg-[#fbfdfc] p-2">
      <div className="flex items-center gap-2">
        <div
          className="flex h-[52px] w-[72px] shrink-0 items-center justify-center overflow-hidden rounded-md border border-[#d7e5df] bg-white"
          style={{
            backgroundImage:
              "linear-gradient(45deg, #eef4f1 25%, transparent 25%), linear-gradient(-45deg, #eef4f1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #eef4f1 75%), linear-gradient(-45deg, transparent 75%, #eef4f1 75%)",
            backgroundSize: "8px 8px",
            backgroundPosition: "0 0, 0 4px, 4px -4px, -4px 0",
          }}
        >
          {value ? (
            <img src={value} alt={`معاينة ${title}`} className="max-h-[48px] max-w-[68px] object-contain" />
          ) : (
            <span className={`block ${aspect} bg-[#dcece6] opacity-70`} />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[10px] font-bold text-[#2c4a3f]">{title}</p>
          <p className="mt-[1px] text-[8px] font-medium leading-3 text-[#8b9b95]">{hint}</p>
          <div className="mt-[5px] flex items-center gap-1">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
              className="inline-flex h-[23px] items-center gap-1 rounded-[5px] bg-[#0b4f3f] px-2 text-[8.5px] font-semibold text-white transition hover:bg-[#083f33] disabled:opacity-60"
            >
              <svg viewBox="0 0 20 20" className="h-[10px] w-[10px]" fill="none" aria-hidden="true">
                <path d="M10 13V4.5M6.4 7.8 10 4.2l3.6 3.6M4 13.4v1.2c0 .8.6 1.4 1.4 1.4h9.2c.8 0 1.4-.6 1.4-1.4v-1.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {busy ? "جارٍ الرفع..." : value ? "استبدال" : "رفع صورة"}
            </button>
            {value && (
              <button
                type="button"
                onClick={onClear}
                className="inline-flex h-[23px] items-center rounded-[5px] border border-[#e0d3d3] bg-white px-2 text-[8.5px] font-semibold text-[#9a5555] transition hover:bg-[#fbf2f2]"
              >
                إزالة
              </button>
            )}
          </div>
        </div>
      </div>
      {error && <p className="mt-1 text-[8px] font-semibold leading-3 text-[#b0322a]">{error}</p>}
      {value && (
        <div className="mt-1.5 rounded-md border border-[#e4ede9] bg-white px-2 py-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[8.5px] font-semibold text-[#45665b]">حجم الصورة</span>
            <span className="flex items-center gap-1">
              <span className="doc-number rounded-full bg-[#eaf3ef] px-1.5 py-[1px] text-[8.5px] font-bold text-[#0b5d73]">
                {Math.round(scale * 100)}%
              </span>
              <button
                type="button"
                onClick={() => onScale(1)}
                className="rounded-full border border-[#d6e4de] px-1.5 py-[1px] text-[8px] font-semibold text-[#7b8f87] transition hover:bg-[#f2f7f4]"
              >
                الحجم الأصلي
              </button>
            </span>
          </div>
          <div className="mt-1 flex items-center gap-1.5" dir="ltr">
            <button
              type="button"
              onClick={() => onScale(Math.max(0.5, Math.round((scale - 0.1) * 10) / 10))}
              disabled={scale <= 0.5}
              className="flex h-[20px] w-[20px] shrink-0 items-center justify-center rounded-[4px] border border-[#d6e4de] text-[#45665b] transition hover:bg-[#f2f7f4] disabled:opacity-35"
              aria-label="تصغير حجم الصورة"
            >
              <svg viewBox="0 0 16 16" className="h-[9px] w-[9px]" fill="none">
                <path d="M3.5 8h9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
            <input
              type="range"
              min={50}
              max={180}
              step={5}
              value={Math.round(scale * 100)}
              onChange={(event) => onScale(Number(event.target.value) / 100)}
              className="admin-range h-[14px] min-w-0 flex-1 cursor-pointer"
              aria-label={`تكبير وتصغير ${title}`}
            />
            <button
              type="button"
              onClick={() => onScale(Math.min(1.8, Math.round((scale + 0.1) * 10) / 10))}
              disabled={scale >= 1.8}
              className="flex h-[20px] w-[20px] shrink-0 items-center justify-center rounded-[4px] border border-[#d6e4de] text-[#45665b] transition hover:bg-[#f2f7f4] disabled:opacity-35"
              aria-label="تكبير حجم الصورة"
            >
              <svg viewBox="0 0 16 16" className="h-[9px] w-[9px]" fill="none">
                <path d="M8 3.5v9M3.5 8h9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        className="hidden"
        onChange={(event) => handleFile(event.target.files?.[0])}
      />
    </div>
  );
}

function Group({
  id,
  title,
  hint,
  count,
  active,
  children,
}: {
  id: SectionId;
  title: string;
  hint: string;
  count?: number;
  active: boolean;
  children: ReactNode;
}) {
  return (
    <section
      id={`editor-section-${id}`}
      className={`scroll-mt-[14px] rounded-xl border bg-white transition ${
        active
          ? "border-[#7bb59f] shadow-[0_0_0_3px_rgba(44,128,106,0.12)]"
          : "border-[#e1eae5]"
      }`}
    >
      <header className="flex items-start justify-between gap-2 border-b border-[#edf2ef] px-3 py-2.5">
        <div className="flex items-start gap-2">
          <span className="mt-[1px] flex h-[22px] w-[22px] items-center justify-center rounded-[6px] bg-[#e8f2ed] text-[#2f6d59]">
            <PencilIcon className="h-[12px] w-[12px]" />
          </span>
          <div>
            <h3 className="text-[11.5px] font-bold leading-4 text-[#1f4035]">{title}</h3>
            <p className="mt-[1px] text-[8.5px] font-medium leading-3 text-[#93a29c]">{hint}</p>
          </div>
        </div>
        {typeof count === "number" && (
          <span className="rounded-full bg-[#f0f5f2] px-1.5 py-[1px] text-[8.5px] font-bold text-[#6d857c]">
            {count}
          </span>
        )}
      </header>
      <div className="space-y-2.5 p-3">{children}</div>
    </section>
  );
}

export default function DocumentEditor({
  data,
  open,
  onClose,
  onChange,
  onReset,
  onPrint,
  focusRequest,
  saved,
}: EditorProps) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<SectionId | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const patch = (next: Partial<DocumentData>) => onChange({ ...data, ...next });

  const setLogo = (key: LogoSlot, source?: string) => {
    const nextLogos = { ...data.logoOverrides };
    if (source) nextLogos[key] = source;
    else {
      delete nextLogos[key];
      const nextScales = { ...data.logoScales };
      delete nextScales[key];
      onChange({ ...data, logoOverrides: nextLogos, logoScales: nextScales });
      return;
    }
    patch({ logoOverrides: nextLogos });
  };

  const setLogoScale = (key: LogoSlot, scale: number) =>
    patch({ logoScales: { ...data.logoScales, [key]: scale } });

  const resetLogoScale = (key: LogoSlot) => {
    const nextScales = { ...data.logoScales };
    delete nextScales[key];
    patch({ logoScales: nextScales });
  };

  const uploadedLogos = Object.values(data.logoOverrides).filter(Boolean).length;

  const scrollTo = (section: SectionId) => {
    setActive(section);
    const target = document.getElementById(`editor-section-${section}`);
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(() => {
    if (!open || !focusRequest) return;
    scrollTo(focusRequest.section);
    const timer = window.setTimeout(() => setActive(null), 2200);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, focusRequest]);

  useEffect(() => {
    if (!confirmReset) return;
    const timer = window.setTimeout(() => setConfirmReset(false), 4000);
    return () => window.clearTimeout(timer);
  }, [confirmReset]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <>
      {open && (
        <div
          className="no-print fixed inset-0 top-[62px] z-40 bg-[#062b22]/25 backdrop-blur-[1.5px] sm:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        dir="rtl"
        aria-label="لوحة تعديل الوثيقة"
        aria-hidden={!open}
        className={`no-print fixed bottom-0 left-0 top-[62px] z-50 flex w-full flex-col border-l border-[#cadbd3] bg-[#f6f9f7] shadow-[18px_0_50px_-30px_rgba(5,45,35,0.55)] transition-transform duration-300 ease-out sm:w-[402px] ${
          open ? "translate-x-0" : "-translate-x-full"
        } ${open ? "" : "pointer-events-none"}`}
      >
        {/* Panel header */}
        <div className="shrink-0 bg-[#0b4f3f] px-3.5 pb-3 pt-3 text-white">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5">
                <PencilIcon className="h-3.5 w-3.5 text-[#a8ddc9]" />
                <h2 className="text-[13px] font-bold leading-5">تعديل الوثيقة</h2>
              </div>
              <p className="mt-[2px] text-[9px] font-medium leading-4 text-[#c3e2d7]">
                كل ما تعدّله يظهر مباشرة على الإشعار
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
              aria-label="إغلاق المحرر"
            >
              <CloseIcon className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-[3px] text-[8.5px] font-semibold text-[#d7eee5]">
              <span className="h-[5px] w-[5px] rounded-full bg-[#7fdfb9]" />
              {saved ? "حفظ تلقائي مفعّل" : "جارٍ الحفظ..."}
            </span>
            <span dir="ltr" className="doc-number text-[8.5px] font-medium tracking-[0.02em] text-[#b8d9cd]">
              {data.reference}
            </span>
          </div>

          {/* Section quick nav */}
          <div className="mt-2.5 flex gap-1 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {groupMeta.map((group) => (
              <button
                key={group.id}
                type="button"
                onClick={() => scrollTo(group.id)}
                className={`shrink-0 rounded-full border px-2 py-[3px] text-[8.5px] font-semibold transition ${
                  active === group.id
                    ? "border-white bg-white text-[#0b4f3f]"
                    : "border-white/20 bg-white/5 text-[#d7ede4] hover:bg-white/15"
                }`}
              >
                {group.title}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable fields */}
        <div
          ref={bodyRef}
          className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3 [scrollbar-width:thin]"
        >
          <p className="flex items-start gap-1.5 rounded-lg border border-[#dce9e3] bg-[#eef6f2] px-2.5 py-2 text-[9px] font-medium leading-[1.7] text-[#4f6e62]">
            <svg viewBox="0 0 20 20" className="mt-[1px] h-3 w-3 shrink-0 text-[#4a8a74]" fill="none">
              <circle cx="10" cy="10" r="7.4" stroke="currentColor" strokeWidth="1.2" />
              <path d="M10 9v4.3M10 6.7v.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            يمكنك أيضاً النقر على أي قسم في الوثيقة لفتح حقوله هنا مباشرة.
          </p>

          <Group id="header" title="الترويسة والمرجع" hint="التاريخ، الرقم المرجعي، الإدارة" active={active === "header"}>
            <div className="grid grid-cols-2 gap-2">
              <Field label="التاريخ" value={data.date} onChange={(date) => patch({ date })} />
              <Field
                label="الرقم المرجعي"
                value={data.reference}
                ltr
                onChange={(reference) => patch({ reference })}
              />
            </div>
            <Field
              label="الإدارة العامة"
              value={data.department}
              multiline
              rows={2}
              onChange={(department) => patch({ department })}
            />
            <Field label="المدينة / الدولة" value={data.city} onChange={(city) => patch({ city })} />
          </Group>

          <Group id="addressee" title="المرسل إليه والموضوع" hint="البنك، القسم، عنوان الإشعار" active={active === "addressee"}>
            <div className="grid grid-cols-2 gap-2">
              <Field
                label="البنك المرسل إليه"
                value={data.addresseeBank}
                onChange={(addresseeBank) => patch({ addresseeBank })}
              />
              <Field
                label="القسم"
                value={data.addresseeDepartment}
                onChange={(addresseeDepartment) => patch({ addresseeDepartment })}
              />
            </div>
            <Field
              label="الموضوع"
              value={data.subject}
              multiline
              rows={2}
              onChange={(subject) => patch({ subject })}
            />
          </Group>

          <Group id="body" title="نص الخطاب" hint="التحية، المقدمة، المستفيد، الختام" active={active === "body"}>
            <Field label="التحية" value={data.salutation} onChange={(salutation) => patch({ salutation })} />
            <Field
              label="مقدمة الخطاب (قبل اسم الجهة)"
              value={data.preambleLead}
              multiline
              rows={2}
              onChange={(preambleLead) => patch({ preambleLead })}
            />
            <Field label="اسم الجهة المصدرة" value={data.institution} onChange={(institution) => patch({ institution })} />
            <Field
              label="تكملة المقدمة"
              value={data.preambleMiddle}
              multiline
              rows={3}
              onChange={(preambleMiddle) => patch({ preambleMiddle })}
            />
            <Field label="اسم المستفيد" value={data.beneficiary} onChange={(beneficiary) => patch({ beneficiary })} />
            <Field label="عبارة الختام" value={data.closing} onChange={(closing) => patch({ closing })} />
          </Group>

          <Group
            id="transaction"
            title="تفاصيل المعاملة"
            hint="بنود الجدول الأول"
            count={data.transactionRows.length}
            active={active === "transaction"}
          >
            <RowsEditor
              rows={data.transactionRows}
              idPrefix="tx"
              onChange={(transactionRows) => patch({ transactionRows })}
            />
          </Group>

          <Group
            id="fees"
            title="الرسوم الإدارية"
            hint="الجدول الثاني والنص المحيط"
            count={data.feeRows.length}
            active={active === "fees"}
          >
            <Field
              label="النص التعريفي للرسوم"
              value={data.feeIntro}
              multiline
              rows={4}
              onChange={(feeIntro) => patch({ feeIntro })}
            />
            <RowsEditor rows={data.feeRows} idPrefix="fee" onChange={(feeRows) => patch({ feeRows })} />
            <Field
              label="نص استكمال الإجراءات"
              value={data.completionNote}
              multiline
              rows={3}
              onChange={(completionNote) => patch({ completionNote })}
            />
          </Group>

          <Group id="note" title="الملاحظة الهامة" hint="التنبيه القانوني أسفل الوثيقة" active={active === "note"}>
            <Field label="عنوان الملاحظة" value={data.noteTitle} onChange={(noteTitle) => patch({ noteTitle })} />
            <Field
              label="نص الملاحظة"
              value={data.noteText}
              multiline
              rows={4}
              onChange={(noteText) => patch({ noteText })}
            />
          </Group>

          <Group id="footer" title="التواصل والتوقيعات" hint="الأرقام، العناوين، بيانات الختم" active={active === "footer"}>
            <div className="grid grid-cols-2 gap-2">
              <Field label="عنوان التواصل" value={data.contactTitle} onChange={(contactTitle) => patch({ contactTitle })} />
              <Field label="رقم الهاتف" value={data.phone} ltr onChange={(phone) => patch({ phone })} />
            </div>
            <Field
              label="ساعات العمل"
              value={data.availability}
              onChange={(availability) => patch({ availability })}
            />
            <Field label="سطر التواصل الأول" value={data.contactLine1} onChange={(contactLine1) => patch({ contactLine1 })} />
            <Field label="سطر التواصل الثاني" value={data.contactLine2} onChange={(contactLine2) => patch({ contactLine2 })} />
            <div className="grid grid-cols-2 gap-2">
              <Field label="السطر الأول في الختم" value={data.stampLine1} onChange={(stampLine1) => patch({ stampLine1 })} />
              <Field label="السطر الثاني في الختم" value={data.stampLine2} onChange={(stampLine2) => patch({ stampLine2 })} />
            </div>
            <Field label="تعليق الختم" value={data.stampCaption} onChange={(stampCaption) => patch({ stampCaption })} />
            <Field
              label="تعليق التوقيع"
              value={data.signatureCaption}
              onChange={(signatureCaption) => patch({ signatureCaption })}
            />
          </Group>

          <Group
            id="brand"
            title="الشعارات والختومات"
            hint="استبدال الشعارات والختومات بصور من جهازك"
            count={uploadedLogos}
            active={active === "brand"}
          >
            <p className="rounded-lg border border-[#dce9e3] bg-[#eef6f2] px-2.5 py-2 text-[9px] font-medium leading-[1.7] text-[#4f6e62]">
              ارفع صورة من جهازك لتحل محل الشعار أو الختم، ثم استخدم منزلق «حجم الصورة» لتكبيرها أو
              تصغيرها. يُفضّل استخدام صورة PNG بخلفية شفافة، ويتم تصغير الصور تلقائياً قبل حفظها.
            </p>

            <div className="grid grid-cols-1 gap-2">
              {logoSlots.map((slot) => (
                <ImageSlot
                  key={slot.key}
                  title={slot.label}
                  hint={slot.hint}
                  aspect={slot.aspect}
                  value={data.logoOverrides[slot.key]}
                  scale={data.logoScales[slot.key] ?? 1}
                  onApply={(source) => setLogo(slot.key, source)}
                  onClear={() => setLogo(slot.key)}
                  onScale={(scale) =>
                    scale === 1 ? resetLogoScale(slot.key) : setLogoScale(slot.key, scale)
                  }
                />
              ))}
            </div>

            {uploadedLogos > 0 && (
              <button
                type="button"
                onClick={() => patch({ logoOverrides: {}, logoScales: {} })}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#e6d7d7] bg-[#fdf7f7] py-[7px] text-[9.5px] font-semibold text-[#9b5454] transition hover:bg-[#faeceb]"
              >
                <TrashIcon className="h-3 w-3" />
                إزالة جميع الصور المرفوعة
              </button>
            )}
          </Group>

          <div className="rounded-xl border border-dashed border-[#d3e2db] bg-white px-3 py-2.5 text-[9px] font-medium leading-[1.75] text-[#7c8f87]">
            تُحفظ نسختك المعدّلة في هذا المتصفح تلقائياً، وتبقى عند إعادة فتح الصفحة. للحصول على نسخة
            نهائية استخدم زر الطباعة / حفظ PDF.
          </div>
        </div>

        {/* Panel footer actions */}
        <div className="shrink-0 border-t border-[#dce7e2] bg-white/95 px-3 py-2.5 backdrop-blur">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (confirmReset) {
                  onReset();
                  setConfirmReset(false);
                } else {
                  setConfirmReset(true);
                }
              }}
              className={`inline-flex h-9 items-center justify-center gap-1 rounded-full border px-3 text-[10px] font-semibold transition ${
                confirmReset
                  ? "border-[#c47979] bg-[#fdf1f1] text-[#a13f3f]"
                  : "border-[#d2dfd9] bg-white text-[#6b7f77] hover:border-[#b7c9c1] hover:bg-[#f6f9f7]"
              }`}
            >
              <svg viewBox="0 0 20 20" className="h-3 w-3" fill="none" aria-hidden="true">
                <path
                  d="M4.2 7.3A6.4 6.4 0 1 1 4 12"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
                <path d="M4 3.6v3.9h3.9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {confirmReset ? "تأكيد الاستعادة؟" : "استعادة النموذج الأصلي"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="mr-auto inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-[#0b4f3f] px-4 text-[10px] font-semibold text-white transition hover:bg-[#083f33]"
            >
              <CheckIcon className="h-3.5 w-3.5" />
              إنهاء التعديل
            </button>
          </div>
          <button
            type="button"
            onClick={onPrint}
            className="mt-1.5 flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#d4e1db] bg-[#f7faf8] py-[6px] text-[9px] font-semibold text-[#45665b] transition hover:bg-[#eef4f1]"
          >
            <svg viewBox="0 0 24 24" fill="none" className="h-3 w-3" aria-hidden="true">
              <path d="M7 9V4.5h10V9M7 17.5H5.2A1.7 1.7 0 0 1 3.5 15.8v-4.6A1.7 1.7 0 0 1 5.2 9.5h13.6a1.7 1.7 0 0 1 1.7 1.7v4.6a1.7 1.7 0 0 1-1.7 1.7H17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              <rect x="7" y="13.5" width="10" height="6.5" rx="1" stroke="currentColor" strokeWidth="1.6" />
            </svg>
            طباعة الوثيقة / حفظ PDF
          </button>
        </div>
      </aside>
    </>
  );
}
