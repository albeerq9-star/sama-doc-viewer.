import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  AlignRight,
  Building2,
  CalendarDays,
  Check,
  Eye,
  FileText,
  Image as ImageIcon,
  Info,
  Maximize2,
  Palette,
  RotateCcw,
  ScrollText,
  SlidersHorizontal,
  Sparkles,
  Stamp,
  Type,
  UserRound,
  X,
} from "lucide-react";
import type { AssetKey, Assets, Design, DocContent, EditorTab } from "../types";
import type { LanguageMeta } from "../lib/languages";
import { Languages, LoaderCircle, RefreshCw, TriangleAlert } from "lucide-react";
import { FONT_OPTIONS, THEMES } from "../lib/defaults";
import { BrandCalligraphy, BrandEmblem, OvalStamp, RoundSeal, SignatureScribble, SquareStamp } from "./BrandMotifs";
import { AssetCard, ColorControl, Field, Section, SliderControl, Toggle } from "./ui";
import { cn } from "../utils/cn";

type TranslationState = { status: "idle" | "syncing" | "done" | "error"; completed: number; total: number; error?: string; source?: string };

type Props = {
  content: DocContent;
  lang: string;
  languages: LanguageMeta[];
  onLangChange: (code: string) => void;
  design: Design;
  assets: Assets;
  onContentChange: (patch: Partial<DocContent>) => void;
  onBeneficiaryChange: (patch: Partial<DocContent["beneficiary"]>) => void;
  onDesignChange: (patch: Partial<Design>) => void;
  onAssetUpload: (key: AssetKey, file: File) => void;
  onAssetReset: (key: AssetKey) => void;
  onResetDocument: () => void;
  autoTranslate: boolean;
  onAutoTranslateChange: (value: boolean) => void;
  translation: TranslationState;
  onTranslateAll: () => void;
  onClose?: () => void;
  sheet?: boolean;
  initialTab?: EditorTab;
  tabsSignal?: number;
};

const TABS: { id: EditorTab; label: string; icon: typeof FileText }[] = [
  { id: "content", label: "المحتوى", icon: FileText },
  { id: "design", label: "التصميم", icon: Palette },
  { id: "assets", label: "الصور", icon: ImageIcon },
];

