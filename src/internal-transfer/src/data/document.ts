export const STORAGE_KEY = "sama-internal-transfer-document-v2";

export type SectionId =
  | "general"
  | "parties"
  | "transactions"
  | "fees"
  | "notes"
  | "signatures"
  | "typography"
  | "boxes"
  | "branding";

export type TextKey =
  | "bankTitle"
  | "docTitle"
  | "sectionTitle"
  | "body"
  | "table"
  | "label"
  | "partyName"
  | "signature"
  | "amount"
  | "badge"
  | "meta";

export interface TextStyle {
  size: number;
  color: string;
  weight: 400 | 600 | 700;
}

export type TextStyles = Record<TextKey, TextStyle>;

export const TEXT_META: { key: TextKey; label: string; hint: string; sample: string; min: number; max: number }[] = [
  { key: "bankTitle", label: "اسم البنك في الترويسة", hint: "Bank title", sample: "البنك المركزي السعودي", min: 10, max: 26 },
  { key: "docTitle", label: "عنوان الإشعار", hint: "Document title", sample: "إشعار تحويل داخلي", min: 12, max: 32 },
  { key: "sectionTitle", label: "عناوين الأقسام", hint: "Section headings", sample: "أطراف التحويل", min: 8, max: 22 },
  { key: "body", label: "الفقرات والملاحظات", hint: "Body & notes", sample: "يلزم التحقق من بيانات الحساب قبل الترحيل.", min: 7, max: 18 },
  { key: "table", label: "نصوص الجداول", hint: "Tables", sample: "تسوية مركز السيولة — جلسة الصباح", min: 6, max: 16 },
  { key: "label", label: "التسميات والبيانات", hint: "Labels & values", sample: "رقم الحساب · IBAN", min: 6, max: 16 },
  { key: "partyName", label: "أسماء الأطراف", hint: "Party names", sample: "الإدارة العامة للعمليات المصرفية", min: 8, max: 22 },
  { key: "signature", label: "أسماء التوقيعات", hint: "Signatures", sample: "نورة عبدالعزيز الحربي", min: 7, max: 20 },
  { key: "amount", label: "مبلغ التحويل البارز", hint: "Amount", sample: "1,850,000.00", min: 12, max: 40 },
  { key: "badge", label: "الشارات والحالة", hint: "Status badges", sample: "معتمد · داخلي", min: 6, max: 16 },
  { key: "meta", label: "بيانات الرأس المرجعية", hint: "Header meta", sample: "SAMA/FT/2026/0482", min: 6, max: 16 },
];

export function createDefaultTextStyles(): TextStyles {
  return {
    bankTitle: { size: 16, color: "#0b3f32", weight: 700 },
    docTitle: { size: 20, color: "#ffffff", weight: 700 },
    sectionTitle: { size: 13.5, color: "#123f32", weight: 700 },
    body: { size: 9.5, color: "#42574e", weight: 400 },
    table: { size: 9, color: "#26463b", weight: 600 },
    label: { size: 8.4, color: "#5d746a", weight: 600 },
    partyName: { size: 12.5, color: "#183d32", weight: 700 },
    signature: { size: 9.8, color: "#24473b", weight: 700 },
    amount: { size: 22, color: "#ffffff", weight: 700 },
    badge: { size: 8.2, color: "#1b6b53", weight: 700 },
    meta: { size: 8.4, color: "#33584b", weight: 600 },
  };
}

export type BoxKey = "parties" | "transactions" | "fees" | "summary" | "notes" | "signatures";

export interface BoxStyle {
  minHeight: number;
  padding: number;
}

export type BoxStyles = Record<BoxKey, BoxStyle>;

export const BOX_META: { key: BoxKey; label: string; hint: string }[] = [
  { key: "parties", label: "خانتا أطراف التحويل", hint: "بطاقتا المُحوِّل والمستفيد" },
  { key: "transactions", label: "جدول الحركات المالية", hint: "الجدول الرئيسي" },
  { key: "fees", label: "جدول العمولات", hint: "الرسوم والعمولة" },
  { key: "summary", label: "مربع ملخص التحويل", hint: "الإجمالي والأرصدة" },
  { key: "notes", label: "خانة الملاحظات", hint: "تعليمات التنفيذ" },
  { key: "signatures", label: "مربع الاعتماد والتوقيعات", hint: "التوقيعات والتاريخ" },
];

