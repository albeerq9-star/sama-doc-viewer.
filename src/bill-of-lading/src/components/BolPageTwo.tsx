import React, { useMemo } from 'react';
import { Check } from 'lucide-react';
import { INSPECTION_ZONES, ZONE_STATUS_META } from '../data/defaultBol';
import type { BillOfLadingData, FontSectionId, InspectionZoneId } from '../types/bol';
import { formatDisplayDate, formatNumber } from '../utils/codes';
import { useFontSection } from './FontScaleContext';
import { CarrierEmblem, FrameCorners, PaintSwatch, SignatureStroke } from './MaritimeMarks';
import { VehicleInspectionDiagram } from './VehicleInspectionDiagram';

interface Props {
  data: BillOfLadingData;
  onCycleZone: (id: InspectionZoneId) => void;
  onToggleChecklist: (group: 'checklist' | 'accessories', id: string) => void;
  isExpanded?: boolean;
}

const TERMS_CLAUSES: {
  n: string;
  sectionId: FontSectionId;
  titleAr: string;
  titleEn: string;
  ar: string;
  en: string;
}[] = [
  {
    n: '1',
    sectionId: 'p2_term_1',
    titleAr: 'القانون والاتفاقيات المطبقة',
    titleEn: 'Paramount Clause',
    ar: 'تخضع هذه البوليصة لقواعد لاهاي-فيسبي (Hague-Visby Rules) أو التشريع البحري الوطني الآمر في بلد الشحن أو التفريغ بحسب الأحوال، ويشمل ذلك نظام النقل البحري السعودي وقانون نقل البضائع بحراً الأسترالي لعام 1991 عند انطباقه.',
    en: 'This Bill of Lading is subject to the Hague-Visby Rules or mandatorily applicable national maritime legislation, including the Australian Carriage of Goods by Sea Act 1991 where compulsorily applicable.',
  },
  {
    n: '2',
    sectionId: 'p2_term_2',
    titleAr: 'نطاق مسؤولية الناقل',
    titleEn: 'Period of Responsibility',
    ar: 'تبدأ مسؤولية الناقل من لحظة استلام الحاوية المغلقة والمختومة في ميناء الشحن وحتى تسليمها في ميناء التفريغ. لا يُسأل الناقل عن الأعطال الميكانيكية أو الكهربائية الداخلية غير الظاهرة عند الاستلام.',
    en: 'Carrier responsibility applies from receipt of the sealed container at the Port of Loading until delivery at the Port of Discharge, excluding latent mechanical or electrical defects not externally apparent.',
  },
  {
    n: '3',
    sectionId: 'p2_term_3',
    titleAr: 'صحة بيانات الشاحن والمركبة',
    titleEn: 'Shipper’s Particulars',
    ar: 'يضمن الشاحن دقة رقم الهيكل (VIN) والموديل واللون والوزن الصافي والإجمالي المتحقق منه (SOLAS VGM) وملكية المركبة وخلوها من أي رهون أو قيود تمنع تصديرها من المملكة العربية السعودية.',
    en: 'The Shipper warrants the accuracy of VIN, model, colour, SOLAS VGM weight, and clear unencumbered title permitting lawful export from the Kingdom of Saudi Arabia.',
  },
  {
    n: '4',
    sectionId: 'p2_term_4',
    titleAr: 'التثبيت والسلامة (UN 3166 / 3171)',
    titleEn: 'Dangerous Goods & Stowage',
    ar: 'تُشحن المركبة وفق متطلبات المدونة البحرية الدولية للبضائع الخطرة (IMDG SP 961) مع فصل البطارية وإبقاء الوقود عند ربع الخزان أو أقل وتثبيتها بأحزمة مخصصة دون أي مواد قابلة للاشتعال أو أمتعة شخصية.',
    en: 'The vehicle is tendered in compliance with IMDG Code SP 961, battery isolated, fuel at or below one-quarter tank, securely lashed, and free of loose flammables or personal effects.',
  },
  {
    n: '5',
    sectionId: 'p2_term_5',
    titleAr: 'الجمارك والأمن الحيوي الأسترالي',
    titleEn: 'Australian Customs & Biosecurity',
    ar: 'يتحمل الشاحن والمُرسَل إليه استيفاء موافقة استيراد المركبة (ROVER/VIA) واشتراطات وزارة الزراعة والأمن الحيوي الأسترالية (DAFF) وإقرار خلو المركبة من الأسبستوس وأي رسوم فحص أو تعقيم أو حجر إضافية في سيدني.',
    en: 'Merchant is responsible for valid Australian Vehicle Import Approval (ROVER/VIA), DAFF biosecurity cleanliness, asbestos-free compliance, and any inspection, quarantine, or cleaning charges at Sydney.',
  },
  {
    n: '6',
    sectionId: 'p2_term_6',
    titleAr: 'أجور الشحن وحق الحجز',
    titleEn: 'Freight, Demurrage & Lien',
    ar: 'تُعد أجور الشحن المدفوعة مسبقاً مستحقة بالكامل فور تحميل البضاعة وغير قابلة للاسترداد. وللناقل حق حجز الشحنة ضماناً لسداد أي أجور أو غرامات تأخير حاويات (Demurrage/Detention) أو مصاريف مستحقة.',
    en: 'Prepaid freight is deemed fully earned upon loading and non-returnable. The Carrier holds a lien on the Goods for all unpaid freight, demurrage, detention, storage, and related charges.',
  },
  {
    n: '7',
    sectionId: 'p2_term_7',
    titleAr: 'التأمين البحري وحدود التعويض',
    titleEn: 'Marine Insurance & Valuation',
    ar: 'لا تتجاوز مسؤولية الناقل الحدود القانونية المقررة في قواعد لاهاي-فيسبي ما لم يُصرَّح بقيمة أعلى ويُبرم تأمين بحري شامل (All-Risk) وفق وثيقة تأمين مستقلة تغطي القيمة المصرح بها للمركبة.',
    en: 'Carrier liability is limited in accordance with applicable Hague-Visby limits unless higher value is declared and separate All-Risk marine cargo insurance covers the declared vehicle value.',
  },
  {
    n: '8',
    sectionId: 'p2_term_8',
    titleAr: 'المعاينة عند الوصول والإخطار بالمطالبات',
    titleEn: 'Delivery Inspection & Claims',
    ar: 'يجب فحص الختم الأمني والمركبة فور فتح الحاوية في سيدني وتدوين أي ملاحظة خطياً قبل الاستلام أو خلال (3) أيام للأضرار غير الظاهرة، وتسقط المطالبات بمضي سنة واحدة من تاريخ التسليم.',
    en: 'Seal and vehicle must be inspected upon de-stuffing in Sydney. Written notice of apparent loss/damage must be given at delivery (or within 3 days if concealed); suit is time-barred after one year.',
  },
];

