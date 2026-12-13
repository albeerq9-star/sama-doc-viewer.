import type { CSSProperties, ReactNode, RefObject } from "react";
import type { Assets, Design, DocContent } from "../types";
import { formatAmount } from "../lib/defaults";
import type { LangPack } from "../lib/i18nCore";
import { numberToEnglishWords } from "../lib/shared";
import { BrandEmblem, SignatureScribble } from "./BrandMotifs";
import { cn } from "../utils/cn";

type Props = {
  content: DocContent;
  pack: LangPack;
  design: Design;
  assets: Assets;
  documentRef: RefObject<HTMLDivElement | null>;
};

const SEAL_BLUE = "#173a88";
const money = (value: string) => `US$ ${formatAmount(value)}`;

function Slot({
  src,
  alt,
  scale,
  className = "",
  children,
}: {
  src?: string;
  alt: string;
  scale: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("relative flex items-center justify-center", className)}>
      {src ? (
        <img
          src={src}
          alt={alt}
          crossOrigin="anonymous"
          draggable={false}
          className="h-full w-full select-none object-contain"
          style={{ transform: `scale(${scale})` }}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center" style={{ transform: `scale(${scale})` }}>
          {children}
        </div>
      )}
    </div>
  );
}

function fitFont(text: string, base: number) {
  if (text.length > 34) return base * 0.62;
  if (text.length > 26) return base * 0.72;
  if (text.length > 20) return base * 0.84;
  return base;
}

function LocalRoundSeal({ pack, center }: { pack: LangPack; center?: string }) {
  const top = pack.org.length > 28 ? pack.org.slice(0, 27) + "…" : pack.org;
  const bottom = `${pack.seals.office} · ${pack.seals.official}`;
  const id = `seal-${pack.code}`;
  return (
    <svg viewBox="0 0 160 160" className="h-full w-full" role="img" aria-label="Official round seal">
      <defs>
        <path id={`${id}-top`} d="M 24 80 A 56 56 0 0 1 136 80" />
        <path id={`${id}-bottom`} d="M 20 86 A 60 60 0 0 0 140 86" />
      </defs>
      <g fill="none" stroke={SEAL_BLUE}>
        <circle cx="80" cy="80" r="76" strokeWidth="2.4" />
        <circle cx="80" cy="80" r="70" strokeWidth="0.9" />
        <circle cx="80" cy="80" r="46" strokeWidth="1.9" />
        <circle cx="80" cy="80" r="42" strokeWidth="0.7" strokeDasharray="2 3" />
      </g>
      <text fill={SEAL_BLUE} fontSize={pack.dir === "ltr" ? "8.4" : "8.8"} fontWeight="700" fontFamily={pack.font}>
        <textPath href={`#${id}-top`} startOffset="50%" textAnchor="middle">
          {top}
        </textPath>
      </text>
      <text fill={SEAL_BLUE} fontSize="5.6" fontWeight="700" fontFamily={pack.font} letterSpacing="0.4">
        <textPath href={`#${id}-bottom`} startOffset="50%" textAnchor="middle">
          {bottom}
        </textPath>
      </text>
      {[0, 90, 180, 270].map((angle) => (
        <path key={angle} d="M73 7.5l2 4 4 .5-3 2.8.8 4-3.8-2-3.8 2 .8-4-3-2.8 4-.5z" fill={SEAL_BLUE} transform={`rotate(${angle} 80 80)`} />
      ))}
      <text x="80" y="77" fill={SEAL_BLUE} fontSize={fitFont(center ?? pack.seals.approved, 8.4)} textAnchor="middle" fontWeight="700" fontFamily={pack.font}>
        {center ?? pack.seals.approved}
      </text>
      <path d="M55 84h50" stroke={SEAL_BLUE} strokeWidth="0.7" />
      <text x="80" y="96" fill={SEAL_BLUE} fontSize="6.4" textAnchor="middle" fontFamily={pack.font}>
        {pack.seals.office}
      </text>
      <text x="80" y="112" fill={SEAL_BLUE} fontSize="7" textAnchor="middle" fontFamily="Georgia, serif" letterSpacing="1.2">
        2026
      </text>
    </svg>
  );
}

