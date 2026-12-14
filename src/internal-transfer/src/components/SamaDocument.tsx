import type { CSSProperties, ReactNode } from "react";
import {
  amountInArabicWords,
  currencyLabel,
  formatGregorian,
  formatHijri,
  formatNumber,
  totalsFor,
  type CustomBox,
  type DocumentData,
  type OverlayItem,
  type OverlayKey,
  type SectionId,
} from "../data/document";
import { QrMark, SamaSeal } from "./Logos";
import { ArrowSwapIcon, PencilIcon, ShieldIcon } from "./Icons";
import OverlayLayer from "./OverlayLayer";
import CustomBoxLayer from "./CustomBoxLayer";

interface EditableProps {
  editing: boolean;
  section: SectionId;
  onFocus: (section: SectionId) => void;
  children: ReactNode;
  className?: string;
}

function Editable({ editing, section, onFocus, children, className = "" }: EditableProps) {
  const activate = () => {
    if (editing) onFocus(section);
  };
  return (
    <div
      role={editing ? "button" : undefined}
      tabIndex={editing ? 0 : undefined}
      onClick={activate}
      onKeyDown={(event) => {
        if (editing && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          onFocus(section);
        }
      }}
      className={`relative ${editing ? "doc-editable group cursor-pointer" : ""} ${className}`}
      aria-label={editing ? `تعديل قسم ${section}` : undefined}
    >
      {editing && (
        <span className="doc-edit-badge no-print pointer-events-none absolute -top-[7px] left-1 z-20 inline-flex items-center gap-1 rounded-full border border-[#7fb8a5] bg-white px-1.5 py-[2px] text-[8.1px] font-bold text-[#176b54] shadow-sm">
          <PencilIcon className="h-[7px] w-[7px]" />
          تعديل
        </span>
      )}
      {children}
    </div>
  );
}

function SectionHead({
  index,
  title,
  subtitle,
  titleStyle,
}: {
  index: string;
  title: string;
  subtitle: string;
  titleStyle?: CSSProperties;
}) {
  return (
    <div className="mb-2">
      <div className="flex items-end justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-[18px] w-[18px] items-center justify-center rounded-[3px] border border-[#c6d6ce] bg-white font-mono text-[9.3px] font-bold text-[#407363]">
            {index}
          </span>
          <h2
            style={titleStyle}
            className="tx-section text-[13.7px] font-bold leading-[20.9px] tracking-[-0.01em] text-[#123f32]"
          >
            {title}
          </h2>
        </div>
        <span dir="ltr" className="text-[8.4px] font-semibold uppercase tracking-[0.19em] text-[#6d837a]">
          {subtitle}
        </span>
      </div>
      <div className="mt-[5px] h-px bg-gradient-to-l from-[#d8e2dc] via-[#dde5e0] to-transparent" />
    </div>
  );
}

interface SamaDocumentProps {
  data: DocumentData;
  editing: boolean;
  onSectionFocus: (section: SectionId) => void;
  selectedOverlay: OverlayKey | null;
  onSelectOverlay: (key: OverlayKey) => void;
  onOverlayChange: (key: OverlayKey, patch: Partial<OverlayItem>) => void;
  selectedBox: string | null;
  onSelectBox: (id: string) => void;
  onBoxChange: (id: string, patch: Partial<CustomBox>) => void;
}

