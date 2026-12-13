import type { DocContent } from "../types";
import { DEFAULT_CONTENT } from "./defaults";
import { CORE_PACKS, DEFAULT_REF as REF, type LangPack } from "./i18nCore";
import { EXTRA_PACKS } from "./i18nExtra";
import { MORE_PACKS } from "./i18nMore";

export type LanguageMeta = {
  code: string;
  native: string;
  english: string;
  flag: string;
  dir: "ltr" | "rtl";
};

export const PACKS: LangPack[] = [...CORE_PACKS, ...EXTRA_PACKS, ...MORE_PACKS];
export const DEFAULT_LANG = "en";

export const LANGUAGES: LanguageMeta[] = PACKS.map((pack) => ({
  code: pack.code,
  native: pack.native,
  english: pack.english,
  flag: pack.flag,
  dir: pack.dir,
}));

export function getPack(code: string): LangPack {
  return PACKS.find((pack) => pack.code === code) ?? PACKS[0];
}

export function packContent(pack: LangPack): DocContent {
  return {
    countryAr: pack.country,
    countryEn: pack.countrySub,
    orgAr: pack.org,
    orgEn: pack.orgSub,
    officeAr: pack.office,
    officeEn: pack.dept,
    calligraphyText: pack.flourish,
    refNumber: REF,
    day: pack.day,
    date: pack.date,
    subjectLabel: pack.subjectLabel,
    subject: pack.subject,
    recipientLabel: pack.beneficiaryLabel,
    recipientHonorific: pack.recipientLine,
    greeting: pack.greeting,
    intro: pack.intro,
    beneficiary: {
      name: pack.sample.name,
      nationality: pack.sample.nationality,
      idNumber: "1098765432",
      bankName: pack.sample.bank,
      accountNumber: "SA00 8000 0000 0000 0000",
      amount: "120000",
    },
    amountWords: pack.amountWords,
    confirmation: pack.confirmation,
    closing: pack.closing,
    underTitle: pack.patronTitle,
    patronName: pack.patronName,
    secretaryTitle: pack.secretaryTitle,
    secretaryName: pack.secretaryName,
    chairmanTitle: pack.chairmanTitle,
    chairmanName: pack.chairmanName,
    footerWebsite: "www.alwaleedphilanthropies.org",
    footerAddress: pack.footerAddress,
  };
}

export function defaultContents(): Record<string, DocContent> {
  const result: Record<string, DocContent> = {};
  for (const pack of PACKS) {
    result[pack.code] = packContent(pack);
  }
  result.ar = { ...DEFAULT_CONTENT, refNumber: REF };
  return result;
}