export const BolPageTwo: React.FC<Props> = ({
  data,
  onCycleZone,
  onToggleChecklist,
  isExpanded = false,
}) => {
  const { sec, fontMode } = useFontSection();
  const mode = data.languageMode;
  const isEn = mode === 'en';
  const isArOnly = mode === 'ar';
  const isBi = mode === 'bilingual';
  const dir = isEn ? 'ltr' : 'rtl';
  const pick = (ar: string, en: string) => (isEn ? en : ar);

  const issueCount = useMemo(
    () => Object.values(data.inspection.zones).filter((s) => s !== 'OK').length,
    [data.inspection.zones]
  );

  const sheetClasses = [
    'a4-sheet p-[16px] text-[#1A2433]',
    data.options.autoExpandPages ? 'a4-auto-expand' : '',
    isExpanded ? 'is-expanded' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article
      dir={dir}
      lang={isEn ? 'en' : 'ar'}
      className={sheetClasses}
      aria-label={isEn ? 'Vehicle Condition Report & Terms - Page 2' : 'محضر فحص المركبة والشروط - الصفحة الثانية'}
    >
      {/* Subtle screen-only A4 height guide while editing font sizes */}
      {fontMode && isExpanded && data.options.autoExpandPages && (
        <div
          className="no-print pointer-events-none absolute inset-x-0 z-30 border-t border-dashed border-[#B47412]/75 flex justify-end px-5"
          style={{ top: '1123px' }}
          aria-hidden="true"
        >
          <span className="-mt-[15px] bg-[#FDF5E6]/95 border border-[#B47412]/50 text-[#875408] text-[8px] font-semibold px-1.5 py-[1px] rounded-[2px] shadow-2xs">
            حد صفحة A4 القياسية (297 مم)
          </span>
        </div>
      )}

      <div className="bol-outer-frame">
        <div className="bol-inner-frame overflow-hidden">
          <FrameCorners />

          {/* Top micro-bar */}
          <div
            {...sec('p2_footer', { hideBadge: true })}
            className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 px-3 py-[3px] bg-[#0F2238] text-[#E9DFC6] fs-[7] leading-none"
          >
            <span className="font-mono-code tracking-[0.08em]" dir="ltr">
              ANNEX A • VEHICLE CONDITION REPORT &amp; TERMS OF CARRIAGE
            </span>
            <span className="font-mono-code text-[#E6CC84]" dir="ltr">
              REF: {data.blNumber}
            </span>
            <span className="font-medium">
              {isEn ? 'PAGE 2 OF 2' : isArOnly ? 'صفحة 2 من 2' : 'صفحة 2 من 2 • PAGE 2/2'}
            </span>
          </div>

          {/* Continuation Header */}
          <header
            {...sec('p2_header')}
            className="flex flex-wrap items-center justify-between gap-3 px-3 py-2 border-b-[1.5px] border-[#0F2238] bg-gradient-to-b from-white to-[#F8F5EC]/70"
          >
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <CarrierEmblem className="w-9 h-9 shrink-0" />
              <div className="min-w-0">
                <h2 className="font-display-ar fs-[15] font-bold text-[#0F2238] leading-tight">
                  {isEn
                    ? 'Pre-Shipment Vehicle Condition Report & Terms'
                    : 'محضر فحص ومعاينة المركبة قبل الشحن والشروط العامة'}
                </h2>
                {isBi && (
                  <div className="font-mono-code fs-[6.8] uppercase tracking-[0.06em] text-[#6B521B]" dir="ltr" style={{ textAlign: 'right' }}>
                    PRE-SHIPMENT VEHICLE CONDITION REPORT (VCR) &amp; TERMS OF CARRIAGE
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0 fs-[7]">
              <div className="px-2 py-1 bg-[#F6F1E3] border border-[#C4A04E]/70 rounded-[2px] text-center">
                <div className="fs-[5.9] text-[#6B521B] font-semibold">
                  {isEn ? 'REPORT NO.' : 'رقم محضر الفحص'}
                </div>
                <div className="font-mono-code fs-[8] font-bold text-[#0F2238]" dir="ltr">
                  {data.inspection.reportNo}
                </div>
              </div>
              <div className="px-2 py-1 bg-[#F2F4F7] border border-[#BCC4CF] rounded-[2px] text-center">
                <div className="fs-[5.9] text-[#526071] font-semibold">
                  {isEn ? 'B/L NO.' : 'رقم البوليصة'}
                </div>
                <div className="font-mono-code fs-[8] font-bold text-[#0F2238]" dir="ltr">
                  {data.blNumber}
                </div>
              </div>
            </div>
          </header>

          {/* SECTION A: PHOTO RECORD & VERIFICATION SUMMARY */}
          <section className="grid grid-cols-12 border-b border-[#0F2238]">
            {/* Photo */}
            <div className="col-span-5 p-2.5 border-e border-[#BCC4CF] bg-[#FAF9F5]">
              <figure className="border border-[#9A7B38]/75 bg-white p-1 rounded-[2px]">
                {data.vehicle.photoUrl ? (
                  <img
                    src={data.vehicle.photoUrl}
                    alt={`${data.vehicle.makeEn} ${data.vehicle.modelEn} - ${data.vehicle.colorEn}`}
                    className="w-full h-[154px] object-cover object-center block"
                  />
                ) : (
                  <div className="w-full h-[142px] flex items-center justify-center bg-[#F2F4F7] text-[8px] text-[#64748B]">
                    {isEn ? 'No inspection photo attached' : 'لا توجد صورة مرفقة'}
                  </div>
                )}
                <figcaption className="flex items-center justify-between pt-1 px-0.5 text-[6.1px] text-[#526071] font-mono-code" dir="ltr">
                  <span>PRE-LOADING • {data.routing.polCode}</span>
                  <span>{formatDisplayDate(data.inspection.inspectionDate)}</span>
                </figcaption>
              </figure>
            </div>

            {/* Metadata & Verdict */}
            <div
              {...sec('p2_summary')}
              className="col-span-7 min-w-0 p-2.5 flex flex-col justify-between"
            >
              <div className="flex flex-wrap items-start justify-between gap-2 pb-1.5 border-b border-[#D8C89B]">
                <div className="min-w-0 flex-1">
                  <div className="fs-[11] font-bold text-[#0F2238] leading-tight">
                    {isEn
                      ? `${data.vehicle.year} ${data.vehicle.makeEn} ${data.vehicle.modelEn}`
                      : `${data.vehicle.makeAr} ${data.vehicle.modelAr} — ${data.vehicle.year}`}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 mt-1">
                    <PaintSwatch
                      hex={data.vehicle.colorHex}
                      light={data.vehicle.colorHexLight}
                      dark={data.vehicle.colorHexDark}
                      size="sm"
                    />
                    <span className="fs-[7.8] font-semibold text-[#334155]">
                      {pick(data.vehicle.colorAr, data.vehicle.colorEn)}
                    </span>
                    <span className="font-mono-code fs-[6.8] text-[#745A20]" dir="ltr">
                      ({data.vehicle.colorCode})
                    </span>
                  </div>
                </div>

                <div
                  className={`px-2 py-1 rounded-[2px] border text-center shrink-0 ${
                    issueCount === 0
                      ? 'bg-[#ECF5F3] border-[#1B5E52]/50 text-[#154A40]'
                      : 'bg-[#FDF5E6] border-[#B47412]/50 text-[#875408]'
                  }`}
                >
                  <div className="fs-[7.4] font-bold leading-tight">
                    {issueCount === 0
                      ? isEn
                        ? 'PASSED — CLEAN'
                        : 'سليمة ومطابقة للشحن'
                      : isEn
                      ? `${issueCount} NOTE(S) RECORDED`
                      : `تم تسجيل ${issueCount} ملاحظة`}
                  </div>
                  <div className="font-mono-code fs-[5.9] opacity-85" dir="ltr">
                    {issueCount === 0 ? '10/10 ZONES OK' : `${10 - issueCount}/10 ZONES OK`}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 fs-[7.3] my-1.5">
                <div className="border-b border-dotted border-[#CBD2DC] pb-1 min-w-0">
                  <div className="fs-[6.2] text-[#64748B]">{isEn ? 'VIN / CHASSIS NO.' : 'رقم الهيكل (VIN)'}</div>
                  <div className="font-mono-code font-bold text-[#0F2238] fs-[8.2] tracking-[0.06em]" dir="ltr" style={{ textAlign: isEn ? 'left' : 'right' }}>
                    {data.vehicle.vin}
                  </div>
                </div>
                <div className="border-b border-dotted border-[#CBD2DC] pb-1 min-w-0">
                  <div className="fs-[6.2] text-[#64748B]">{isEn ? 'CONTAINER / SEAL' : 'الحاوية / الختم الأمني'}</div>
                  <div className="font-mono-code font-semibold text-[#0F2238] fs-[7.6]" dir="ltr" style={{ textAlign: isEn ? 'left' : 'right' }}>
                    {data.container.containerNo} / {data.container.sealNo}
                  </div>
                </div>
                <div className="border-b border-dotted border-[#CBD2DC] pb-1 min-w-0">
                  <div className="fs-[6.2] text-[#64748B]">{isEn ? 'INSPECTION LOCATION' : 'موقع المعاينة'}</div>
                  <div className="font-medium text-[#0F2238] leading-tight">
                    {pick(data.inspection.inspectedAtAr, data.inspection.inspectedAtEn)}
                  </div>
                </div>
                <div className="border-b border-dotted border-[#CBD2DC] pb-1 min-w-0">
                  <div className="fs-[6.2] text-[#64748B]">{isEn ? 'INSPECTION DATE / SURVEYOR' : 'تاريخ الفحص / المفتش'}</div>
                  <div className="font-medium text-[#0F2238] leading-tight">
                    <span className="font-mono-code" dir="ltr">{formatDisplayDate(data.inspection.inspectionDate)}</span>
                    {' • '}
                    {data.signatory.inspectorName.split('/')[0].trim()}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="fs-[6.2] text-[#64748B]">{isEn ? 'ODOMETER READING' : 'قراءة العداد عند التحميل'}</div>
                  <div className="font-mono-code font-bold text-[#0F2238]" dir="ltr" style={{ textAlign: isEn ? 'left' : 'right' }}>
                    {formatNumber(data.vehicle.odometerKm)} km
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-x-1 fs-[6.2] text-[#64748B] mb-0.5">
                    <span>{isEn ? 'FUEL / CHARGE LEVEL' : 'مستوى الوقود (الحد ≤ 25%)'}</span>
                    <span className="font-mono-code font-bold text-[#0F2238]" dir="ltr">{data.vehicle.fuelLevelPct}%</span>
                  </div>
                  <div className="w-full h-2 bg-[#E5E8EC] rounded-[1px] overflow-hidden border border-[#BCC4CF] relative" dir="ltr">
                    <div
                      className="h-full transition-all"
                      style={{
                        width: `${Math.min(100, Math.max(2, data.vehicle.fuelLevelPct))}%`,
                        backgroundColor: data.vehicle.fuelLevelPct <= 25 ? '#1B5E52' : '#B47412',
                      }}
                    />
                    <span className="absolute top-0 bottom-0 left-1/4 w-[1px] bg-[#0F2238]/60" title="25% limit" />
                  </div>
                </div>
              </div>

              <div className="fs-[6.7] text-[#475569] bg-[#F6F1E3]/65 border border-[#D8C89B] rounded-[2px] px-2 py-1 leading-[1.35]">
                <strong className="text-[#6B521B]">{isEn ? 'Route: ' : 'خط السير: '}</strong>
                {pick(data.routing.portOfLoadingAr, data.routing.portOfLoadingEn)} ({data.routing.polCode})
                {isEn ? ' → ' : ' ← '}
                {pick(data.routing.portOfDischargeAr, data.routing.portOfDischargeEn)} ({data.routing.podCode})
                {' • '}
                <span className="font-mono-code" dir="ltr">{data.routing.vesselName} {data.routing.voyageNo}</span>
              </div>
            </div>
          </section>

          {/* SECTION B: INTERACTIVE BODY INSPECTION DIAGRAM */}
          <section className="border-b border-[#0F2238]">
            <div
              {...sec('p2_zones', { hideBadge: true })}
              className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-3 py-[3.5px] bg-[#EFECE3] border-b border-[#BCC4CF]"
            >
              <span className="fs-[7.8] font-bold text-[#0F2238]">
                {isEn
                  ? 'A. EXTERIOR & CABIN INSPECTION DIAGRAM (10 POINTS)'
                  : 'أ. مخطط فحص الهيكل الخارجي والمقصورة (10 نقاط معاينة)'}
              </span>
              <div className="flex flex-wrap items-center gap-2 fs-[6.3]">
                <span className="no-print text-[#745A20] font-medium">
                  {isEn ? 'Click any point to cycle status' : 'انقر على أي نقطة لتغيير حالتها'}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {(['OK', 'S', 'D', 'N'] as const).map((k) => (
                    <span key={k} className="inline-flex items-center gap-1 text-[#334155]">
                      <span className="w-2 h-2 rounded-full inline-block shrink-0" style={{ backgroundColor: ZONE_STATUS_META[k].fill }} />
                      <span className="font-mono-code font-semibold fs-[6.1]" dir="ltr">{k}</span>
                      <span className="fs-[6.2] font-medium">
                        {isEn ? ZONE_STATUS_META[k].labelEn : ZONE_STATUS_META[k].labelAr}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-12 gap-2.5 p-2.5 items-center">
              <div className="col-span-6">
                <VehicleInspectionDiagram
                  zones={data.inspection.zones}
                  onCycleZone={onCycleZone}
                  colorHex={data.vehicle.colorHex}
                  colorLight={data.vehicle.colorHexLight}
                  languageMode={mode}
                />
              </div>
              <div className="col-span-6 min-w-0 flex flex-col gap-1">
                <div {...sec('p2_zones')} className="grid grid-cols-2 gap-1 rounded-[2px]">
                  {INSPECTION_ZONES.map((zone) => {
                    const status = data.inspection.zones[zone.id] || 'OK';
                    const meta = ZONE_STATUS_META[status];
                    return (
                      <button
                        type="button"
                        key={zone.id}
                        onClick={() => onCycleZone(zone.id)}
                        className="flex items-center justify-between gap-1 px-1.5 py-[3.5px] border border-[#CFD5DE] bg-white hover:border-[#9A7B38] rounded-[2px] text-start transition-colors cursor-pointer min-w-0"
                      >
                        <span className="flex items-center gap-1 min-w-0">
                          <span
                            className="w-3.5 h-3.5 rounded-full text-white font-mono-code text-[6.5px] font-bold flex items-center justify-center shrink-0"
                            style={{ backgroundColor: meta.fill }}
                          >
                            {zone.num}
                          </span>
                          <span className="fs-[6.9] font-medium text-[#1A2433] leading-tight truncate">
                            {pick(zone.labelAr, zone.labelEn)}
                          </span>
                        </span>
                        <span
                          className={`px-1 py-[1px] rounded-[1.5px] border fs-[6] font-bold shrink-0 ${meta.bg} ${meta.text} ${meta.border}`}
                        >
                          {isEn ? meta.code : meta.labelAr}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div
                  {...sec('p2_remarks')}
                  className="mt-1 px-2 py-1.5 bg-[#FAF8F2] border border-[#D8C89B] rounded-[2px] fs-[6.8] leading-[1.4]"
                >
                  <span className="font-bold text-[#0F2238]">
                    {isEn ? 'Surveyor Remarks: ' : 'ملاحظات المعاين: '}
                  </span>
                  <span className="text-[#334155]">
                    {pick(data.inspection.notesAr, data.inspection.notesEn)}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION C: BIOSECURITY CHECKLIST & ACCESSORIES */}
          <section className="grid grid-cols-2 border-b border-[#0F2238]">
            <div {...sec('p2_checklist')} className="border-e border-[#BCC4CF] min-w-0">
              <div className="px-2.5 py-[3.5px] bg-[#EFECE3] border-b border-[#BCC4CF] fs-[7.4] font-bold text-[#0F2238] flex flex-wrap items-center justify-between gap-1">
                <span>{isEn ? 'B. BIOSECURITY (DAFF) & LOADING' : 'ب. قائمة الأمن الحيوي الأسترالي والتحميل'}</span>
                <span className="font-mono-code fs-[6] text-[#64748B]" dir="ltr">DAFF / IMDG</span>
              </div>
              <div className="p-2 space-y-1">
                {data.inspection.checklist.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => onToggleChecklist('checklist', item.id)}
                    className="w-full flex items-start gap-1.5 text-start cursor-pointer group"
                  >
                    <span
                      className={`mt-[1px] w-3 h-3 rounded-[1.5px] border flex items-center justify-center shrink-0 ${
                        item.checked
                          ? 'bg-[#0F2238] border-[#0F2238] text-[#E6CC84]'
                          : 'bg-white border-[#94A3B8]'
                      }`}
                    >
                      {item.checked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                    </span>
                    <span className="fs-[7] leading-tight text-[#1A2433] group-hover:text-[#0F2238] min-w-0">
                      {pick(item.labelAr, item.labelEn)}
                      {isBi && (
                        <span className="block fs-[5.9] text-[#64748B]" dir="ltr" style={{ textAlign: 'right' }}>
                          {item.labelEn}
                        </span>
                      )}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div {...sec('p2_accessories')} className="min-w-0">
              <div className="px-2.5 py-[3.5px] bg-[#EFECE3] border-b border-[#BCC4CF] fs-[7.4] font-bold text-[#0F2238] flex flex-wrap items-center justify-between gap-1">
                <span>{isEn ? 'C. KEYS, ACCESSORIES & DOCUMENTS' : 'ج. جرد المفاتيح والملحقات والمستندات'}</span>
                <span className="font-mono-code fs-[6] text-[#64748B]" dir="ltr">INVENTORY</span>
              </div>
              <div className="p-2 space-y-1">
                {data.inspection.accessories.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => onToggleChecklist('accessories', item.id)}
                    className="w-full flex items-start gap-1.5 text-start cursor-pointer group"
                  >
                    <span
                      className={`mt-[1px] w-3 h-3 rounded-[1.5px] border flex items-center justify-center shrink-0 ${
                        item.checked
                          ? 'bg-[#1B5E52] border-[#1B5E52] text-white'
                          : 'bg-white border-[#94A3B8]'
                      }`}
                    >
                      {item.checked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                    </span>
                    <span className="fs-[7] leading-tight text-[#1A2433] group-hover:text-[#0F2238] min-w-0">
                      {pick(item.labelAr, item.labelEn)}
                      {isBi && (
                        <span className="block fs-[5.9] text-[#64748B]" dir="ltr" style={{ textAlign: 'right' }}>
                          {item.labelEn}
                        </span>
                      )}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* SECTION D: TRIPLE SIGN-OFF */}
          <section
            {...sec('p2_signoff')}
            className="grid grid-cols-3 border-b-[1.5px] border-[#0F2238] bg-[#FAF9F5]"
          >
            <div className="px-2.5 py-1.5 border-e border-[#BCC4CF] flex flex-col justify-between min-w-0">
              <div className="fs-[6.5] font-bold text-[#526071]">
                {isEn ? 'SHIPPER REPRESENTATIVE (ORIGIN)' : 'ممثل الشاحن — عند التسليم (جدة)'}
              </div>
              <div className="h-7 flex items-end">
                {data.options.showSignature && <SignatureStroke variant="secondary" className="w-24 h-6" />}
              </div>
              <div className="border-t border-[#94A3B8] pt-0.5 flex flex-wrap items-center justify-between gap-x-1 fs-[6.4]">
                <span className="font-semibold text-[#0F2238] truncate">{data.signatory.shipperRepName}</span>
                <span className="font-mono-code text-[#64748B] shrink-0" dir="ltr">{data.inspection.inspectionDate}</span>
              </div>
            </div>

            <div className="px-2.5 py-1.5 border-e border-[#BCC4CF] flex flex-col justify-between min-w-0">
              <div className="fs-[6.5] font-bold text-[#526071]">
                {isEn ? 'MARINE SURVEYOR / INSPECTOR' : 'مفتش المعاينة والتحميل المعتمد'}
              </div>
              <div className="h-7 flex items-end">
                {data.options.showSignature && <SignatureStroke variant="primary" className="w-24 h-6" />}
              </div>
              <div className="border-t border-[#94A3B8] pt-0.5 flex flex-wrap items-center justify-between gap-x-1 fs-[6.4]">
                <span className="font-semibold text-[#0F2238] truncate">{data.signatory.inspectorName}</span>
                <span className="font-mono-code text-[#64748B] shrink-0" dir="ltr">{data.inspection.inspectionDate}</span>
              </div>
            </div>

            <div className="px-2.5 py-1.5 flex flex-col justify-between bg-white/70 min-w-0">
              <div className="fs-[6.5] font-bold text-[#526071]">
                {isEn ? 'CONSIGNEE AT SYDNEY (ON ARRIVAL)' : 'توقيع المستلم في سيدني (عند الوصول)'}
              </div>
              <div className="h-7 flex items-center justify-center fs-[6] text-[#94A3B8] italic text-center">
                {isEn ? 'To be signed upon de-stuffing' : 'يُوقَّع عند فتح الحاوية والاستلام'}
              </div>
              <div className="border-t border-dashed border-[#94A3B8] pt-0.5 flex flex-wrap items-center justify-between gap-x-1 fs-[6.3] text-[#64748B]">
                <span>{isEn ? 'Name / Signature' : 'الاسم والتوقيع'}</span>
                <span className="font-mono-code" dir="ltr">____ / ____ / 2026</span>
              </div>
            </div>
          </section>

          {/* SECTION E: STANDARD TERMS & CONDITIONS */}
          <section className="flex-1 flex flex-col">
            <div
              {...sec('p2_terms_head')}
              className="flex flex-wrap items-center justify-between gap-x-2 px-3 py-[3.5px] bg-[#0F2238] text-white"
            >
              <span className="fs-[7.6] font-bold">
                {isEn
                  ? 'D. SUMMARY OF STANDARD TERMS & CONDITIONS OF CARRIAGE'
                  : 'د. ملخص الشروط والأحكام العامة للنقل البحري'}
              </span>
              {isBi && (
                <span className="font-mono-code fs-[6.2] text-[#E6CC84] tracking-[0.05em]" dir="ltr">
                  STANDARD TERMS &amp; CONDITIONS (ABRIDGED)
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 px-3 py-3 flex-1 content-between">
              {TERMS_CLAUSES.map((clause) => (
                <div
                  key={clause.n}
                  {...sec(clause.sectionId)}
                  className="leading-[1.42] p-0.5 -m-0.5 rounded-[2px] min-w-0"
                >
                  <div className="flex flex-wrap items-baseline gap-x-1.5 fs-[7.3] font-bold text-[#0F2238]">
                    <span>
                      <span className="font-mono-code text-[#745A20] me-1">{clause.n}.</span>
                      {isEn ? clause.titleEn : clause.titleAr}
                    </span>
                    {isBi && (
                      <span className="font-mono-code fs-[6] font-medium text-[#64748B]" dir="ltr">
                        ({clause.titleEn})
                      </span>
                    )}
                  </div>
                  {!isEn && <p className="fs-[6.7] text-[#334155] mt-[2px] leading-[1.48]">{clause.ar}</p>}
                  {!isArOnly && (
                    <p className="fs-[6] text-[#64748B] mt-[1.5px] leading-[1.38]" dir="ltr" style={{ textAlign: isEn ? 'left' : 'right' }}>
                      {clause.en}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Footer */}
          <footer
            {...sec('p2_footer')}
            className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 px-3 py-[3.5px] border-t border-[#9A7B38]/70 bg-[#F4F1E8] fs-[6.2] text-[#526071]"
          >
            <span>
              {isEn
                ? 'This annex forms an integral part of the referenced Bill of Lading template (sample document).'
                : 'يُعد هذا الملحق جزءاً لا يتجزأ من نموذج بوليصة الشحن المشار إليها أعلاه (وثيقة نموذجية قابلة للتعديل).'}
            </span>
            <span className="font-mono-code font-semibold text-[#0F2238]" dir="ltr">
              {data.inspection.reportNo} • {data.routing.polCode} → {data.routing.podCode}
            </span>
          </footer>
        </div>
      </div>
    </article>
  );
};