export function createDefaultBoxStyles(): BoxStyles {
  return {
    parties: { minHeight: 0, padding: 10 },
    transactions: { minHeight: 0, padding: 0 },
    fees: { minHeight: 0, padding: 0 },
    summary: { minHeight: 0, padding: 9 },
    notes: { minHeight: 0, padding: 9 },
    signatures: { minHeight: 0, padding: 0 },
  };
}

export interface CustomBox {
  id: string;
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
  color: string;
  background: string;
  border: string;
  radius: number;
  bold: boolean;
  align: "right" | "center" | "left";
}

export function createCustomBox(index: number): CustomBox {
  return {
    id: uid("box"),
    text: "نص الإضافة المخصصة — انقر لتعديل النص والألوان من لوحة المربعات.",
    x: 8,
    y: 58 + (index % 5) * 4,
    width: 230,
    height: 62,
    fontSize: 9.5,
    color: "#24473b",
    background: "#f4f8f5",
    border: "#b9d2c5",
    radius: 4,
    bold: false,
    align: "right",
  };
}

export interface Party {
  name: string;
  account: string;
  iban: string;
  bank: string;
  branch: string;
}

export interface TransactionRow {
  id: string;
  description: string;
  account: string;
  debit: number;
  credit: number;
}

export interface FeeRow {
  id: string;
  label: string;
  basis: string;
  rate: number;
  amount: number;
}

export interface LogoOverrides {
  seal?: string | null;
  header?: string | null;
}

export interface LogoScales {
  seal: number;
  header: number;
}

export type OverlayKey =
  | "stamp"
  | "sig1"
  | "sig2"
  | "sig3"
  | "watermark"
  | "logo1"
  | "logo2";

export interface OverlayItem {
  enabled: boolean;
  src: string | null;
  x: number;
  y: number;
  width: number;
  rotation: number;
  opacity: number;
}

export type OverlayMap = Record<OverlayKey, OverlayItem>;

export const OVERLAY_KEYS: OverlayKey[] = [
  "stamp",
  "sig1",
  "sig2",
  "sig3",
  "watermark",
  "logo1",
  "logo2",
];

export function createDefaultOverlays(): OverlayMap {
  const base = (x: number, y: number, width: number, enabled = false, opacity = 1): OverlayItem => ({
    enabled,
    src: null,
    x,
    y,
    width,
    rotation: 0,
    opacity,
  });
  return {
    stamp: { ...base(73, 80.5, 92, true), rotation: -8 },
    sig1: base(74, 82, 96),
    sig2: base(45, 82, 96),
    sig3: base(15, 82, 96),
    watermark: { ...base(33, 26, 300, true, 0.06), rotation: -4 },
    logo1: base(12, 12, 90),
    logo2: base(12, 30, 90),
  };
}

export interface DocumentData {
  reference: string;
  status: string;
  documentType: string;
  issueDate: string;
  valueDate: string;
  priority: string;
  channel: string;
  costCenter: string;
  purpose: string;
  classification: string;
  from: Party;
  to: Party;
  amount: number;
  currency: string;
  transactionRows: TransactionRow[];
  feeRows: FeeRow[];
  note: string;
  footerNote: string;
  preparedBy: string;
  preparedTitle: string;
  reviewedBy: string;
  reviewedTitle: string;
  authorizedBy: string;
  authorizedTitle: string;
  showStamp: boolean;
  verificationCode: string;
  logoOverrides: LogoOverrides;
  logoScales: LogoScales;
  overlays: OverlayMap;
  textStyles: TextStyles;
  boxStyles: BoxStyles;
  customBoxes: CustomBox[];
}

