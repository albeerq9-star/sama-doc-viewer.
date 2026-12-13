import type { CSSProperties, ReactNode, RefObject } from "react";
import { cn } from "../utils/cn";
import type { Assets, Design, DocContent } from "../types";
import { FONT_OPTIONS, formatAmount } from "../lib/defaults";
import {
  BrandCalligraphy,
  BrandEmblem,
  OvalStamp,
  RoundSeal,
  ScrollBadge,
  SignatureScribble,
  SquareStamp,
  TableHandwriting,
} from "./BrandMotifs";

type Props = {
  content: DocContent;
  design: Design;
  assets: Assets;
  documentRef: RefObject<HTMLDivElement | null>;
};

function Slot({
  src,
  alt,
  scale,
  className = "",
  imgClassName = "object-contain",
  children,
}: {
  src?: string;
  alt: string;
  scale: number;
  className?: string;
  imgClassName?: string;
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
          className={`h-full w-full select-none ${imgClassName}`}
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

function RichText({ text, content }: { text: string; content: DocContent }) {
  const replacements: Record<string, ReactNode> = {
    "{{amountDigits}}": (
      <span className="font-bold" style={{ color: "var(--accent)" }}>
        {formatAmount(content.beneficiary.amount)}
      </span>
    ),
    "{{amountWords}}": <span className="font-bold">{content.amountWords}</span>,
    "{{name}}": <span className="font-bold">{content.beneficiary.name}</span>,
    "لا غير": (
      <span className="font-bold" style={{ color: "#a8282e" }}>
        لا غير
      </span>
    ),
  };
  const pattern = /(\{\{amountDigits\}\}|\{\{amountWords\}\}|\{\{name\}\}|لا غير)/g;
  return (
    <>
      {text.split(pattern).map((part, index) =>
        replacements[part] ? <span key={`${part}-${index}`}>{replacements[part]}</span> : <span key={index}>{part}</span>
      )}
    </>
  );
}

export default function DocumentPage({ content, design, assets, documentRef }: Props) {
  const font = FONT_OPTIONS.find((option) => option.id === design.fontFamily) ?? FONT_OPTIONS[0];
  const frameWidth = design.showFrame ? (design.frameStyle === "double" ? 3 : 2.2) : 0;
  const pageStyle: CSSProperties = {
    fontFamily: font.family,
    backgroundColor: design.paper,
    color: design.ink,
    borderColor: design.accent,
    borderWidth: frameWidth,
    fontSize: `${15 * design.contentScale}px`,
    "--accent": design.accent,
    "--gold": design.gold,
    "--ink": design.ink,
    "--paper": design.paper,
    ["--seal-blue" as string]: "#173a88",
  } as CSSProperties;

  const muted = `color-mix(in srgb, ${design.ink} 64%, transparent)`;
  const hairline = `color-mix(in srgb, ${design.gold} 58%, transparent)`;
  const paperTint = `color-mix(in srgb, ${design.accent} 5%, ${design.paper})`;

  return (
    <div
      ref={documentRef}
      id="document-page"
      dir="rtl"
      className="doc-page relative mx-auto flex min-h-[1123px] w-[794px] flex-col overflow-hidden rounded-[22px] px-[27px] pb-[12px] pt-[20px]"
      style={pageStyle}
    >
      {design.showFrame && design.frameStyle === "double" && (
        <div
          className="pointer-events-none absolute inset-[7px] z-20 rounded-[16px] border"
          style={{ borderColor: hairline }}
        />
      )}
      {design.showFrame && (
        <div
          className="pointer-events-none absolute inset-[3px] z-20 rounded-[19px] border"
          style={{ borderColor: `color-mix(in srgb, ${design.gold} 32%, transparent)` }}
        />
      )}

      {design.showWatermark && (
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
          <div className="absolute left-1/2 top-[17%] -translate-x-1/2 opacity-[0.07]">
            <BrandEmblem className="h-[310px] w-[310px]" accent={design.accent} gold={design.gold} paper={design.paper} />
          </div>
          <div
            className="absolute left-[3%] top-[35%] w-[94%] -rotate-[5deg] text-center font-bold leading-[0.95]"
            style={{ color: design.gold, opacity: 0.12, fontFamily: "'Amiri', serif", fontSize: "4.9em" }}
          >
            مؤسسة الوليد
            <br />
            للإنسانية
          </div>
          <div
            className="absolute -left-16 top-[62%] -rotate-[9deg] whitespace-nowrap font-bold"
            style={{ color: design.gold, opacity: 0.07, fontFamily: "'Amiri', serif", fontSize: "5.8em" }}
          >
            الوليد للإنسانية
          </div>
          <SignatureScribble
            color={design.gold}
            className="absolute left-[12%] top-[51%] w-[76%] opacity-[0.055]"
          />
          <div
            className="absolute inset-x-[8%] top-[12%] h-px"
            style={{ background: `linear-gradient(90deg, transparent, ${design.gold}, transparent)`, opacity: 0.5 }}
          />
        </div>
      )}

      <div className="relative z-10 flex flex-1 flex-col">
        <header className="mt-[2px] grid grid-cols-[1fr_205px_1fr] items-start gap-1">
          <div className="pt-4 text-right">
            <p className="text-[1.1em] font-bold leading-[1.6]" style={{ color: design.ink }}>
              {content.countryAr}
            </p>
            <p className="mt-[2px] text-[1.22em] font-bold leading-[1.45]" style={{ color: design.ink }}>
              {content.orgAr}
            </p>
            <div className="mr-auto mt-[5px] w-fit border-b pb-[2px]" style={{ borderColor: hairline }}>
              <p className="text-[0.72em] font-semibold leading-[1.7]" style={{ color: design.accent }}>
                {content.officeAr}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center pt-0">
            {design.showCalligraphy && (
              <Slot
                src={assets.calligraphy}
                alt="خط المؤسسة"
                scale={design.calligraphyScale}
                className="h-[43px] w-[205px] overflow-hidden"
              >
                <BrandCalligraphy
                  text={content.calligraphyText}
                  accent={design.accent}
                  gold={design.gold}
                  className="h-full w-full"
                />
              </Slot>
            )}
            <Slot
              src={assets.headerLogo}
              alt="شعار المؤسسة"
              scale={design.logoScale}
              className={`${design.showCalligraphy ? "mt-[-1px]" : "mt-2"} h-[100px] w-[104px]`}
            >
              <BrandEmblem accent={design.accent} gold={design.gold} paper={design.paper} className="h-full w-full" />
            </Slot>
          </div>

          <div dir="ltr" className="pt-4 text-left">
            <p className="text-[0.92em] font-bold leading-[1.5]" style={{ color: design.ink, fontFamily: "'Cairo', sans-serif" }}>
              {content.countryEn}
            </p>
            <p
              className="mt-[2px] text-[0.9em] font-extrabold leading-[1.4]"
              style={{ color: design.ink, fontFamily: "'Cairo', sans-serif", letterSpacing: "0.01em" }}
            >
              {content.orgEn}
            </p>
            <div className="mt-[5px] w-fit border-b pb-[2px]" style={{ borderColor: hairline }}>
              <p
                className="text-[0.68em] font-semibold leading-[1.7]"
                style={{ color: design.accent, fontFamily: "'Cairo', sans-serif" }}
              >
                {content.officeEn}
              </p>
            </div>
          </div>
        </header>

        <div className="mt-[4px] h-[2.2px] w-full" style={{ backgroundColor: design.gold, opacity: 0.9 }} />

        <div className="mt-[4px] flex items-center justify-between text-[0.69em]" style={{ color: design.ink }}>
          <div className="flex items-center gap-2">
            <span className="inline-block h-[5px] w-[5px] rounded-full" style={{ background: design.gold }} />
            <span className="font-bold">اليوم:</span>
            <span>{content.day}</span>
            <span style={{ color: design.gold }}>•</span>
            <span className="font-bold">الموافق</span>
            <span className="font-semibold">{content.date}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-bold">الرقم المرجعي:</span>
            <span dir="ltr" className="font-semibold tracking-[0.02em]">
              [{content.refNumber}]
            </span>
            <span className="inline-block h-[5px] w-[5px] rounded-full" style={{ background: design.gold }} />
          </div>
        </div>
        <div
          className="mt-[5px] h-px w-full"
          style={{ background: `linear-gradient(90deg, ${hairline}, color-mix(in srgb, ${design.gold} 20%, transparent), ${hairline})` }}
        />

        <div className="relative mx-auto mt-[18px] w-[88%]">
          <div
            className="relative flex min-h-[40px] items-center justify-center rounded-[5px] border px-10 py-[6px] text-center backdrop-blur-[1px]"
            style={{
              borderColor: `color-mix(in srgb, ${design.ink} 42%, transparent)`,
              background: paperTint,
              boxShadow: `inset 0 0 0 2px ${design.paper}, inset 0 0 0 3px color-mix(in srgb, ${design.gold} 35%, transparent)`,
            }}
          >
            <ScrollBadge
              accent={design.accent}
              gold={design.gold}
              className="absolute -left-1 top-1/2 h-[47px] w-[44px] -translate-y-1/2 drop-shadow-[0_1px_1px_rgba(0,0,0,0.12)]"
            />
            <p className="text-[1.05em] font-bold leading-[1.8]" style={{ color: design.ink }}>
              {content.subjectLabel}{" "}
              <span
                className="border-b pb-[1px]"
                style={{ borderColor: `color-mix(in srgb, ${design.ink} 35%, transparent)`, color: design.accent }}
              >
                {content.subject}
              </span>
            </p>
          </div>
        </div>

        <div className="mt-[14px] flex items-center justify-end gap-2 text-[0.94em]">
          <span className="text-[0.62em]" style={{ color: design.gold }}>◆</span>
          <p>
            <span className="font-bold">{content.recipientLabel}</span>{" "}
            <span className="font-bold" style={{ color: design.ink }}>
              {content.beneficiary.name}
            </span>{" "}
            <span className="font-semibold">{content.recipientHonorific}</span>
          </p>
        </div>
        <p className="mt-[3px] text-center text-[0.9em] font-semibold leading-[1.9]">{content.greeting}</p>

        <p
          className="mt-[5px] text-justify font-medium leading-[2.02]"
          style={{ color: design.ink, textJustify: "inter-word" }}
        >
          <RichText text={content.intro} content={content} />
        </p>

        <section className="relative mt-[9px] grid overflow-visible rounded-[2px]" style={{ gridTemplateColumns: "1fr 148px" }}>
          {design.showSignatures && (
            <TableHandwriting
              color="#172540"
              className="pointer-events-none absolute -top-5 right-2 z-20 h-[115%] w-[91%] opacity-[0.46]"
            />
          )}

          <div
            className="relative z-10 overflow-hidden border-y border-r"
            style={{ borderColor: `color-mix(in srgb, ${design.accent} 45%, transparent)` }}
          >
            {[
              ["اسم المستفيد", content.beneficiary.name],
              ["الجنسية", content.beneficiary.nationality],
              ["رقم الهوية", content.beneficiary.idNumber],
              ["اسم البنك", content.beneficiary.bankName],
              ["رقم الحساب", content.beneficiary.accountNumber],
              ["قيمة المنحة", `${formatAmount(content.beneficiary.amount)} دولار أمريكي`],
            ].map(([label, value], index) => (
              <div
                key={label}
                className="flex min-h-[30px] items-center text-[0.78em]"
                style={{
                  borderTop: index === 0 ? undefined : `1px solid color-mix(in srgb, ${design.accent} 24%, transparent)`,
                  background: index % 2 ? `color-mix(in srgb, ${design.accent} 2.5%, transparent)` : "transparent",
                }}
              >
                <div
                  className="flex w-[128px] shrink-0 items-center gap-[6px] px-2 font-bold"
                  style={{ color: design.ink }}
                >
                  <span className="text-[0.5em]" style={{ color: design.gold }}>●</span>
                  {label}:
                </div>
                <div
                  dir={label === "رقم الهوية" || label === "رقم الحساب" ? "ltr" : "rtl"}
                  className="flex-1 px-2 text-center font-bold"
                  style={{ color: label === "قيمة المنحة" ? design.accent : design.ink }}
                >
                  {value}
                </div>
              </div>
            ))}
          </div>

          <div
            className="relative z-10 overflow-hidden border"
            style={{ borderColor: `color-mix(in srgb, ${design.accent} 45%, transparent)` }}
          >
            {design.showPhoto ? (
              <div className="absolute inset-0">
                <img
                  src={assets.photo || "/images/beneficiary-portrait.jpg"}
                  alt="الصورة الشخصية للمستفيد"
                  crossOrigin="anonymous"
                  draggable={false}
                  className="h-full w-full object-cover"
                  style={{ transform: `scale(${design.photoScale})`, transformOrigin: "center 35%", filter: "grayscale(0.8) contrast(1.03)" }}
                />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{ boxShadow: `inset 0 0 22px color-mix(in srgb, ${design.ink} 15%, transparent)` }}
                />
              </div>
            ) : (
              <div
                className="flex h-full min-h-[170px] items-center justify-center text-center text-[0.7em]"
                style={{ background: paperTint, color: muted }}
              >
                صورة المستفيد
              </div>
            )}
            {design.showPortraitSeal && (
              <Slot
                src={assets.portraitSeal}
                alt="ختم الصورة"
                scale={design.portraitSealScale}
                className="absolute -bottom-2 left-1 z-20 h-[122px] w-[122px]"
              >
                <RoundSeal className="h-full w-full" color="#173a88" center="الختـم المعتمـد" code="AWP" />
              </Slot>
            )}
          </div>
        </section>

        <p className="mt-[7px] text-justify font-bold leading-[1.86]" style={{ color: design.ink }}>
          {content.confirmation}
        </p>

        {design.showSignatures && (
          <div
            className="relative mx-auto mt-[2px] flex h-[86px] w-[78%] items-center justify-center overflow-visible opacity-[0.16]"
            aria-hidden="true"
            style={{ color: design.gold }}
          >
            <span className="absolute left-0 top-1/2 h-px w-full" style={{ background: `linear-gradient(90deg, transparent, ${design.gold}, transparent)` }} />
            <span className="relative z-10 flex flex-col items-center gap-0.5">
              <span className="font-bold" style={{ fontFamily: "'Amiri', serif", fontSize: "1.5em" }}>
                مؤسسة الوليد للإنسانية
              </span>
              <span className="text-[0.55em] font-semibold tracking-[0.14em]">ALWALEED PHILANTHROPIES</span>
            </span>
            <SignatureScribble className="absolute -top-1 right-[6%] h-[78px] w-[128px] opacity-70" color={design.gold} />
            <SignatureScribble className="absolute -top-1 left-[6%] h-[78px] w-[128px] opacity-70" color={design.gold} />
          </div>
        )}

        <div className="mt-auto pt-[6px]">
          <div className="text-center leading-[1.8]">
            <p className="font-semibold">{content.closing}</p>
          </div>

          <div className="mt-[3px] text-center">
            <p className="text-[0.79em] font-semibold">{content.underTitle}</p>
            <p className="text-[0.82em] font-bold" style={{ color: design.ink }}>
              {content.patronName}
            </p>
          </div>

          <div className="relative mt-[2px] h-[132px]">
            <div className="absolute right-[2px] top-[4px] w-[42%] text-center">
              <p className="text-[0.78em] font-bold">{content.chairmanTitle}</p>
              <p className="mt-[1px] text-[0.71em] font-semibold leading-[1.6]">{content.chairmanName}</p>
            </div>
            <div className="absolute left-[2px] top-[4px] w-[40%] text-center">
              <p className="text-[0.78em] font-bold">{content.secretaryTitle}</p>
              <p className="mt-[1px] text-[0.71em] font-semibold leading-[1.6]">{content.secretaryName}</p>
            </div>

            {design.showSignatures && (
              <SignatureScribble
                color="#1c2f55"
                className="absolute right-[10px] top-[40px] z-30 h-[58px] w-[186px] opacity-90"
              />
            )}

            {design.showFooterStamps && (
              <div className="absolute inset-x-0 bottom-0 z-20 h-[92px]">
                <Slot
                  src={assets.footerOvalStamp}
                  alt="الختم البيضاوي"
                  scale={design.footerStampScale}
                  className="absolute bottom-[16px] right-[3%] h-[62px] w-[152px] rotate-[-4deg]"
                >
                  <OvalStamp className="h-full w-full" />
                </Slot>
                <Slot
                  src={assets.signature}
                  alt="التوقيع"
                  scale={1}
                  className="absolute bottom-[22px] right-[25%] h-[52px] w-[120px] rotate-[-3deg]"
                >
                  <SignatureScribble className="h-full w-full" />
                </Slot>
                <Slot
                  src={assets.footerSquareStamp}
                  alt="الختم المربع"
                  scale={design.footerStampScale}
                  className="absolute bottom-[6px] left-[50%] h-[70px] w-[96px] -translate-x-1/2"
                >
                  <SquareStamp className="h-full w-full" />
                </Slot>
                <Slot
                  src={assets.footerRoundSeal}
                  alt="الختم الدائري"
                  scale={design.footerStampScale}
                  className="absolute bottom-[2px] left-[6%] h-[78px] w-[78px]"
                >
                  <RoundSeal className="h-full w-full" center="الختـم المعتمـد" code="KSA" />
                </Slot>
                <span className="absolute bottom-[82px] left-[9.5%] border-b pb-[1px] text-[0.53em] font-semibold" style={{ color: muted, borderColor: hairline }}>
                  التوقيع المعتمد
                </span>
              </div>
            )}
            {!design.showFooterStamps && design.showSignatures && (
              <SignatureScribble color="#1c2f55" className="absolute right-[20px] top-[44px] h-[58px] w-[186px] opacity-90" />
            )}
          </div>
        </div>

        <footer
          className="mt-[6px] flex items-center justify-between gap-4 border-t pt-[5px] text-[0.61em]"
          style={{ borderColor: `color-mix(in srgb, ${design.gold} 44%, transparent)`, color: muted }}
        >
          <span dir="ltr" className="font-semibold tracking-[0.02em]">
            {content.footerWebsite}
          </span>
          <span className="text-center">{content.footerAddress}</span>
          <span className="flex items-center gap-1">
            <span style={{ color: design.gold }}>✦</span>
            وثيقة رسمية
          </span>
        </footer>
      </div>
    </div>
  );
}
