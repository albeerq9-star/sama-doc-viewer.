import { useEffect, useMemo, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import {
  BOX_META,
  CURRENCIES,
  OVERLAY_KEYS,
  TEXT_META,
  createCustomBox,
  createDefaultBoxStyles,
  createDefaultOverlays,
  createDefaultTextStyles,
  formatMoney,
  formatNumber,
  parseAmount,
  totalsFor,
  uid,
  type DocumentData,
  type BoxKey,
  type CustomBox,
  type FeeRow,
  type OverlayKey,
  type TextKey,
  type Party,
  type SectionId,
  type TransactionRow,
} from "../data/document";
import { MAX_OVERLAY_WIDTH, MIN_OVERLAY_WIDTH, OVERLAY_META } from "./OverlayLayer";
import {
  ArrowSwapIcon,
  CheckIcon,
  CloseIcon,
  InfoIcon,
  MinusIcon,
  PencilIcon,
  PlusIcon,
  PrintIcon,
  ResetIcon,
  SaveIcon,
  ShieldIcon,
  TrashIcon,
  UploadIcon,
} from "./Icons";
import { SamaSeal } from "./Logos";

interface FocusRequest {
  section: SectionId;
  nonce: number;
}

interface DocumentEditorProps {
  data: DocumentData;
  open: boolean;
  onClose: () => void;
  onChange: (data: DocumentData) => void;
  onReset: () => void;
  onPrint: () => void;
  focusRequest: FocusRequest | null;
  saved: boolean;
  selectedOverlay: OverlayKey | null;
  onSelectOverlay: (key: OverlayKey | null) => void;
  selectedBox: string | null;
  onSelectBox: (id: string | null) => void;
}

const TABS: { id: SectionId; label: string; short: string; en: string }[] = [
  { id: "general", label: "بيانات عامة", short: "عام", en: "General" },
  { id: "parties", label: "أطراف التحويل", short: "الأطراف", en: "Parties" },
  { id: "transactions", label: "الحركات المالية", short: "الحركات", en: "Entries" },
  { id: "fees", label: "العمولات", short: "العمولات", en: "Fees" },
  { id: "notes", label: "الملاحظات", short: "ملاحظات", en: "Notes" },
  { id: "signatures", label: "التوقيعات", short: "التوقيعات", en: "Signatures" },
  { id: "typography", label: "الخطوط والألوان", short: "الخطوط", en: "Typography" },
  { id: "boxes", label: "المربعات والإضافات", short: "المربعات", en: "Boxes" },
  { id: "branding", label: "الهوية والعناصر", short: "العناصر", en: "Branding & Elements" },
];

const inputClass =
  "w-full rounded-[7px] border border-[#dbe4de] bg-white px-2.5 py-[7px] text-[11.5px] font-medium text-[#203a30] shadow-[0_1px_0_rgba(16,64,51,0.03)] outline-none transition placeholder:text-[#a7b5ae] hover:border-[#c3d5cc] focus:border-[#2f856c] focus:ring-2 focus:ring-[#2f856c]/15";

function Field({
  label,
  hint,
  children,
  className = "",
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 flex items-center justify-between gap-2">
        <span className="text-[10.5px] font-bold text-[#4b6159]">{label}</span>
        {hint && <span className="text-[9px] text-[#9daba5]">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
  hint,
  dir,
  type = "text",
  className = "",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  dir?: "rtl" | "ltr";
  type?: "text" | "date" | "number";
  className?: string;
}) {
  return (
    <Field label={label} hint={hint} className={className}>
      <input
        type={type}
        value={value}
        dir={dir}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={`${inputClass} ${dir === "ltr" ? "doc-number text-left text-[10.5px]" : ""}`}
      />
    </Field>
  );
}

function NumberField({
  label,
  value,
  onChange,
  hint,
  className = "",
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  hint?: string;
  className?: string;
}) {
  return (
    <Field label={label} hint={hint} className={className}>
      <input
        type="number"
        min={0}
        step="0.01"
        inputMode="decimal"
        dir="ltr"
        value={Number.isFinite(value) ? value : 0}
        onChange={(event) => onChange(parseAmount(event.target.value))}
        className={`${inputClass} doc-number text-left text-[11px]`}
      />
    </Field>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange,
  className = "",
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <Field label={label} className={className}>
      <div className="relative">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={`${inputClass} appearance-none pl-7`}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <svg
          viewBox="0 0 16 16"
          className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-[#7d9188]"
          fill="none"
          aria-hidden="true"
        >
          <path d="m4 6.5 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </Field>
  );
}

function TextArea({
  label,
  value,
  onChange,
  rows = 4,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  hint?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      <textarea
        rows={rows}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`${inputClass} resize-none leading-[19px]`}
      />
    </Field>
  );
}

function PanelCard({
  title,
  subtitle,
  children,
  aside,
  className = "",
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-[10px] border border-[#e1e9e4] bg-white p-3 shadow-[0_1px_2px_rgba(15,64,50,0.04)] ${className}`}>
      <div className="mb-2.5 flex items-start justify-between gap-2">
        <div>
          <p className="text-[11.5px] font-bold text-[#163f33]">{title}</p>
          {subtitle && <p className="mt-[1px] text-[9.5px] leading-3 text-[#95a49d]">{subtitle}</p>}
        </div>
        {aside}
      </div>
      {children}
    </div>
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
  selectedOverlay,
  onSelectOverlay,
  selectedBox,
  onSelectBox,
}: DocumentEditorProps) {
  const [active, setActive] = useState<SectionId>("general");
  const [confirmReset, setConfirmReset] = useState(false);
  const [logoError, setLogoError] = useState("");
  const [minimized, setMinimized] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const sealInputRef = useRef<HTMLInputElement>(null);
  const headerInputRef = useRef<HTMLInputElement>(null);
  const overlayInputRef = useRef<HTMLInputElement>(null);
  const overlayTargetRef = useRef<OverlayKey>("stamp");
  const totals = useMemo(() => totalsFor(data), [data]);
  const selectedItem = selectedOverlay ? data.overlays[selectedOverlay] : null;
  const selectedMeta = selectedOverlay ? OVERLAY_META[selectedOverlay] : null;
  const activeCustomBox = selectedBox ? data.customBoxes.find((box) => box.id === selectedBox) ?? null : null;

  useEffect(() => {
    if (!focusRequest) return;
    setActive(focusRequest.section);
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    });
  }, [focusRequest]);

  useEffect(() => {
    if (!open) {
      setConfirmReset(false);
      setLogoError("");
      setMinimized(false);
    }
  }, [open]);

  useEffect(() => {
    if (selectedBox) setActive("boxes");
  }, [selectedBox]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (confirmReset) setConfirmReset(false);
        else onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose, confirmReset]);

  const patch = <K extends keyof DocumentData>(key: K, value: DocumentData[K]) => {
    onChange({ ...data, [key]: value });
  };

  const patchParty = (which: "from" | "to", key: keyof Party, value: string) => {
    onChange({ ...data, [which]: { ...data[which], [key]: value } });
  };

  const updateTransaction = (index: number, next: Partial<TransactionRow>) => {
    patch(
      "transactionRows",
      data.transactionRows.map((row, rowIndex) => (rowIndex === index ? { ...row, ...next } : row)),
    );
  };

  const updateFee = (index: number, next: Partial<FeeRow>) => {
    patch(
      "feeRows",
      data.feeRows.map((row, rowIndex) => (rowIndex === index ? { ...row, ...next } : row)),
    );
  };

  const updateText = (key: TextKey, patch: Partial<DocumentData["textStyles"][TextKey]>) => {
    onChange({
      ...data,
      textStyles: { ...data.textStyles, [key]: { ...data.textStyles[key], ...patch } },
    });
  };

  const updateBoxStyle = (key: BoxKey, patch: Partial<DocumentData["boxStyles"][BoxKey]>) => {
    onChange({
      ...data,
      boxStyles: { ...data.boxStyles, [key]: { ...data.boxStyles[key], ...patch } },
    });
  };

  const resetTextStyles = () => onChange({ ...data, textStyles: createDefaultTextStyles() });

  const resetBoxStyles = () => onChange({ ...data, boxStyles: createDefaultBoxStyles() });

  const updateCustomBox = (id: string, patch: Partial<CustomBox>) => {
    onChange({
      ...data,
      customBoxes: data.customBoxes.map((box) => (box.id === id ? { ...box, ...patch } : box)),
    });
  };

  const addCustomBox = () => {
    const box = createCustomBox(data.customBoxes.length);
    onChange({ ...data, customBoxes: [...data.customBoxes, box] });
    onSelectBox(box.id);
  };

  const removeCustomBox = (id: string) => {
    onChange({ ...data, customBoxes: data.customBoxes.filter((box) => box.id !== id) });
    onSelectBox(null);
  };

  const selectTab = (section: SectionId) => {
    setActive(section);
    scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLogoUpload = (which: "seal" | "header") => (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setLogoError("");
    if (!file.type.startsWith("image/")) {
      setLogoError("الملف المختار ليس صورة. استخدم PNG أو JPG أو SVG.");
      return;
    }
    if (file.size > 700_000) {
      setLogoError("حجم الشعار كبير. استخدم صورة أصغر من 700 كيلوبايت لضمان الحفظ في المتصفح.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      onChange({
        ...data,
        logoOverrides: { ...data.logoOverrides, [which]: String(reader.result) },
      });
    };
    reader.readAsDataURL(file);
  };

  const setScale = (which: "seal" | "header", value: number) => {
    onChange({ ...data, logoScales: { ...data.logoScales, [which]: value } });
  };

  const updateOverlay = (key: OverlayKey, patch: Partial<DocumentData["overlays"][OverlayKey]>) => {
    onChange({
      ...data,
      overlays: { ...data.overlays, [key]: { ...data.overlays[key], ...patch } },
    });
  };

  const requestOverlayUpload = (key: OverlayKey) => {
    overlayTargetRef.current = key;
    setLogoError("");
    overlayInputRef.current?.click();
  };

  const handleOverlayUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setLogoError("");
    if (!file.type.startsWith("image/")) {
      setLogoError("الملف المختار ليس صورة. استخدم PNG أو JPG أو SVG.");
      return;
    }
    if (file.size > 700_000) {
      setLogoError("حجم الصورة كبير. استخدم ملفًا أصغر من 700 كيلوبايت لضمان الحفظ.");
      return;
    }
    const key = overlayTargetRef.current;
    const reader = new FileReader();
    reader.onload = () => {
      updateOverlay(key, { src: String(reader.result), enabled: true });
      onSelectOverlay(key);
    };
    reader.readAsDataURL(file);
  };

  const resetOverlay = (key: OverlayKey) => {
    const fresh = createDefaultOverlays()[key];
    updateOverlay(key, {
      x: fresh.x,
      y: fresh.y,
      width: fresh.width,
      rotation: fresh.rotation,
      opacity: fresh.opacity,
      enabled: true,
    });
  };

  const nudgeOverlay = (key: OverlayKey, dx: number, dy: number) => {
    const item = data.overlays[key];
    updateOverlay(key, {
      x: Math.round(Math.min(103, Math.max(-3, item.x + dx)) * 10) / 10,
      y: Math.round(Math.min(99, Math.max(-3, item.y + dy)) * 10) / 10,
    });
  };

  const resetAllPositions = () => {
    const fresh = createDefaultOverlays();
    onChange({
      ...data,
      overlays: OVERLAY_KEYS.reduce(
        (map, key) => {
          map[key] = {
            ...data.overlays[key],
            x: fresh[key].x,
            y: fresh[key].y,
            width: fresh[key].width,
            rotation: fresh[key].rotation,
          };
          return map;
        },
        { ...data.overlays },
      ),
    });
  };

  const partyFields: { key: keyof Party; label: string; dir?: "rtl" | "ltr"; hint?: string }[] = [
    { key: "name", label: "اسم الجهة / الإدارة" },
    { key: "bank", label: "البنك" },
    { key: "branch", label: "الفرع / المركز" },
    { key: "account", label: "رقم الحساب", dir: "ltr" },
    { key: "iban", label: "رقم الآيبان (IBAN)", dir: "ltr", hint: "SA" },
  ];

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`no-print fixed inset-x-0 top-[106px] bottom-0 z-40 bg-[#062e24]/35 backdrop-blur-[1.5px] transition-opacity duration-300 lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        dir="rtl"
        aria-label="محرر الوثيقة"
        aria-hidden={!open || minimized}
        className={`no-print fixed bottom-0 left-0 top-[106px] z-50 flex w-full max-w-[440px] flex-col border-l border-[#d5e1da] bg-[#f4f7f5] shadow-[18px_0_45px_-30px_rgba(4,45,35,0.55)] transition-transform duration-300 ease-out sm:max-w-[410px] lg:top-[106px] lg:max-w-[400px] ${
          open && !minimized ? "translate-x-0" : "pointer-events-none -translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#dde6e1] bg-white px-4 py-[11px]">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[7px] bg-[#0b4f3f] text-white shadow-[0_4px_10px_-6px_rgba(11,79,63,0.9)]">
              <PencilIcon className="h-[15px] w-[15px]" />
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-[12.5px] font-bold leading-4 text-[#123c30]">محرر الوثيقة</h2>
              <p className="flex items-center gap-1 text-[9.5px] text-[#8a9a93]">
                <SaveIcon className="h-[9px] w-[9px]" />
                {saved ? "التغييرات تُحفظ تلقائيًا على جهازك" : "تعذر الحفظ — تحقق من مساحة التخزين"}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <span
              className={`hidden items-center gap-1 rounded-full border px-1.5 py-[2px] text-[9px] font-semibold sm:inline-flex ${
                saved
                  ? "border-[#c9e3d6] bg-[#eef7f2] text-[#237158]"
                  : "border-[#eed7ac] bg-[#fdf6e8] text-[#9a7628]"
              }`}
            >
              <span className={`h-[4px] w-[4px] rounded-full ${saved ? "bg-[#2b9372]" : "bg-[#c59a41]"}`} />
              {saved ? "محفوظ" : "غير محفوظ"}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e0e8e3] bg-white text-[#577068] transition hover:border-[#b9cec4] hover:bg-[#f5f9f7] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2d806a]/35"
              aria-label="إغلاق المحرر"
            >
              <CloseIcon className="h-[14px] w-[14px]" />
            </button>
          </div>
        </div>

        <div className="border-b border-[#e1e9e4] bg-white/70 px-2 py-1.5">
          <div className="flex items-center gap-1 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => selectTab(tab.id)}
                aria-pressed={active === tab.id}
                className={`shrink-0 rounded-full px-2.5 py-[5px] text-[9.5px] font-bold transition ${
                  active === tab.id
                    ? "bg-[#0b4f3f] text-white shadow-[0_3px_8px_-5px_rgba(8,57,45,0.85)]"
                    : "text-[#5c7269] hover:bg-[#edf3ef] hover:text-[#275244]"
                }`}
              >
                {tab.short}
              </button>
            ))}
          </div>
        </div>

        <div ref={scrollRef} className="editor-scroll flex-1 overflow-y-auto overscroll-contain px-3 py-3">
          <div className="mb-2.5 flex items-start gap-1.5 rounded-[7px] border border-[#d6e6dd] bg-[#eaf4ee] px-2.5 py-1.5 text-[#3d6556]">
            <InfoIcon className="mt-[1px] h-[11px] w-[11px] shrink-0" />
            <p className="text-[9.5px] leading-[14px]">
              انقر أي قسم في الوثيقة لتعديله، واسحب الشعارات والخاتم والتوقيعات مباشرة من صفحة الوثيقة لتغيير مكانها وحجمها.
            </p>
          </div>

          <div className="mb-2.5 flex items-end justify-between px-0.5">
            <div>
              <h3 className="text-[13.5px] font-bold text-[#153f33]">{TABS.find((tab) => tab.id === active)?.label}</h3>
              <p dir="ltr" className="text-right text-[8.5px] font-semibold uppercase tracking-[0.16em] text-[#a0ada7]">
                {TABS.find((tab) => tab.id === active)?.en}
              </p>
            </div>
            <span className="doc-number rounded-[3px] bg-[#e8efeb] px-1.5 py-[2px] text-[9px] font-semibold text-[#6a8077]">
              {String(TABS.findIndex((tab) => tab.id === active) + 1).padStart(2, "0")} / {String(TABS.length).padStart(2, "0")}
            </span>
          </div>

          {active === "general" && (
            <div className="space-y-2.5">
              <PanelCard title="بيانات الإشعار" subtitle="الرقم المرجعي ونوع المستند وتواريخه">
                <div className="grid grid-cols-2 gap-2">
                  <TextField
                    label="الرقم المرجعي"
                    dir="ltr"
                    value={data.reference}
                    onChange={(value) => patch("reference", value)}
                    className="col-span-2"
                  />
                  <TextField
                    label="نوع المستند"
                    value={data.documentType}
                    onChange={(value) => patch("documentType", value)}
                    className="col-span-2"
                  />
                  <SelectField
                    label="حالة الإشعار"
                    value={data.status}
                    onChange={(value) => patch("status", value)}
                    options={[
                      { value: "معتمد", label: "معتمد" },
                      { value: "قيد المراجعة", label: "قيد المراجعة" },
                      { value: "مسودة", label: "مسودة" },
                      { value: "منفّذ", label: "منفّذ" },
                    ]}
                  />
                  <SelectField
                    label="الأولوية"
                    value={data.priority}
                    onChange={(value) => patch("priority", value)}
                    options={[
                      { value: "عاجل", label: "عاجل" },
                      { value: "عادي", label: "عادي" },
                      { value: "مؤجل", label: "مؤجل" },
                    ]}
                  />
                  <TextField
                    label="تاريخ الإصدار"
                    type="date"
                    dir="ltr"
                    value={data.issueDate}
                    onChange={(value) => patch("issueDate", value)}
                  />
                  <TextField
                    label="تاريخ التنفيذ"
                    type="date"
                    dir="ltr"
                    value={data.valueDate}
                    onChange={(value) => patch("valueDate", value)}
                  />
                  <TextField
                    label="قناة التنفيذ"
                    value={data.channel}
                    onChange={(value) => patch("channel", value)}
                    className="col-span-2"
                  />
                  <TextField
                    label="التصنيف الأمني"
                    value={data.classification}
                    onChange={(value) => patch("classification", value)}
                    className="col-span-2"
                  />
                </div>
              </PanelCard>

              <PanelCard title="المبلغ والعملة" subtitle="القيمة الأساسية للتحويل" aside={<span className="rounded-[3px] bg-[#edf4f0] px-1.5 py-[2px] text-[9px] font-bold text-[#527064]">{formatMoney(totals.amount, data.currency)}</span>}>
                <div className="grid grid-cols-2 gap-2">
                  <NumberField label="مبلغ التحويل" value={data.amount} onChange={(value) => patch("amount", value)} />
                  <SelectField
                    label="العملة"
                    value={data.currency}
                    onChange={(value) => patch("currency", value)}
                    options={CURRENCIES.map((currency) => ({ value: currency.code, label: `${currency.short} — ${currency.label}` }))}
                  />
                  <TextField
                    label="مركز التكلفة"
                    value={data.costCenter}
                    onChange={(value) => patch("costCenter", value)}
                  />
                  <TextField
                    label="الغرض من التحويل"
                    value={data.purpose}
                    onChange={(value) => patch("purpose", value)}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => patch("amount", totals.debit)}
                  className="mt-2 flex w-full items-center justify-center gap-1 rounded-[6px] border border-dashed border-[#bdd4c8] bg-[#f6faf7] px-2 py-1.5 text-[9.5px] font-semibold text-[#37705c] transition hover:border-[#8ebba8] hover:bg-[#eef6f1]"
                >
                  <ArrowSwapIcon className="h-3 w-3" />
                  مطابقة المبلغ مع إجمالي الحركات ({formatNumber(totals.debit)})
                </button>
              </PanelCard>
            </div>
          )}

          {active === "parties" && (
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <div className="col-span-2 flex items-center justify-between rounded-[8px] border border-[#dbe6df] bg-white px-2.5 py-1.5">
                  <span className="flex items-center gap-1.5 text-[10.5px] font-bold text-[#1d5544]">
                    <ArrowSwapIcon className="h-3.5 w-3.5" />
                    بيانات التحويل
                  </span>
                  <span className="doc-number text-[9px] text-[#92a29a]">
                    {formatNumber(totals.amount)} {data.currency}
                  </span>
                </div>
              </div>

              {(
                [
                  { which: "from" as const, title: "الحساب المحوِّل", subtitle: "من حساب", accent: true },
                  { which: "to" as const, title: "الحساب المستفيد", subtitle: "إلى حساب", accent: false },
                ]
              ).map((party) => (
                <PanelCard
                  key={party.which}
                  title={party.title}
                  subtitle={party.subtitle}
                  aside={
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#eef5f1] text-[9.5px] font-bold text-[#3f7462]">
                      {party.which === "from" ? "م" : "إ"}
                    </span>
                  }
                  className={party.accent ? "border-[#cbe0d5]" : ""}
                >
                  <div className="grid grid-cols-2 gap-2">
                    {partyFields.map((field) => (
                      <TextField
                        key={field.key}
                        label={field.label}
                        dir={field.dir}
                        hint={field.hint}
                        value={data[party.which][field.key]}
                        onChange={(value) => patchParty(party.which, field.key, value)}
                        className={field.key === "name" || field.key === "iban" ? "col-span-2" : ""}
                      />
                    ))}
                  </div>
                </PanelCard>
              ))}
            </div>
          )}

          {active === "transactions" && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between rounded-[8px] border border-[#d9e6df] bg-[#eef5f1] px-2.5 py-2">
                <div>
                  <p className="text-[9.5px] font-semibold text-[#4f7365]">إجمالي الحركات</p>
                  <p className="doc-number mt-[1px] text-[13.5px] font-bold leading-4 text-[#0d4d3c]">{formatNumber(totals.debit)}</p>
                </div>
                <span className="rounded-full bg-white px-2 py-[3px] text-[9px] font-bold text-[#577267]">
                  {data.transactionRows.length} حركات
                </span>
              </div>

              {data.transactionRows.map((row, index) => (
                <PanelCard
                  key={row.id}
                  title={`الحركة ${String(index + 1).padStart(2, "0")}`}
                  subtitle={`مدين ${formatNumber(row.debit)} · دائن ${formatNumber(row.credit)}`}
                  aside={
                    <button
                      type="button"
                      onClick={() =>
                        patch(
                          "transactionRows",
                          data.transactionRows.filter((item) => item.id !== row.id),
                        )
                      }
                      className="flex h-6 w-6 items-center justify-center rounded-[5px] border border-[#e8ddd9] bg-white text-[#a56b5d] transition hover:border-[#dfbdb4] hover:bg-[#fcf4f2]"
                      aria-label={`حذف الحركة ${index + 1}`}
                    >
                      <TrashIcon className="h-3 w-3" />
                    </button>
                  }
                >
                  <div className="grid grid-cols-2 gap-2">
                    <TextField
                      label="البيان"
                      value={row.description}
                      onChange={(value) => updateTransaction(index, { description: value })}
                      className="col-span-2"
                    />
                    <TextField
                      label="رقم الحساب"
                      dir="ltr"
                      value={row.account}
                      onChange={(value) => updateTransaction(index, { account: value })}
                      className="col-span-2"
                    />
                    <NumberField
                      label="مدين"
                      value={row.debit}
                      onChange={(value) => updateTransaction(index, { debit: value })}
                    />
                    <NumberField
                      label="دائن"
                      value={row.credit}
                      onChange={(value) => updateTransaction(index, { credit: value })}
                    />
                  </div>
                </PanelCard>
              ))}

              <button
                type="button"
                onClick={() =>
                  patch("transactionRows", [
                    ...data.transactionRows,
                    { id: uid("trx"), description: "حركة جديدة", account: data.to.account, debit: 0, credit: 0 },
                  ])
                }
                className="flex w-full items-center justify-center gap-1.5 rounded-[8px] border border-dashed border-[#a9c9ba] bg-white/60 px-2 py-2.5 text-[10.5px] font-bold text-[#2c7159] transition hover:border-[#79ad97] hover:bg-[#f3f9f5]"
              >
                <PlusIcon className="h-3.5 w-3.5" />
                إضافة حركة مالية
              </button>
            </div>
          )}

          {active === "fees" && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between rounded-[8px] border border-[#e7e3d3] bg-[#fbf8ee] px-2.5 py-2">
                <div>
                  <p className="text-[9.5px] font-semibold text-[#857a5b]">إجمالي العمولات</p>
                  <p className="doc-number mt-[1px] text-[13.5px] font-bold leading-4 text-[#6f6139]">{formatNumber(totals.fees)}</p>
                </div>
                <div className="text-left">
                  <p className="text-[9px] text-[#978c6c]">المستحق الكلي</p>
                  <p className="doc-number text-[11.5px] font-bold text-[#6f6139]">{formatNumber(totals.total)}</p>
                </div>
              </div>

              {data.feeRows.map((row, index) => (
                <PanelCard
                  key={row.id}
                  title={`عمولة ${String(index + 1).padStart(2, "0")}`}
                  subtitle={formatNumber(row.amount)}
                  aside={
                    <button
                      type="button"
                      onClick={() =>
                        patch(
                          "feeRows",
                          data.feeRows.filter((item) => item.id !== row.id),
                        )
                      }
                      className="flex h-6 w-6 items-center justify-center rounded-[5px] border border-[#e8ddd9] bg-white text-[#a56b5d] transition hover:border-[#dfbdb4] hover:bg-[#fcf4f2]"
                      aria-label={`حذف العمولة ${index + 1}`}
                    >
                      <TrashIcon className="h-3 w-3" />
                    </button>
                  }
                >
                  <div className="grid grid-cols-2 gap-2">
                    <TextField
                      label="بيان العمولة"
                      value={row.label}
                      onChange={(value) => updateFee(index, { label: value })}
                      className="col-span-2"
                    />
                    <TextField
                      label="الأساس"
                      value={row.basis}
                      onChange={(value) => updateFee(index, { basis: value })}
                      className="col-span-2"
                    />
                    <TextField
                      label="النسبة %"
                      dir="ltr"
                      value={row.rate ? String(row.rate) : ""}
                      onChange={(value) => updateFee(index, { rate: parseAmount(value) })}
                    />
                    <NumberField
                      label="المبلغ"
                      value={row.amount}
                      onChange={(value) => updateFee(index, { amount: value })}
                    />
                  </div>
                </PanelCard>
              ))}

              <button
                type="button"
                onClick={() =>
                  patch("feeRows", [
                    ...data.feeRows,
                    { id: uid("fee"), label: "عمولة جديدة", basis: "على المبلغ المحول", rate: 0, amount: 0 },
                  ])
                }
                className="flex w-full items-center justify-center gap-1.5 rounded-[8px] border border-dashed border-[#a9c9ba] bg-white/60 px-2 py-2.5 text-[10.5px] font-bold text-[#2c7159] transition hover:border-[#79ad97] hover:bg-[#f3f9f5]"
              >
                <PlusIcon className="h-3.5 w-3.5" />
                إضافة عمولة أو رسم
              </button>
            </div>
          )}

          {active === "notes" && (
            <div className="space-y-2.5">
              <PanelCard title="ملاحظات التنفيذ" subtitle="تظهر أسفل تفاصيل التحويل">
                <TextArea
                  label="نص الملاحظات"
                  rows={7}
                  value={data.note}
                  onChange={(value) => patch("note", value)}
                  hint="تعليمات مراجعة وترحيل القيد"
                />
              </PanelCard>
              <PanelCard title="تذييل الوثيقة" subtitle="بيان الاعتماد الإلكتروني">
                <TextArea
                  label="نص التذييل"
                  rows={4}
                  value={data.footerNote}
                  onChange={(value) => patch("footerNote", value)}
                />
              </PanelCard>
            </div>
          )}

          {active === "signatures" && (
            <div className="space-y-2.5">
              {(
                [
                  { prefix: "prepared", title: "أُعدّ بواسطة", subtitle: "إعداد الحركة المصرفية" },
                  { prefix: "reviewed", title: "روجع بواسطة", subtitle: "الرقابة والامتثال" },
                  { prefix: "authorized", title: "اعتماد نهائي", subtitle: "التوقيع المعتمد" },
                ]
              ).map((signer) => (
                <PanelCard key={signer.prefix} title={signer.title} subtitle={signer.subtitle}>
                  <div className="grid grid-cols-1 gap-2">
                    <TextField
                      label="الاسم"
                      value={(data as unknown as Record<string, string>)[`${signer.prefix}By`] ?? ""}
                      onChange={(value) => patch(`${signer.prefix}By` as keyof DocumentData, value as never)}
                    />
                    <TextField
                      label="المسمى الوظيفي"
                      value={(data as unknown as Record<string, string>)[`${signer.prefix}Title`] ?? ""}
                      onChange={(value) => patch(`${signer.prefix}Title` as keyof DocumentData, value as never)}
                    />
                  </div>
                </PanelCard>
              ))}

              <PanelCard title="الخاتم والتحقق" subtitle="الاعتماد الإلكتروني للنسخة">
                <div className="flex items-center justify-between gap-2 rounded-[7px] border border-[#e1e9e4] bg-[#f8fbf9] px-2.5 py-2">
                  <div>
                    <p className="text-[10.5px] font-bold text-[#36594c]">إظهار خاتم الاعتماد</p>
                    <p className="text-[9px] text-[#92a29a]">يظهر في قسم التوقيعات</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={data.overlays.stamp.enabled}
                    onClick={() =>
                      onChange({
                        ...data,
                        overlays: {
                          ...data.overlays,
                          stamp: { ...data.overlays.stamp, enabled: !data.overlays.stamp.enabled },
                        },
                      })
                    }
                    className={`relative h-[22px] w-[38px] rounded-full border transition ${
                      data.overlays.stamp.enabled ? "border-[#0b4f3f] bg-[#0b4f3f]" : "border-[#ccd9d3] bg-[#e2eae5]"
                    }`}
                  >
                    <span
                      className={`absolute top-[2.5px] h-[15px] w-[15px] rounded-full bg-white shadow-sm transition-all ${
                        data.overlays.stamp.enabled ? "left-[3px]" : "right-[3px]"
                      }`}
                    />
                  </button>
                </div>
                <TextField
                  label="رمز التحقق الإلكتروني"
                  dir="ltr"
                  value={data.verificationCode}
                  onChange={(value) => patch("verificationCode", value)}
                  className="mt-2"
                  hint="يظهر بجانب رمز QR"
                />
              </PanelCard>
            </div>
          )}


          {active === "typography" && (
            <div className="space-y-2.5">
              <PanelCard title="تنسيق كل بند" subtitle="عدّل حجم الخط ولونه وسماكته لكل بند على حدة">
                <div className="mb-2 flex items-center justify-between gap-2 rounded-[6px] border border-[#e1e9e4] bg-[#f8fbf9] px-2 py-1.5">
                  <span className="text-[9px] font-semibold text-[#527167]">ألوان جاهزة</span>
                  <div className="flex items-center gap-1">
                    {["#0b3f32", "#123f32", "#1b6b53", "#b99a5d", "#42574e", "#9a4d38", "#ffffff"].map((color) => (
                      <span
                        key={color}
                        className="h-[15px] w-[15px] rounded-full border border-[#d5e1da]"
                        style={{ background: color }}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  {TEXT_META.map((item) => {
                    const style = data.textStyles[item.key];
                    const isBold = style.weight >= 700;
                    return (
                      <div key={item.key} className="rounded-[7px] border border-[#e2e9e5] bg-white p-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-[9.5px] font-bold text-[#2d5144]">{item.label}</p>
                            <p dir="ltr" className="text-right text-[7px] font-medium uppercase tracking-[0.12em] text-[#93a29a]">
                              {item.hint}
                            </p>
                          </div>
                          <span className="doc-number shrink-0 rounded-[3px] bg-[#eef6f1] px-1.5 py-[1px] text-[8px] font-bold text-[#3f7360]">
                            {style.size}px
                          </span>
                        </div>

                        <p
                          className="mt-1 truncate rounded-[4px] border border-dashed border-[#e6ece8] bg-[#fbfdfb] px-1.5 py-[3px]"
                          style={{ color: style.color, fontSize: Math.min(style.size, 15), fontWeight: style.weight }}
                        >
                          {item.sample}
                        </p>

                        <div className="mt-1.5 flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => updateText(item.key, { size: Math.max(item.min, Math.round((style.size - 0.5) * 10) / 10) })}
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] border border-[#dbe7e0] bg-white text-[#4f7466] transition hover:bg-[#f0f7f3]"
                            aria-label={`تصغير ${item.label}`}
                          >
                            <MinusIcon className="h-3 w-3" />
                          </button>
                          <input
                            type="range"
                            min={item.min}
                            max={item.max}
                            step={0.5}
                            value={style.size}
                            onChange={(event) => updateText(item.key, { size: Number(event.target.value) })}
                            className="editor-range min-w-0 flex-1"
                            aria-label={`حجم ${item.label}`}
                          />
                          <button
                            type="button"
                            onClick={() => updateText(item.key, { size: Math.min(item.max, Math.round((style.size + 0.5) * 10) / 10) })}
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] border border-[#dbe7e0] bg-white text-[#4f7466] transition hover:bg-[#f0f7f3]"
                            aria-label={`تكبير ${item.label}`}
                          >
                            <PlusIcon className="h-3 w-3" />
                          </button>
                        </div>

                        <div className="mt-1.5 flex items-center gap-1">
                          {["#0b3f32", "#123f32", "#1b6b53", "#b99a5d", "#42574e", "#9a4d38", "#ffffff"].map((color) => (
                            <button
                              key={color}
                              type="button"
                              onClick={() => updateText(item.key, { color })}
                              aria-label={`لون ${item.label}`}
                              className={`h-[15px] w-[15px] shrink-0 rounded-full border transition ${style.color === color ? "border-[#0b4f3f] ring-1 ring-[#0b4f3f]/30" : "border-[#d5e1da]"}`}
                              style={{ background: color }}
                            />
                          ))}
                          <label className="relative ml-auto flex h-[17px] w-[22px] cursor-pointer items-center justify-center overflow-hidden rounded-[4px] border border-[#d5e1da] bg-white" title="لون مخصص">
                            <span className="absolute inset-0" style={{ background: style.color }} />
                            <input
                              type="color"
                              value={/^#[0-9a-fA-F]{6}$/.test(style.color) ? style.color : "#123f32"}
                              onChange={(event) => updateText(item.key, { color: event.target.value })}
                              className="absolute inset-0 cursor-pointer opacity-0"
                              aria-label={`لون مخصص ${item.label}`}
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => updateText(item.key, { weight: isBold ? 400 : 700 })}
                            className={`flex h-[19px] w-[21px] items-center justify-center rounded-[4px] border text-[9px] font-black transition ${isBold ? "border-[#0b4f3f] bg-[#0b4f3f] text-white" : "border-[#dbe7e0] bg-white text-[#4b7466]"}`}
                            aria-pressed={isBold}
                            aria-label={`سماكة ${item.label}`}
                          >
                            B
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </PanelCard>

              <button
                type="button"
                onClick={resetTextStyles}
                className="flex w-full items-center justify-center gap-1 rounded-[7px] border border-dashed border-[#c5d9cf] bg-white/60 px-2 py-2 text-[9px] font-semibold text-[#5b7a6e] transition hover:bg-[#f1f8f4]"
              >
                <ResetIcon className="h-3 w-3" />
                استعادة تنسيق الخطوط الافتراضي
              </button>
            </div>
          )}

          {active === "boxes" && (
            <div className="space-y-2.5">
              <PanelCard title="أحجام المربعات" subtitle="كبّر أو صغّر كل خانة وعدّل حشوتها الداخلية">
                <div className="space-y-2">
                  {BOX_META.map((item) => {
                    const box = data.boxStyles[item.key];
                    return (
                      <div key={item.key} className="rounded-[7px] border border-[#e2e9e5] bg-white p-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-[9.5px] font-bold text-[#2d5144]">{item.label}</p>
                            <p className="truncate text-[7.5px] text-[#93a29a]">{item.hint}</p>
                          </div>
                          <span className="doc-number shrink-0 rounded-[3px] bg-[#eef6f1] px-1.5 py-[1px] text-[8px] font-bold text-[#3f7360]">
                            {box.minHeight}px
                          </span>
                        </div>
                        <div className="mt-1.5 grid grid-cols-2 gap-2">
                          <label className="block">
                            <span className="mb-0.5 block text-[8px] font-semibold text-[#5b7469]">الارتفاع الأدنى</span>
                            <input
                              type="range"
                              min={0}
                              max={180}
                              step={2}
                              value={box.minHeight}
                              onChange={(event) => updateBoxStyle(item.key, { minHeight: Number(event.target.value) })}
                              className="editor-range w-full"
                              aria-label={`ارتفاع ${item.label}`}
                            />
                          </label>
                          <label className="block">
                            <span className="mb-0.5 flex items-center justify-between text-[8px] font-semibold text-[#5b7469]">
                              <span>الحشوة</span>
                              <span className="doc-number">{box.padding}px</span>
                            </span>
                            <input
                              type="range"
                              min={0}
                              max={28}
                              step={1}
                              value={box.padding}
                              onChange={(event) => updateBoxStyle(item.key, { padding: Number(event.target.value) })}
                              className="editor-range w-full"
                              aria-label={`حشوة ${item.label}`}
                            />
                          </label>
                        </div>
                        <button
                          type="button"
                          onClick={() => updateBoxStyle(item.key, { minHeight: 0, padding: item.key === "summary" || item.key === "notes" ? 9 : item.key === "parties" ? 10 : 0 })}
                          className="mt-1 text-[7.5px] font-semibold text-[#849991] underline-offset-2 hover:underline"
                        >
                          إعادة الضبط
                        </button>
                      </div>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={resetBoxStyles}
                  className="mt-2 flex w-full items-center justify-center gap-1 rounded-[6px] border border-dashed border-[#c5d9cf] bg-[#f8fbf9] px-2 py-1.5 text-[8.5px] font-semibold text-[#5b7a6e] hover:bg-[#eef6f1]"
                >
                  <ResetIcon className="h-3 w-3" />
                  استعادة جميع المربعات
                </button>
              </PanelCard>

              <PanelCard
                title="خانات إضافات مخصصة"
                subtitle="أضف خانات نصية حرة واسحبها أو غيّر مقاسها على الصفحة"
                aside={
                  <span className="doc-number rounded-[3px] bg-[#eaf4ee] px-1.5 py-[2px] text-[8px] font-bold text-[#3c725f]">
                    {data.customBoxes.length}
                  </span>
                }
              >
                <button
                  type="button"
                  onClick={addCustomBox}
                  className="flex w-full items-center justify-center gap-1.5 rounded-[7px] bg-[#0b4f3f] px-2 py-2 text-[9.5px] font-bold text-white shadow-[0_6px_14px_-9px_rgba(8,58,46,0.9)] transition hover:bg-[#083e31]"
                >
                  <PlusIcon className="h-3.5 w-3.5" />
                  إضافة خانة جديدة
                </button>

                <div className="mt-2 space-y-1.5">
                  {data.customBoxes.length === 0 && (
                    <p className="rounded-[6px] border border-dashed border-[#d6e3dc] bg-[#f8fbf9] px-2 py-3 text-center text-[8.5px] leading-4 text-[#8a9d95]">
                      لا توجد خانات مخصصة بعد. أضف خانة ثم عدّل نصها ولونها ومقاسها، واسحبها إلى المكان المناسب.
                    </p>
                  )}
                  {data.customBoxes.map((box, index) => (
                    <div
                      key={box.id}
                      className={`flex items-center gap-1 rounded-[6px] border px-1.5 py-1 ${selectedBox === box.id ? "border-[#2f856c] bg-[#eff8f3]" : "border-[#e2e9e5] bg-white"}`}
                    >
                      <button type="button" onClick={() => onSelectBox(box.id)} className="min-w-0 flex-1 truncate text-right text-[8.5px] font-semibold text-[#3b5f51]">
                        {index + 1}. {box.text.slice(0, 38) || "خانة فارغة"}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeCustomBox(box.id)}
                        className="flex h-5 w-5 items-center justify-center rounded-[4px] border border-[#e7dbd7] text-[#a56b5d] hover:bg-[#fcf3f1]"
                        aria-label="حذف الخانة"
                      >
                        <TrashIcon className="h-2.5 w-2.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {activeCustomBox && (
                  <div className="mt-2.5 rounded-[8px] border border-[#cfe3d9] bg-[#f7fbf9] p-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[9.5px] font-bold text-[#245b49]">تحرير الخانة المحددة</p>
                      <button type="button" onClick={() => onSelectBox(null)} className="rounded-[4px] border border-[#dbe7e0] bg-white px-1.5 py-[2px] text-[7.5px] font-semibold text-[#6d837a]">
                        إلغاء
                      </button>
                    </div>

                    <textarea
                      rows={3}
                      value={activeCustomBox.text}
                      onChange={(event) => updateCustomBox(activeCustomBox.id, { text: event.target.value })}
                      className={`${inputClass} mt-1.5 resize-none text-[10px] leading-4`}
                      aria-label="نص الخانة"
                    />

                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <label className="block">
                        <span className="mb-0.5 flex justify-between text-[8px] font-semibold text-[#5b7469]"><span>العرض</span><span className="doc-number">{activeCustomBox.width}px</span></span>
                        <input type="range" min={80} max={480} step={2} value={activeCustomBox.width} onChange={(event) => updateCustomBox(activeCustomBox.id, { width: Number(event.target.value) })} className="editor-range w-full" aria-label="عرض الخانة" />
                      </label>
                      <label className="block">
                        <span className="mb-0.5 flex justify-between text-[8px] font-semibold text-[#5b7469]"><span>الارتفاع</span><span className="doc-number">{activeCustomBox.height}px</span></span>
                        <input type="range" min={28} max={300} step={2} value={activeCustomBox.height} onChange={(event) => updateCustomBox(activeCustomBox.id, { height: Number(event.target.value) })} className="editor-range w-full" aria-label="ارتفاع الخانة" />
                      </label>
                      <label className="block">
                        <span className="mb-0.5 flex justify-between text-[8px] font-semibold text-[#5b7469]"><span>حجم الخط</span><span className="doc-number">{activeCustomBox.fontSize}px</span></span>
                        <input type="range" min={6} max={22} step={0.5} value={activeCustomBox.fontSize} onChange={(event) => updateCustomBox(activeCustomBox.id, { fontSize: Number(event.target.value) })} className="editor-range w-full" aria-label="حجم خط الخانة" />
                      </label>
                      <label className="block">
                        <span className="mb-0.5 flex justify-between text-[8px] font-semibold text-[#5b7469]"><span>الانحناء</span><span className="doc-number">{activeCustomBox.radius}px</span></span>
                        <input type="range" min={0} max={20} step={1} value={activeCustomBox.radius} onChange={(event) => updateCustomBox(activeCustomBox.id, { radius: Number(event.target.value) })} className="editor-range w-full" aria-label="انحناء الخانة" />
                      </label>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {([["لون النص", "color"], ["الخلفية", "background"], ["الإطار", "border"]] as const).map(([label, field]) => (
                        <label key={field} className="flex items-center gap-1 rounded-[4px] border border-[#dbe7e0] bg-white px-1.5 py-[3px] text-[7.5px] font-semibold text-[#5b7469]">
                          <span className="h-[11px] w-[11px] rounded-full border border-[#cfdcd5]" style={{ background: activeCustomBox[field] }} />
                          {label}
                          <input
                            type="color"
                            value={activeCustomBox[field]}
                            onChange={(event) => updateCustomBox(activeCustomBox.id, { [field]: event.target.value })}
                            className="h-0 w-0 opacity-0"
                            aria-label={label}
                          />
                        </label>
                      ))}
                      <button
                        type="button"
                        onClick={() => updateCustomBox(activeCustomBox.id, { bold: !activeCustomBox.bold })}
                        className={`flex h-[19px] w-[21px] items-center justify-center rounded-[4px] border text-[9px] font-black ${activeCustomBox.bold ? "border-[#0b4f3f] bg-[#0b4f3f] text-white" : "border-[#dbe7e0] bg-white text-[#4b7466]"}`}
                        aria-pressed={activeCustomBox.bold}
                        aria-label="سماكة خط الخانة"
                      >
                        B
                      </button>
                      {([["right", "يمين"], ["center", "وسط"], ["left", "يسار"]] as const).map(([align, label]) => (
                        <button
                          key={align}
                          type="button"
                          onClick={() => updateCustomBox(activeCustomBox.id, { align })}
                          className={`rounded-[4px] border px-1.5 py-[3px] text-[7.5px] font-semibold ${activeCustomBox.align === align ? "border-[#0b4f3f] bg-[#eef6f1] text-[#1f5e4a]" : "border-[#dbe7e0] bg-white text-[#5b7469]"}`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>

                    <p className="mt-2 flex items-start gap-1 rounded-[4px] bg-[#e8f3ed] px-1.5 py-1 text-[7.5px] leading-[12px] text-[#587b6c]">
                      <InfoIcon className="mt-[1px] h-2.5 w-2.5 shrink-0" />
                      اسحب الخانة مباشرة على الصفحة لتحريكها، واسحب المقبض لتغيير مقاسها. يمكنك أيضاً تكبير المحرر ثم معاينة النتيجة.
                    </p>
                    <button
                      type="button"
                      onClick={() => setMinimized(true)}
                      className="mt-1.5 flex h-8 w-full items-center justify-center gap-1.5 rounded-[5px] bg-[#0b4f3f] text-[9px] font-bold text-white lg:hidden"
                    >
                      <ArrowSwapIcon className="h-3.5 w-3.5" />
                      تصغير المحرر لسحب الخانة
                    </button>
                  </div>
                )}
              </PanelCard>
            </div>
          )}

          {active === "branding" && (
            <div className="space-y-2.5">
              <PanelCard title="استبدال شعار الترويسة" subtitle="صورة مربعة بخلفية شفافة تعطي أفضل نتيجة">
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { which: "seal" as const, label: "الشعار الأساسي", desc: "للترويسة والعلامة المائية" },
                      { which: "header" as const, label: "شعار الترويسة", desc: "للأعلى فقط" },
                    ]
                  ).map((logo) => {
                    const current = data.logoOverrides[logo.which];
                    const inputRef = logo.which === "seal" ? sealInputRef : headerInputRef;
                    return (
                      <div key={logo.which} className="rounded-[8px] border border-[#e1e9e4] bg-[#fbfdfb] p-2">
                        <p className="mb-1.5 text-center text-[9.5px] font-bold text-[#466257]">{logo.label}</p>
                        <div className="flex aspect-square items-center justify-center rounded-[6px] border border-dashed border-[#d4e2da] bg-white p-2">
                          {current ? (
                            <img src={current} alt={logo.label} className="h-full w-full rounded-full object-contain" />
                          ) : (
                            <SamaSeal size={56} tone={logo.which === "header" ? "outline" : "solid"} />
                          )}
                        </div>
                        <p className="mt-1 truncate text-center text-[8.5px] text-[#647a71]">{current ? "شعار مخصص" : logo.desc}</p>
                        <div className="mt-1.5 flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => inputRef.current?.click()}
                            className="flex flex-1 items-center justify-center gap-1 rounded-[5px] border border-[#cfe0d7] bg-white py-[4px] text-[9px] font-semibold text-[#356a56] transition hover:bg-[#eff7f2]"
                          >
                            <UploadIcon className="h-[10px] w-[10px]" />
                            رفع
                          </button>
                          {current && (
                            <button
                              type="button"
                              onClick={() =>
                                onChange({
                                  ...data,
                                  logoOverrides: { ...data.logoOverrides, [logo.which]: null },
                                })
                              }
                              className="flex h-[21px] w-[21px] items-center justify-center rounded-[5px] border border-[#e7dbd7] bg-white text-[#a56b5d] transition hover:bg-[#fcf3f1]"
                              aria-label={`حذف ${logo.label}`}
                            >
                              <TrashIcon className="h-[10px] w-[10px]" />
                            </button>
                          )}
                        </div>
                        <input
                          ref={inputRef}
                          type="file"
                          accept="image/png,image/jpeg,image/svg+xml,image/webp"
                          className="hidden"
                          onChange={handleLogoUpload(logo.which)}
                        />
                      </div>
                    );
                  })}
                </div>
                {logoError && (
                  <p className="mt-2 rounded-[5px] border border-[#f0d9d2] bg-[#fdf5f2] px-2 py-1 text-[9px] leading-3 text-[#a35c49]">
                    {logoError}
                  </p>
                )}
              </PanelCard>

              <PanelCard title="حجم شعار الترويسة" subtitle="للعلامة المائية حجمها المستقل ضمن العناصر الحرة">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold text-[#4f685e]">حجم شعار الأعلى</span>
                  <span className="doc-number rounded-[3px] bg-[#eef4f0] px-1.5 text-[9px] font-bold text-[#4f7466]">
                    {Math.round(data.logoScales.header * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.65}
                  max={1.5}
                  step={0.05}
                  value={data.logoScales.header}
                  onChange={(event) => setScale("header", Number(event.target.value))}
                  className="editor-range mt-1.5 w-full"
                />
              </PanelCard>

              <PanelCard
                title="العناصر الحرة والمواقع"
                subtitle="اختر عنصرًا ثم اسحبه أو غيّر حجمه داخل الصفحة"
                aside={
                  <span className="rounded-[3px] bg-[#eaf4ee] px-1.5 py-[2px] text-[9px] font-bold text-[#3c725f]">
                    {selectedMeta?.short ?? "اختر عنصرًا"}
                  </span>
                }
              >
                <div className="grid grid-cols-2 gap-1.5">
                  {OVERLAY_KEYS.map((key) => {
                    const item = data.overlays[key];
                    const isSelected = selectedOverlay === key;
                    return (
                      <div
                        key={key}
                        className={`flex items-center gap-1 rounded-[6px] border px-1.5 py-1 transition ${
                          isSelected ? "border-[#2f856c] bg-[#eff8f3]" : "border-[#e1e9e4] bg-white"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectOverlay(key)}
                          className="min-w-0 flex-1 text-right"
                        >
                          <span className="block truncate text-[9.5px] font-bold text-[#315a4c]">
                            {OVERLAY_META[key].label}
                          </span>
                          <span className="block text-[8.5px] text-[#647a71]">
                            {item.enabled ? "ظاهر على الصفحة" : "مخفي"}
                          </span>
                        </button>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={item.enabled}
                          aria-label={`إظهار ${OVERLAY_META[key].label}`}
                          onClick={() => updateOverlay(key, { enabled: !item.enabled })}
                          className={`relative h-[16px] w-[28px] shrink-0 rounded-full border transition ${
                            item.enabled ? "border-[#0b4f3f] bg-[#0b4f3f]" : "border-[#ccd9d3] bg-[#e2eae5]"
                          }`}
                        >
                          <span
                            className={`absolute top-[1.5px] h-[11px] w-[11px] rounded-full bg-white shadow-sm transition-all ${
                              item.enabled ? "left-[2px]" : "right-[2px]"
                            }`}
                          />
                        </button>
                      </div>
                    );
                  })}
                </div>

                {selectedItem && selectedOverlay && selectedMeta && (
                  <div className="mt-2.5 rounded-[8px] border border-[#cfe3d9] bg-[#f7fbf9] p-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[10.5px] font-bold text-[#245b49]">{selectedMeta.label}</p>
                        <p className="mt-[1px] text-[9px] leading-3 text-[#597067]">{selectedMeta.help}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectOverlay(null)}
                        className="shrink-0 rounded-[4px] border border-[#dbe7e0] bg-white px-1.5 py-[2px] text-[8.5px] font-semibold text-[#6d837a]"
                      >
                        إلغاء
                      </button>
                    </div>

                    <div className="mt-2 flex items-center gap-1.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-[6px] border border-[#dbe7e0] bg-white">
                        {selectedItem.src ? (
                          <img src={selectedItem.src} alt="معاينة" className="h-full w-full object-contain p-0.5" />
                        ) : (
                          <span className="px-0.5 text-center text-[7px] font-semibold leading-2 text-[#627a70]">
                            افتراضي
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => requestOverlayUpload(selectedOverlay)}
                        className="flex h-8 flex-1 items-center justify-center gap-1 rounded-[5px] border border-[#bdd8cb] bg-white text-[9.5px] font-bold text-[#2f6f58] transition hover:bg-[#eef7f2]"
                      >
                        <UploadIcon className="h-3 w-3" />
                        {selectedItem.src ? "استبدال الصورة" : "رفع صورة"}
                      </button>
                      <button
                        type="button"
                        disabled={!selectedItem.src}
                        onClick={() => updateOverlay(selectedOverlay, { src: null })}
                        className="flex h-8 w-8 items-center justify-center rounded-[5px] border border-[#e7dbd7] bg-white text-[#a56b5d] transition hover:bg-[#fcf3f1] disabled:opacity-35"
                        aria-label="حذف الصورة المخصصة"
                      >
                        <TrashIcon className="h-3 w-3" />
                      </button>
                    </div>

                    <div className="mt-2 space-y-2">
                      <div>
                        <div className="mb-0.5 flex items-center justify-between text-[9px] font-semibold text-[#527167]">
                          <span>الحجم</span>
                          <span className="doc-number">{Math.round(selectedItem.width)}px</span>
                        </div>
                        <input
                          type="range"
                          min={MIN_OVERLAY_WIDTH}
                          max={MAX_OVERLAY_WIDTH}
                          step={1}
                          value={selectedItem.width}
                          onChange={(event) => updateOverlay(selectedOverlay, { width: Number(event.target.value) })}
                          className="editor-range w-full"
                          aria-label="حجم العنصر"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <div className="mb-0.5 flex items-center justify-between text-[9px] font-semibold text-[#527167]">
                            <span>الدوران</span>
                            <span className="doc-number">{Math.round(selectedItem.rotation)}°</span>
                          </div>
                          <input
                            type="range"
                            min={-45}
                            max={45}
                            step={1}
                            value={selectedItem.rotation}
                            onChange={(event) => updateOverlay(selectedOverlay, { rotation: Number(event.target.value) })}
                            className="editor-range w-full"
                            aria-label="دوران العنصر"
                          />
                        </div>
                        <div>
                          <div className="mb-0.5 flex items-center justify-between text-[9px] font-semibold text-[#527167]">
                            <span>الشفافية</span>
                            <span className="doc-number">{Math.round(selectedItem.opacity * 100)}%</span>
                          </div>
                          <input
                            type="range"
                            min={10}
                            max={100}
                            step={5}
                            value={Math.round(selectedItem.opacity * 100)}
                            onChange={(event) => updateOverlay(selectedOverlay, { opacity: Number(event.target.value) / 100 })}
                            className="editor-range w-full"
                            aria-label="شفافية العنصر"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-2 flex items-center gap-1">
                      <span className="text-[9px] font-semibold text-[#527167]">تحريك</span>
                      <button
                        type="button"
                        onClick={() => nudgeOverlay(selectedOverlay, -1, 0)}
                        className="flex h-6 w-6 items-center justify-center rounded-[4px] border border-[#dbe7e0] bg-white text-[#4b7466]"
                        aria-label="تحريك لليسار"
                      >
                        <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none"><path d="m9.5 4-4 4 4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      </button>
                      <button
                        type="button"
                        onClick={() => nudgeOverlay(selectedOverlay, 1, 0)}
                        className="flex h-6 w-6 items-center justify-center rounded-[4px] border border-[#dbe7e0] bg-white text-[#4b7466]"
                        aria-label="تحريك لليمين"
                      >
                        <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none"><path d="m6.5 4 4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      </button>
                      <button
                        type="button"
                        onClick={() => nudgeOverlay(selectedOverlay, 0, -1)}
                        className="flex h-6 w-6 items-center justify-center rounded-[4px] border border-[#dbe7e0] bg-white text-[#4b7466]"
                        aria-label="تحريك للأعلى"
                      >
                        <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none"><path d="m4 9.5 4-4 4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      </button>
                      <button
                        type="button"
                        onClick={() => nudgeOverlay(selectedOverlay, 0, 1)}
                        className="flex h-6 w-6 items-center justify-center rounded-[4px] border border-[#dbe7e0] bg-white text-[#4b7466]"
                        aria-label="تحريك للأسفل"
                      >
                        <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none"><path d="m4 6.5 4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      </button>
                      <span className="doc-number mr-auto text-[8.5px] text-[#627a70]">
                        {selectedItem.x.toFixed(1)}% · {selectedItem.y.toFixed(1)}%
                      </span>
                      <button
                        type="button"
                        onClick={() => resetOverlay(selectedOverlay)}
                        className="rounded-[4px] border border-[#dbe7e0] bg-white px-1.5 py-[3px] text-[8.5px] font-semibold text-[#5b776c]"
                      >
                        إعادة الضبط
                      </button>
                    </div>

                    <p className="mt-2 flex items-start gap-1 rounded-[4px] bg-[#e8f3ed] px-1.5 py-1 text-[8.5px] leading-[12px] text-[#587b6c]">
                      <InfoIcon className="mt-[1px] h-2.5 w-2.5 shrink-0" />
                      اسحب العنصر بإصبعك مباشرة على الصفحة، أو اسحب المقبض الصغير لتغيير الحجم. كل التغييرات تُحفظ تلقائيًا.
                    </p>
                    <button
                      type="button"
                      onClick={() => setMinimized(true)}
                      className="mt-1.5 flex h-8 w-full items-center justify-center gap-1.5 rounded-[5px] bg-[#0b4f3f] text-[9px] font-bold text-white lg:hidden"
                    >
                      <ArrowSwapIcon className="h-3.5 w-3.5" />
                      تصغير المحرر لسحب العنصر على الصفحة
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={resetAllPositions}
                  className="mt-2 flex w-full items-center justify-center gap-1 rounded-[5px] border border-dashed border-[#c5d9cf] bg-white/60 px-2 py-1.5 text-[8px] font-semibold text-[#5b7a6e] transition hover:bg-[#f1f8f4]"
                >
                  <ResetIcon className="h-3 w-3" />
                  إعادة ضبط مواضع جميع العناصر
                </button>
              </PanelCard>

              <div className="rounded-[8px] border border-[#d9e6df] bg-[#eef6f1] p-2.5">
                <div className="flex items-start gap-1.5">
                  <ShieldIcon className="mt-[1px] h-3.5 w-3.5 shrink-0 text-[#3c7f69]" />
                  <div>
                    <p className="text-[10px] font-bold text-[#2a5e4d]">خصوصية النسخة</p>
                    <p className="mt-[2px] text-[9.5px] leading-[14px] text-[#628074]">
                      تُحفَظ بيانات الوثيقة والشعارات في متصفح جهازك فقط باستخدام التخزين المحلي، ولا تُرسَل إلى أي خادم.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-[#dde6e1] bg-white px-3 py-2.5">
          <div className="mb-2 flex items-center justify-between gap-2 rounded-[6px] bg-[#f4f8f5] px-2 py-1.5">
            <span className="flex items-center gap-1 text-[9px] font-medium text-[#6d847b]">
              <CheckIcon className="h-3 w-3 text-[#2e8269]" />
              {saved ? "محفوظ على هذا الجهاز" : "بانتظار مساحة تخزين"}
            </span>
            <span className="doc-number text-[9px] font-bold text-[#72887e]">{data.reference}</span>
          </div>
          <div className="grid grid-cols-[1fr_auto] gap-1.5">
            <button
              type="button"
              onClick={onPrint}
              className="flex h-[34px] items-center justify-center gap-1.5 rounded-[7px] bg-[#0b4f3f] text-[10.5px] font-bold text-white shadow-[0_6px_14px_-9px_rgba(8,58,46,0.9)] transition hover:bg-[#083e31] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4f3f]/35"
            >
              <PrintIcon className="h-3.5 w-3.5" />
              طباعة / حفظ PDF
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="flex h-[34px] items-center justify-center gap-1 rounded-[7px] border border-[#e2d7d3] bg-white px-2.5 text-[9.5px] font-semibold text-[#8a5a4c] transition hover:border-[#d3b8b0] hover:bg-[#fcf5f2]"
            >
              <ResetIcon className="h-3.5 w-3.5" />
              استعادة
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="mt-1.5 flex w-full items-center justify-center gap-1 rounded-[6px] py-1 text-[9.5px] font-semibold text-[#6d837a] transition hover:bg-[#f4f8f5] hover:text-[#315b4c]"
          >
            <CloseIcon className="h-3 w-3" />
            إغلاق المحرر ومعاينة الوثيقة
          </button>
        </div>

        <input
          ref={overlayInputRef}
          type="file"
          accept="image/png,image/jpeg,image/svg+xml,image/webp"
          className="hidden"
          onChange={handleOverlayUpload}
        />

        {confirmReset && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#062e24]/40 p-4 backdrop-blur-[2px]">
            <div className="w-full max-w-[300px] rounded-[12px] border border-[#e2e9e5] bg-white p-4 shadow-2xl">
              <span className="mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-[#fbf2ee] text-[#a5634d]">
                <ResetIcon className="h-4 w-4" />
              </span>
              <h3 className="text-[13.5px] font-bold text-[#203d32]">استعادة النموذج الأصلي؟</h3>
              <p className="mt-1 text-[10px] leading-[16px] text-[#7a8d84]">
                سيتم حذف جميع التعديلات المحلية والشعارات المخصصة والعودة إلى بيانات الإشعار الافتراضية. لا يمكن التراجع عن هذا الإجراء.
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onReset();
                    setConfirmReset(false);
                    setActive("general");
                  }}
                  className="flex h-8 items-center justify-center rounded-[6px] bg-[#a8563e] text-[10px] font-bold text-white transition hover:bg-[#934a35]"
                >
                  نعم، استعادة
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="flex h-8 items-center justify-center rounded-[6px] border border-[#dbe5df] bg-white text-[10px] font-bold text-[#526b61] transition hover:bg-[#f5f9f6]"
                >
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        )}
      </aside>

      {open && minimized && (
        <div className="no-print fixed inset-x-2 bottom-3 z-[70] flex items-center gap-2 rounded-xl border border-[#c9dcd2] bg-white/97 px-2.5 py-2 shadow-[0_16px_40px_-16px_rgba(6,46,36,0.5)] backdrop-blur lg:hidden">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#eaf4ee] text-[#1d6a53]">
            <ArrowSwapIcon className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[9.5px] font-bold text-[#214d3f]">
              اسحب {selectedMeta?.label ?? "العنصر"} على الصفحة
            </p>
            <p className="truncate text-[7.5px] text-[#7b8f86]">
              حرّك بإصبعك أو استخدم المقبض لتغيير الحجم
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMinimized(false)}
            className="flex h-8 shrink-0 items-center gap-1 rounded-lg bg-[#0b4f3f] px-2.5 text-[8.5px] font-bold text-white"
          >
            <PencilIcon className="h-3 w-3" />
            المحرر
          </button>
        </div>
      )}
    </>
  );
}
