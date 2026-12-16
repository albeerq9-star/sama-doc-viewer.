import type { FontScales, FontSectionId } from '../types/bol';

export const FONT_SCALE_MIN = 70;
export const FONT_SCALE_MAX = 200;
export const FONT_SCALE_STEP = 5;
export const FONT_SCALE_DEFAULT = 100;

export const FONT_SCALE_PRESETS = [90, 100, 115, 130, 150] as const;

export interface FontSectionMeta {
  id: FontSectionId;
  page: 1 | 2;
  group: string;
  labelAr: string;
  shortLabelAr: string;
  isTermClause?: boolean;
}

export const FONT_SECTIONS: FontSectionMeta[] = [
  // === Page 1 ===
  {
    id: 'p1_carrier',
    page: 1,
    group: 'الترويسة',
    labelAr: 'بيانات الناقل (شركة الشحن)',
    shortLabelAr: 'الناقل',
  },
  {
    id: 'p1_title',
    page: 1,
    group: 'الترويسة',
    labelAr: 'عنوان البوليصة وشارة النسخة',
    shortLabelAr: 'العنوان',
  },
  {
    id: 'p1_bl_number',
    page: 1,
    group: 'الترويسة',
    labelAr: 'رقم البوليصة والرمز المرجعي',
    shortLabelAr: 'رقم البوليصة',
  },

  {
    id: 'p1_shipper',
    page: 1,
    group: 'الأطراف والمراجع',
    labelAr: '1. الشاحن / المُصدِّر',
    shortLabelAr: 'الشاحن',
  },
  {
    id: 'p1_consignee',
    page: 1,
    group: 'الأطراف والمراجع',
    labelAr: '2. المُرسَل إليه / المستلم',
    shortLabelAr: 'المستلم',
  },
  {
    id: 'p1_notify',
    page: 1,
    group: 'الأطراف والمراجع',
    labelAr: '3. جهة الإخطار عند الوصول',
    shortLabelAr: 'جهة الإخطار',
  },
  {
    id: 'p1_refs',
    page: 1,
    group: 'الأطراف والمراجع',
    labelAr: '4–7. الأرقام المرجعية والنسخ',
    shortLabelAr: 'المراجع 4–7',
  },
  {
    id: 'p1_service',
    page: 1,
    group: 'الأطراف والمراجع',
    labelAr: 'طريقة الشحن وشروط التسليم',
    shortLabelAr: 'الخدمة والشروط',
  },
  {
    id: 'p1_agent',
    page: 1,
    group: 'الأطراف والمراجع',
    labelAr: 'وكيل التسليم في سيدني',
    shortLabelAr: 'وكيل التسليم',
  },
  {
    id: 'p1_corridor',
    page: 1,
    group: 'الأطراف والمراجع',
    labelAr: 'شريط مسار الشحن البحري',
    shortLabelAr: 'مسار الشحن',
  },

  {
    id: 'p1_routing',
    page: 1,
    group: 'المسار والموانئ',
    labelAr: '8–15. السفينة والموانئ والتواريخ',
    shortLabelAr: 'الموانئ والسفينة',
  },

  {
    id: 'p1_cargo_header',
    page: 1,
    group: 'الشحنة والمركبة',
    labelAr: 'عنوان وترويسة جدول الشحنة',
    shortLabelAr: 'ترويسة الشحنة',
  },
  {
    id: 'p1_container',
    page: 1,
    group: 'الشحنة والمركبة',
    labelAr: 'الحاوية والأختام والعدد',
    shortLabelAr: 'الحاوية والأختام',
  },
  {
    id: 'p1_vehicle_title',
    page: 1,
    group: 'الشحنة والمركبة',
    labelAr: 'اسم السيارة واللون الذهبي',
    shortLabelAr: 'اسم السيارة واللون',
  },
  {
    id: 'p1_vin',
    page: 1,
    group: 'الشحنة والمركبة',
    labelAr: 'رقم الهيكل (VIN)',
    shortLabelAr: 'رقم الهيكل',
  },
  {
    id: 'p1_vehicle_specs',
    page: 1,
    group: 'الشحنة والمركبة',
    labelAr: 'المواصفات الفنية للمركبة',
    shortLabelAr: 'المواصفات الفنية',
  },
  {
    id: 'p1_weights',
    page: 1,
    group: 'الشحنة والمركبة',
    labelAr: 'الوزن والحجم والأبعاد',
    shortLabelAr: 'الوزن والحجم',
  },
  {
    id: 'p1_handling',
    page: 1,
    group: 'الشحنة والمركبة',
    labelAr: 'فقرة تعليمات المناولة والأمن الحيوي',
    shortLabelAr: 'تعليمات المناولة',
  },
  {
    id: 'p1_summary',
    page: 1,
    group: 'الشحنة والمركبة',
    labelAr: 'الإجمالي والقيمة المصرح بها',
    shortLabelAr: 'القيمة والإجمالي',
  },

  {
    id: 'p1_charges',
    page: 1,
    group: 'الرسوم والإصدار والتوقيع',
    labelAr: '16. جدول أجور الشحن والرسوم',
    shortLabelAr: 'أجور الشحن',
  },
  {
    id: 'p1_receipt_clause',
    page: 1,
    group: 'الرسوم والإصدار والتوقيع',
    labelAr: 'فقرة إقرار الاستلام القانوني',
    shortLabelAr: 'إقرار الاستلام',
  },
  {
    id: 'p1_issue',
    page: 1,
    group: 'الرسوم والإصدار والتوقيع',
    labelAr: 'مكان وتاريخ الإصدار',
    shortLabelAr: 'مكان وتاريخ الإصدار',
  },
  {
    id: 'p1_signature',
    page: 1,
    group: 'الرسوم والإصدار والتوقيع',
    labelAr: 'بيانات التوقيع والمفوّض',
    shortLabelAr: 'التوقيع',
  },
  {
    id: 'p1_footer',
    page: 1,
    group: 'الرسوم والإصدار والتوقيع',
    labelAr: 'الشريط العلوي وتذييل الصفحة',
    shortLabelAr: 'التذييل',
  },

  // === Page 2 ===
  {
    id: 'p2_header',
    page: 2,
    group: 'الترويسة والملخص',
    labelAr: 'ترويسة محضر الفحص والأرقام',
    shortLabelAr: 'ترويسة المحضر',
  },
  {
    id: 'p2_summary',
    page: 2,
    group: 'الترويسة والملخص',
    labelAr: 'ملخص المركبة وبيانات المعاينة',
    shortLabelAr: 'ملخص المعاينة',
  },

  {
    id: 'p2_zones',
    page: 2,
    group: 'الفحص والقوائم والتوقيعات',
    labelAr: 'أ. نقاط فحص الهيكل (10 نقاط)',
    shortLabelAr: 'نقاط الفحص',
  },
  {
    id: 'p2_remarks',
    page: 2,
    group: 'الفحص والقوائم والتوقيعات',
    labelAr: 'فقرة ملاحظات المعاين',
    shortLabelAr: 'ملاحظات المعاين',
  },
  {
    id: 'p2_checklist',
    page: 2,
    group: 'الفحص والقوائم والتوقيعات',
    labelAr: 'ب. قائمة الأمن الحيوي (DAFF)',
    shortLabelAr: 'الأمن الحيوي',
  },
  {
    id: 'p2_accessories',
    page: 2,
    group: 'الفحص والقوائم والتوقيعات',
    labelAr: 'ج. جرد المفاتيح والملحقات',
    shortLabelAr: 'الملحقات',
  },
  {
    id: 'p2_signoff',
    page: 2,
    group: 'الفحص والقوائم والتوقيعات',
    labelAr: 'توقيعات التسليم والاستلام',
    shortLabelAr: 'التوقيعات',
  },

  {
    id: 'p2_terms_head',
    page: 2,
    group: 'الشروط والأحكام',
    labelAr: 'عنوان قسم الشروط والأحكام',
    shortLabelAr: 'عنوان الشروط',
    isTermClause: true,
  },
  {
    id: 'p2_term_1',
    page: 2,
    group: 'الشروط والأحكام',
    labelAr: 'بند 1: القانون والاتفاقيات المطبقة',
    shortLabelAr: 'بند 1',
    isTermClause: true,
  },
  {
    id: 'p2_term_2',
    page: 2,
    group: 'الشروط والأحكام',
    labelAr: 'بند 2: نطاق مسؤولية الناقل',
    shortLabelAr: 'بند 2',
    isTermClause: true,
  },
  {
    id: 'p2_term_3',
    page: 2,
    group: 'الشروط والأحكام',
    labelAr: 'بند 3: صحة بيانات الشاحن والمركبة',
    shortLabelAr: 'بند 3',
    isTermClause: true,
  },
  {
    id: 'p2_term_4',
    page: 2,
    group: 'الشروط والأحكام',
    labelAr: 'بند 4: التثبيت والسلامة',
    shortLabelAr: 'بند 4',
    isTermClause: true,
  },
  {
    id: 'p2_term_5',
    page: 2,
    group: 'الشروط والأحكام',
    labelAr: 'بند 5: الجمارك والأمن الحيوي الأسترالي',
    shortLabelAr: 'بند 5',
    isTermClause: true,
  },
  {
    id: 'p2_term_6',
    page: 2,
    group: 'الشروط والأحكام',
    labelAr: 'بند 6: أجور الشحن وحق الحجز',
    shortLabelAr: 'بند 6',
    isTermClause: true,
  },
  {
    id: 'p2_term_7',
    page: 2,
    group: 'الشروط والأحكام',
    labelAr: 'بند 7: التأمين البحري وحدود التعويض',
    shortLabelAr: 'بند 7',
    isTermClause: true,
  },
  {
    id: 'p2_term_8',
    page: 2,
    group: 'الشروط والأحكام',
    labelAr: 'بند 8: المعاينة والإخطار بالمطالبات',
    shortLabelAr: 'بند 8',
    isTermClause: true,
  },

  {
    id: 'p2_footer',
    page: 2,
    group: 'التذييل',
    labelAr: 'الشريط العلوي وتذييل الصفحة 2',
    shortLabelAr: 'تذييل ص2',
  },
];

