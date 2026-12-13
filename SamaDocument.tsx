import type { CSSProperties, ReactNode } from "react";
import {
  logoBaseSize,
  MAX_LOGO_SCALE,
  MIN_LOGO_SCALE,
  type DocumentData,
  type DocumentRow,
  type LogoSlot,
  type SectionId,
} from "../data/document";
import {
  NationalEmblem,
  PhoneGlyph,
  SamaSeal,
  SamaWordmark,
  SignatureMark,
  WarningGlyph,
} from "./Logos";

type DocumentProps = {
  data: DocumentData;
  editing?: boolean;
  onSectionFocus?: (section: SectionId) => void;
};

/** Inline size for a replaced logo, honouring its per-logo scale. */
function logoSized(
  data: DocumentData,
  slot: LogoSlot,
  extra: CSSProperties = {}
): CSSProperties {
  const base = logoBaseSize[slot];
  const raw = data.logoScales[slot] ?? 1;
  const scale = Math.min(MAX_LOGO_SCALE, Math.max(MIN_LOGO_SCALE, raw));
  return {
    width: Math.round(base.width * scale),
    height: Math.round(base.height * scale),
    ...extra,
  };
}

type SectionBoxProps = {
  id: SectionId;
  editing: boolean;
  onSectionFocus?: (section: SectionId) => void;
  className?: string;
  label: string;
  children: ReactNode;
};