function LocalSquareStamp({ pack }: { pack: LangPack }) {
  const brand = pack.org.length > 26 ? pack.org.slice(0, 25) + "…" : pack.org;
  return (
    <svg viewBox="0 0 180 130" className="h-full w-full" role="img" aria-label="Official square stamp">
      <g fill="none" stroke={SEAL_BLUE}>
        <rect x="3" y="3" width="174" height="124" rx="3" strokeWidth="2.4" />
        <rect x="9" y="9" width="162" height="112" rx="2" strokeWidth="0.8" />
        <circle cx="90" cy="66" r="42" strokeWidth="1.3" />
        <circle cx="90" cy="66" r="37" strokeWidth="0.6" strokeDasharray="2 2" />
      </g>
      <text x="90" y="25" textAnchor="middle" fill={SEAL_BLUE} fontSize={fitFont(brand, 8)} fontWeight="700" fontFamily={pack.font}>
        {brand}
      </text>
      <text x="90" y="45" textAnchor="middle" fill={SEAL_BLUE} fontSize="6.8" fontFamily={pack.font}>
        {pack.seals.finance}
      </text>
      <path d="M62 50h56" stroke={SEAL_BLUE} strokeWidth="0.6" />
      <text x="90" y="79" textAnchor="middle" fill={SEAL_BLUE} fontSize="22" fontWeight="700" fontFamily="Georgia, serif" letterSpacing="1">
        351
      </text>
      <text x="90" y="109" textAnchor="middle" fill={SEAL_BLUE} fontSize="6.6" fontFamily={pack.font}>
        {pack.seals.official}
      </text>
      <g fill={SEAL_BLUE}>
        <circle cx="27" cy="24" r="1.8" />
        <circle cx="153" cy="24" r="1.8" />
        <circle cx="27" cy="107" r="1.8" />
        <circle cx="153" cy="107" r="1.8" />
      </g>
    </svg>
  );
}

function LocalOvalStamp({ pack }: { pack: LangPack }) {
  const id = `oval-${pack.code}`;
  return (
    <svg viewBox="0 0 220 96" className="h-full w-full" role="img" aria-label="Official oval seal">
      <defs>
        <path id={`${id}-top`} d="M 24 51 A 86 35 0 0 1 196 51" />
      </defs>
      <g fill="none" stroke={SEAL_BLUE}>
        <ellipse cx="110" cy="48" rx="106" ry="45" strokeWidth="2.1" />
        <ellipse cx="110" cy="48" rx="100" ry="40" strokeWidth="0.8" />
        <ellipse cx="110" cy="48" rx="64" ry="25" strokeWidth="0.7" strokeDasharray="3 3" />
      </g>
      <text fill={SEAL_BLUE} fontSize="6.8" fontWeight="700" fontFamily={pack.font} letterSpacing="0.6">
        <textPath href={`#${id}-top`} startOffset="50%" textAnchor="middle">
          {pack.org} · {pack.seals.official}
        </textPath>
      </text>
      <text x="110" y="52" textAnchor="middle" fill={SEAL_BLUE} fontSize={fitFont(pack.chairmanName, 10.4)} fontWeight="700" fontFamily={pack.font}>
        {pack.chairmanName}
      </text>
      <path d="M76 60h68" stroke={SEAL_BLUE} strokeWidth="0.6" />
      <text x="110" y="73" textAnchor="middle" fill={SEAL_BLUE} fontSize="6" fontFamily={pack.font} letterSpacing="0.5">
        {pack.country}
      </text>
      <g fill="none" stroke={SEAL_BLUE} strokeWidth="1.2">
        <path d="M14 48h8M198 48h8" />
        <path d="M18 44v8M198 44v8" />
      </g>
    </svg>
  );
}