export default function EditorPanel({
  content,
  lang,
  languages,
  onLangChange,
  design,
  assets,
  onContentChange,
  onBeneficiaryChange,
  onDesignChange,
  onAssetUpload,
  onAssetReset,
  onResetDocument,
  autoTranslate,
  onAutoTranslateChange,
  translation,
  onTranslateAll,
  onClose,
  sheet = false,
  initialTab = "content",
  tabsSignal = 0,
}: Props) {
  const [tab, setTab] = useState<EditorTab>(initialTab);
  const [dateManual, setDateManual] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTab(initialTab);
    scrollRef.current?.scrollTo({ top: 0 });
  }, [initialTab, tabsSignal]);

  const switchTab = (next: EditorTab) => {
    setTab(next);
    scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const currentLanguage = languages.find((item) => item.code === lang) ?? languages[0];
  const contentDir = currentLanguage?.dir ?? "ltr";
  const labels = {
    countryA: "الدولة — السطر الأساسي",
    countryB: "الدولة — السطر الثانوي",
    orgA: "اسم المؤسسة",
    orgB: "اسم المؤسسة — السطر الثانوي",
    officeA: "المكتب / الإدارة",
    officeB: "الإدارة — السطر القصير",
    flourish: "نص الخط الزخرفي أعلى الشعار",
  };

  const isThemeActive = (theme: (typeof THEMES)[number]) =>
    theme.accent === design.accent && theme.gold === design.gold && theme.paper === design.paper;

  const preview = (key: AssetKey, fallback: ReactNode) =>
    assets[key] ? (
      <img src={assets[key]} alt="" className="h-full w-full object-contain" />
    ) : (
      fallback
    );

  const assetFileName = (hasCustom: boolean) => (hasCustom ? "صورة مخصصة — مرفوعة من جهازك" : undefined);

  return (
    <aside
      className={cn(
        "editor-panel flex h-full min-h-0 flex-col bg-[#f7f5ef]",
        sheet ? "w-full" : "w-[374px] shrink-0 border-l border-[#e1ddd1]"
      )}
      style={{ "--ui-accent": design.accent } as CSSProperties}
      dir="rtl"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[#e5e0d4] px-4 pb-3 pt-3.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-sm"
            style={{ backgroundColor: design.accent }}
          >
            <SlidersHorizontal size={17} />
          </span>
          <div className="min-w-0">
            <h2 className="text-[13.5px] font-extrabold text-[#2d3a34]">خصائص الوثيقة</h2>
            <p className="mt-0.5 flex items-center gap-1 text-[9.5px] text-[#94998f]">
              <span>مقاس A4</span>
              <span>•</span>
              <span>تعديل مباشر</span>
              <span className="mx-0.5 inline-block h-1 w-1 rounded-full bg-[#6a9a7b]" />
              <span>تم الحفظ</span>
            </p>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق لوحة التحرير"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#e2ddd1] bg-white text-[#737b73] transition hover:bg-[#f2efe7]"
          >
            <X size={15} />
          </button>
        )}
      </div>

      <div className="border-b border-[#e7e2d6] px-3 py-2.5">
        <div className="grid grid-cols-3 gap-1 rounded-xl border border-[#e8e3d7] bg-[#eeebe2] p-1">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => switchTab(id)}
              className={cn(
                "flex min-h-[36px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-1 text-[10.5px] font-bold transition-all",
                tab === id
                  ? "bg-white text-[#30443a] shadow-[0_1px_4px_rgba(49,57,48,0.12)]"
                  : "text-[#848b82] hover:text-[#52635a]"
              )}
            >
              <Icon size={13} strokeWidth={tab === id ? 2.3 : 1.9} />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div ref={scrollRef} className="panel-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3">
        {tab === "content" && (
          <div className="space-y-2.5">
            <div className="rounded-2xl border border-[#dfe4d7] bg-white p-2.5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div>
                  <p className="flex items-center gap-1.5 text-[11.5px] font-extrabold text-[#35463c]">
                    <Languages size={13} /> لغة الوثيقة
                  </p>
                  <p className="mt-0.5 text-[9.5px] text-[#929a90]">
                    {languages.length} لغة رسمية · لكل لغة نصوصها المستقلة
                  </p>
                </div>
                <span className="flex items-center gap-1 rounded-lg bg-[#f3f1e9] px-2 py-1 text-[10px] font-bold text-[#5b6a5f]">
                  <span className="text-[13px] leading-none">{currentLanguage?.flag}</span>
                  {currentLanguage?.native}
                </span>
              </div>
              <div className="panel-scroll grid max-h-[220px] grid-cols-2 gap-1 overflow-y-auto pe-1">
                {languages.map((item) => {
                  const active = item.code === lang;
                  return (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => onLangChange(item.code)}
                      aria-pressed={active}
                      className={cn(
                        "flex min-h-[38px] items-center gap-1.5 rounded-lg border px-1.5 py-1 text-right transition",
                        active
                          ? "border-[var(--ui-accent)] bg-[#f3f8f1] shadow-sm"
                          : "border-[#e9e5da] bg-[#fbfaf5] hover:border-[#d6d0c1] hover:bg-white"
                      )}
                    >
                      <span className="text-[14px] leading-none">{item.flag}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[10px] font-bold" style={{ color: active ? design.accent : "#4a574f" }}>
                          {item.native}
                        </span>
                        <span className="block truncate text-[8px] text-[#9ba096]">{item.english}</span>
                      </span>
                      <span className="rounded bg-white px-0.5 text-[7px] font-bold uppercase text-[#9aa094] ring-1 ring-[#e8e3d7]">
                        {item.code}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-[#f6f8f2] px-2 py-1.5 text-[9px] leading-relaxed text-[#7d887b]">
                <Info size={11} className="mt-0.5 shrink-0" />
                الاتجاه والخط يُطبقان تلقائيًا حسب اللغة. التعديلات أدناه تُحفظ لهذه اللغة فقط، والتصميم والأصول مشتركة بين جميع اللغات.
              </p>
            </div>

            <div
              className="flex items-start gap-2 rounded-xl border px-3 py-2 text-[10px] leading-relaxed"
              style={{
                borderColor: `color-mix(in srgb, ${design.accent} 20%, transparent)`,
                background: `color-mix(in srgb, ${design.accent} 5%, white)`,
                color: "#66746b",
              }}
            >
              <Info size={13} className="mt-0.5 shrink-0" style={{ color: design.accent }} />
              <p>
                عدّل أي حقل وستظهر النتيجة فورًا في الوثيقة. يمكنك استخدام الأكواد{" "}
                <span dir="ltr" className="rounded bg-white/80 px-1 py-0.5 font-mono text-[9px] text-[#536157]">
                  {"{{amountDigits}}"}
                </span>{" "}
                و{" "}
                <span dir="ltr" className="rounded bg-white/80 px-1 py-0.5 font-mono text-[9px] text-[#536157]">
                  {"{{amountWords}}"}
                </span>{" "}
                داخل نص المنحة.
              </p>
            </div>

            <div className="rounded-2xl border border-[#dfe4d7] bg-white p-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="flex items-center gap-1.5 text-[11.5px] font-extrabold text-[#35463c]">
                    <Languages size={13} /> الترجمة التلقائية بين اللغات
                  </p>
                  <p className="mt-0.5 text-[9px] leading-relaxed text-[#939b91]">
                    يكتب الترجمة تلقائيًا في كل نسخة بلغتها، ويتعرّف على لغة النص المكتوب.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={autoTranslate}
                  aria-label="تفعيل الترجمة التلقائية"
                  onClick={() => onAutoTranslateChange(!autoTranslate)}
                  className={cn(
                    "relative mt-0.5 h-[22px] w-[40px] shrink-0 rounded-full transition-colors",
                    autoTranslate ? "bg-[var(--ui-accent)]" : "bg-[#d8d7cf]"
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-[3px] h-[16px] w-[16px] rounded-full bg-white shadow-sm transition-all",
                      autoTranslate ? "right-[3px]" : "right-[21px]"
                    )}
                  />
                </button>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[8.5px] font-bold",
                    translation.status === "syncing" && "bg-[#eef3ea] text-[#44704f]",
                    translation.status === "done" && "bg-[#eef6ef] text-[#3c7a52]",
                    translation.status === "error" && "bg-[#fbf0ea] text-[#a35a3f]",
                    translation.status === "idle" && "bg-[#f2f0e8] text-[#878e84]"
                  )}
                >
                  {translation.status === "syncing" && <LoaderCircle size={10} className="animate-spin" />}
                  {translation.status === "done" && <Check size={10} strokeWidth={3} />}
                  {translation.status === "error" && <TriangleAlert size={10} />}
                  {translation.status === "idle" && <Languages size={10} />}
                  {translation.status === "syncing"
                    ? `جارٍ الترجمة ${translation.completed}/${translation.total}`
                    : translation.status === "done"
                      ? "جميع النسخ محدّثة"
                      : translation.status === "error"
                        ? "تعذر إكمال بعض الحقول"
                        : autoTranslate
                          ? "جاهزة — ترجم عند التعديل"
                          : "الترجمة التلقائية متوقفة"}
                </span>
                <button
                  type="button"
                  onClick={onTranslateAll}
                  disabled={translation.status === "syncing"}
                  className="inline-flex items-center gap-1 rounded-md border border-[#dfe4d7] bg-white px-1.5 py-1 text-[8.5px] font-bold text-[#4b6a55] hover:bg-[#f4f8f1] disabled:opacity-50"
                >
                  {translation.status === "syncing" ? <LoaderCircle size={10} className="animate-spin" /> : <RefreshCw size={10} />}
                  ترجمة كل النصوص الآن
                </button>
              </div>

              {translation.status === "syncing" && translation.total > 0 && (
                <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-[#edf0e8]">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${Math.round((translation.completed / translation.total) * 100)}%`, background: design.accent }}
                  />
                </div>
              )}

              <p className="mt-1.5 text-[8.5px] leading-relaxed text-[#9aa096]">
                {translation.status === "error" && translation.error
                  ? translation.error
                  : `تُرسل النصوص إلى خدمة ترجمة آلية مع كشف تلقائي للغة المصدر. تُحدّث الترجمة النصوص المترجمة سابقًا في بقية اللغات، فراجع أي تعديل يدوي سابق فيها. (${languages.length - 1} لغة). راجع الصياغة القانونية قبل الاعتماد، وتعديلاتك اليدوية في أي لغة تُترجم أيضًا للبقية.`}
              </p>
            </div>

            <div
              className="rounded-2xl border px-3 py-2.5 text-[10px] leading-relaxed"
              style={{
                borderColor: "color-mix(in srgb, #3f7a57 26%, transparent)",
                background: "linear-gradient(180deg, #f3f8f0, #fbfcf8)",
                color: "#5f6f63",
              }}
            >
              <p className="flex items-center gap-1.5 text-[11px] font-extrabold" style={{ color: "#3f6b50" }}>
                <FileText size={13} /> بيانات مشتركة بين جميع اللغات
              </p>
              <p className="mt-1 text-[9.5px] leading-relaxed text-[#7e8a7e]">
                اسم المستفيد والجنسية والهوية والبنك والحساب وقيمة المنحة، وكذلك الرقم المرجعي والتاريخ مشتركة بين{" "}
                {languages.length} لغة. عدّلها من العربية أو أي لغة، وستتحدّث تلقائيًا في جميع النماذج فورًا دون إعادة إدخال.
              </p>
              <span className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-white px-1.5 py-0.5 text-[8.5px] font-bold text-[#4c7558] ring-1 ring-[#dbe6d8]">
                <Check size={9} strokeWidth={3} /> المزامنة التلقائية مفعّلة
              </span>
            </div>

            <Section title="هوية المؤسسة" caption="الأسماء العربية والإنجليزية للترويسة" icon={<Building2 size={14} />} defaultOpen>
              <div className="grid grid-cols-2 gap-2">
                <Field label={labels.countryA} value={content.countryAr} onChange={(value) => onContentChange({ countryAr: value })} dir={contentDir} />
                <Field label={labels.countryB} value={content.countryEn} onChange={(value) => onContentChange({ countryEn: value })} dir="ltr" />
              </div>
              <Field label={labels.orgA} value={content.orgAr} onChange={(value) => onContentChange({ orgAr: value })} dir={contentDir} />
              <Field label={labels.orgB} value={content.orgEn} onChange={(value) => onContentChange({ orgEn: value })} dir="ltr" />
              <Field label={labels.officeA} value={content.officeAr} onChange={(value) => onContentChange({ officeAr: value })} dir={contentDir} />
              <Field label={labels.officeB} value={content.officeEn} onChange={(value) => onContentChange({ officeEn: value })} dir="ltr" />
              <Field label={labels.flourish} value={content.calligraphyText} onChange={(value) => onContentChange({ calligraphyText: value })} dir={contentDir} />
            </Section>

            <Section title="بيانات الخطاب" caption="المرجع والتاريخ مشتركان بين كل اللغات" icon={<CalendarDays size={14} />} defaultOpen>
              <div className="grid grid-cols-2 gap-2">
                <Field label="اليوم (مشترك)" value={content.day} onChange={(value) => onContentChange({ day: value })} />
                <Field
                  label="التاريخ (مشترك)"
                  value={content.date}
                  onChange={(value) => {
                    setDateManual(true);
                    onContentChange({ date: value });
                  }}
                  hint="يكفي تغيير اليوم، ويُعاد بناء التاريخ في اللغة الحالية تلقائيًا. اكتب هنا لتخصيص النص يدويًا."
                />
                {dateManual && (
                  <button
                    type="button"
                    onClick={() => {
                      setDateManual(false);
                      onContentChange({ date: "" });
                    }}
                    className="mb-1 flex w-full items-center justify-center gap-1 rounded-lg border border-[#e3ded1] bg-white py-1.5 text-[9.5px] font-semibold text-[#6d776e] hover:bg-[#f8f6f0]"
                  >
                    <RotateCcw size={10} /> إعادة توليد التاريخ تلقائيًا من اليوم
                  </button>
                )}
              </div>
              <Field label="الرقم المرجعي (مشترك)" value={content.refNumber} onChange={(value) => onContentChange({ refNumber: value })} dir="ltr" hint="يتحدّث في جميع النماذج اللغوية." />
              <Field label="عنوان الموضوع" value={content.subject} onChange={(value) => onContentChange({ subject: value })} />
            </Section>

            <Section title="نص الخطاب" caption="المقدمة والإقرار والخاتمة" icon={<AlignRight size={14} />} defaultOpen>
              <div className="grid grid-cols-2 gap-2">
                <Field label="مقدمة المخاطبة" value={content.recipientLabel} onChange={(value) => onContentChange({ recipientLabel: value })} />
                <Field label="صفة التكريم" value={content.recipientHonorific} onChange={(value) => onContentChange({ recipientHonorific: value })} />
              </div>
              <Field label="التحية" value={content.greeting} onChange={(value) => onContentChange({ greeting: value })} />
              <Field
                label="نص المنحة الرئيسي"
                value={content.intro}
                onChange={(value) => onContentChange({ intro: value })}
                textarea
                rows={7}
              />
              <Field
                label="نص تأكيد المؤسسة"
                value={content.confirmation}
                onChange={(value) => onContentChange({ confirmation: value })}
                textarea
                rows={5}
              />
              <Field label="الخاتمة" value={content.closing} onChange={(value) => onContentChange({ closing: value })} textarea rows={3} />
            </Section>

            <Section title="بيانات المستفيد" caption="تُزامَن تلقائيًا مع جميع اللغات" icon={<UserRound size={14} />}>
              <Field label="اسم المستفيد" value={content.beneficiary.name} onChange={(value) => onBeneficiaryChange({ name: value })} />
              <Field label="الجنسية" value={content.beneficiary.nationality} onChange={(value) => onBeneficiaryChange({ nationality: value })} />
              <div className="grid grid-cols-2 gap-2">
                <Field
                  label="رقم الهوية"
                  value={content.beneficiary.idNumber}
                  onChange={(value) => onBeneficiaryChange({ idNumber: value })}
                  inputMode="numeric"
                  dir="ltr"
                />
                <Field label="اسم البنك" value={content.beneficiary.bankName} onChange={(value) => onBeneficiaryChange({ bankName: value })} />
              </div>
              <Field label="رقم الحساب" value={content.beneficiary.accountNumber} onChange={(value) => onBeneficiaryChange({ accountNumber: value })} dir="ltr" />
              <div className="grid grid-cols-2 gap-2">
                <Field
                  label="قيمة المنحة (رقم)"
                  value={content.beneficiary.amount}
                  onChange={(value) => onBeneficiaryChange({ amount: value.replace(/[^\d]/g, "") })}
                  inputMode="numeric"
                  dir="ltr"
                  hint="القيمة الرقمية مشتركة، والمبلغ كتابةً يتحدّث تلقائيًا بالعربية والإنجليزية."
                />
                <Field label="المبلغ كتابةً" value={content.amountWords} onChange={(value) => onContentChange({ amountWords: value })} />
              </div>
            </Section>

            <Section title="التوقيع والتذييل" caption="المناصب والأسماء وبيانات التواصل" icon={<Stamp size={14} />}>
              <Field label="عبارة الرعاية" value={content.underTitle} onChange={(value) => onContentChange({ underTitle: value })} />
              <Field label="اسم صاحب الرعاية" value={content.patronName} onChange={(value) => onContentChange({ patronName: value })} />
              <div className="grid grid-cols-2 gap-2">
                <Field label="صفة التوقيع (يمين)" value={content.chairmanTitle} onChange={(value) => onContentChange({ chairmanTitle: value })} />
                <Field label="صفة التوقيع (يسار)" value={content.secretaryTitle} onChange={(value) => onContentChange({ secretaryTitle: value })} />
              </div>
              <Field label="اسم الموقع (يمين)" value={content.chairmanName} onChange={(value) => onContentChange({ chairmanName: value })} />
              <Field label="اسم الموقع (يسار)" value={content.secretaryName} onChange={(value) => onContentChange({ secretaryName: value })} />
              <Field label="الموقع الإلكتروني" value={content.footerWebsite} onChange={(value) => onContentChange({ footerWebsite: value })} dir="ltr" />
              <Field label="عنوان المؤسسة / التذييل" value={content.footerAddress} onChange={(value) => onContentChange({ footerAddress: value })} />
            </Section>
          </div>
        )}

        {tab === "design" && (
          <div className="space-y-3">
            <Section title="لوحة الألوان" caption="اختر هوية لونية جاهزة أو خصّصها" icon={<Palette size={14} />} defaultOpen>
              <div className="space-y-1.5">
                {THEMES.map((theme) => (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => onDesignChange({ accent: theme.accent, gold: theme.gold, paper: theme.paper, ink: theme.ink })}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-xl border bg-white px-2.5 py-2 text-right transition",
                      isThemeActive(theme)
                        ? "border-[var(--ui-accent)] shadow-[0_0_0_2px_color-mix(in_srgb,var(--ui-accent)_12%,transparent)]"
                        : "border-[#e8e3d7] hover:border-[#d6d0c1]"
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <span className="flex overflow-hidden rounded-md ring-1 ring-black/5">
                        {[theme.accent, theme.gold, theme.paper, theme.ink].map((color) => (
                          <span key={color} className="h-5 w-4" style={{ backgroundColor: color }} />
                        ))}
                      </span>
                      <span className="text-[11px] font-bold text-[#4b5951]">{theme.name}</span>
                    </span>
                    {isThemeActive(theme) && (
                      <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full text-white" style={{ background: theme.accent }}>
                        <Check size={11} strokeWidth={3} />
                      </span>
                    )}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <ColorControl label="اللون الرئيسي" value={design.accent} onChange={(value) => onDesignChange({ accent: value })} />
                <ColorControl label="الذهبي" value={design.gold} onChange={(value) => onDesignChange({ gold: value })} />
                <ColorControl label="لون الورق" value={design.paper} onChange={(value) => onDesignChange({ paper: value })} />
                <ColorControl label="لون النص" value={design.ink} onChange={(value) => onDesignChange({ ink: value })} />
              </div>
              <p className="flex items-start gap-1.5 text-[9.5px] leading-relaxed text-[#969a90]">
                <Sparkles size={11} className="mt-0.5 shrink-0" />
                يتم تطبيق الألوان فورًا على الإطار، الشعار، الأختام، الأشرطة والخطوط.
              </p>
            </Section>

            <Section title="الخط والتنسيق" caption="اختر خط الوثيقة ودرجة النصوص" icon={<Type size={14} />} defaultOpen>
              <div className="grid grid-cols-3 gap-1.5">
                {FONT_OPTIONS.map((font) => (
                  <button
                    key={font.id}
                    type="button"
                    onClick={() => onDesignChange({ fontFamily: font.id })}
                    className={cn(
                      "rounded-xl border px-1 py-2 text-center transition",
                      design.fontFamily === font.id
                        ? "border-[var(--ui-accent)] bg-white shadow-sm"
                        : "border-[#e8e3d7] bg-[#f9f7f1] hover:bg-white"
                    )}
                  >
                    <span className="block text-[17px] leading-tight text-[#3c4d43]" style={{ fontFamily: font.family }}>
                      {font.sample}
                    </span>
                    <span className="mt-1 block text-[9.5px] font-semibold text-[#7d877f]">{font.name}</span>
                  </button>
                ))}
              </div>
              <div className="pt-1">
                <SliderControl
                  label="حجم النصوص والتفاصيل"
                  value={design.contentScale}
                  onChange={(value) => onDesignChange({ contentScale: value })}
                  min={0.8}
                  max={1.3}
                />
              </div>
            </Section>

            <Section title="أحجام العناصر" caption="كبّر أو صغّر كل صورة وتفصيل" icon={<Maximize2 size={14} />} defaultOpen>
              <div className="space-y-3.5 pt-0.5">
                <SliderControl label="حجم الشعار الرئيسي" value={design.logoScale} onChange={(value) => onDesignChange({ logoScale: value })} min={0.5} max={1.6} />
                <SliderControl label="الخط الزخرفي" value={design.calligraphyScale} onChange={(value) => onDesignChange({ calligraphyScale: value })} min={0.5} max={1.6} />
                <SliderControl label="صورة المستفيد" value={design.photoScale} onChange={(value) => onDesignChange({ photoScale: value })} min={0.8} max={1.8} displayValue={`${Math.round(design.photoScale * 100)}%`} />
                <SliderControl label="ختم الصورة" value={design.portraitSealScale} onChange={(value) => onDesignChange({ portraitSealScale: value })} min={0.5} max={1.7} />
                <SliderControl label="أختام التوقيع" value={design.footerStampScale} onChange={(value) => onDesignChange({ footerStampScale: value })} min={0.5} max={1.7} />
              </div>
              <button
                type="button"
                onClick={() =>
                  onDesignChange({
                    logoScale: 1,
                    calligraphyScale: 1,
                    photoScale: 1,
                    portraitSealScale: 1,
                    footerStampScale: 1,
                    contentScale: 1,
                  })
                }
                className="mt-1 flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#e5e0d4] bg-white py-2 text-[10.5px] font-semibold text-[#6e786f] transition hover:bg-[#faf8f2]"
              >
                <RotateCcw size={11.5} />
                إعادة ضبط جميع الأحجام
              </button>
            </Section>

            <Section title="عناصر الوثيقة" caption="تحكم في ظهور كل جزء من التصميم" icon={<Eye size={14} />}>
              <div className="divide-y divide-[#eeeae0]">
                <Toggle label="الخط الزخرفي" checked={design.showCalligraphy} onChange={(value) => onDesignChange({ showCalligraphy: value })} />
                <Toggle label="العلامة المائية" checked={design.showWatermark} onChange={(value) => onDesignChange({ showWatermark: value })} />
                <Toggle label="الإطار الزخرفي" checked={design.showFrame} onChange={(value) => onDesignChange({ showFrame: value })} />
                <Toggle label="صورة المستفيد" checked={design.showPhoto} onChange={(value) => onDesignChange({ showPhoto: value })} />
                <Toggle label="ختم صورة المستفيد" checked={design.showPortraitSeal} onChange={(value) => onDesignChange({ showPortraitSeal: value })} />
                <Toggle label="الأختام السفلية" checked={design.showFooterStamps} onChange={(value) => onDesignChange({ showFooterStamps: value })} />
                <Toggle label="التوقيع والكتابة اليدوية" checked={design.showSignatures} onChange={(value) => onDesignChange({ showSignatures: value })} />
              </div>
              <div className="pt-1">
                <span className="mb-1.5 block text-[11px] font-semibold text-[#6f756f]">نمط الإطار</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: "none", label: "بدون" },
                    { id: "thin", label: "رفيع" },
                    { id: "double", label: "مزدوج" },
                  ].map((frame) => (
                    <button
                      key={frame.id}
                      type="button"
                      onClick={() => onDesignChange({ frameStyle: frame.id as Design["frameStyle"] })}
                      className={cn(
                        "rounded-lg border py-1.5 text-[10.5px] font-semibold transition",
                        design.frameStyle === frame.id
                          ? "border-[var(--ui-accent)] bg-white text-[#3f5248]"
                          : "border-[#e8e3d7] bg-[#faf8f2] text-[#8a9087]"
                      )}
                    >
                      {frame.label}
                    </button>
                  ))}
                </div>
              </div>
            </Section>
          </div>
        )}

        {tab === "assets" && (
          <div className="space-y-3">
            <div
              className="rounded-xl border px-3 py-2.5 text-[10px] leading-relaxed"
              style={{
                borderColor: `color-mix(in srgb, ${design.accent} 20%, transparent)`,
                background: `color-mix(in srgb, ${design.accent} 5%, white)`,
                color: "#67766c",
              }}
            >
              <p className="flex items-center gap-1.5 font-bold" style={{ color: design.accent }}>
                <ImageIcon size={13} /> استبدل أي صورة من جهازك
              </p>
              <p className="mt-1 text-[#858d84]">
                يدعم PNG وJPG وSVG. الصور المخصصة تُحفظ على جهازك فقط. لضبط حجم أي عنصر بعد الرفع، استخدم تبويب «التصميم».
              </p>
            </div>

            <div>
              <div className="mb-1.5 flex items-center gap-1.5 px-1 text-[11px] font-bold text-[#647168]">
                <ScrollText size={13} />
                الشعارات والهوية
              </div>
              <div className="space-y-2">
                <AssetCard
                  title="شعار المؤسسة الرئيسي"
                  caption="الشعار الدائري في منتصف الترويسة"
                  hasCustom={Boolean(assets.headerLogo)}
                  fileName={assetFileName(Boolean(assets.headerLogo))}
                  preview={preview("headerLogo", <BrandEmblem accent={design.accent} gold={design.gold} paper={design.paper} className="h-full w-full" />)}
                  onFile={(file) => onAssetUpload("headerLogo", file)}
                  onReset={() => onAssetReset("headerLogo")}
                />
                <AssetCard
                  title="الخط الزخرفي العلوي"
                  caption="العبارة الخطية الذهبية فوق الشعار"
                  hasCustom={Boolean(assets.calligraphy)}
                  fileName={assetFileName(Boolean(assets.calligraphy))}
                  preview={preview("calligraphy", <BrandCalligraphy text={content.calligraphyText} accent={design.accent} gold={design.gold} className="h-full w-full" />)}
                  onFile={(file) => onAssetUpload("calligraphy", file)}
                  onReset={() => onAssetReset("calligraphy")}
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center gap-1.5 px-1 pt-1 text-[11px] font-bold text-[#647168]">
                <UserRound size={13} />
                صورة المستفيد
              </div>
              <div className="space-y-2">
                <AssetCard
                  title="الصورة الشخصية"
                  caption="تظهر داخل جدول بيانات المستفيد"
                  hasCustom={Boolean(assets.photo)}
                  fileName={assetFileName(Boolean(assets.photo))}
                  preview={
                    assets.photo ? (
                      <img src={assets.photo} alt="" className="h-full w-full rounded-md object-cover" />
                    ) : (
                      <img src="/images/beneficiary-portrait.jpg" alt="" className="h-full w-full rounded-md object-cover" />
                    )
                  }
                  onFile={(file) => onAssetUpload("photo", file)}
                  onReset={() => onAssetReset("photo")}
                />
                <AssetCard
                  title="الختم على الصورة"
                  caption="الختم الأزرق الدائري فوق الصورة"
                  hasCustom={Boolean(assets.portraitSeal)}
                  fileName={assetFileName(Boolean(assets.portraitSeal))}
                  preview={preview("portraitSeal", <RoundSeal className="h-full w-full" center="الختـم المعتمـد" code="AWP" />)}
                  onFile={(file) => onAssetUpload("portraitSeal", file)}
                  onReset={() => onAssetReset("portraitSeal")}
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center gap-1.5 px-1 pt-1 text-[11px] font-bold text-[#647168]">
                <Stamp size={13} />
                الأختام والتوقيع
              </div>
              <div className="space-y-2">
                <AssetCard
                  title="الختم الدائري السفلي"
                  caption="الختم الرسمي للمؤسسة"
                  hasCustom={Boolean(assets.footerRoundSeal)}
                  fileName={assetFileName(Boolean(assets.footerRoundSeal))}
                  preview={preview("footerRoundSeal", <RoundSeal className="h-full w-full" center="الختـم المعتمـد" code="KSA" />)}
                  onFile={(file) => onAssetUpload("footerRoundSeal", file)}
                  onReset={() => onAssetReset("footerRoundSeal")}
                />
                <AssetCard
                  title="الختم المربع"
                  caption="ختم الإدارة المالية المعتمد"
                  hasCustom={Boolean(assets.footerSquareStamp)}
                  fileName={assetFileName(Boolean(assets.footerSquareStamp))}
                  preview={preview("footerSquareStamp", <SquareStamp className="h-full w-full" />)}
                  onFile={(file) => onAssetUpload("footerSquareStamp", file)}
                  onReset={() => onAssetReset("footerSquareStamp")}
                />
                <AssetCard
                  title="الختم البيضاوي"
                  caption="ختم التوقيع الرسمي"
                  hasCustom={Boolean(assets.footerOvalStamp)}
                  fileName={assetFileName(Boolean(assets.footerOvalStamp))}
                  preview={preview("footerOvalStamp", <OvalStamp className="h-full w-full" />)}
                  onFile={(file) => onAssetUpload("footerOvalStamp", file)}
                  onReset={() => onAssetReset("footerOvalStamp")}
                />
                <AssetCard
                  title="صورة التوقيع"
                  caption="توقيع خطي يظهر عند اعتماد الوثيقة"
                  hasCustom={Boolean(assets.signature)}
                  fileName={assetFileName(Boolean(assets.signature))}
                  preview={preview("signature", <SignatureScribble className="h-full w-full" />)}
                  onFile={(file) => onAssetUpload("signature", file)}
                  onReset={() => onAssetReset("signature")}
                />
              </div>
            </div>

            <p className="flex items-start gap-1.5 rounded-xl border border-[#e7e2d5] bg-white px-3 py-2 text-[9.5px] leading-relaxed text-[#989b92]">
              <Info size={11} className="mt-0.5 shrink-0" />
              جميع العناصر أعلاه يمكن استعادتها إلى التصميم الافتراضي في أي وقت دون فقدان بيانات الوثيقة.
            </p>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-[#e4dfd2] bg-[#f9f7f1] px-3 py-2.5">
        <button
          type="button"
          onClick={onResetDocument}
          className="flex h-8 items-center gap-1.5 rounded-lg border border-[#e2ddd1] bg-white px-2.5 text-[10.5px] font-semibold text-[#7b8179] transition hover:border-[#d8b5a8] hover:text-[#9d4f3e]"
        >
          <RotateCcw size={11.5} />
          استعادة النموذج
        </button>
        <span className="flex items-center gap-1 text-[9.5px] text-[#9a9e94]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#65a47a]" />
          حفظ تلقائي على الجهاز
        </span>
      </div>
    </aside>
  );
}