export function uid(prefix = "row"): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export function createDefaultDocument(): DocumentData {
  return {
    reference: "SAMA/FT/2026/0482",
    status: "معتمد",
    documentType: "إشعار تحويل داخلي",
    issueDate: "2026-02-18",
    valueDate: "2026-02-19",
    priority: "عاجل",
    channel: "نظام المدفوعات السعودي — سريع",
    costCenter: "CC-4090 — إدارة الخزينة",
    purpose: "تسوية مركز السيولة اليومي للقطاع المصرفي",
    classification: "داخلي — محدود التداول",
    from: {
      name: "الإدارة العامة للعمليات المصرفية",
      account: "0010-4587-2210",
      iban: "SA44 1000 0001 0458 7221 0010",
      bank: "البنك المركزي السعودي",
      branch: "الرياض — المركز الرئيسي",
    },
    to: {
      name: "إدارة الخزينة — وكالة الرياض",
      account: "0090-7741-3300",
      iban: "SA03 1000 0090 7741 3300 0019",
      bank: "البنك المركزي السعودي",
      branch: "الرياض — مركز العمليات",
    },
    amount: 1_850_000,
    currency: "SAR",
    transactionRows: [
      {
        id: "trx-1",
        description: "تسوية مركز السيولة — جلسة الصباح",
        account: "0090-7741-3300",
        debit: 1_200_000,
        credit: 0,
      },
      {
        id: "trx-2",
        description: "تسوية مركز السيولة — جلسة الظهر",
        account: "0090-7741-3300",
        debit: 450_000,
        credit: 0,
      },
      {
        id: "trx-3",
        description: "تغذية حساب العمولات والتسويات",
        account: "0010-4587-2210",
        debit: 200_000,
        credit: 0,
      },
    ],
    feeRows: [
      {
        id: "fee-1",
        label: "عمولة التحويل الفوري",
        basis: "على المبلغ المحول",
        rate: 0.05,
        amount: 925,
      },
      {
        id: "fee-2",
        label: "رسوم التسوية اللحظية",
        basis: "لكل حركة مالية",
        rate: 0,
        amount: 375,
      },
      {
        id: "fee-3",
        label: "ضريبة القيمة المضافة",
        basis: "15% على العمولات",
        rate: 15,
        amount: 195,
      },
    ],
    note:
      "يُرجى من الإدارة المستلمة التحقق من مطابقة بيانات الحساب والرقم المرجعي قبل ترحيل القيد، وتأكيد الاستلام عبر نظام المراسلات الداخلية خلال ساعة عمل واحدة من وقت التنفيذ. تُعد هذه الوثيقة سندًا رسميًا للتسوية ولا تُقبل أي تعديلات عليها بعد الاعتماد الإلكتروني.",
    footerNote:
      "صدرت هذه الوثيقة إلكترونيًا من نظام العمليات المصرفية المركزي، وتُعتمد دون توقيع يدوي. أي نسخة مطبوعة تُعد نسخة غير خاضعة للرقابة.",
    preparedBy: "نورة عبدالعزيز الحربي",
    preparedTitle: "أخصائي عمليات مصرفية",
    reviewedBy: "فيصل سعد القحطاني",
    reviewedTitle: "مدير مراقبة التحويلات",
    authorizedBy: "عبدالله محمد الدوسري",
    authorizedTitle: "المدير التنفيذي للعمليات",
    showStamp: true,
    verificationCode: "9F2A-71C4-8D03-6B11",
    logoOverrides: { seal: null, header: null },
    logoScales: { seal: 1, header: 1 },
    overlays: createDefaultOverlays(),
    textStyles: createDefaultTextStyles(),
    boxStyles: createDefaultBoxStyles(),
    customBoxes: [],
  };
}

export const CURRENCIES = [
  { code: "SAR", label: "ريال سعودي", short: "ر.س" },
  { code: "USD", label: "دولار أمريكي", short: "USD" },
  { code: "EUR", label: "يورو", short: "EUR" },
  { code: "AED", label: "درهم إماراتي", short: "AED" },
];

export function currencyLabel(code: string): string {
  return CURRENCIES.find((currency) => currency.code === code)?.short ?? code;
}