function SectionBox({
  id,
  editing,
  onSectionFocus,
  className = "",
  label,
  children,
}: SectionBoxProps) {
  return (
    <div
      data-edit-section={id}
      onClick={editing ? () => onSectionFocus?.(id) : undefined}
      className={`relative ${className} ${
        editing ? "edit-hotspot cursor-pointer" : ""
      }`}
      title={editing ? `تعديل ${label}` : undefined}
      aria-label={editing ? `قسم قابل للتعديل: ${label}` : undefined}
    >
      {editing && (
        <span
          aria-hidden="true"
          className="edit-badge pointer-events-none absolute -left-[11px] top-1 z-20 inline-flex h-[16px] w-[16px] items-center justify-center rounded-full bg-[#0b4f3f]/90 text-white shadow-sm ring-2 ring-white"
          title={`تعديل ${label}`}
        >
          <svg viewBox="0 0 16 16" className="h-[8px] w-[8px]" fill="none">
            <path
              d="m10.8 2.6 2.6 2.6-7.8 7.8-3.4.8.8-3.4 7.8-7.8Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      )}
      {children}
    </div>
  );
}

function SectionHeading({ children }: { children: ReactNode }) {
  return (
    <div className="flex">
      <div className="inline-flex items-center rounded-t-[4px] bg-[#0d5b49] px-3.5 py-[3px] text-[13.8px] font-bold leading-[1.45] text-white shadow-[0_1px_0_rgba(255,255,255,0.35)_inset]">
        {children}
      </div>
    </div>
  );
}

function DataTable({ rows }: { rows: DocumentRow[] }) {
  return (
    <div className="overflow-hidden rounded-b-[3px] rounded-tl-[3px] border border-[#c3d3cd] bg-white">
      {rows.map((row, index) => (
        <div
          key={row.id}
          className={`grid min-h-[27px] grid-cols-[45%_1fr] ${
            index !== rows.length - 1 ? "border-b border-[#dbe5e0]" : ""
          }`}
        >
          <div className="flex items-center gap-1 border-l border-[#dbe5e0] bg-[#f3f7f5] px-2.5 text-[12.8px] font-medium leading-[1.4] text-[#2d7a91]">
            <span className="whitespace-nowrap">{row.label}</span>
            <span className="mr-auto text-[#84928d]">:</span>
          </div>
          <div
            className={`flex min-w-0 items-center px-3 text-[13.3px] leading-[1.5] ${
              row.emphasis ? "font-semibold text-[#0a5a72]" : "font-medium text-[#0e6b85]"
            }`}
          >
            {row.ltr ? (
              <span dir="ltr" className="doc-number whitespace-nowrap text-left">
                {row.value}
              </span>
            ) : (
              <span className="whitespace-pre-line text-right">{row.value}</span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function TopOrnament() {
  return (
    <svg
      className="pointer-events-none absolute inset-x-0 top-0 h-[176px] w-full"
      viewBox="0 0 718 176"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="top-green" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#06382d" />
          <stop offset="55%" stopColor="#0b4e3f" />
          <stop offset="100%" stopColor="#126b55" />
        </linearGradient>
        <linearGradient id="top-mint" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4aa98d" />
          <stop offset="100%" stopColor="#c9e8dd" />
        </linearGradient>
        <linearGradient id="top-fade" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0%" stopColor="#7fc9b2" stopOpacity="0.75" />
          <stop offset="55%" stopColor="#8ccdb9" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#a5d9c8" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="top-hair" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0%" stopColor="#0b4f3f" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#2f7f68" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#94c3b2" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="top-wash" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e8f4ef" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#f7fbf9" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* fine full-width wash that ties the corner artwork to the page */}
      <path d="M0 0h718v58c-214 0-436-10-718-26Z" fill="url(#top-wash)" />

      {/* layered green corner, now sweeping across the whole header */}
      <path
        d="M718 0H346c104 20 214 62 288 124 28 23 49 43 63 52h21V0Z"
        fill="url(#top-mint)"
        opacity="0.26"
      />
      <path
        d="M718 0H410c93 23 189 63 251 114 27 22 46 40 57 62h0V0Z"
        fill="url(#top-green)"
      />
      <path
        d="M718 0H436c88 24 175 62 233 109 25 20 41 36 49 55"
        fill="none"
        stroke="#cfeade"
        strokeWidth="1.6"
        opacity="0.5"
      />

      {/* engraved hairlines cross the full document width */}
      <path
        d="M718 0H196c182 16 350 62 450 126 16 11 29 21 40 31"
        fill="none"
        stroke="url(#top-fade)"
        strokeWidth="1.4"
      />
      <path
        d="M718 12H392c122 22 234 64 314 122"
        fill="none"
        stroke="#ffffff"
        strokeWidth="1"
        opacity="0.16"
      />
      <path
        d="M718 0H300c186 24 344 78 418 148"
        fill="none"
        stroke="#9fd4c2"
        strokeWidth="0.9"
        strokeDasharray="1 7"
        strokeLinecap="round"
        opacity="0.5"
      />

      {/* refined top rule */}
      <rect x="0" y="0" width="718" height="2.6" fill="url(#top-hair)" />

      {/* small sigil where the hairlines dissolve */}
      <g fill="#2f8068" opacity="0.45">
        <path d="m158 20 4.6-3.4 4.6 3.4-4.6 3.4-4.6-3.4Z" />
        <circle cx="175" cy="22" r="1.3" />
        <circle cx="184" cy="25" r="0.9" />
      </g>
    </svg>
  );
}

function BottomOrnament() {
  return (
    <svg
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[124px] w-full"
      viewBox="0 0 718 124"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="bottom-green" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#06382d" />
          <stop offset="55%" stopColor="#0b4f3f" />
          <stop offset="100%" stopColor="#14705a" />
        </linearGradient>
        <linearGradient id="bottom-mint" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#d6efe6" />
          <stop offset="55%" stopColor="#a5d8c6" />
          <stop offset="100%" stopColor="#5dab93" />
        </linearGradient>
        <linearGradient id="bottom-fade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#79c3ac" stopOpacity="0.6" />
          <stop offset="60%" stopColor="#8ecbb9" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#a8d9c9" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="bottom-bar" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#06382d" />
          <stop offset="62%" stopColor="#0b4f3f" />
          <stop offset="100%" stopColor="#1a7a62" />
        </linearGradient>
        <linearGradient id="bottom-wash" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#eaf5f0" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#f9fdfb" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* fine wash rising from the foot of the page */}
      <path d="M0 124h718V84c-236 22-474 26-718 20Z" fill="url(#bottom-wash)" />

      {/* pale ribbons that travel under the signatures and across the page */}
      <path
        d="M0 124V66c126 8 264 24 380 48 118 24 234 26 338 10v0H0Z"
        fill="url(#bottom-mint)"
        opacity="0.42"
      />
      <path
        d="M0 124V84c134 4 276 18 398 40 100 18 214 16 320 0v0H0Z"
        fill="url(#bottom-mint)"
        opacity="0.5"
      />

      {/* engraved hairlines running the full width */}
      <path
        d="M0 124V56c160 6 322 26 456 54 86 18 174 16 262 0"
        fill="none"
        stroke="url(#bottom-fade)"
        strokeWidth="1.3"
      />
      <path
        d="M0 124V76c148 0 292 16 420 42 98 20 200 14 298-2"
        fill="none"
        stroke="#ffffff"
        strokeWidth="1"
        opacity="0.28"
      />
      <path
        d="M0 124V96c164 0 330 12 474 24 82 7 164 4 244-4"
        fill="none"
        stroke="#6fb9a1"
        strokeWidth="0.9"
        strokeDasharray="1 7"
        strokeLinecap="round"
        opacity="0.45"
      />

      {/* graceful dark chine at the very bottom, echoing the top wedge */}
      <path d="M0 124V112c150 0 322 4 470 8 94 3 172 3 248 3Z" fill="url(#bottom-bar)" />
      <path
        d="M0 112c150 0 322 4 470 8 94 3 172 3 248 3"
        fill="none"
        stroke="#8fd0bb"
        strokeWidth="1.1"
        opacity="0.5"
      />
      <path d="M0 121h718" stroke="#ffffff" strokeWidth="1" opacity="0.12" />

      {/* delicate closing sigil on the right */}
      <g fill="#2f8068" opacity="0.45">
        <circle cx="654" cy="86" r="1.2" />
        <circle cx="666" cy="91" r="0.9" />
        <path d="m678 92 3.6-2.6 3.6 2.6-3.6 2.6-3.6-2.6Z" />
      </g>
    </svg>
  );
}

function Footer({
  data,
  editing,
  onSectionFocus,
}: {
  data: DocumentData;
  editing: boolean;
  onSectionFocus?: (section: SectionId) => void;
}) {
  return (
    <footer className="relative z-10 px-7 pb-[48px]">
      <div className="mb-[7px] flex items-center gap-2" aria-hidden="true">
        <span className="h-px flex-1 bg-gradient-to-l from-[#b7d6ca] via-[#dbeae4] to-transparent" />
        <span className="h-[13px] w-px bg-[#b7d6ca]" />
        <span className="h-[4px] w-[4px] rotate-45 border border-[#6ba18f]" />
        <span className="h-[13px] w-px bg-[#b7d6ca]" />
        <span className="h-px flex-1 bg-gradient-to-r from-[#b7d6ca] via-[#dbeae4] to-transparent" />
      </div>
      <SectionBox
        id="footer"
        label="بيانات التواصل والتوقيعات"
        editing={editing}
        onSectionFocus={onSectionFocus}
        className="rounded-[5px] px-1"
      >
        <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-3 pb-0">
          {/* Institutional stamp block — right */}
          <div className="justify-self-start">
            <div className="w-[178px] rounded-[1px] border border-[#7ea495] bg-white/95 px-3 pb-2 pt-2 text-center">
              <div className="border-y border-[#b2cbc1] py-[3px] text-[12.2px] font-bold leading-[1.5] text-[#0b5d73]">
                {data.stampLine1}
              </div>
              <div className="flex items-center justify-center gap-2 py-[3px]">
                <span className="h-px w-6 bg-[#a7c4b8]" />
                <span className="font-serif text-[13px] font-semibold tracking-[0.09em] text-[#2d7a91]">
                  SAMA
                </span>
                <span className="h-px w-6 bg-[#a7c4b8]" />
              </div>
              <div className="text-[12.2px] font-bold leading-[1.5] text-[#0b5d73]">
                {data.stampLine2}
              </div>
            </div>
            <p className="mt-[5px] text-center text-[9.2px] font-semibold text-[#3f8499]">
              {data.stampCaption}
            </p>
          </div>

          {/* Central SAMA seal — replaceable from the editor */}
          <div className="flex min-w-[96px] flex-col items-center justify-self-center self-center">
            {data.logoOverrides.footerSeal ? (
              <img
                src={data.logoOverrides.footerSeal}
                alt="الختم الرسمي المركزي"
                className="object-contain"
                style={logoSized(data, "footerSeal")}
              />
            ) : (
              <SamaSeal
                size={Math.round(94 * (data.logoScales.footerSeal ?? 1))}
                tone="outline"
              />
            )}
          </div>

          {/* Contact and authorized signature — left */}
          <div className="w-[252px] justify-self-end">
            <div className="flex items-start">
              <div className="min-w-0 pl-1 text-right">
                <p className="text-[10.8px] font-bold leading-[1.55] text-[#0b5d73]">
                  {data.contactTitle}
                </p>
                <p
                  dir="ltr"
                  className="doc-number mt-[1px] text-right text-[14px] font-bold leading-[1.25] tracking-[0.03em] text-[#0b5d73]"
                >
                  {data.phone}
                </p>
                <p className="text-[8.6px] font-medium leading-[1.65] text-[#3f8499]">
                  {data.availability}
                </p>
                <p className="mt-[2px] text-[9.4px] font-semibold leading-[1.55] text-[#0e6b85]">
                  {data.contactLine1}
                </p>
                <p className="text-[9.4px] font-semibold leading-[1.55] text-[#0e6b85]">
                  {data.contactLine2}
                </p>
              </div>
              <div className="mt-[2px] flex h-[27px] w-[27px] shrink-0 items-center justify-center rounded-full bg-[#0b5c49] shadow-[0_2px_4px_rgba(11,79,63,0.18)]">
                <PhoneGlyph className="h-[13px] w-[13px] text-white" />
              </div>
            </div>

            {data.logoOverrides.signature ? (
              <img
                src={data.logoOverrides.signature}
                alt="التوقيع المعتمد"
                className="mt-[2px] max-w-none object-contain object-right"
                style={logoSized(data, "signature")}
              />
            ) : (
              <SignatureMark
                className="mt-[2px] max-w-none"
                style={logoSized(data, "signature")}
              />
            )}
            <p className="text-[8.8px] font-medium text-[#3f8499]">
              {data.signatureCaption}
            </p>
          </div>
        </div>
      </SectionBox>
    </footer>
  );
}

export default function SamaDocument({
  data,
  editing = false,
  onSectionFocus,
}: DocumentProps) {
  return (
    <article
      dir="rtl"
      aria-label="إشعار بتحويل مبلغ مساعدة مالية وتفاصيل الرسوم المستحقة"
      className={`sama-document relative min-h-[1078px] w-[718px] overflow-hidden bg-white text-[#24362f] ${
        editing ? "is-editing" : ""
      }`}
    >
      <TopOrnament />
      <BottomOrnament />

      {/* Faint institutional watermark behind the signature area */}
      <div className="pointer-events-none absolute bottom-[86px] right-[168px] opacity-[0.025]">
        <SamaSeal size={290} tone="muted" />
      </div>

      <div className="relative z-10 flex min-h-[1078px] flex-col">
        {/* Letterhead */}
        <header className="px-7 pt-[17px]">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <div className="pt-[9px]">
                {data.logoOverrides.emblem ? (
                  <img
                    src={data.logoOverrides.emblem}
                    alt="الشعار الوطني"
                    className="object-contain"
                    style={logoSized(data, "emblem")}
                  />
                ) : (
                  <NationalEmblem color="#f4fcf8" />
                )}
              </div>
            </div>

            <div className="flex items-start gap-[12px]">
              {data.logoOverrides.headerSeal ? (
                <img
                  src={data.logoOverrides.headerSeal}
                  alt="شعار البنك المركزي السعودي"
                  className="mt-[1px] object-contain"
                  style={logoSized(data, "headerSeal")}
                />
              ) : (
                <SamaSeal
                  size={Math.round(66 * (data.logoScales.headerSeal ?? 1))}
                  tone="outline"
                  className="mt-[1px]"
                />
              )}
              {data.logoOverrides.wordmark ? (
                <img
                  src={data.logoOverrides.wordmark}
                  alt="البنك المركزي السعودي"
                  className="mt-[9px] object-contain object-right"
                  style={logoSized(data, "wordmark")}
                />
              ) : (
                <SamaWordmark className="mt-[9px]" />
              )}
            </div>
          </div>

          <SectionBox
            id="header"
            label="بيانات الترويسة"
            editing={editing}
            onSectionFocus={onSectionFocus}
            className="mt-[8px] rounded-[4px]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="mr-0.5 w-[286px] text-right text-[13px] font-semibold leading-[1.75] text-[#0e6b85]">
                <p className="whitespace-pre-line">
                  التاريخ: <span className="font-medium">{data.date}</span>
                </p>
                <p>
                  الرقم المرجعي:{" "}
                  <span
                    dir="ltr"
                    className="doc-number inline-block whitespace-nowrap text-[12.6px] font-medium tracking-[0.01em]"
                  >
                    {data.reference}
                  </span>
                </p>
              </div>

              <div className="ml-0.5 text-right text-[13px] font-medium leading-[1.75] text-[#0e6b85]">
                <p className="whitespace-pre-line">{data.department}</p>
                <p className="whitespace-pre-line text-[12.4px] text-[#3f8499]">{data.city}</p>
              </div>
            </div>
          </SectionBox>

          {/* engraved rule linking the letterhead to the body */}
          <div className="mt-[10px] flex items-center gap-2" aria-hidden="true">
            <span className="h-px flex-1 bg-gradient-to-l from-[#9dc9b9] via-[#c7ded5] to-transparent" />
            <span className="h-[5px] w-[5px] rotate-45 border border-[#5c9783] bg-[#eef6f2]" />
            <span className="h-px flex-1 bg-gradient-to-r from-[#9dc9b9] via-[#c7ded5] to-transparent" />
          </div>
        </header>

        <main className="px-7">
          {/* Addressee and subject */}
          <SectionBox
            id="addressee"
            label="المرسل إليه والموضوع"
            editing={editing}
            onSectionFocus={onSectionFocus}
            className="mt-[6px] rounded-[4px]"
          >
            <div className="rounded-[3px] border border-[#e2ebe7] bg-[#e9f0ed] px-3.5 py-[4px]">
              <p className="whitespace-pre-line text-right text-[13.7px] font-semibold leading-[1.55] text-[#0b5d73]">
                إلى: {data.addresseeBank}{" "}
                <span className="font-normal text-[#73a2af]">/</span>{" "}
                <span className="font-medium">{data.addresseeDepartment}</span>
              </p>
            </div>

            <div className="mt-[8px] rounded-[2px] bg-[#0c5343] px-3.5 py-[5px] shadow-[0_1px_2px_rgba(9,57,45,0.18)]">
              <p className="whitespace-pre-line text-right text-[15.4px] font-bold leading-[1.45] text-white">
                الموضوع: {data.subject}
              </p>
            </div>
          </SectionBox>

          {/* Salutation and preamble */}
          <SectionBox
            id="body"
            label="نص الخطاب"
            editing={editing}
            onSectionFocus={onSectionFocus}
            className="mt-[9px] rounded-[4px]"
          >
            <p className="text-right text-[13.8px] font-bold leading-[1.6] text-[#0b5d73]">
              {data.salutation}
            </p>
            <p className="mt-[3px] text-right text-[13.5px] font-medium leading-[1.8] text-[#0e6b85]">
              {data.preambleLead}{" "}
              <strong className="font-bold text-[#0a5a72]">{data.institution}</strong>
              {data.preambleMiddle}{" "}
              <strong className="font-bold text-[#0a5a72]">{data.beneficiary}</strong>
            </p>
          </SectionBox>

          {/* Transaction details */}
          <SectionBox
            id="transaction"
            label="تفاصيل المعاملة المالية"
            editing={editing}
            onSectionFocus={onSectionFocus}
            className="mt-[8px] rounded-[4px]"
          >
            <SectionHeading>تفاصيل المعاملة المالية:</SectionHeading>
            <DataTable rows={data.transactionRows} />
          </SectionBox>

          {/* Administrative fees */}
          <SectionBox
            id="fees"
            label="الرسوم الإدارية"
            editing={editing}
            onSectionFocus={onSectionFocus}
            className="mt-[9px] rounded-[4px]"
          >
            <SectionHeading>بيانات الرسوم الإدارية والإجرائية المطلوبة:</SectionHeading>
            <p className="mt-[4px] whitespace-pre-line text-right text-[13.3px] font-medium leading-[1.75] text-[#0e6b85]">
              {data.feeIntro}
            </p>
            <div className="mt-[5px]">
              <DataTable rows={data.feeRows} />
            </div>
            <p className="mt-[7px] whitespace-pre-line text-right text-[13.3px] font-medium leading-[1.75] text-[#0e6b85]">
              {data.completionNote}
            </p>
          </SectionBox>

          {/* Important note */}
          <SectionBox
            id="note"
            label="الملاحظة الهامة"
            editing={editing}
            onSectionFocus={onSectionFocus}
            className="mt-[7px] rounded-[5px]"
          >
            <div className="flex items-start gap-2 rounded-[4px] border border-[#f2c6c0] bg-[#fdf2f0] px-3 py-[5px]">
              <WarningGlyph className="mt-[2px] h-[18px] w-[18px] shrink-0 text-[#c0392b]" />
              <p className="whitespace-pre-line text-right text-[12.7px] font-medium leading-[1.75] text-[#a92a1e]">
                <strong className="font-bold text-[#8e1f15]">{data.noteTitle}</strong>{" "}
                <span className="text-[#a92a1e]">{data.noteText}</span>
              </p>
            </div>
          </SectionBox>

          <SectionBox
            id="body"
            label="عبارة الختام"
            editing={editing}
            onSectionFocus={onSectionFocus}
            className="mt-[8px] rounded-[4px]"
          >
            <p className="whitespace-pre-line text-right text-[13.8px] font-semibold leading-[1.65] text-[#0b5d73]">
              {data.closing}
            </p>
          </SectionBox>
        </main>

        <div className="min-h-[2px] flex-1" />
        <Footer data={data} editing={editing} onSectionFocus={onSectionFocus} />
      </div>
    </article>
  );
}