export const FONT_SECTION_MAP: Record<FontSectionId, FontSectionMeta> = FONT_SECTIONS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<FontSectionId, FontSectionMeta>
);

export const TERM_SECTION_IDS: FontSectionId[] = FONT_SECTIONS.filter((s) => s.isTermClause).map(
  (s) => s.id
);

export const PAGE_1_SECTION_IDS: FontSectionId[] = FONT_SECTIONS.filter((s) => s.page === 1).map(
  (s) => s.id
);

export const PAGE_2_SECTION_IDS: FontSectionId[] = FONT_SECTIONS.filter((s) => s.page === 2).map(
  (s) => s.id
);

export function clampFontScale(value: number): number {
  if (!Number.isFinite(value)) return FONT_SCALE_DEFAULT;
  return Math.min(FONT_SCALE_MAX, Math.max(FONT_SCALE_MIN, Math.round(value)));
}

export function createDefaultFontScales(): FontScales {
  const result = {} as FontScales;
  for (const s of FONT_SECTIONS) {
    result[s.id] = FONT_SCALE_DEFAULT;
  }
  return result;
}

export function sanitizeFontScales(raw?: Partial<Record<string, unknown>> | null): FontScales {
  const base = createDefaultFontScales();
  if (!raw || typeof raw !== 'object') return base;
  for (const s of FONT_SECTIONS) {
    const val = raw[s.id];
    if (typeof val === 'number' && Number.isFinite(val)) {
      base[s.id] = clampFontScale(val);
    }
  }
  return base;
}

export function countModifiedFontScales(scales: FontScales, page?: 1 | 2): number {
  return FONT_SECTIONS.filter(
    (s) => (page === undefined || s.page === page) && (scales[s.id] ?? FONT_SCALE_DEFAULT) !== FONT_SCALE_DEFAULT
  ).length;
}