export default function SamaDocument({
  data,
  editing,
  onSectionFocus,
  selectedOverlay,
  onSelectOverlay,
  onOverlayChange,
  selectedBox,
  onSelectBox,
  onBoxChange,
}: SamaDocumentProps) {
  const totals = totalsFor(data);
  const currency = currencyLabel(data.currency);
  const issueDate = formatGregorian(data.issueDate);
  const valueDate = formatGregorian(data.valueDate);
  const hijriDate = formatHijri(data.issueDate);
  const headerScale = data.logoScales?.header ?? 1;
  const sealPrimary = data.logoOverrides?.header || data.logoOverrides?.seal;
  const tx = data.textStyles;
  const bx = data.boxStyles;
  const customBoxes = data.customBoxes ?? [];

  const styleFromToken = (
    token?: { size?: number; color?: string; weight?: string | number },
    fallbackSize?: number
  ): CSSProperties => ({
    ...(token?.size ?? fallbackSize ? { fontSize: `${token?.size ?? fallbackSize}px` } : {}),
    ...(token?.color ? { color: token.color } : {}),
    ...(token?.weight ? { fontWeight: token.weight } : {}),
  });

  const boxStyleFromToken = (
    box?: { minHeight?: number | string; padding?: number | string }
  ): CSSProperties => ({
    ...(box?.minHeight ? { minHeight: box.minHeight } : {}),
    ...(box?.padding !== undefined ? { padding: box.padding } : {}),
  });

  const textVars = {
    "--fs-bank": `${tx.bankTitle.size}px`,
    "--tc-bank": tx.bankTitle.color,
    "--tw-bank": tx.bankTitle.weight,
    "--fs-doc": `${tx.docTitle.size}px`,
    "--tc-doc": tx.docTitle.color,
    "--tw-doc": tx.docTitle.weight,
    "--fs-section": `${tx.sectionTitle.size}px`,
    "--tc-section": tx.sectionTitle.color,
    "--tw-section": tx.sectionTitle.weight,
    "--fs-body": `${tx.body.size}px`,
    "--tc-body": tx.body.color,
    "--tw-body": tx.body.weight,
    "--fs-table": `${tx.table.size}px`,
    "--tc-table": tx.table.color,
    "--tw-table": tx.table.weight,
    "--fs-label": `${tx.label.size}px`,
    "--tc-label": tx.label.color,
    "--fs-party": `${tx.partyName.size}px`,
    "--tc-party": tx.partyName.color,
    "--tw-party": tx.partyName.weight,
    "--fs-sign": `${tx.signature.size}px`,
    "--tc-sign": tx.signature.color,
    "--fs-amount": `${tx.amount.size}px`,
    "--tc-amount": tx.amount.color,
    "--tw-amount": tx.amount.weight,
    "--fs-badge": `${tx.badge.size}px`,
    "--tc-badge": tx.badge.color,
    "--tw-badge": tx.badge.weight,
    "--fs-meta": `${tx.meta.size}px`,
    "--tc-meta": tx.meta.color,
    "--tw-meta": tx.meta.weight,
  } as CSSProperties;

  const meta = [
    { label: "تاريخ التنفيذ", value: valueDate },
    { label: "الأولوية", value: data.priority },
    { label: "قناة التنفيذ", value: data.channel },
    { label: "مركز التكلفة", value: data.costCenter },
  ];

  return (
    <article
      className="doc-page relative w-[718px] overflow-hidden bg-[#fffdf8] text-[#1a2823]"
      style={{
        ...textVars,
        backgroundImage:
          "radial-gradient(120% 90% at 85% 0%, rgba(12,79,63,0.035), transparent 55%), radial-gradient(90% 70% at 0% 100%, rgba(177,144,85,0.04), transparent 60%)",
      }}
    >
      {/* flowing SAMA top band */}
      <div className="doc-topband pointer-events-none relative h-[11px] w-full overflow-hidden">
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 718 11"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="doc-ribbon-a" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#d6bc85" />
              <stop offset="38%" stopColor="#f0e3c4" />
              <stop offset="70%" stopColor="#c9a865" />
              <stop offset="100%" stopColor="#e8d6ae" />
            </linearGradient>
            <linearGradient id="doc-ribbon-b" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#bfe3d3" stopOpacity="0.18" />
            </linearGradient>
          </defs>
          <path d="M0 7 C 120 1, 250 10, 380 5 S 600 1, 718 6 V11 H0 Z" fill="url(#doc-ribbon-a)" />
          <path d="M0 4 C 150 9, 300 0, 450 5 S 640 10, 718 3 V7 C 600 11, 450 3, 300 8 S 120 4, 0 8 Z" fill="url(#doc-ribbon-b)" opacity="0.7" />
        </svg>
      </div>

      <div className="relative z-10 flex min-h-[1074px] flex-col px-[42px] pb-[18px] pt-[22px]">
        <Editable editing={editing} section="general" onFocus={onSectionFocus}>
          <header className="flex items-start justify-between gap-5">
            <div className="flex min-w-0 items-center gap-2.5">
              <div
                className="flex shrink-0 items-center justify-center"
                style={{ width: 52 * headerScale, height: 52 * headerScale }}
              >
                {sealPrimary ? (
                  <img
                    src={sealPrimary}
                    alt="شعار الجهة"
                    className="h-full w-full rounded-full object-contain"
                  />
                ) : (
                  <SamaSeal size={52 * headerScale} tone="solid" />
                )}
              </div>
              <div className="min-w-0 border-r border-[#d9e2dc] pr-2.5">
                <p className="text-[8.1px] font-semibold tracking-[0.12em] text-[#a08650]">
                  المملكة العربية السعودية
                </p>
                <h1
                  style={styleFromToken(tx.bankTitle, 16.2)}
                  className="tx-bank mt-[1px] text-[16.2px] font-bold leading-[22px] tracking-[-0.02em] text-[#0b3f32]"
                >
                  البنك المركزي السعودي
                </h1>
                <p dir="ltr" className="text-left text-[8.2px] font-semibold uppercase tracking-[0.27em] text-[#7f918a]">
                  Saudi Central Bank
                </p>
                <p className="mt-[2px] text-[9.2px] font-medium text-[#7b8d85]">
                  الإدارة العامة للعمليات المصرفية
                </p>
              </div>
            </div>

            <div className="shrink-0">
              <div
                style={styleFromToken(tx.badge)}
                className="tx-badge flex items-center justify-start gap-1.5"
              >
                <span
                  style={styleFromToken(tx.badge, 8.1)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#b7d6c8] bg-[#edf6f1] px-1.5 py-[2px] text-[8.1px] font-bold text-[#1b6b53]"
                >
                  <span className="h-[3.5px] w-[3.5px] rounded-full bg-[#278666]" />
                  {data.status}
                </span>
                <span
                  style={styleFromToken(tx.badge, 8.2)}
                  className="rounded-full border border-[#e2ddcd] bg-[#faf8f0] px-1.5 py-[2px] text-[8.2px] font-semibold text-[#8a7b56]"
                >
                  {data.classification}
                </span>
              </div>
              <div
                style={styleFromToken(tx.meta)}
                className="tx-meta mt-1.5 w-[196px] overflow-hidden rounded-[4px] border border-[#dbe4de] bg-white/75"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[#e6ece8] bg-[#f5f8f5] px-2 py-[4px]">
                  <span className="text-[8px] font-semibold text-[#7c8f86]">الرقم المرجعي</span>
                  <span
                    dir="ltr"
                    style={styleFromToken(tx.meta, 9.4)}
                    className="doc-number text-[9.4px] font-bold tracking-[0.02em] text-[#144b3b]"
                  >
                    {data.reference}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 px-2 py-[4px]">
                  <div>
                    <p className="text-[8.2px] text-[#5f766c]">ميلادي</p>
                    <p
                      dir="ltr"
                      style={styleFromToken(tx.meta, 8.4)}
                      className="doc-number text-[8.4px] font-semibold text-[#38594d]"
                    >
                      {issueDate}
                    </p>
                  </div>
                  <div className="border-r border-[#e8edea] pr-1.5">
                    <p className="text-[8.2px] text-[#5f766c]">هجري</p>
                    <p
                      dir="ltr"
                      style={styleFromToken(tx.meta, 8.4)}
                      className="doc-number text-[8.4px] font-semibold text-[#38594d]"
                    >
                      {hijriDate}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </header>

          {/* title panel */}
          <div className="relative mt-4 overflow-hidden rounded-[5px] bg-[#0b4f3f] text-white shadow-[0_10px_25px_-20px_rgba(6,52,41,0.9)]">
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-[0.16]"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 82% -20%, #a6d6c2 0, transparent 46%), repeating-linear-gradient(135deg, rgba(255,255,255,0.16) 0 1px, transparent 1px 8px)",
              }}
            />
            <div className="relative flex items-center justify-between gap-3 px-3.5 py-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-white/25 bg-white/10">
                  <ArrowSwapIcon className="h-[17px] w-[17px] text-[#d8eae2]" />
                </span>
                <div>
                  <p className="text-[8px] font-medium tracking-[0.06em] text-[#a9cbbd]">
                    وثيقة مالية داخلية · نموذج ٠٤ / أ
                  </p>
                  <h2
                    style={styleFromToken(tx.docTitle, 19.2)}
                    className="tx-doc mt-[1px] text-[19.2px] font-bold leading-[26.7px] tracking-[-0.02em]"
                  >
                    {data.documentType}
                  </h2>
                  <p dir="ltr" className="text-left text-[8.2px] font-semibold uppercase tracking-[0.24em] text-[#9dc4b4]">
                    Internal Fund Transfer Notice
                  </p>
                </div>
              </div>
              <div className="rounded-[4px] border border-white/15 bg-white/[0.07] px-2.5 py-1.5 text-left backdrop-blur-[1px]">
                <p className="text-[8.2px] font-medium tracking-[0.04em] text-[#a9cbbd]">قيمة التحويل المعتمدة</p>
                <p className="mt-[1px] flex items-baseline justify-end gap-1">
                  <span
                    style={styleFromToken(tx.amount, 20.2)}
                    className="tx-amount doc-number text-[20.2px] font-bold leading-6 tracking-[-0.02em]"
                  >
                    {formatNumber(totals.amount)}
                  </span>
                  <span className="text-[9.3px] font-semibold text-[#cfe5dc]">{currency}</span>
                </p>
              </div>
            </div>
            <div className="relative grid grid-cols-4 border-t border-white/10 bg-[#063d31]/55">
              {meta.map((item, index) => (
                <div
                  key={item.label}
                  className={`px-2.5 py-[5px] ${index !== meta.length - 1 ? "border-l border-white/10" : ""}`}
                >
                  <p className="text-[8.2px] text-[#9dc4b4]">{item.label}</p>
                  <p className="mt-[1px] truncate text-[8.4px] font-semibold text-[#f0f6f2]">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        </Editable>

        <div className="mt-4 flex-1">
          {/* parties */}
          <Editable editing={editing} section="parties" onFocus={onSectionFocus}>
            <SectionHead
              index="01"
              title="أطراف التحويل"
              subtitle="Transfer Parties"
              titleStyle={styleFromToken(tx.sectionTitle, 13.7)}
            />
            <div className="relative grid grid-cols-2 gap-7">
              <div
                className="rounded-[4px] border border-[#dbe5df] bg-white/70 p-2.5"
                style={boxStyleFromToken(bx.parties)}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-[8px] font-bold text-[#1c6a53]">
                    <span className="flex h-[13px] w-[13px] items-center justify-center rounded-full bg-[#e8f2ec]">
                      <svg viewBox="0 0 16 16" className="h-2 w-2" fill="none" aria-hidden="true">
                        <path d="M8 12.5v-9M4.5 7 8 3.5 11.5 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                    من حساب
                  </span>
                  <span className="text-[8.2px] font-medium tracking-[0.04em] text-[#697f76]">المُحوِّل</span>
                </div>
                <p
                  style={styleFromToken(tx.partyName, 12.9)}
                  className="tx-party-name mt-1.5 truncate text-[12.9px] font-bold leading-[19.7px] text-[#183d32]"
                >
                  {data.from.name}
                </p>
                <p className="mt-[1px] truncate text-[9.2px] font-medium text-[#597067]">
                  {data.from.bank} · {data.from.branch}
                </p>
                <div
                  style={styleFromToken(tx.label)}
                  className="tx-label mt-1.5 space-y-[3px] border-t border-dashed border-[#dde6e1] pt-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span style={styleFromToken(tx.label, 8.4)} className="text-[8.4px] font-medium text-[#5d746a]">
                      رقم الحساب
                    </span>
                    <span
                      dir="ltr"
                      style={styleFromToken(tx.label, 9.4)}
                      className="doc-number text-[9.4px] font-semibold text-[#33584b]"
                    >
                      {data.from.account}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span style={styleFromToken(tx.label, 8.4)} className="text-[8.4px] font-medium text-[#5d746a]">
                      IBAN
                    </span>
                    <span
                      dir="ltr"
                      style={styleFromToken(tx.label, 8.9)}
                      className="doc-number text-[8.9px] font-semibold tracking-[0.02em] text-[#33584b]"
                    >
                      {data.from.iban}
                    </span>
                  </div>
                </div>
              </div>

              <div
                className="rounded-[4px] border border-[#dbe5df] bg-white/70 p-2.5"
                style={boxStyleFromToken(bx.parties)}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-[8px] font-bold text-[#1c6a53]">
                    <span className="flex h-[13px] w-[13px] items-center justify-center rounded-full bg-[#e8f2ec]">
                      <svg viewBox="0 0 16 16" className="h-2 w-2" fill="none" aria-hidden="true">
                        <path d="M8 3.5v9M4.5 9 8 12.5 11.5 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                    إلى حساب
                  </span>
                  <span className="text-[8.2px] font-medium tracking-[0.04em] text-[#697f76]">المستفيد</span>
                </div>
                <p
                  style={styleFromToken(tx.partyName, 12.9)}
                  className="tx-party-name mt-1.5 truncate text-[12.9px] font-bold leading-[19.7px] text-[#183d32]"
                >
                  {data.to.name}
                </p>
                <p className="mt-[1px] truncate text-[9.2px] font-medium text-[#597067]">
                  {data.to.bank} · {data.to.branch}
                </p>
                <div
                  style={styleFromToken(tx.label)}
                  className="tx-label mt-1.5 space-y-[3px] border-t border-dashed border-[#dde6e1] pt-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span style={styleFromToken(tx.label, 8.4)} className="text-[8.4px] font-medium text-[#5d746a]">
                      رقم الحساب
                    </span>
                    <span
                      dir="ltr"
                      style={styleFromToken(tx.label, 9.4)}
                      className="doc-number text-[9.4px] font-semibold text-[#33584b]"
                    >
                      {data.to.account}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span style={styleFromToken(tx.label, 8.4)} className="text-[8.4px] font-medium text-[#5d746a]">
                      IBAN
                    </span>
                    <span
                      dir="ltr"
                      style={styleFromToken(tx.label, 8.9)}
                      className="doc-number text-[8.9px] font-semibold tracking-[0.02em] text-[#33584b]"
                    >
                      {data.to.iban}
                    </span>
                  </div>
                </div>
              </div>

              <span className="pointer-events-none absolute left-1/2 top-1/2 z-10 flex h-[26px] w-[26px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#cddcd4] bg-[#fffdf8] text-[#2b7a62] shadow-sm">
                <svg viewBox="0 0 20 20" className="h-[13px] w-[13px]" fill="none" aria-hidden="true">
                  <path d="M16 10H4m0 0 4-4m-4 4 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </div>
          </Editable>

          {/* transactions */}
          <Editable editing={editing} section="transactions" onFocus={onSectionFocus} className="mt-4">
            <SectionHead
              index="02"
              title="تفاصيل الحركات المالية"
              subtitle="Financial Entries"
              titleStyle={styleFromToken(tx.sectionTitle, 13.7)}
            />
            <div
              className="overflow-hidden rounded-[4px] border border-[#d8e3dc]"
              style={boxStyleFromToken(bx.transactions)}
            >
              <table
                style={styleFromToken(tx.table)}
                className="tx-table w-full border-collapse text-right"
              >
                <thead>
                  <tr className="bg-[#0b4f3f] text-[9.1px] font-semibold text-[#e9f3ee]">
                    <th className="w-[22px] px-1.5 py-[5px] text-center font-semibold">#</th>
                    <th className="px-2 py-[5px] font-semibold">البيان</th>
                    <th className="w-[92px] px-2 py-[5px] font-semibold">رقم الحساب</th>
                    <th className="w-[74px] px-2 py-[5px] text-left font-semibold">مدين</th>
                    <th className="w-[74px] px-2 py-[5px] text-left font-semibold">دائن</th>
                  </tr>
                </thead>
                <tbody>
                  {data.transactionRows.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-2 py-4 text-center text-[9.3px] text-[#5d746a]">
                        لا توجد حركات مالية مسجلة على هذا الإشعار.
                      </td>
                    </tr>
                  ) : (
                    data.transactionRows.map((row, index) => (
                      <tr key={row.id} className={index % 2 === 0 ? "bg-white/80" : "bg-[#f7faf7]"}>
                        <td className="doc-number px-1.5 py-[5px] text-center text-[8.6px] text-[#647a71]">
                          {String(index + 1).padStart(2, "0")}
                        </td>
                        <td
                          style={styleFromToken(tx.table, 9.8)}
                          className="px-2 py-[5px] text-[9.8px] font-semibold text-[#2c4c40]"
                        >
                          {row.description}
                        </td>
                        <td
                          dir="ltr"
                          style={styleFromToken(tx.table, 9)}
                          className="doc-number px-2 py-[5px] text-left text-[9px] text-[#63776e]"
                        >
                          {row.account}
                        </td>
                        <td
                          dir="ltr"
                          style={styleFromToken(tx.table, 9.8)}
                          className="doc-number px-2 py-[5px] text-left text-[9.8px] font-semibold text-[#2c4c40]"
                        >
                          {formatNumber(row.debit)}
                        </td>
                        <td
                          dir="ltr"
                          style={styleFromToken(tx.table, 9.8)}
                          className="doc-number px-2 py-[5px] text-left text-[9.8px] font-semibold text-[#7b8a83]"
                        >
                          {row.credit ? formatNumber(row.credit) : "—"}
                        </td>
                      </tr>
                    ))
                  )}
                  <tr className="border-t border-[#cfded6] bg-[#eef4f0]">
                    <td colSpan={3} className="px-2 py-[5px] text-[8.6px] font-bold text-[#245043]">
                      إجمالي الحركات المالية
                      <span className="mr-1.5 font-normal text-[8.2px] text-[#597067]">
                        ({totals.count} {totals.count === 1 ? "حركة" : "حركات"})
                      </span>
                    </td>
                    <td dir="ltr" className="doc-number px-2 py-[5px] text-left text-[9.6px] font-bold text-[#0d4d3c]">
                      {formatNumber(totals.debit)}
                    </td>
                    <td dir="ltr" className="doc-number px-2 py-[5px] text-left text-[9.6px] font-bold text-[#63776e]">
                      {totals.credit ? formatNumber(totals.credit) : "—"}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Editable>

          {/* fees + summary */}
          <Editable editing={editing} section="fees" onFocus={onSectionFocus} className="mt-4">
            <SectionHead
              index="03"
              title="العمولات وملخص التنفيذ"
              subtitle="Fees & Settlement Summary"
              titleStyle={styleFromToken(tx.sectionTitle, 13.7)}
            />
            <div className="grid grid-cols-[1.35fr_.9fr] gap-2.5">
              <div
                className="overflow-hidden rounded-[4px] border border-[#d8e3dc]"
                style={boxStyleFromToken(bx.fees)}
              >
                <table
                  style={styleFromToken(tx.table)}
                  className="tx-table w-full border-collapse text-right"
                >
                  <thead>
                    <tr className="bg-[#f1f6f3] text-[8.6px] font-semibold text-[#5f776e]">
                      <th className="px-2 py-[5px] font-semibold">بيان العمولة</th>
                      <th className="w-[76px] px-1.5 py-[5px] font-semibold">الأساس</th>
                      <th className="w-[38px] px-1 py-[5px] text-center font-semibold">النسبة</th>
                      <th className="w-[60px] px-2 py-[5px] text-left font-semibold">المبلغ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.feeRows.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-2 py-3 text-center text-[8.6px] text-[#5d746a]">
                          لا توجد عمولات على هذه العملية.
                        </td>
                      </tr>
                    ) : (
                      data.feeRows.map((row, index) => (
                        <tr key={row.id} className={`border-t border-[#e5ece8] ${index % 2 ? "bg-[#fbfcfb]" : "bg-white/70"}`}>
                          <td
                            style={styleFromToken(tx.table, 9.3)}
                            className="px-2 py-[4.5px] text-[9.3px] font-semibold text-[#2c4c40]"
                          >
                            {row.label}
                          </td>
                          <td
                            style={styleFromToken(tx.table, 8.4)}
                            className="truncate px-1.5 py-[4.5px] text-[8.4px] text-[#597067]"
                          >
                            {row.basis}
                          </td>
                          <td
                            dir="ltr"
                            style={styleFromToken(tx.table, 8.4)}
                            className="doc-number px-1 py-[4.5px] text-center text-[8.4px] text-[#63776e]"
                          >
                            {row.rate ? `${row.rate}%` : "—"}
                          </td>
                          <td
                            dir="ltr"
                            style={styleFromToken(tx.table, 9.3)}
                            className="doc-number px-2 py-[4.5px] text-left text-[9.3px] font-semibold text-[#2c4c40]"
                          >
                            {formatNumber(row.amount)}
                          </td>
                        </tr>
                      ))
                    )}
                    <tr className="border-t border-[#cfded6] bg-[#eef4f0]">
                      <td colSpan={3} className="px-2 py-[5px] text-[9.2px] font-bold text-[#245043]">
                        إجمالي العمولات والرسوم
                      </td>
                      <td dir="ltr" className="doc-number px-2 py-[5px] text-left text-[9.8px] font-bold text-[#0d4d3c]">
                        {formatNumber(totals.fees)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div
                className="relative flex flex-col overflow-hidden rounded-[4px] bg-[#0b4f3f] p-2.5 text-white"
                style={boxStyleFromToken(bx.summary)}
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-0 opacity-20"
                  style={{
                    backgroundImage: "radial-gradient(circle at 90% 10%, #9ed4bf 0, transparent 55%)",
                  }}
                />
                <div className="relative flex flex-1 flex-col">
                  <p className="text-[9px] font-semibold text-[#a9cbbd]">ملخص التحويل</p>
                  <div className="mt-1.5 space-y-[4px] text-[9.2px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#c8e0d6]">المبلغ المحول</span>
                      <span dir="ltr" className="doc-number font-semibold">{formatNumber(totals.amount)}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#c8e0d6]">العمولات والرسوم</span>
                      <span dir="ltr" className="doc-number font-semibold">{formatNumber(totals.fees)}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#c8e0d6]">عدد الحركات</span>
                      <span dir="ltr" className="doc-number font-semibold">{totals.count}</span>
                    </div>
                  </div>
                  <div className="mt-auto border-t border-white/20 pt-1.5">
                    <div className="flex items-end justify-between gap-2">
                      <span className="text-[8.4px] font-semibold text-[#d8ebe2]">إجمالي المستحق</span>
                      <span className="flex items-baseline gap-1">
                        <span
                          dir="ltr"
                          style={styleFromToken(tx.amount, 14.2)}
                          className="doc-number text-[14.2px] font-bold leading-4"
                        >
                          {formatNumber(totals.total)}
                        </span>
                        <span className="text-[8.2px] text-[#c8e0d6]">{currency}</span>
                      </span>
                    </div>
                  </div>
                  <div className="mt-1.5 flex items-center gap-1 rounded-[3px] bg-white/10 px-1.5 py-[3px]">
                    <ShieldIcon className="h-[9px] w-[9px] text-[#a9d9c7]" />
                    <span className="text-[8.2px] font-medium text-[#c8e0d6]">تم التحقق من الأرصدة آليًا</span>
                  </div>
                </div>
              </div>
            </div>
          </Editable>

          <div className="mt-2.5 flex items-start gap-2 rounded-[4px] border border-[#e5e0ce] bg-[#fbf8ef] px-2.5 py-1.5">
            <span className="mt-[1px] flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-full border border-[#d9cdab] bg-white text-[#9a8049]">
              <svg viewBox="0 0 12 12" className="h-[7px] w-[7px]" fill="none" aria-hidden="true">
                <path
                  d="M5.4 3.2H2.9v3h1.7c0 1.1-.6 1.8-1.7 2.2M9.9 3.2H7.4v3h1.7c0 1.1-.6 1.8-1.7 2.2"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <div className="min-w-0">
              <p className="text-[8.2px] font-bold tracking-[0.05em] text-[#99804a]">المبلغ كتابةً</p>
              <p className="mt-[1px] text-[10.8px] font-semibold leading-[16.2px] text-[#4a4433]">
                {amountInArabicWords(totals.amount, data.currency)}
              </p>
            </div>
          </div>

          <Editable editing={editing} section="notes" onFocus={onSectionFocus} className="mt-3.5">
            <SectionHead
              index="04"
              title="ملاحظات وتعليمات التنفيذ"
              subtitle="Execution Notes"
              titleStyle={styleFromToken(tx.sectionTitle, 13.7)}
            />
            <div
              className="rounded-[4px] border border-[#dbe5df] bg-white/65 p-2.5"
              style={boxStyleFromToken(bx.notes)}
            >
              <div className="mb-1 flex flex-wrap items-center gap-1.5">
                <span className="rounded-[2px] border border-[#dbe5df] bg-[#f4f8f5] px-1.5 py-[1px] text-[8px] font-semibold text-[#547065]">
                  الغرض: {data.purpose}
                </span>
                <span className="rounded-[2px] border border-[#dbe5df] bg-[#f4f8f5] px-1.5 py-[1px] text-[8px] font-semibold text-[#547065]">
                  مركز التكلفة: {data.costCenter}
                </span>
              </div>
              <p
                style={styleFromToken(tx.body, 9.8)}
                className="tx-body text-[9.8px] leading-[15.7px] text-[#5f7069]"
              >
                {data.note}
              </p>
            </div>
          </Editable>
        </div>

        <Editable editing={editing} section="signatures" onFocus={onSectionFocus} className="mt-3.5">
          <SectionHead
            index="05"
            title="الاعتماد والتوقيعات"
            subtitle="Authorization & Signatures"
            titleStyle={styleFromToken(tx.sectionTitle, 13.7)}
          />
          <div
            style={{ ...styleFromToken(tx.signature), ...boxStyleFromToken(bx.signatures) }}
            className="tx-sign grid grid-cols-3 gap-6"
          >
            {[
              { label: "أُعدّ بواسطة", name: data.preparedBy, title: data.preparedTitle },
              { label: "روجع بواسطة", name: data.reviewedBy, title: data.reviewedTitle },
              { label: "اعتماد نهائي", name: data.authorizedBy, title: data.authorizedTitle },
            ].map((signer) => (
              <div key={signer.label} className="min-w-0">
                <p className="text-[9.2px] font-semibold text-[#667c72]">{signer.label}</p>
                <div className="mt-0.5 h-[26px]" />
                <div className="h-px bg-[#b9cbc2]" />
                <p
                  style={styleFromToken(tx.signature, 11)}
                  className="mt-[3px] truncate text-[11px] font-bold text-[#24473b]"
                >
                  {signer.name}
                </p>
                <p className="mt-[1px] truncate text-[9.4px] text-[#667c72]">{signer.title}</p>
                <p dir="ltr" className="mt-[2px] text-right text-[8.4px] text-[#7d9188]">
                  {issueDate}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-3 rounded-[4px] border border-[#d9e4dd] bg-white/60 px-2.5 py-1.5">
            <div className="flex min-w-0 items-center gap-2">
              <span className="shrink-0 overflow-hidden rounded-[2px] border border-[#dbe4de]">
                <QrMark value={`${data.reference}|${data.verificationCode}`} size={30} />
              </span>
              <div className="min-w-0">
                <p className="text-[8.4px] font-bold text-[#517066]">وثيقة معتمدة إلكترونيًا</p>
                <p className="mt-[1px] flex items-center gap-1 text-[8.2px] text-[#7b8f85]">
                  رمز التحقق:
                  <span dir="ltr" className="doc-number whitespace-nowrap font-bold text-[#3d6155]">
                    {data.verificationCode}
                  </span>
                </p>
              </div>
            </div>
            <div className="shrink-0 text-left">
              <p className="text-[8px] text-[#627a70]">تاريخ التنفيذ</p>
              <p dir="ltr" className="doc-number text-[9.2px] font-bold text-[#3d6155]">{valueDate}</p>
            </div>
          </div>
        </Editable>

        <footer className="mt-auto border-t border-[#dbe4de] pt-2">
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-start gap-1.5">
              <ShieldIcon className="mt-[1px] h-[13px] w-[13px] shrink-0 text-[#2a7a63]" />
              <div className="min-w-0">
                <p className="text-[8.5px] font-bold text-[#3d6155]">
                  وثيقة صادرة إلكترونيًا · {data.classification}
                </p>
                <p
                  style={styleFromToken(tx.body, 8.2)}
                  className="tx-body mt-[1px] text-[8.2px] leading-[11.6px] text-[#627a70]"
                >
                  {data.footerNote}
                </p>
              </div>
            </div>
            <div className="shrink-0 text-left">
              <div className="flex items-center justify-end gap-2">
                <span dir="ltr" className="doc-number text-[8.2px] font-semibold text-[#6f8279]">{data.reference}</span>
                <span className="h-2 w-px bg-[#d4dfd9]" />
                <span dir="ltr" className="text-[8.2px] font-semibold text-[#7b8d85]">PAGE 01 / 01</span>
              </div>
              <p className="mt-[2px] text-right text-[8.2px] text-[#788d84]">
                نموذج رقم SAMA-OPS-FT-04 · الإصدار 3.1
              </p>
              <div className="mt-1 flex items-center justify-end gap-1">
                <span aria-hidden="true" className="h-[1px] w-8 bg-[#c9b489]" />
                <span className="text-[8.2px] font-semibold tracking-[0.18em] text-[#a08650]">SAMA</span>
              </div>
            </div>
          </div>
        </footer>
      </div>

      <CustomBoxLayer
        boxes={customBoxes}
        editing={editing}
        selectedId={selectedBox}
        onSelect={onSelectBox}
        onChange={onBoxChange}
      />

      <OverlayLayer
        data={data}
        items={data.overlays}
        editing={editing}
        selected={selectedOverlay}
        onSelect={onSelectOverlay}
        onChange={onOverlayChange}
      />

      {/* bottom accent */}
      <div className="pointer-events-none relative z-10 flex h-[3px] w-full">
        <div className="h-full flex-1 bg-[#dce8e1]" />
        <div className="h-full w-[16%] bg-[#b99a5d]" />
        <div className="h-full w-[38%] bg-[#0b4f3f]" />
      </div>
    </article>
  );
}
