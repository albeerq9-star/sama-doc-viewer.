import type { DocContent } from "../types";

/** بيانات مشتركة بين جميع لغات الوثيقة */
export type SharedData = {
  refNumber: string;
  day: string;
  date: string;
  beneficiary: DocContent["beneficiary"];
};

export const SHARED_TOP_KEYS = ["refNumber", "day", "date"] as const;

export function isSharedTopKey(key: string): boolean {
  return (SHARED_TOP_KEYS as readonly string[]).includes(key);
}

export function mergeShared(content: DocContent, shared: SharedData): DocContent {
  return {
    ...content,
    refNumber: shared.refNumber,
    day: shared.day,
    date: shared.date,
    beneficiary: { ...content.beneficiary, ...shared.beneficiary },
  };
}

export function sharedFromContent(content: DocContent): SharedData {
  return {
    refNumber: content.refNumber,
    day: content.day,
    date: content.date,
    beneficiary: { ...content.beneficiary },
  };
}

/** يعيد بناء البيانات المشتركة من المحتوى العربي عند فتح نسخة محفوظة قديمة */
export function sharedFromContents(contents: Record<string, DocContent>): SharedData {
  const base = contents.ar ?? contents.en ?? Object.values(contents)[0];
  return sharedFromContent(base);
}

/* ---------- تحويل المبلغ إلى كلمات ---------- */

const EN_ONES = [
  "Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
  "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen",
];
const EN_TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function enBelowThousand(value: number): string {
  const parts: string[] = [];
  const hundreds = Math.floor(value / 100);
  const rest = value % 100;
  if (hundreds) parts.push(`${EN_ONES[hundreds]} Hundred`);
  if (rest) {
    if (rest < 20) parts.push(EN_ONES[rest]);
    else {
      const unit = rest % 10;
      parts.push(`${EN_TENS[Math.floor(rest / 10)]}${unit ? `-${EN_ONES[unit]}` : ""}`);
    }
  }
  return parts.join(" ");
}

export function numberToEnglishWords(input: number): string {
  const value = Math.floor(Math.abs(input));
  if (value === 0) return "Zero";
  const groups: { size: number; label: string }[] = [
    { size: 1_000_000_000, label: "Billion" },
    { size: 1_000_000, label: "Million" },
    { size: 1_000, label: "Thousand" },
  ];
  let remaining = value;
  const out: string[] = [];
  for (const group of groups) {
    const count = Math.floor(remaining / group.size);
    if (count) {
      out.push(`${enBelowThousand(count)} ${group.label}`);
      remaining %= group.size;
    }
  }
  if (remaining) out.push(enBelowThousand(remaining));
  return out.join(", ");
}

const AR_ONES = [
  "", "واحد", "اثنان", "ثلاثة", "أربعة", "خمسة", "ستة", "سبعة", "ثمانية", "تسعة",
  "عشرة", "أحد عشر", "اثنا عشر", "ثلاثة عشر", "أربعة عشر", "خمسة عشر", "ستة عشر", "سبعة عشر", "ثمانية عشر", "تسعة عشر",
];
const AR_TENS = ["", "", "عشرون", "ثلاثون", "أربعون", "خمسون", "ستون", "سبعون", "ثمانون", "تسعون"];
const AR_HUNDREDS = ["", "مائة", "مائتان", "ثلاثمائة", "أربعمائة", "خمسمائة", "ستمائة", "سبعمائة", "ثمانمائة", "تسعمائة"];

function arBelowThousand(value: number): string {
  const parts: string[] = [];
  const hundreds = Math.floor(value / 100);
  const rest = value % 100;
  if (hundreds) parts.push(AR_HUNDREDS[hundreds]);
  if (rest) {
    if (rest < 20) parts.push(AR_ONES[rest]);
    else {
      const unit = rest % 10;
      parts.push(unit ? `${AR_ONES[unit]} و${AR_TENS[Math.floor(rest / 10)]}` : AR_TENS[Math.floor(rest / 10)]);
    }
  }
  return parts.join(" و");
}

export function numberToArabicWords(input: number): string {
  const value = Math.floor(Math.abs(input));
  if (value === 0) return "صفر";
  const out: string[] = [];
  const millions = Math.floor(value / 1_000_000);
  const thousands = Math.floor((value % 1_000_000) / 1_000);
  const rest = value % 1_000;
  if (millions) {
    if (millions === 1) out.push("مليون");
    else if (millions === 2) out.push("مليونان");
    else out.push(`${arBelowThousand(millions)} ملايين`);
  }
  if (thousands) {
    if (thousands === 1) out.push("ألف");
    else if (thousands === 2) out.push("ألفان");
    else out.push(`${arBelowThousand(thousands)} آلاف`);
  }
  if (rest) out.push(arBelowThousand(rest));
  return out.join(" و");
}