export function formatNumber(value: number, decimals = 2): string {
  const safe = Number.isFinite(value) ? value : 0;
  return safe.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatMoney(value: number, currency = "SAR"): string {
  return `${formatNumber(value)} ${currencyLabel(currency)}`;
}

export function parseAmount(value: string): number {
  const parsed = Number(value.replace(/,/g, "").trim());
  return Number.isFinite(parsed) ? parsed : 0;
}

const ONES = [
  "",
  "واحد",
  "اثنان",
  "ثلاثة",
  "أربعة",
  "خمسة",
  "ستة",
  "سبعة",
  "ثمانية",
  "تسعة",
  "عشرة",
  "أحد عشر",
  "اثنا عشر",
  "ثلاثة عشر",
  "أربعة عشر",
  "خمسة عشر",
  "ستة عشر",
  "سبعة عشر",
  "ثمانية عشر",
  "تسعة عشر",
];

const TENS = [
  "",
  "عشرة",
  "عشرون",
  "ثلاثون",
  "أربعون",
  "خمسون",
  "ستون",
  "سبعون",
  "ثمانون",
  "تسعون",
];

const HUNDREDS = [
  "",
  "مئة",
  "مئتان",
  "ثلاثمئة",
  "أربعمئة",
  "خمسمئة",
  "ستمئة",
  "سبعمئة",
  "ثمانمئة",
  "تسعمئة",
];

function belowThousand(value: number): string {
  const parts: string[] = [];
  const hundreds = Math.floor(value / 100);
  const remainder = value % 100;
  if (hundreds > 0) parts.push(HUNDREDS[hundreds]);
  if (remainder > 0) {
    if (remainder < 20) {
      parts.push(ONES[remainder]);
    } else {
      const ten = Math.floor(remainder / 10);
      const one = remainder % 10;
      parts.push(one > 0 ? `${ONES[one]} و${TENS[ten]}` : TENS[ten]);
    }
  }
  return parts.filter(Boolean).join(" و");
}

function groupWords(count: number, singular: string, dual: string, plural: string): string {
  if (count === 0) return "";
  if (count === 1) return singular;
  if (count === 2) return dual;
  if (count >= 3 && count <= 10) return `${belowThousand(count)} ${plural}`;
  return `${belowThousand(count)} ${singular}`;
}

function integerToArabicWords(value: number): string {
  const number = Math.max(0, Math.floor(value));
  if (number === 0) return "صفر";
  if (number > 999_999_999) return formatNumber(number, 0);

  const millions = Math.floor(number / 1_000_000);
  const thousands = Math.floor((number % 1_000_000) / 1_000);
  const units = number % 1_000;

  const parts = [
    groupWords(millions, "مليون", "مليونان", "ملايين"),
    groupWords(thousands, "ألف", "ألفان", "آلاف"),
    belowThousand(units),
  ].filter(Boolean);

  return parts.join(" و");
}

const CURRENCY_WORDS: Record<string, { unit: string; sub: string }> = {
  SAR: { unit: "ريال سعودي", sub: "هللة" },
  USD: { unit: "دولار أمريكي", sub: "سنت" },
  EUR: { unit: "يورو", sub: "سنت" },
  AED: { unit: "درهم إماراتي", sub: "فلس" },
};

export function amountInArabicWords(value: number, currency = "SAR"): string {
  const safe = Number.isFinite(value) ? Math.max(0, value) : 0;
  const integer = Math.floor(safe);
  const fraction = Math.round((safe - integer) * 100);
  const names = CURRENCY_WORDS[currency] ?? { unit: currencyLabel(currency), sub: "سنت" };

  const words = `${integerToArabicWords(integer)} ${names.unit}`;
  if (integer === 1) return `${names.unit} واحد فقط لا غير`;
  if (integer === 2) return `${names.unit}ان فقط لا غير`;
  if (fraction > 0) {
    return `${words} و${integerToArabicWords(fraction)} ${names.sub} فقط لا غير`;
  }
  return `${words} فقط لا غير`;
}

const GREGORIAN = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const HIJRI = new Intl.DateTimeFormat("en-GB-u-ca-islamic-nu-latn", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

function safeDate(iso: string): Date | null {
  if (!iso) return null;
  const date = new Date(`${iso}T12:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatGregorian(iso: string): string {
  const date = safeDate(iso);
  return date ? GREGORIAN.format(date).replace(/\//g, " / ") : "—";
}

export function formatHijri(iso: string): string {
  const date = safeDate(iso);
  if (!date) return "—";
  return HIJRI.format(date)
    .replace(/\s*(AH|هـ)$/i, "")
    .replace(/\//g, " / ");
}

export function totalsFor(data: DocumentData) {
  const debit = data.transactionRows.reduce((sum, row) => sum + (row.debit || 0), 0);
  const credit = data.transactionRows.reduce((sum, row) => sum + (row.credit || 0), 0);
  const fees = data.feeRows.reduce((sum, row) => sum + (row.amount || 0), 0);
  const amount = Number.isFinite(data.amount) ? data.amount : 0;
  return {
    debit,
    credit,
    fees,
    amount,
    total: amount + fees,
    count: data.transactionRows.length,
  };
}