function Flourish({ pack, gold, text }: { pack: LangPack; gold: string; text: string }) {
  if (pack.dir === "rtl") {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center">
        <div className="flex w-full items-center gap-1.5">
          <span className="h-px flex-1" style={{ background: `linear-gradient(90deg, transparent, ${gold})` }} />
          <span className="h-1 w-1 rotate-45" style={{ border: `1px solid ${gold}` }} />
          <span className="whitespace-nowrap px-1 text-[0.6em] font-bold" style={{ color: gold, fontFamily: pack.font }}>
            {text}
          </span>
          <span className="h-1 w-1 rotate-45" style={{ border: `1px solid ${gold}` }} />
          <span className="h-px flex-1" style={{ background: `linear-gradient(270deg, transparent, ${gold})` }} />
        </div>
        <div className="mt-0.5 flex items-center gap-1">
          <span className="h-[2px] w-[2px] rounded-full" style={{ background: gold }} />
          <span className="text-[0.4em]" style={{ color: gold, fontFamily: pack.font }}>
            {pack.dept}
          </span>
          <span className="h-[2px] w-[2px] rounded-full" style={{ background: gold }} />
        </div>
      </div>
    );
  }
  return (
    <div className="flex h-full w-full flex-col items-center justify-center">
      <div className="flex w-full items-center gap-2">
        <span className="h-px flex-1" style={{ background: `linear-gradient(90deg, transparent, ${gold})` }} />
        <span className="h-1 w-1 rotate-45" style={{ border: `1px solid ${gold}` }} />
        <span className="whitespace-nowrap text-[0.45em] font-bold uppercase" style={{ color: gold, letterSpacing: "0.08em", fontFamily: pack.font }}>
          {text}
        </span>
        <span className="h-1 w-1 rotate-45" style={{ border: `1px solid ${gold}` }} />
        <span className="h-px flex-1" style={{ background: `linear-gradient(270deg, transparent, ${gold})` }} />
      </div>
      <div className="mt-1 flex items-center gap-1.5">
        <span className="h-[3px] w-[3px] rounded-full" style={{ background: gold }} />
        <span className="text-[0.38em] uppercase" style={{ color: gold, letterSpacing: "0.26em" }}>
          Philanthropy · Empowerment · Impact
        </span>
        <span className="h-[3px] w-[3px] rounded-full" style={{ background: gold }} />
      </div>
    </div>
  );
}

