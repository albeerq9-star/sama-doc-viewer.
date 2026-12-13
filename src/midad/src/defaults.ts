import type { Assets, Design, DocContent } from "../types";

export const DEFAULT_CONTENT: DocContent = {
  countryAr: "المملكة العربية السعودية",
  countryEn: "Kingdom of Saudi Arabia.",
  orgAr: "مؤسسة الوليد للإنسانية",
  orgEn: "ALWALEED PHILANTHROPIES",
  officeAr: "مكتب الأمين العام  |  إدارة المنح والمساعدات",
  officeEn: "Office of the Secretary General",
  calligraphyText: "مؤسسة الوليد للإنسانية",
  refNumber: "AWP-2026-2497545",
  day: "الخميس",
  date: "10 / 12 / 2026م",
  subjectLabel: "الموضوع:",
  subject: "إشعار رسمي بالموافقة على صرف منحة مالية",
  recipientLabel: "المستفيد /:",
  recipientHonorific: "المحترم",
  greeting: "السلام عليكم ورحمة الله وبركاته،،،",
  intro:
    "انطلاقًا من رؤية مؤسسة الوليد للإنسانية ورسالتها السامية الهادفة إلى دعم وتمكين الأفراد وتنمية المجتمع، وبناءً على التوجيهات الكريمة من صاحبة السمو الملكي الأميرة لمياء بنت ماجد بن عبدالعزيز آل سعود، الأمين العام للمؤسسة، وبعد دراسة الطلب المقدم من قبلكم واستيفائه لكافة المعايير والضوابط المعتمدة لدى لجنة المنح والمساعدات؛ يسرنا إبلاغكم بالموافقة الرسمية على تخصيص منحة مالية لصالحكم بقيمة إجمالية قدرها {{amountDigits}} دولار أمريكي ({{amountWords}} دولار أمريكي لا غير)، وذلك وفقًا للبيانات الرسمية المعتمدة في الجدول أدناه:",
  beneficiary: {
    name: "محمد عبدالله العتيبي",
    nationality: "المملكة العربية السعودية",
    idNumber: "1098765432",
    bankName: "مصرف الراجحي",
    accountNumber: "SA00 8000 0000 0000 0000",
    amount: "120000",
  },
  amountWords: "مائة وعشرون ألف",
  confirmation:
    "تؤكد المؤسسة أن هذه المنحة تأتي في إطار التزامها المستمر بتعزيز الاستقرار ودعم المبادرات الإنسانية والتنموية، علمًا بأنه قد تم إحالة ملفكم إلى الإدارة المالية لاستكمال إجراءات الصرف وتحويل المبلغ المعتمد إلى حسابكم البنكي الموضح أعلاه وفق الأنظمة والإجراءات المتبعة.",
  closing:
    "متمنين لكم دوام التوفيق والسداد،،، وتفضلوا بقبول فائق التحية والتقدير،،،",
  underTitle: "تحت رعاية وإشراف",
  patronName: "صاحبة السمو الملكي الأميرة لمياء بنت ماجد بن عبدالعزيز آل سعود",
  secretaryTitle: "الأمين العام",
  secretaryName: "صاحبة السمو الملكي الأميرة لمياء بنت ماجد",
  chairmanTitle: "رئيس مجلس الإدارة",
  chairmanName: "صاحب السمو الملكي الأمير الوليد بن طلال",
  footerWebsite: "www.alwaleedphilanthropies.org",
  footerAddress: "مؤسسة الوليد للإنسانية  |  المملكة العربية السعودية - الرياض",
};

export const DEFAULT_DESIGN: Design = {
  accent: "#1c5b3c",
  gold: "#b3975f",
  paper: "#fffefa",
  ink: "#16231d",
  fontFamily: "naskh",
  contentScale: 1,
  logoScale: 1,
  calligraphyScale: 1,
  photoScale: 1,
  portraitSealScale: 1,
  footerStampScale: 1,
  frameStyle: "thin",
  showWatermark: true,
  showFrame: true,
  showPhoto: true,
  showPortraitSeal: true,
  showFooterStamps: true,
  showSignatures: true,
  showCalligraphy: true,
};

export const DEFAULT_ASSETS: Assets = {};

export const THEMES = [
  {
    id: "olive",
    name: "الزيتوني المؤسسي",
    accent: "#1c5b3c",
    gold: "#b3975f",
    paper: "#fffefa",
    ink: "#16231d",
  },
  {
    id: "royal",
    name: "الأزرق الملكي",
    accent: "#1e3f6e",
    gold: "#c0a063",
    paper: "#fffdf9",
    ink: "#142033",
  },
  {
    id: "burgundy",
    name: "العنّابي الفاخر",
    accent: "#6e2837",
    gold: "#c5a264",
    paper: "#fffcf8",
    ink: "#2a1b20",
  },
  {
    id: "graphite",
    name: "الرمادي الراقي",
    accent: "#3f514b",
    gold: "#b3a17b",
    paper: "#fdfdfb",
    ink: "#202825",
  },
  {
    id: "violet",
    name: "البنفسجي الوقور",
    accent: "#4b346b",
    gold: "#bfa475",
    paper: "#fefcff",
    ink: "#241c31",
  },
] as const;

export const FONT_OPTIONS = [
  { id: "naskh", name: "نسخ", family: "'Noto Naskh Arabic', serif", sample: "مؤسسة" },
  { id: "amiri", name: "أميري", family: "'Amiri', serif", sample: "مؤسسة" },
  { id: "cairo", name: "القاهرة", family: "'Cairo', sans-serif", sample: "مؤسسة" },
  { id: "tajawal", name: "تجوال", family: "'Tajawal', sans-serif", sample: "مؤسسة" },
  { id: "kufi", name: "كوفي", family: "'Reem Kufi', sans-serif", sample: "مؤسسة" },
] as const;

export function formatAmount(value: string) {
  const digits = value.replace(/[^\d]/g, "");
  if (!digits) return "0";
  return Number(digits).toLocaleString("en-US");
}

export function cleanNumber(value: string) {
  return value.replace(/[^\d]/g, "").slice(0, 12);
}
