export type DocumentRow = {
  id: string;
  label: string;
  value: string;
  ltr?: boolean;
  emphasis?: boolean;
};

export type SectionId =
  | "header"
  | "addressee"
  | "body"
  | "transaction"
  | "fees"
  | "note"
  | "footer"
  | "brand";

export type LogoSlot = "wordmark" | "headerSeal" | "emblem" | "footerSeal" | "signature";

export type LogoOverrides = Partial<Record<LogoSlot, string>>;
export type LogoScales = Partial<Record<LogoSlot, number>>;

/** Base rendered size of every replaceable logo inside the document (px). */
export const logoBaseSize: Record<LogoSlot, { width: number; height: number }> = {
  wordmark: { width: 196, height: 54 },
  headerSeal: { width: 66, height: 66 },
  emblem: { width: 80, height: 54 },
  footerSeal: { width: 94, height: 94 },
  signature: { width: 128, height: 37 },
};

export const MIN_LOGO_SCALE = 0.5;
export const MAX_LOGO_SCALE = 1.8;

export type DocumentData = {
  date: string;
  reference: string;
  department: string;
  city: string;

  addresseeBank: string;
  addresseeDepartment: string;
  subject: string;

  salutation: string;
  preambleLead: string;
  institution: string;
  preambleMiddle: string;
  beneficiary: string;
  closing: string;

  transactionRows: DocumentRow[];

  feeIntro: string;
  feeRows: DocumentRow[];
  completionNote: string;

  noteTitle: string;
  noteText: string;

  contactTitle: string;
  phone: string;
  availability: string;
  contactLine1: string;
  contactLine2: string;
  stampLine1: string;
  stampLine2: string;
  stampCaption: string;
  signatureCaption: string;

  logoOverrides: LogoOverrides;
  logoScales: LogoScales;
};

export const defaultDocument: DocumentData = {
  date: "15 أكتوبر 2026م",
  reference: "SAMA-INT-2026/89420",
  department: "الإدارة العامة للتحويلات والمدفعات المالية",
  city: "الرياض - المملكة العربية السعودية",

  addresseeBank: "مصرف الراجحي",
  addresseeDepartment: "قسم التحويلات الداخلية.",
  subject: "إشعار بتحويل مبلغ مساعدة مالية وتفاصيل الرسوم المستحقة",

  salutation: "تحية طيبة وبعد،",
  preambleLead: "نفيدكم بموجب هذا الخطاب الرسمي الصادر عن",
  institution: "البنك المركزي السعودي",
  preambleMiddle:
    "، بأنه قد تقرر اعتماد وتحويل مبلغ المساعدة المالية الصادرة من مؤسسة البنك المركزي السعودي، وذلك لـ",
  beneficiary: "إبراهيم محمد عبدالعزيز الدرعان.",
  closing: "مع خالص التقدير والاحترام،",

  transactionRows: [
    { id: "tx-1", label: "المرسل", value: "البنك المركزي السعودي." },
    { id: "tx-2", label: "الجنسية", value: "سعودي." },
    { id: "tx-3", label: "اسم المستفيد", value: "إبراهيم محمد عبدالعزيز الدرعان." },
    {
      id: "tx-4",
      label: "رقم الحساب",
      value: "SA6080000226608010139770",
      ltr: true,
    },
    { id: "tx-5", label: "اسم البنك", value: "مصرف الراجحي." },
    {
      id: "tx-6",
      label: "مبلغ المساعدة المالية المعتمد",
      value: "2,000,000 ريال سعودي.",
      emphasis: true,
    },
    { id: "tx-7", label: "المبلغ كتابة", value: "أثنان مليون ريال سعودي فقط لا غير." },
    { id: "tx-8", label: "الغرض", value: "مساعدة مالية بسمية" },
  ],

  feeIntro:
    "وفقاً للأنظمة المالية والتنفيذية الخاصة بالتحويلات الداخلية، يرجى العلم بوجوب رسوم إدارية وإجراءات تخص التحويلات الداخلية تُزام عملية إيداع في الحساب المستفيد النهائي.",
  feeRows: [
    {
      id: "fee-1",
      label: "رسوم إكمال إجراءات الإيداع تخص تحويلات داخلية",
      value: "64,650 ريال سعودي.",
      emphasis: true,
    },
    {
      id: "fee-2",
      label: "طريقة السداد",
      value: "تدفع على حساب المرسل إليكم.",
    },
    {
      id: "fee-3",
      label: "المهلة الزمنية لإكمال المعاملة",
      value: "24 إلى 48 ساعة عمل من تاريخ الإشعار.",
    },
  ],
  completionNote:
    "نستكمل إجراءات تحرير المبلغ وإيداعه في الحساب المذكور. فور تأكيد تسوية الرسوم المترتبة على العملية المصرفية.",

  noteTitle: "ملاحظة هامة:",
  noteText:
    "تعتبر هذه الوثيقة إشعاراً صادراً عن البنك المركزي السعودي ولا تعتبر سنداً تنفيذياً لإعادة الصرف. إلا بعد إكمال متطلبات المعاملات والرسوم المقررة.",

  contactTitle: "بيانات التواصل",
  phone: "8001256666",
  availability: "المساعدة والاستفسار على مدار الساعة 24/7",
  contactLine1: "إدارة العمليات والتحويلات الدولية",
  contactLine2: "البنك المركزي السعودي (SAMA)",
  stampLine1: "البنك المركزي السعودي",
  stampLine2: "المملكة العربية السعودية",
  stampCaption: "ختم وتوقيع البنك المركزي السعودي",
  signatureCaption: "(ختم وتوقيع الإدارة المختصة)",

  logoOverrides: {},
  logoScales: {},
};

/** Returns a deep copy so editing never mutates the original template. */
export function createDefaultDocument(): DocumentData {
  return JSON.parse(JSON.stringify(defaultDocument)) as DocumentData;
}

export const STORAGE_KEY = "sama-notice-document-v2";

export const logoSlots: {
  key: LogoSlot;
  label: string;
  hint: string;
  aspect: string;
}[] = [
  { key: "wordmark", label: "شعار البنك (النصي)", hint: "أعلى يمين الوثيقة", aspect: "h-[38px] w-[110px]" },
  { key: "headerSeal", label: "الشعار الدائري بالترويسة", hint: "بجانب اسم البنك", aspect: "h-[40px] w-[40px] rounded-full" },
  { key: "emblem", label: "الشعار الوطني", hint: "النخلة والسيفان بالأعلى", aspect: "h-[40px] w-[58px]" },
  { key: "footerSeal", label: "الختم الرسمي المركزي", hint: "وسط التذييل", aspect: "h-[46px] w-[46px] rounded-full" },
  { key: "signature", label: "التوقيع", hint: "أسفل بيانات التواصل", aspect: "h-[32px] w-[72px]" },
];