function RichText({ text, content, accent, words }: { text: string; content: DocContent; accent: string; words: string }) {
  const rendered = text
    .split("{amount}").join(money(content.beneficiary.amount))
    .split("{words}").join(words)
    .split("{name}").join(content.beneficiary.name);

  const pattern = new RegExp(`(${money(content.beneficiary.amount).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}|${words.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "g");
  return (
    <>
      {rendered.split(pattern).map((part: string, index: number) =>
        part === money(content.beneficiary.amount) || part === words ? (
          <span key={index} className="font-bold" style={{ color: accent }}>
            {part}
          </span>
        ) : (
          <span key={index}>{part}</span>
        )
      )}
    </>
  );
}

export default function I18nDocument({ content, pack, design, assets, documentRef }: Props) {
  const frameWidth = design.showFrame ? (design.frameStyle === "double" ? 3 : 2.2) : 0;
  const hairline = `color-mix(in srgb, ${design.gold} 55%, transparent)`;
  const muted = `color-mix(in srgb, ${design.ink} 62%, transparent)`;
  const paperTint = `color-mix(in srgb, ${design.accent} 4%, ${design.paper})`;
  const heading = pack.font;
  const pageStyle: CSSProperties = {
    fontFamily: pack.font,
    backgroundColor: design.paper,
    color: design.ink,
    borderColor: design.accent,
    borderWidth: frameWidth,
    fontSize: `${15 * design.contentScale}px`,
    "--accent": design.accent,
    "--gold": design.gold,
  } as CSSProperties;

  const fields = content.beneficiary;
  const displayWords =
    fields.amount === "120000"
      ? content.amountWords
      : numberToEnglishWords(Number(fields.amount.replace(/[^\d]/g, "")) || 0);
  const rows: [string, string][] = [
    [pack.fields[0], fields.name],
    [pack.fields[1], fields.nationality],
    [pack.fields[2], fields.idNumber],
    [pack.fields[3], fields.bankName],
    [pack.fields[4], fields.accountNumber],
    [pack.fields[5], money(fields.amount)],
  ];

  return (
    <div
      ref={documentRef}
      id="document-page"
      dir={pack.dir}
      className="doc-page relative mx-auto flex min-h-[1123px] w-[794px] flex-col overflow-hidden rounded-[22px] px-[30px] pb-[10px] pt-[18px]"
      style={pageStyle}
      lang={pack.code}
    >
      {design.showFrame && design.frameStyle === "double" && (
        <div className="pointer-events-none absolute inset-[7px] z-20 rounded-[16px] border" style={{ borderColor: hairline }} />
      )}
      {design.showFrame && (
        <div
          className="pointer-events-none absolute inset-[3px] z-20 rounded-[19px] border"
          style={{ borderColor: `color-mix(in srgb, ${design.gold} 30%, transparent)` }}
        />
      )}

      {design.showWatermark && (
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
          <div className="absolute left-1/2 top-[17%] -translate-x-1/2 opacity-[0.06]">
            <BrandEmblem className="h-[320px] w-[320px]" accent={design.accent} gold={design.gold} paper={design.paper} />
          </div>
          <div
            className="absolute inset-x-[4%] top-[32%] -rotate-[4deg] text-center leading-[1.05]"
            style={{ color: design.gold, opacity: 0.13, fontFamily: heading, fontSize: "3.6em" }}
          >
            {pack.org}
          </div>
          <div
            className="absolute -left-20 bottom-[4%] rotate-[8deg] whitespace-nowrap uppercase"
            style={{ color: design.gold, opacity: 0.06, fontFamily: heading, fontSize: "4.4em", letterSpacing: "0.06em" }}
          >
            Alwaleed Philanthropies
          </div>
          <SignatureScribble color={design.gold} className="absolute left-[12%] top-[48%] w-[76%] opacity-[0.045]" />
        </div>
      )}

      <div className="relative z-10 flex flex-1 flex-col">
        <header className="grid grid-cols-[1fr_auto_1fr] items-start gap-2">
          <div className="min-w-0 pt-[18px]">
            <p className="text-[1.0em] font-bold leading-[1.45]" style={{ color: design.ink, fontFamily: heading }}>
              {content.countryAr}
            </p>
            <p className="mt-0.5 block text-[0.56em] font-semibold uppercase leading-relaxed tracking-[0.09em]" style={{ color: muted }}>
              {content.countryEn}
            </p>
            <p className="mt-2 w-fit max-w-full border-b pb-[2px] text-[0.53em] font-bold uppercase tracking-[0.05em]" style={{ color: design.accent, borderColor: hairline }}>
              {pack.seals.office} · {pack.orgSub}
            </p>
          </div>

          <div className="flex w-[172px] flex-col items-center">
            {design.showCalligraphy && (
              <Slot src={assets.calligraphy} alt="Header flourish" scale={design.calligraphyScale} className="h-[30px] w-[172px] overflow-hidden">
                <Flourish pack={pack} gold={design.gold} text={content.calligraphyText} />
              </Slot>
            )}
            <Slot src={assets.headerLogo} alt="Organization emblem" scale={design.logoScale} className={`${design.showCalligraphy ? "mt-0.5" : "mt-1"} h-[88px] w-[88px]`}>
              <BrandEmblem accent={design.accent} gold={design.gold} paper={design.paper} className="h-full w-full" />
            </Slot>
            <p className="mt-0.5 text-center text-[0.4em] font-bold uppercase tracking-[0.14em]" style={{ color: design.gold }}>
              Riyadh · KSA
            </p>
          </div>

          <div className="min-w-0 pt-[18px] text-end">
            <p className="text-[0.95em] font-bold leading-[1.45]" style={{ color: design.accent, fontFamily: heading }}>
              {content.orgAr}
            </p>
            <p className="mt-1 text-[0.55em] font-semibold leading-[1.6]" style={{ color: muted }}>
              {content.officeAr}
            </p>
            <p className="mt-1 text-[0.5em] font-semibold uppercase tracking-[0.08em]" style={{ color: muted }}>
              {pack.english} · Official Document
            </p>
          </div>
        </header>

        <div className="mt-2 h-[2.4px] w-full" style={{ background: `linear-gradient(90deg, ${design.gold}, ${design.accent}, ${design.gold})`, opacity: 0.85 }} />
        <div className="mt-[3px] h-px w-full" style={{ backgroundColor: `color-mix(in srgb, ${design.gold} 32%, transparent)` }} />

        <div className="mt-[6px] flex items-center justify-between gap-3 text-[0.62em] font-semibold" style={{ color: muted }}>
          <span className="flex min-w-0 items-center gap-1.5">
            <span className="inline-block h-[5px] w-[5px] shrink-0 rounded-full" style={{ background: design.gold }} />
            <span className="shrink-0 font-bold uppercase tracking-[0.05em]" style={{ color: design.ink }}>
              {pack.refLabel}
            </span>
            <span dir="ltr" style={{ color: design.ink }}>
              {content.refNumber}
            </span>
          </span>
          <span className="flex shrink-0 items-center gap-1.5">
            <span className="font-bold uppercase tracking-[0.05em]" style={{ color: design.ink }}>
              {pack.dateLabel}
            </span>
            <span style={{ color: design.ink }}>
              {content.day}{pack.dir === "rtl" ? "، " : ", "}{content.date}
            </span>
            <span className="inline-block h-[5px] w-[5px] rounded-full" style={{ background: design.gold }} />
          </span>
        </div>
        <div className="mt-[5px] h-px w-full" style={{ background: `linear-gradient(90deg, ${hairline}, transparent, ${hairline})` }} />

        <div className="relative mx-auto mt-[13px] w-[92%]">
          <div
            className="relative flex min-h-[40px] items-center justify-center rounded-[5px] border px-14 py-[6px] text-center"
            style={{
              borderColor: `color-mix(in srgb, ${design.ink} 38%, transparent)`,
              background: paperTint,
              boxShadow: `inset 0 0 0 2px ${design.paper}, inset 0 0 0 3px color-mix(in srgb, ${design.gold} 32%, transparent)`,
            }}
          >
            <span
              className="absolute start-1 top-1/2 flex h-[40px] w-[38px] -translate-y-1/2 items-center justify-center rounded-[3px] border"
              style={{ borderColor: design.accent, background: design.accent }}
              aria-hidden="true"
            >
              <span className="text-center text-[0.42em] font-bold leading-tight text-white">{pack.seals.office}</span>
            </span>
            <p className="text-[0.95em] font-bold">
              <span style={{ color: design.accent }}>{content.subjectLabel}</span>{" "}
              <span className="border-b pb-[1px]" style={{ borderColor: `color-mix(in srgb, ${design.ink} 30%, transparent)` }}>
                {content.subject}
              </span>
            </p>
          </div>
        </div>

        <div className="mt-[13px] flex flex-wrap items-baseline justify-between gap-1 text-[0.82em]">
          <p className="flex items-center gap-2">
            <span className="text-[0.6em]" style={{ color: design.gold }}>◆</span>
            <span className="font-bold uppercase tracking-[0.04em]" style={{ color: muted }}>
              {content.recipientLabel}
            </span>
            <span className="font-bold" style={{ color: design.ink }}>
              {fields.name}
            </span>
          </p>
          <p className="text-[0.92em] font-semibold">{content.recipientHonorific}</p>
        </div>
        <p className="mt-1 text-[0.78em] font-medium italic leading-[1.7]" style={{ color: muted }}>
          {content.greeting}
        </p>

        <p className="mt-[3px] text-justify font-medium leading-[1.72]" style={{ color: design.ink }}>
          <RichText text={content.intro} content={content} accent={design.accent} words={displayWords} />
        </p>

        <section className="relative mt-[8px] grid" style={{ gridTemplateColumns: "1fr 142px" }}>
          {design.showSignatures && (
            <SignatureScribble color="#172540" className="pointer-events-none absolute -top-2 start-0 z-20 h-[112%] w-[82%] opacity-[0.09]" />
          )}
          <div className="relative z-10 overflow-hidden border-y border-s" style={{ borderColor: `color-mix(in srgb, ${design.accent} 42%, transparent)` }}>
            {rows.map(([label, value], index) => (
              <div
                key={`${label}-${index}`}
                className="flex min-h-[29px] items-center text-[0.7em]"
                style={{
                  borderTop: index === 0 ? undefined : `1px solid color-mix(in srgb, ${design.accent} 22%, transparent)`,
                  background: index % 2 ? `color-mix(in srgb, ${design.accent} 2.5%, transparent)` : "transparent",
                }}
              >
                <div className="flex w-[42%] shrink-0 items-center gap-[6px] px-2 font-bold" style={{ color: design.ink }}>
                  <span className="text-[0.45em]" style={{ color: design.gold }}>●</span>
                  {label}
                </div>
                <div
                  className="flex-1 border-s px-2 text-center font-bold"
                  style={{
                    borderColor: `color-mix(in srgb, ${design.accent} 18%, transparent)`,
                    color: index === 0 || index === 5 ? design.accent : design.ink,
                    unicodeBidi: "plaintext",
                  }}
                >
                  {value}
                </div>
              </div>
            ))}
          </div>

          <div className="relative z-10 border" style={{ borderColor: `color-mix(in srgb, ${design.accent} 42%, transparent)` }}>
            {design.showPhoto ? (
              <div className="absolute inset-0">
                <img
                  src={assets.photo || "/images/beneficiary-portrait.jpg"}
                  alt="Beneficiary portrait"
                  crossOrigin="anonymous"
                  draggable={false}
                  className="h-full w-full object-cover"
                  style={{ transform: `scale(${design.photoScale})`, transformOrigin: "center 30%", filter: "grayscale(0.82) contrast(1.03)" }}
                />
                <div className="pointer-events-none absolute inset-0" style={{ boxShadow: `inset 0 0 22px color-mix(in srgb, ${design.ink} 16%, transparent)` }} />
              </div>
            ) : (
              <div className="flex h-full min-h-[180px] items-center justify-center px-2 text-center text-[0.6em] uppercase tracking-wide" style={{ background: paperTint, color: muted }}>
                {pack.fields[0]}
              </div>
            )}
            {design.showPortraitSeal && (
              <Slot src={assets.portraitSeal} alt="Photo seal" scale={design.portraitSealScale} className="absolute -bottom-1 start-[2px] z-20 h-[108px] w-[108px]">
                <LocalRoundSeal pack={pack} />
              </Slot>
            )}
          </div>
        </section>

        <p className="mt-[6px] text-justify font-semibold leading-[1.70]" style={{ color: design.ink }}>
          {content.confirmation}
        </p>

        {design.showSignatures && (
          <div className="relative mt-0.5 flex h-[28px] items-center justify-center opacity-[0.4]" aria-hidden="true">
            <span className="h-px flex-1" style={{ background: `linear-gradient(90deg, transparent, ${design.gold})` }} />
            <span className="whitespace-nowrap px-3 text-[0.48em] font-bold uppercase tracking-[0.1em]" style={{ color: design.gold }}>
              {pack.seals.approved} · {pack.seals.signature}
            </span>
            <span className="h-px flex-1" style={{ background: `linear-gradient(270deg, transparent, ${design.gold})` }} />
          </div>
        )}

        <div className="mt-auto">
          <p className="text-center text-[0.8em] font-semibold leading-[1.5]">{content.closing}</p>
          <div className="mt-0.5 text-center">
            <p className="text-[0.66em] font-semibold uppercase tracking-[0.06em]" style={{ color: muted }}>
              {content.underTitle}
            </p>
            <p className="text-[0.76em] font-bold" style={{ color: design.ink }}>
              {content.patronName}
            </p>
          </div>

          <div className="relative mt-0 h-[118px]">
            <div className="absolute start-0 top-0.5 w-[45%] text-center">
              <p className="text-[0.68em] font-bold uppercase tracking-[0.03em]" style={{ color: design.ink }}>
                {content.secretaryTitle}
              </p>
              <p className="mt-0.5 text-[0.62em] font-semibold leading-[1.5]" style={{ color: muted }}>
                {content.secretaryName}
              </p>
            </div>
            <div className="absolute end-0 top-0.5 w-[45%] text-center">
              <p className="text-[0.68em] font-bold uppercase tracking-[0.03em]" style={{ color: design.ink }}>
                {content.chairmanTitle}
              </p>
              <p className="mt-0.5 text-[0.62em] font-semibold leading-[1.5]" style={{ color: muted }}>
                {content.chairmanName}
              </p>
            </div>

            {design.showSignatures && (
              <SignatureScribble color="#1c2f55" className="absolute start-3 top-[36px] z-30 h-[48px] w-[158px] opacity-85" />
            )}

            {design.showFooterStamps && (
              <div className="absolute inset-x-0 bottom-[16px] z-20 h-[76px]">
                <Slot src={assets.footerOvalStamp} alt="Official oval seal" scale={design.footerStampScale} className="absolute bottom-[2px] end-[3%] h-[52px] w-[128px] rotate-[3deg]">
                  <LocalOvalStamp pack={pack} />
                </Slot>
                <Slot src={assets.footerSquareStamp} alt="Official square stamp" scale={design.footerStampScale} className="absolute bottom-0 start-1/2 h-[58px] w-[80px] -translate-x-1/2">
                  <LocalSquareStamp pack={pack} />
                </Slot>
                <Slot src={assets.footerRoundSeal} alt="Official round seal" scale={design.footerStampScale} className="absolute bottom-0 start-[6%] h-[62px] w-[62px]">
                  <LocalRoundSeal pack={pack} />
                </Slot>
                <span className="absolute bottom-[58px] start-[8.5%] text-[0.36em] font-bold uppercase tracking-[0.04em]" style={{ color: muted }}>
                  {pack.seals.signature}
                </span>
              </div>
            )}
            {!design.showFooterStamps && design.showSignatures && (
              <SignatureScribble color="#1c2f55" className="absolute start-[18px] top-[40px] h-[48px] w-[158px] opacity-85" />
            )}
          </div>
        </div>

        <footer
          className="mt-[3px] flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t pt-[4px] text-[0.46em] font-semibold uppercase tracking-[0.03em]"
          style={{ borderColor: `color-mix(in srgb, ${design.gold} 42%, transparent)`, color: muted }}
        >
          <span className="whitespace-nowrap normal-case tracking-normal">{content.footerAddress}</span>
          <span className="flex shrink-0 items-center gap-1">
            <span style={{ color: design.gold }}>✦</span> {pack.footerOfficial}
          </span>
          <span dir="ltr" className="whitespace-nowrap normal-case tracking-normal">
            {content.footerWebsite}
          </span>
        </footer>
      </div>
    </div>
  );
}
