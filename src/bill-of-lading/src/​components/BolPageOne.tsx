import React, { useMemo } from 'react';
import { COPY_TYPE_META } from '../data/defaultBol';
import type { BillOfLadingData, LanguageMode } from '../types/bol';
import {
  buildQrPayload,
  calcVehicleMetrics,
  formatDisplayDate,
  formatMoney,
  formatNumber,
} from '../utils/codes';
import { useFontSection } from './FontScaleContext';
import {
  BarcodeSvg,
  CarrierEmblem,
  CarrierStamp,
  CleanOnBoardStamp,
  FrameCorners,
  PaintSwatch,
  QrCodeSvg,
  SignatureStroke,
} from './MaritimeMarks';

interface Props {
  data: BillOfLadingData;
  isExpanded?: boolean;
}

const FieldLabel: React.FC<{
  num?: string;
  ar: string;
  en: string;
  mode: LanguageMode;
  className?: string;
}> = ({ num, ar, en, mode, className = '' }) => (
  <div className={`flex flex-wrap items-baseline justify-between gap-x-1 gap-y-0.5 leading-tight mb-0.5 ${className}`}>
    <span className="inline-flex items-baseline gap-1 fs-[7.6] font-semibold text-[#475569] tracking-tight">
      {num && (
        <span
          className="font-mono-code fs-[6.8] font-semibold text-[#7A5F24] bg-[#F4EEDB] border border-[#D8C89B] px-[3px] rounded-[1.5px] leading-[1.25]"
          dir="ltr"
        >
          {num}
        </span>
      )}
      {mode === 'en' ? (
        <span className="uppercase tracking-[0.04em] fs-[7]">{en}</span>
      ) : (
        <span>{ar}</span>
      )}
    </span>
    {mode === 'bilingual' && (
      <span
        className="font-mono-code fs-[6.3] font-medium uppercase tracking-[0.04em] text-[#64748B] shrink-0"
        dir="ltr"
      >
        {en}
      </span>
    )}
  </div>
);

export const BolPageOne: React.FC<Props> = ({ data, isExpanded = false }) => {
  const { sec, getScale, fontMode } = useFontSection();
  const mode = data.languageMode;
  const isEn = mode === 'en';
  const isArOnly = mode === 'ar';
  const isBi = mode === 'bilingual';
  const dir = isEn ? 'ltr' : 'rtl';

  const copyMeta = COPY_TYPE_META[data.copyType];
  const metrics = useMemo(() => calcVehicleMetrics(data), [data]);
  const qrPayload = useMemo(() => buildQrPayload(data), [data]);
  const totalPages = data.options.includePage2 ? 2 : 1;

  const isVehicleClean = useMemo(
    () => Object.values(data.inspection.zones).every((z) => z === 'OK'),
    [data.inspection.zones]
  );

  // Gently widen fixed-width numeric columns only when their section's font is enlarged
  const cntrGrow = Math.min(1.22, Math.max(1, 1 + (getScale('p1_container') - 1) * 0.35));
  const wtGrow = Math.min(1.22, Math.max(1, 1 + (getScale('p1_weights') - 1) * 0.35));
  const cargoCols = `${Math.round(128 * cntrGrow)}px ${Math.round(46 * cntrGrow)}px minmax(0, 1fr) ${Math.round(94 * wtGrow)}px ${Math.round(86 * wtGrow)}px`;

  const chgGrow = Math.min(1.3, Math.max(1, 1 + (getScale('p1_charges') - 1) * 0.55));
  const basisW = `${Math.round(58 * chgGrow)}px`;
  const prepaidW = `${Math.round(78 * chgGrow)}px`;
  const collectW = `${Math.round(68 * chgGrow)}px`;

  const pick = (ar: string, en: string) => (isEn ? en : ar);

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
      aria-label={isEn ? 'Ocean Bill of Lading - Page 1' : 'بوليصة الشحن البحري - الصفحة الأولى'}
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

          {/* Subtle diagonal watermark */}
          {data.options.showWatermark && (
            <div
              className="pointer-events-none select-none absolute inset-0 flex items-center justify-center z-0 overflow-hidden"
              aria-hidden="true"
            >
              <span
                className="font-display-en font-bold uppercase tracking-[0.22em] text-[#0F2238] whitespace-nowrap"
                style={{
                  fontSize: '58px',
                  opacity: 0.038,
                  transform: 'rotate(-31deg)',
                }}
              >
                {copyMeta.watermark}
              </span>
            </div>
          )}

          {/* Subtle top micro-bar */}
          <div
            {...sec('p1_footer', { hideBadge: true })}
            className="relative z-10 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 px-3 py-[3px] bg-[#0F2238] text-[#E9DFC6] fs-[7] leading-none"
          >
            <span className="font-mono-code tracking-[0.08em]" dir="ltr">
              FORM {data.carrier.scac || 'AMML'}-OBL/2026 • PORT-TO-PORT / COMBINED TRANSPORT
            </span>
            <span className="font-mono-code tracking-[0.08em] text-[#E6CC84]" dir="ltr">
              {data.routing.polCode} → {data.routing.podCode}
            </span>
            <span className="font-medium">
              {isEn
                ? `PAGE 1 OF ${totalPages}`
                : isArOnly
                ? `صفحة 1 من ${totalPages}`
                : `صفحة 1 من ${totalPages} • PAGE 1/${totalPages}`}
            </span>
          </div>

          {/* HEADER BAND */}
          <header className="relative z-10 grid grid-cols-12 border-b-[1.5px] border-[#0F2238] bg-gradient-to-b from-[#FFFFFF] to-[#F8F5EC]/70">
            {/* Carrier Identity */}
            <div
              {...sec('p1_carrier')}
              className="col-span-5 min-w-0 flex items-center gap-2.5 px-3 py-2 border-e border-[#BCC4CF]"
            >
              <CarrierEmblem className="w-[44px] h-[44px] shrink-0" />
              <div className="min-w-0 leading-tight">
                {!isEn && (
                  <div className="font-display-ar fs-[15] font-bold text-[#0F2238] leading-[1.15] truncate">
                    {data.carrier.nameAr}
                  </div>
                )}
                {!isArOnly && (
                  <div
                    className="font-display-en fs-[9.5] font-bold tracking-[0.07em] text-[#0F2238] uppercase mt-[1px] truncate"
                    dir="ltr"
                    style={{ textAlign: isEn ? 'left' : 'right' }}
                  >
                    {data.carrier.nameEn}
                  </div>
                )}
                <div className="fs-[7] text-[#745A20] font-medium mt-[1px] truncate">
                  {pick(data.carrier.subtitleAr, data.carrier.subtitleEn)}
                </div>
                <div className="fs-[6.6] text-[#526071] mt-[2px] leading-[1.3] truncate">
                  {isEn && data.carrier.addressEn ? data.carrier.addressEn : data.carrier.address}
                </div>
                <div
                  className="font-mono-code fs-[6.4] text-[#526071] mt-[1px] truncate"
                  dir="ltr"
                  style={{ textAlign: isEn ? 'left' : 'right' }}
                >
                  {data.carrier.phone} • {data.carrier.email}
                </div>
              </div>
            </div>

            {/* Document Title & Copy Badge */}
            <div
              {...sec('p1_title')}
              className="col-span-3 min-w-0 flex flex-col items-center justify-center text-center px-2 py-2 border-e border-[#BCC4CF]"
            >
              {!isEn && (
                <h1 className="font-display-ar fs-[19] font-bold text-[#0F2238] leading-[1.1]">
                  بوليصة شحن بحري
                </h1>
              )}
              {!isArOnly && (
                <div
                  className={`font-display-en font-bold text-[#0F2238] tracking-[0.09em] uppercase ${
                    isEn ? 'fs-[13] leading-tight' : 'fs-[8.6] mt-0.5'
                  }`}
                  dir="ltr"
                >
                  {isEn ? 'OCEAN BILL OF LADING' : 'BILL OF LADING'}
                </div>
              )}
              <div className="w-12 h-[1px] bg-[#9A7B38] my-1" />
              <span
                className={`inline-flex flex-col items-center px-2 py-[2px] rounded-[2px] border text-center leading-tight max-w-full ${copyMeta.badgeClass}`}
              >
                {!isEn && <span className="fs-[7.2] font-bold">{copyMeta.labelAr}</span>}
                {!isArOnly && (
                  <span className="font-mono-code fs-[5.9] font-semibold tracking-[0.06em]" dir="ltr">
                    {copyMeta.labelEn}
                  </span>
                )}
              </span>
            </div>

            {/* B/L Number & Barcode */}
            <div
              {...sec('p1_bl_number')}
              className="col-span-4 min-w-0 flex flex-col justify-between px-2.5 py-1.5 bg-[#F6F1E3]/55"
            >
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="fs-[7.2] font-bold text-[#0F2238]">
                  {isEn ? 'B/L NUMBER' : 'رقم البوليصة'}
                </span>
                {isBi && (
                  <span className="font-mono-code fs-[6.4] font-semibold text-[#64748B]" dir="ltr">
                    B/L NO.
                  </span>
                )}
              </div>
              <div
                className="font-mono-code fs-[11.5] font-semibold text-[#0F2238] tracking-[0.03em] text-center bg-white/90 border border-[#9A7B38]/60 rounded-[2px] py-[2px] px-1.5 my-0.5 leading-tight"
                dir="ltr"
              >
                {data.blNumber}
              </div>
              {data.options.showBarcode ? (
                <div className="px-1 pt-[1px]">
                  <BarcodeSvg value={data.blNumber} height={19} />
                </div>
              ) : (
                <div className="font-mono-code fs-[6.8] text-[#526071] text-center py-1" dir="ltr">
                  SCAC: {data.carrier.scac} • {data.carrier.licenseNo}
                </div>
              )}
              <div className="flex flex-wrap items-center justify-between gap-x-2 fs-[6.2] font-mono-code text-[#526071]" dir="ltr">
                <span>SCAC: {data.carrier.scac}</span>
                <span>{data.carrier.licenseNo}</span>
              </div>
            </div>
          </header>

          {/* UPPER PARTIES & REFERENCES GRID */}
          <section className="relative z-10 grid grid-cols-12 border-b border-[#0F2238]">
            {/* Start Column: Shipper, Consignee, Notify Party */}
            <div className="col-span-6 min-w-0 flex flex-col border-e border-[#BCC4CF]">
              {/* [1] Shipper */}
              <div
                {...sec('p1_shipper')}
                className="px-2.5 py-[5.5px] border-b border-[#BCC4CF] flex-1 min-w-0"
              >
                <FieldLabel num="1" ar="الشاحن / المُصدِّر" en="SHIPPER / EXPORTER" mode={mode} />
                <div className="fs-[9.5] font-bold text-[#0F2238] leading-snug">
                  {pick(data.shipper.nameAr, data.shipper.nameEn)}
                </div>
                {isBi && data.shipper.nameEn && (
                  <div className="fs-[7.8] font-medium text-[#334155] leading-tight" dir="ltr" style={{ textAlign: 'right' }}>
                    {data.shipper.nameEn}
                  </div>
                )}
                <div className="fs-[7.7] text-[#334155] leading-[1.35] mt-0.5">
                  {isEn && data.shipper.addressEn ? data.shipper.addressEn : data.shipper.address} —{' '}
                  {pick(data.shipper.cityCountryAr, data.shipper.cityCountryEn)}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 mt-0.5 fs-[7] text-[#475569]">
                  <span className="font-mono-code" dir="ltr">
                    Tel: {data.shipper.phone} • {data.shipper.email}
                  </span>
                  {data.shipper.taxId && (
                    <span className="font-mono-code fs-[6.7] text-[#0F2238] shrink-0" dir="ltr">
                      VAT: {data.shipper.taxId}
                    </span>
                  )}
                </div>
              </div>

              {/* [2] Consignee */}
              <div
                {...sec('p1_consignee')}
                className="px-2.5 py-[5.5px] border-b border-[#BCC4CF] flex-1 min-w-0"
              >
                <FieldLabel num="2" ar="المُرسَل إليه / المستلم" en="CONSIGNEE" mode={mode} />
                <div className="fs-[9.5] font-bold text-[#0F2238] leading-snug">
                  {pick(data.consignee.nameAr, data.consignee.nameEn)}
                </div>
                {isBi && data.consignee.nameEn && (
                  <div className="fs-[7.8] font-medium text-[#334155] leading-tight" dir="ltr" style={{ textAlign: 'right' }}>
                    {data.consignee.nameEn}
                  </div>
                )}
                <div className="fs-[7.7] text-[#334155] leading-[1.35] mt-0.5">
                  <span dir="ltr">{data.consignee.address}</span>
                  {' — '}
                  {pick(data.consignee.cityCountryAr, data.consignee.cityCountryEn)}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 mt-0.5 fs-[7] text-[#475569]">
                  <span className="font-mono-code" dir="ltr">
                    Tel: {data.consignee.phone} • {data.consignee.email}
                  </span>
                  {data.consignee.taxId && (
                    <span className="font-mono-code fs-[6.7] text-[#0F2238] shrink-0" dir="ltr">
                      {data.consignee.taxIdLabel}: {data.consignee.taxId}
                    </span>
                  )}
                </div>
              </div>

              {/* [3] Notify Party */}
              <div
                {...sec('p1_notify')}
                className="px-2.5 py-[5.5px] flex-1 min-w-0"
              >
                <FieldLabel num="3" ar="جهة الإخطار عند الوصول" en="NOTIFY PARTY" mode={mode} />
                <div className="fs-[9] font-bold text-[#0F2238] leading-snug">
                  {pick(data.notifyParty.nameAr, data.notifyParty.nameEn)}
                </div>
                {isBi && data.notifyParty.nameEn && (
                  <div className="fs-[7.5] font-medium text-[#334155] leading-tight" dir="ltr" style={{ textAlign: 'right' }}>
                    {data.notifyParty.nameEn}
                  </div>
                )}
                <div className="fs-[7.5] text-[#334155] leading-[1.3] mt-0.5">
                  <span dir="ltr">{data.notifyParty.address}</span>
                  {' — '}
                  {pick(data.notifyParty.cityCountryAr, data.notifyParty.cityCountryEn)}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 mt-0.5 fs-[6.9] text-[#475569]">
                  <span className="font-mono-code" dir="ltr">
                    Tel: {data.notifyParty.phone} • {data.notifyParty.email}
                  </span>
                  {data.notifyParty.taxId && (
                    <span className="font-mono-code fs-[6.6] text-[#0F2238] shrink-0" dir="ltr">
                      {data.notifyParty.taxId}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* End Column: References, Service, Delivery Agent & Route Diagram */}
            <div className="col-span-6 min-w-0 flex flex-col">
              {/* [4–7] Booking, Export Ref, AU Import Approval & Originals */}
              <div {...sec('p1_refs')}>
                <div className="grid grid-cols-2 border-b border-[#BCC4CF]">
                  <div className="px-2.5 py-1.5 border-e border-[#BCC4CF] min-w-0">
                    <FieldLabel num="4" ar="رقم الحجز" en="BOOKING NO." mode={mode} />
                    <div className="font-mono-code fs-[9.2] font-semibold text-[#0F2238]" dir="ltr" style={{ textAlign: isEn ? 'left' : 'right' }}>
                      {data.bookingNo}
                    </div>
                  </div>
                  <div className="px-2.5 py-1.5 min-w-0">
                    <FieldLabel num="5" ar="مرجع التصدير" en="EXPORT REF." mode={mode} />
                    <div className="font-mono-code fs-[9] font-semibold text-[#0F2238]" dir="ltr" style={{ textAlign: isEn ? 'left' : 'right' }}>
                      {data.exportRef}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 border-b border-[#BCC4CF]">
                  <div className="px-2.5 py-1.5 border-e border-[#BCC4CF] min-w-0">
                    <FieldLabel num="6" ar="موافقة الاستيراد (أستراليا)" en="AU VIA / ROVER" mode={mode} />
                    <div className="font-mono-code fs-[8.7] font-semibold text-[#0F2238]" dir="ltr" style={{ textAlign: isEn ? 'left' : 'right' }}>
                      {data.importApprovalRef}
                    </div>
                  </div>
                  <div className="px-2.5 py-1.5 min-w-0">
                    <FieldLabel num="7" ar="عدد النسخ الأصلية" en="NO. OF ORIGINALS" mode={mode} />
                    <div className="fs-[8.2] font-semibold text-[#0F2238] leading-tight">
                      {pick(data.originalsCountAr, data.originalsCountEn)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Service Mode & Incoterms */}
              <div {...sec('p1_service')} className="grid grid-cols-2 border-b border-[#BCC4CF]">
                <div className="px-2.5 py-1.5 border-e border-[#BCC4CF] min-w-0">
                  <FieldLabel ar="طريقة الشحن / الخدمة" en="SERVICE MODE" mode={mode} />
                  <div className="fs-[8.2] font-semibold text-[#0F2238] leading-tight">
                    {pick(data.routing.shippingMethodAr, data.routing.shippingMethodEn)}
                  </div>
                  <div className="font-mono-code fs-[7] text-[#526071]" dir="ltr" style={{ textAlign: isEn ? 'left' : 'right' }}>
                    {data.routing.serviceMode}
                  </div>
                </div>
                <div className="px-2.5 py-1.5 min-w-0">
                  <FieldLabel ar="شروط التسليم الدولية" en="INCOTERMS" mode={mode} />
                  <div className="font-mono-code fs-[8.3] font-semibold text-[#0F2238] leading-tight" dir="ltr" style={{ textAlign: isEn ? 'left' : 'right' }}>
                    {data.routing.incoterms}
                  </div>
                  <div className="fs-[6.8] text-[#526071] mt-[1px]">
                    {isEn ? 'Payable: ' : 'الدفع: '}
                    {pick(data.routing.freightPayableAtAr, data.routing.freightPayableAtEn)}
                  </div>
                </div>
              </div>

              {/* Delivery Agent at Destination */}
              <div {...sec('p1_agent')} className="px-2.5 py-1.5 border-b border-[#BCC4CF] min-w-0">
                <FieldLabel ar="وكيل التسليم في ميناء الوصول (سيدني)" en="DELIVERY AGENT AT DESTINATION" mode={mode} />
                <div className="fs-[8.4] font-bold text-[#0F2238] leading-tight" dir="ltr" style={{ textAlign: isEn ? 'left' : 'right' }}>
                  {data.routing.deliveryAgentName}
                </div>
                <div className="fs-[7] text-[#475569] leading-snug mt-[1px]" dir="ltr" style={{ textAlign: isEn ? 'left' : 'right' }}>
                  {data.routing.deliveryAgentAddress} • Tel: {data.routing.deliveryAgentPhone}
                </div>
              </div>

              {/* Visual Maritime Corridor Strip */}
              <div
                {...sec('p1_corridor')}
                className="flex-1 flex flex-col justify-center px-3 py-2 bg-[#F6F1E3]/65 min-w-0"
              >
                <div className="flex flex-wrap items-center justify-between gap-1 fs-[6.6] text-[#6B521B] font-semibold mb-1">
                  <span>{isEn ? 'MARITIME CORRIDOR' : 'مسار الشحن البحري الدولي'}</span>
                  <span className="font-mono-code" dir="ltr">
                    {data.routing.distanceNm} • ~{data.routing.transitDays} DAYS
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  {/* Origin */}
                  <div className="text-start shrink-0">
                    <div className="font-mono-code fs-[9.5] font-bold text-[#0F2238] leading-none" dir="ltr">
                      {data.routing.polCode}
                    </div>
                    <div className="fs-[6.8] font-medium text-[#475569] mt-[2px]">
                      {isEn ? 'Saudi Arabia' : 'السعودية'}
                    </div>
                  </div>

                  {/* Connector 1 */}
                  <div className="flex-1 flex items-center min-w-[12px]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#0F2238] shrink-0" />
                    <span className="flex-1 border-t border-dashed border-[#9A7B38]" />
                  </div>

                  {/* Transshipment */}
                  {data.routing.tspCode && (
                    <>
                      <div className="text-center shrink-0 px-1.5 py-[2px] rounded-[2px] bg-white/80 border border-[#D5C69A]">
                        <div className="font-mono-code fs-[7.5] font-semibold text-[#6B521B] leading-none" dir="ltr">
                          {data.routing.tspCode}
                        </div>
                        <div className="fs-[5.9] text-[#64748B] leading-none mt-[2px]">
                          {isEn ? 'Via' : 'عبور'}
                        </div>
                      </div>
                      <div className="flex-1 flex items-center min-w-[12px]">
                        <span className="flex-1 border-t border-dashed border-[#9A7B38]" />
                        <span className="fs-[9] text-[#0F2238] leading-none -mx-[1px]">
                          {isEn ? '▸' : '◂'}
                        </span>
                      </div>
                    </>
                  )}

                  {/* Destination */}
                  <div className="text-end shrink-0">
                    <div className="font-mono-code fs-[9.5] font-bold text-[#0F2238] leading-none" dir="ltr">
                      {data.routing.podCode}
                    </div>
                    <div className="fs-[6.8] font-medium text-[#475569] mt-[2px]">
                      {isEn ? 'Sydney, AU' : 'سيدني، أستراليا'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* VESSEL & PORTS GRID (Boxes 8–15) */}
          <section
            {...sec('p1_routing')}
            className="relative z-10 border-b-[1.5px] border-[#0F2238] bg-[#FAF9F5]"
          >
            <div className="grid grid-cols-4 border-b border-[#BCC4CF]">
              <div className="px-2.5 py-1.5 border-e border-[#BCC4CF] min-w-0">
                <FieldLabel num="8" ar="مكان الاستلام" en="PLACE OF RECEIPT" mode={mode} />
                <div className="fs-[8.4] font-semibold text-[#0F2238] leading-tight">
                  {pick(data.routing.placeOfReceiptAr, data.routing.placeOfReceiptEn)}
                </div>
                {isBi && (
                  <div className="fs-[6.7] text-[#526071] mt-[1px]" dir="ltr" style={{ textAlign: 'right' }}>
                    {data.routing.placeOfReceiptEn}
                  </div>
                )}
              </div>
              <div className="px-2.5 py-1.5 border-e border-[#BCC4CF] min-w-0">
                <FieldLabel num="9" ar="السفينة / الرحلة" en="VESSEL / VOYAGE" mode={mode} />
                <div className="font-mono-code fs-[8.4] font-semibold text-[#0F2238] leading-tight" dir="ltr" style={{ textAlign: isEn ? 'left' : 'right' }}>
                  {data.routing.vesselName} • {data.routing.voyageNo}
                </div>
                <div className="font-mono-code fs-[6.5] text-[#526071] mt-[1px]" dir="ltr" style={{ textAlign: isEn ? 'left' : 'right' }}>
                  IMO {data.routing.imoNo} | {data.routing.flag}
                </div>
              </div>
              <div className="px-2.5 py-1.5 border-e border-[#BCC4CF] min-w-0">
                <FieldLabel num="10" ar="ميناء الشحن" en="PORT OF LOADING" mode={mode} />
                <div className="fs-[8.4] font-bold text-[#0F2238] leading-tight">
                  {pick(data.routing.portOfLoadingAr, data.routing.portOfLoadingEn)}
                </div>
                <div className="font-mono-code fs-[6.7] text-[#745A20] font-medium mt-[1px]" dir="ltr" style={{ textAlign: isEn ? 'left' : 'right' }}>
                  {data.routing.polCode} {isBi ? `• ${data.routing.portOfLoadingEn}` : ''}
                </div>
              </div>
              <div className="px-2.5 py-1.5 min-w-0">
                <FieldLabel num="11" ar="ميناء العبور" en="TRANSSHIPMENT" mode={mode} />
                <div className="fs-[8.3] font-semibold text-[#0F2238] leading-tight">
                  {pick(data.routing.transshipmentAr, data.routing.transshipmentEn) || '—'}
                </div>
                <div className="font-mono-code fs-[6.7] text-[#526071] mt-[1px]" dir="ltr" style={{ textAlign: isEn ? 'left' : 'right' }}>
                  {data.routing.tspCode || 'DIRECT'}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-4">
              <div className="px-2.5 py-1.5 border-e border-[#BCC4CF] min-w-0">
                <FieldLabel num="12" ar="ميناء التفريغ" en="PORT OF DISCHARGE" mode={mode} />
                <div className="fs-[8.4] font-bold text-[#0F2238] leading-tight">
                  {pick(data.routing.portOfDischargeAr, data.routing.portOfDischargeEn)}
                </div>
                <div className="font-mono-code fs-[6.7] text-[#745A20] font-medium mt-[1px]" dir="ltr" style={{ textAlign: isEn ? 'left' : 'right' }}>
                  {data.routing.podCode} {isBi ? `• ${data.routing.portOfDischargeEn}` : ''}
                </div>
              </div>
              <div className="px-2.5 py-1.5 border-e border-[#BCC4CF] min-w-0">
                <FieldLabel num="13" ar="مكان التسليم النهائي" en="PLACE OF DELIVERY" mode={mode} />
                <div className="fs-[8.4] font-semibold text-[#0F2238] leading-tight">
                  {pick(data.routing.placeOfDeliveryAr, data.routing.placeOfDeliveryEn)}
                </div>
                {isBi && (
                  <div className="fs-[6.7] text-[#526071] mt-[1px]" dir="ltr" style={{ textAlign: 'right' }}>
                    {data.routing.placeOfDeliveryEn}
                  </div>
                )}
              </div>
              <div className="px-2.5 py-1.5 border-e border-[#BCC4CF] min-w-0">
                <FieldLabel num="14" ar="تاريخ الشحن الفعلي" en="SHIPPED ON BOARD" mode={mode} />
                <div className="font-mono-code fs-[8.8] font-semibold text-[#0F2238]" dir="ltr" style={{ textAlign: isEn ? 'left' : 'right' }}>
                  {formatDisplayDate(data.shippedOnBoardDate)}
                </div>
                <div className="font-mono-code fs-[6.4] text-[#64748B]" dir="ltr" style={{ textAlign: isEn ? 'left' : 'right' }}>
                  {data.shippedOnBoardDate}
                </div>
              </div>
              <div className="px-2.5 py-1.5 min-w-0">
                <FieldLabel num="15" ar="الوصول المتوقع" en="EST. ARRIVAL (ETA)" mode={mode} />
                <div className="font-mono-code fs-[8.8] font-semibold text-[#0F2238]" dir="ltr" style={{ textAlign: isEn ? 'left' : 'right' }}>
                  {formatDisplayDate(data.etaDate)}
                </div>
                <div className="fs-[6.5] text-[#64748B]">
                  {isEn ? `~${data.routing.transitDays} days transit` : `مدة الرحلة ~${data.routing.transitDays} يوماً`}
                </div>
              </div>
            </div>
          </section>

          {/* CARGO & VEHICLE PARTICULARS SECTION */}
          <section className="relative z-10 flex flex-col border-b-[1.5px] border-[#0F2238]">
            {/* Section banner + Table Column Headers */}
            <div {...sec('p1_cargo_header')}>
              <div className="flex flex-wrap items-center justify-between gap-x-2 px-3 py-[4px] bg-[#0F2238] text-white">
                <span className="fs-[8.2] font-bold tracking-wide">
                  {isEn
                    ? 'PARTICULARS FURNISHED BY SHIPPER — MOTOR VEHICLE CONSIGNMENT'
                    : 'بيانات الشحنة والمركبة المشحونة (وفق إقرار الشاحن)'}
                </span>
                {isBi && (
                  <span className="font-mono-code fs-[6.8] text-[#E6CC84] tracking-[0.06em]" dir="ltr">
                    PARTICULARS FURNISHED BY SHIPPER
                  </span>
                )}
              </div>

              <div
                className="grid bg-[#EFECE3] border-b border-[#0F2238]/60 fs-[7] font-bold text-[#0F2238] leading-tight"
                style={{ gridTemplateColumns: cargoCols }}
              >
                <div className="px-2 py-1 border-e border-[#BCC4CF] min-w-0">
                  <div>{isEn ? 'Container / Seal' : 'الحاوية والأختام'}</div>
                  {isBi && <div className="font-mono-code fs-[5.8] font-medium text-[#526071]" dir="ltr" style={{ textAlign: 'right' }}>MARKS &amp; NOS.</div>}
                </div>
                <div className="px-1 py-1 text-center border-e border-[#BCC4CF] min-w-0">
                  <div>{isEn ? 'Pkgs' : 'العدد'}</div>
                  {isBi && <div className="font-mono-code fs-[5.8] font-medium text-[#526071]" dir="ltr">QTY</div>}
                </div>
                <div className="px-2.5 py-1 border-e border-[#BCC4CF] min-w-0">
                  <div>{isEn ? 'Description of Goods & Vehicle Specifications' : 'وصف المركبة والمواصفات الفنية الدقيقة'}</div>
                  {isBi && <div className="font-mono-code fs-[5.8] font-medium text-[#526071]" dir="ltr" style={{ textAlign: 'right' }}>DESCRIPTION OF VEHICLE (SAID TO CONTAIN)</div>}
                </div>
                <div className="px-1.5 py-1 text-center border-e border-[#BCC4CF] min-w-0">
                  <div>{isEn ? 'Gross Wt.' : 'الوزن'}</div>
                  {isBi && <div className="font-mono-code fs-[5.8] font-medium text-[#526071]" dir="ltr">WEIGHT (KG)</div>}
                </div>
                <div className="px-1.5 py-1 text-center min-w-0">
                  <div>{isEn ? 'Measure' : 'الحجم'}</div>
                  {isBi && <div className="font-mono-code fs-[5.8] font-medium text-[#526071]" dir="ltr">MEASUREMENT</div>}
                </div>
              </div>
            </div>

            {/* Cargo Body Row */}
            <div
              className="grid bg-white/60"
              style={{ gridTemplateColumns: cargoCols }}
            >
              {/* Col 1: Container & Marks */}
              <div
                {...sec('p1_container')}
                className="px-2 py-2 border-e border-[#BCC4CF] flex flex-col justify-between fs-[7.3] leading-snug min-w-0"
              >
                <div className="space-y-1.5">
                  <div>
                    <div className="fs-[6.4] text-[#64748B] font-semibold">
                      {isEn ? 'CONTAINER NO.' : 'رقم الحاوية'}
                    </div>
                    <div className="font-mono-code fs-[8.4] font-bold text-[#0F2238]" dir="ltr" style={{ textAlign: isEn ? 'left' : 'right' }}>
                      {data.container.containerNo}
                    </div>
                    <div className="fs-[6.7] text-[#475569]">
                      {isEn
                        ? data.container.containerType
                            .replace('مغلقة مخصصة', 'Dedicated Enclosed')
                            .replace('شحن دحرجة مغطى', 'Under-Deck')
                        : data.container.containerType}
                    </div>
                  </div>
                  <div className="pt-1 border-t border-dashed border-[#D2D7DF]">
                    <div className="fs-[6.4] text-[#64748B] font-semibold">
                      {isEn ? 'CARRIER SEAL' : 'الختم الأمني'}
                    </div>
                    <div className="font-mono-code fs-[7.8] font-semibold text-[#0F2238]" dir="ltr" style={{ textAlign: isEn ? 'left' : 'right' }}>
                      {data.container.sealNo}
                    </div>
                  </div>
                  <div>
                    <div className="fs-[6.4] text-[#64748B] font-semibold">
                      {isEn ? 'CUSTOMS SEAL' : 'الختم الجمركي'}
                    </div>
                    <div className="font-mono-code fs-[7.6] font-medium text-[#334155]" dir="ltr" style={{ textAlign: isEn ? 'left' : 'right' }}>
                      {data.container.customsSealNo}
                    </div>
                  </div>
                  <div>
                    <div className="fs-[6.4] text-[#64748B] font-semibold">
                      {isEn ? 'EXPORT PLATE' : 'لوحة التصدير'}
                    </div>
                    <div className="fs-[7.2] font-medium text-[#334155] tabular-nums">
                      {isEn
                        ? data.vehicle.plateNo.replace(/^تصدير\s*\/\s*/, '')
                        : data.vehicle.plateNo}
                    </div>
                  </div>
                </div>

                <div className="mt-2 pt-1.5 border-t border-[#D2D7DF] font-mono-code fs-[6.1] text-[#745A20] font-semibold leading-[1.35] uppercase" dir="ltr">
                  <div>LUXURY VEHICLE</div>
                  <div>DO NOT STACK</div>
                  <div>KEEP DRY / BELOW DECK</div>
                </div>
              </div>

              {/* Col 2: Qty */}
              <div
                {...sec('p1_container', { hideBadge: true })}
                className="px-1 py-2 border-e border-[#BCC4CF] flex flex-col items-center justify-start text-center min-w-0"
              >
                <span className="font-mono-code fs-[15] font-bold text-[#0F2238] leading-none mt-1">
                  {data.container.packageCount}
                </span>
                <span className="fs-[6.7] font-semibold text-[#475569] mt-1 leading-tight">
                  {isEn ? 'UNIT' : 'مركبة'}
                </span>
                <span className="font-mono-code fs-[6] text-[#64748B] mt-0.5 leading-tight" dir="ltr">
                  {data.container.containerType.includes('20')
                    ? "1×20'GP"
                    : data.container.containerType.toLowerCase().includes('ro')
                    ? 'RO-RO'
                    : "1×40'HC"}
                </span>
                <span className="mt-2 inline-block px-1 py-0.5 rounded-[2px] bg-[#F6F1E3] border border-[#D8C89B] font-mono-code fs-[5.8] font-semibold text-[#6B521B]" dir="ltr">
                  STC 1
                </span>
              </div>

              {/* Col 3: Vehicle Description & Specs */}
              <div className="px-2.5 py-2 border-e border-[#BCC4CF] flex flex-col justify-between gap-1.5 min-w-0">
                {/* Headline + optional framed reference photo */}
                <div className="flex items-start justify-between gap-2.5 pb-1.5 border-b border-[#D8C89B]">
                  <div {...sec('p1_vehicle_title')} className="min-w-0 flex-1 rounded-[2px]">
                    <div className="inline-flex flex-wrap items-center gap-1 fs-[6.5] font-mono-code font-semibold uppercase tracking-[0.06em] text-[#745A20] mb-0.5" dir="ltr">
                      <span>{data.vehicle.year}</span>
                      <span>•</span>
                      <span>{data.vehicle.bodyTypeEn}</span>
                    </div>
                    <div className="fs-[12.5] font-bold text-[#0F2238] leading-tight">
                      {isEn
                        ? `${data.vehicle.makeEn} ${data.vehicle.modelEn}`
                        : `${data.vehicle.makeAr} ${data.vehicle.modelAr}`}
                    </div>
                    {isBi && (
                      <div className="font-display-en fs-[8.8] font-bold text-[#334155] tracking-[0.02em] mt-[1px]" dir="ltr" style={{ textAlign: 'right' }}>
                        {data.vehicle.makeEn} {data.vehicle.modelEn} — {data.vehicle.year}
                      </div>
                    )}

                    {/* Prominent Gold Color Chip */}
                    <div className="mt-1.5 inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5 px-2 py-[3px] rounded-[2px] bg-[#F6F1E3] border border-[#C4A04E]/75 max-w-full">
                      <PaintSwatch
                        hex={data.vehicle.colorHex}
                        light={data.vehicle.colorHexLight}
                        dark={data.vehicle.colorHexDark}
                        size="sm"
                      />
                      <span className="fs-[7.9] font-bold text-[#0F2238]">
                        {isEn ? 'Color: ' : 'اللون: '}
                        {pick(data.vehicle.colorAr, data.vehicle.colorEn)}
                      </span>
                      {isBi && (
                        <span className="fs-[6.8] text-[#6B521B] font-medium" dir="ltr">
                          ({data.vehicle.colorEn})
                        </span>
                      )}
                      <span className="font-mono-code fs-[6.2] text-[#745A20] bg-white/65 border border-[#C4A04E]/45 rounded-[1.5px] px-1 leading-tight" dir="ltr">
                        {data.vehicle.colorCode}
                      </span>
                    </div>
                  </div>

                  {data.options.showPhotoOnPage1 && data.vehicle.photoUrl && (
                    <figure className="shrink-0 w-[112px] border border-[#9A7B38]/70 bg-white p-[2px] rounded-[2px]">
                      <img
                        src={data.vehicle.photoUrl}
                        alt={`${data.vehicle.makeEn} ${data.vehicle.modelEn} ${data.vehicle.colorEn}`}
                        className="w-full h-[64px] object-cover object-center block"
                      />
                      <figcaption className="text-[5.5px] font-mono-code text-center text-[#526071] pt-[1.5px] leading-none tracking-[0.04em]" dir="ltr">
                        REF. PHOTO • {data.routing.polCode}
                      </figcaption>
                    </figure>
                  )}
                </div>

                {/* Highlighted VIN Strip */}
                <div
                  {...sec('p1_vin')}
                  className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 px-2 py-1 bg-[#F2F4F7] border border-[#BCC4CF] rounded-[2px]"
                >
                  <span className="fs-[7.2] font-bold text-[#0F2238]">
                    {isEn ? 'VIN / CHASSIS NO.' : isArOnly ? 'رقم الهيكل (الشاصيه)' : 'رقم الهيكل / VIN'}
                  </span>
                  <span className="font-mono-code fs-[10] font-semibold tracking-[0.12em] text-[#0F2238]" dir="ltr">
                    {data.vehicle.vin}
                  </span>
                </div>

                {/* Structured 2-column technical spec matrix */}
                <div
                  {...sec('p1_vehicle_specs')}
                  className="grid grid-cols-2 gap-x-3 gap-y-[3.5px] fs-[7.3] leading-tight rounded-[2px]"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-1 border-b border-dotted border-[#CBD2DC] pb-[2px] min-w-0">
                    <span className="text-[#526071] shrink-0">{isEn ? 'Engine No.' : 'رقم المحرك'}</span>
                    <span className="font-mono-code font-semibold text-[#0F2238] fs-[7.1]" dir="ltr">{data.vehicle.engineNo}</span>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-1 border-b border-dotted border-[#CBD2DC] pb-[2px] min-w-0">
                    <span className="text-[#526071] shrink-0">{isEn ? 'Engine' : 'المحرك'}</span>
                    <span className="font-mono-code font-medium text-[#0F2238] fs-[6.7] truncate" dir="ltr">{data.vehicle.engineSpec}</span>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-1 border-b border-dotted border-[#CBD2DC] pb-[2px] min-w-0">
                    <span className="text-[#526071] shrink-0">{isEn ? 'Interior' : 'الداخلية'}</span>
                    <span className="font-medium text-[#0F2238] truncate">{pick(data.vehicle.interiorAr, data.vehicle.interiorEn)}</span>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-1 border-b border-dotted border-[#CBD2DC] pb-[2px] min-w-0">
                    <span className="text-[#526071] shrink-0">{isEn ? 'Transmission' : 'ناقل الحركة'}</span>
                    <span className="font-medium text-[#0F2238] truncate">{pick(data.vehicle.transmissionAr, data.vehicle.transmissionEn)}</span>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-1 border-b border-dotted border-[#CBD2DC] pb-[2px] min-w-0">
                    <span className="text-[#526071] shrink-0">{isEn ? 'Steering / Fuel' : 'المقود / الوقود'}</span>
                    <span className="font-semibold text-[#0F2238]">
                      <span dir="ltr">{data.vehicle.steering}</span> • {pick(data.vehicle.fuelTypeAr, data.vehicle.fuelTypeEn)}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-1 border-b border-dotted border-[#CBD2DC] pb-[2px] min-w-0">
                    <span className="text-[#526071] shrink-0">{isEn ? 'Odometer' : 'عداد المسافة'}</span>
                    <span className="font-mono-code font-semibold text-[#0F2238]" dir="ltr">{formatNumber(data.vehicle.odometerKm)} km</span>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-1 border-b border-dotted border-[#CBD2DC] pb-[2px] min-w-0">
                    <span className="text-[#526071] shrink-0">{isEn ? 'HS Code' : 'الرمز المنسق HS'}</span>
                    <span className="font-mono-code font-semibold text-[#0F2238]" dir="ltr">{data.vehicle.hsCode}</span>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-1 border-b border-dotted border-[#CBD2DC] pb-[2px] min-w-0">
                    <span className="text-[#526071] shrink-0">{isEn ? 'IMDG / UN' : 'تصنيف UN'}</span>
                    <span className="font-mono-code font-medium text-[#0F2238] fs-[6.6]" dir="ltr">{data.vehicle.unCode}</span>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-1 min-w-0">
                    <span className="text-[#526071] shrink-0">{isEn ? 'Condition' : 'الحالة'}</span>
                    <span className="font-semibold text-[#154A40] truncate">{pick(data.vehicle.conditionAr, data.vehicle.conditionEn)}</span>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-1 min-w-0">
                    <span className="text-[#526071] shrink-0">{isEn ? 'Keys / Fuel' : 'المفاتيح / الوقود'}</span>
                    <span className="font-medium text-[#0F2238] fs-[6.9] truncate">
                      {isEn && data.vehicle.keysCountEn ? data.vehicle.keysCountEn : data.vehicle.keysCount} ({data.vehicle.fuelLevelPct}%)
                    </span>
                  </div>
                </div>
              </div>

              {/* Col 4: Weights */}
              <div
                {...sec('p1_weights')}
                className="px-2 py-2 border-e border-[#BCC4CF] flex flex-col justify-between text-center min-w-0"
              >
                <div className="space-y-1.5">
                  <div>
                    <div className="fs-[6.2] text-[#64748B] font-semibold">
                      {isEn ? 'GROSS CARGO' : 'الإجمالي للشحنة'}
                    </div>
                    <div className="font-mono-code fs-[10] font-bold text-[#0F2238]" dir="ltr">
                      {formatNumber(metrics.gross, 2)}
                    </div>
                    <div className="font-mono-code fs-[6.3] text-[#526071]">KGS</div>
                  </div>
                  <div className="pt-1 border-t border-dashed border-[#D2D7DF] fs-[6.6]">
                    <div className="text-[#64748B]">{isEn ? 'Net Vehicle' : 'صافي المركبة'}</div>
                    <div className="font-mono-code font-semibold text-[#334155]" dir="ltr">
                      {formatNumber(metrics.net)} kg
                    </div>
                  </div>
                  <div className="fs-[6.6]">
                    <div className="text-[#64748B]">{isEn ? 'Lashing/Gear' : 'معدات التثبيت'}</div>
                    <div className="font-mono-code font-medium text-[#334155]" dir="ltr">
                      {formatNumber(metrics.lashing)} kg
                    </div>
                  </div>
                  <div className="fs-[6.6]">
                    <div className="text-[#64748B]">{isEn ? 'Cntr Tare' : 'وزن الحاوية'}</div>
                    <div className="font-mono-code font-medium text-[#334155]" dir="ltr">
                      {formatNumber(metrics.tare)} kg
                    </div>
                  </div>
                </div>
                <div className="mt-1.5 pt-1 border-t border-[#9A7B38]/60 bg-[#F6F1E3]/70 rounded-[2px] py-1 px-1">
                  <div className="font-mono-code fs-[5.8] font-semibold text-[#6B521B]">SOLAS VGM</div>
                  <div className="font-mono-code fs-[8.4] font-bold text-[#0F2238]" dir="ltr">
                    {formatNumber(metrics.vgm)} kg
                  </div>
                </div>
              </div>

              {/* Col 5: Measurement */}
              <div
                {...sec('p1_weights', { hideBadge: true })}
                className="px-2 py-2 flex flex-col justify-between text-center min-w-0"
              >
                <div className="space-y-1.5">
                  <div>
                    <div className="fs-[6.2] text-[#64748B] font-semibold">
                      {isEn ? 'VOLUME' : 'الحجم الكلي'}
                    </div>
                    <div className="font-mono-code fs-[10] font-bold text-[#0F2238]" dir="ltr">
                      {formatNumber(metrics.cbm, 2)}
                    </div>
                    <div className="font-mono-code fs-[6.3] text-[#526071]">CBM (m³)</div>
                  </div>
                  <div className="pt-1 border-t border-dashed border-[#D2D7DF] space-y-1 fs-[6.6]" dir="ltr">
                    <div>
                      <span className="text-[#64748B]">L: </span>
                      <span className="font-mono-code font-semibold text-[#0F2238]">{data.vehicle.lengthM.toFixed(2)} m</span>
                    </div>
                    <div>
                      <span className="text-[#64748B]">W: </span>
                      <span className="font-mono-code font-semibold text-[#0F2238]">{data.vehicle.widthM.toFixed(2)} m</span>
                    </div>
                    <div>
                      <span className="text-[#64748B]">H: </span>
                      <span className="font-mono-code font-semibold text-[#0F2238]">{data.vehicle.heightM.toFixed(2)} m</span>
                    </div>
                  </div>
                </div>
                <div className="mt-1.5 pt-1 border-t border-[#D2D7DF] fs-[6] text-[#526071] leading-tight">
                  {isEn ? 'Stowage: Under Deck' : 'التخزين: أسفل السطح'}
                </div>
              </div>
            </div>

            {/* Special Handling & Biosecurity Note + Clean on Board Stamp */}
            <div className="flex items-center justify-between gap-3 px-3 py-1.5 bg-[#F8F5EC] border-t border-[#BCC4CF]">
              <div
                {...sec('p1_handling')}
                className="flex-1 min-w-0 border-s-2 border-[#9A7B38] ps-2"
              >
                <div className="fs-[6.8] font-bold text-[#6B521B] mb-[1px]">
                  {isEn
                    ? 'SPECIAL HANDLING, LASHING & AUSTRALIAN BIOSECURITY (DAFF) DECLARATION'
                    : 'تعليمات المناولة الخاصة وإقرار الأمن الحيوي الأسترالي (DAFF)'}
                </div>
                {!isEn && (
                  <p className="fs-[7] text-[#334155] leading-[1.4]">{data.vehicle.handlingNotesAr}</p>
                )}
                {!isArOnly && (
                  <p className="fs-[6.3] text-[#526071] leading-[1.35] mt-[1px]" dir="ltr" style={{ textAlign: isEn ? 'left' : 'right' }}>
                    {data.vehicle.handlingNotesEn}
                  </p>
                )}
              </div>
              {data.options.showCleanStamp && (
                <div className="shrink-0">
                  <CleanOnBoardStamp date={data.shippedOnBoardDate} isClean={isVehicleClean} />
                </div>
              )}
            </div>

            {/* Total Summary Strip */}
            <div
              {...sec('p1_summary')}
              className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-3 py-1 bg-[#EEF1F5] border-t border-[#BCC4CF] fs-[7.3]"
            >
              <div className="font-semibold text-[#0F2238]">
                {isEn
                  ? `TOTAL: ${data.container.packageDescEn.toUpperCase()} ONLY`
                  : `الإجمالي: ${data.container.packageDescAr}`}
              </div>
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <span className="text-[#475569] font-medium">
                  {isEn ? 'Declared Value (Insurance):' : 'القيمة المصرح بها للتأمين:'}
                </span>
                <span className="font-mono-code font-bold text-[#0F2238] bg-white px-1.5 py-[1px] border border-[#BCC4CF] rounded-[2px]" dir="ltr">
                  {formatMoney(data.vehicle.declaredValue, data.currency, true)}
                </span>
              </div>
            </div>
          </section>

          {/* LOWER BAND: FREIGHT & CHARGES + EXECUTION */}
          <section className="relative z-10 grid grid-cols-12 flex-1">
            {/* Freight & Charges (7 cols) */}
            <div
              {...sec('p1_charges')}
              className="col-span-7 min-w-0 flex flex-col border-e border-[#0F2238]/70"
            >
              <div className="flex flex-wrap items-center justify-between gap-1 px-2.5 py-1 bg-[#EFECE3] border-b border-[#BCC4CF]">
                <span className="fs-[7.7] font-bold text-[#0F2238]">
                  {isEn ? '16. FREIGHT & CHARGES' : '16. أجور الشحن والرسوم'}
                </span>
                <span className="font-mono-code fs-[6.5] font-semibold text-[#6B521B]" dir="ltr">
                  CURRENCY: {data.currency}
                </span>
              </div>

              <table className="w-full table-fixed border-collapse fs-[7.4]">
                <colgroup>
                  <col />
                  <col style={{ width: basisW }} />
                  <col style={{ width: prepaidW }} />
                  <col style={{ width: collectW }} />
                </colgroup>
                <thead>
                  <tr className="border-b border-[#BCC4CF] bg-[#FAF9F5] text-[#526071] fs-[6.5]">
                    <th className="text-start font-semibold px-2.5 py-1">
                      {isEn ? 'Charge Description' : 'البيان / Description'}
                    </th>
                    <th className="text-center font-semibold px-1 py-1">
                      {isEn ? 'Basis' : 'الأساس'}
                    </th>
                    <th className="text-end font-semibold px-2 py-1">
                      {isEn ? 'Prepaid' : 'مسبق / Prepaid'}
                    </th>
                    <th className="text-end font-semibold px-2 py-1">
                      {isEn ? 'Collect' : 'آجل / Collect'}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.charges.slice(0, 7).map((item, idx) => {
                    const rowPy = data.charges.length >= 7 ? 'py-[2px]' : 'py-[3.5px]';
                    return (
                      <tr
                        key={item.id}
                        className={`border-b border-[#E2E6EC] ${idx % 2 === 1 ? 'bg-[#FAF8F3]/60' : ''}`}
                      >
                        <td className={`px-2.5 ${rowPy} leading-tight`}>
                          <div className="font-medium text-[#1A2433] truncate">
                            {pick(item.labelAr, item.labelEn)}
                          </div>
                          {isBi && (
                            <div className="fs-[6] text-[#64748B] truncate" dir="ltr" style={{ textAlign: 'right' }}>
                              {item.labelEn}
                            </div>
                          )}
                        </td>
                        <td className={`px-1 ${rowPy} text-center font-mono-code fs-[6.4] text-[#526071]`} dir="ltr">
                          {item.basis}
                        </td>
                        <td className={`px-2 ${rowPy} text-end font-mono-code font-medium text-[#0F2238]`}>
                          <span dir="ltr">{item.term === 'PREPAID' ? formatMoney(item.amount, data.currency) : '—'}</span>
                        </td>
                        <td className={`px-2 ${rowPy} text-end font-mono-code font-medium text-[#0F2238]`}>
                          <span dir="ltr">{item.term === 'COLLECT' ? formatMoney(item.amount, data.currency) : '—'}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <div className="mt-auto">
                <table className="w-full table-fixed border-collapse border-t border-[#BCC4CF] bg-[#F6F5F0] fs-[7.2]">
                  <colgroup>
                    <col />
                    <col style={{ width: basisW }} />
                    <col style={{ width: prepaidW }} />
                    <col style={{ width: collectW }} />
                  </colgroup>
                  <tbody>
                    <tr>
                      <td colSpan={2} className="px-2.5 py-1 font-semibold text-[#475569]">
                        {isEn ? 'Subtotal (Prepaid / Collect)' : 'المجموع الفرعي (مسبق / عند الوصول)'}
                      </td>
                      <td className="px-2 py-1 text-end font-mono-code font-semibold text-[#0F2238]">
                        <span dir="ltr">{formatMoney(metrics.prepaidTotal, data.currency)}</span>
                      </td>
                      <td className="px-2 py-1 text-end font-mono-code font-semibold text-[#0F2238]">
                        <span dir="ltr">{formatMoney(metrics.collectTotal, data.currency)}</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 px-2.5 py-1.5 bg-[#F6F1E3] border-t border-[#9A7B38]/70">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <span className="fs-[8.4] font-bold text-[#0F2238]">
                      {isEn ? 'TOTAL FREIGHT & CHARGES' : 'إجمالي أجور الشحن والرسوم'}
                    </span>
                    {isBi && (
                      <span className="font-mono-code fs-[6.3] font-semibold text-[#6B521B]" dir="ltr">
                        GRAND TOTAL
                      </span>
                    )}
                  </div>
                  <span className="font-mono-code fs-[11] font-bold text-[#0F2238]" dir="ltr">
                    {formatMoney(metrics.grandTotal, data.currency, true)}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-x-2 px-2.5 py-1 border-t border-[#BCC4CF] fs-[6.5] text-[#526071] bg-white/70">
                  <span>
                    {isEn ? 'Freight Payable At: ' : 'مكان سداد الأجور: '}
                    <strong className="text-[#0F2238]">
                      {pick(data.routing.freightPayableAtAr, data.routing.freightPayableAtEn)}
                    </strong>
                  </span>
                  <span className="font-mono-code" dir="ltr">
                    {metrics.collectTotal === 0 ? 'FREIGHT PREPAID' : metrics.prepaidTotal === 0 ? 'FREIGHT COLLECT' : 'PART PREPAID'}
                  </span>
                </div>
              </div>
            </div>

            {/* Issuance, Clause, Stamp, Signature & QR (5 cols) */}
            <div className="col-span-5 min-w-0 flex flex-col justify-between p-2.5 bg-[#FCFBF8]">
              {/* Receipt clause */}
              <div
                {...sec('p1_receipt_clause')}
                className="fs-[6.2] leading-[1.42] text-[#475569] border-b border-dashed border-[#CBD2DC] pb-1.5"
              >
                {!isEn && (
                  <p className="text-[#334155] font-normal">
                    أُقرّ باستلام المركبة/الحاوية المبينة أعلاه بحالة ظاهرية سليمة (ما لم يُذكر خلاف ذلك) لنقلها من ميناء الشحن إلى ميناء التفريغ وفق الشروط والأحكام المبينة في الصفحة الثانية، وبإنجاز إحدى النسخ الأصلية تُعد بقية النسخ لاغية.
                  </p>
                )}
                {!isArOnly && (
                  <p className="mt-[2px] fs-[5.7] leading-[1.35] text-[#64748B]" dir="ltr">
                    RECEIVED by the Carrier the Goods as specified above in apparent good order and condition unless otherwise stated, for carriage to the Port of Discharge, subject to the terms and conditions on Page 2. One original B/L being accomplished, the others shall stand void.
                  </p>
                )}
              </div>

              {/* Place & Date of Issue */}
              <div
                {...sec('p1_issue')}
                className="grid grid-cols-2 gap-2 py-1.5 border-b border-[#D2D7DF]"
              >
                <div className="min-w-0">
                  <div className="fs-[6.3] font-semibold text-[#64748B]">
                    {isEn ? 'PLACE OF ISSUE' : 'مكان الإصدار'}
                  </div>
                  <div className="fs-[7.6] font-bold text-[#0F2238] leading-tight mt-[1px]">
                    {pick(data.issuePlaceAr, data.issuePlaceEn)}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="fs-[6.3] font-semibold text-[#64748B]">
                    {isEn ? 'DATE OF ISSUE' : 'تاريخ الإصدار'}
                  </div>
                  <div className="font-mono-code fs-[8] font-bold text-[#0F2238] mt-[1px]" dir="ltr" style={{ textAlign: isEn ? 'left' : 'right' }}>
                    {formatDisplayDate(data.issueDate)}
                  </div>
                </div>
              </div>

              {/* Signature + Stamp + QR */}
              <div
                {...sec('p1_signature')}
                className="relative flex items-end justify-between gap-2 pt-2 flex-1 min-h-[104px]"
              >
                <div className="flex-1 min-w-0 flex flex-col justify-end h-full relative z-10">
                  <div className="fs-[6.3] font-semibold text-[#64748B] mb-auto">
                    {isEn ? 'SIGNED FOR THE CARRIER:' : 'التوقيع والختم نيابةً عن الناقل:'}
                    <div className="font-bold text-[#0F2238] fs-[7] mt-[1px]">
                      {pick(data.carrier.nameAr, data.carrier.nameEn)}
                    </div>
                  </div>

                  <div className="relative h-[44px] flex items-end">
                    {data.options.showSignature && (
                      <SignatureStroke className="w-[116px] h-[38px]" />
                    )}
                    {data.options.showStamp && (
                      <div
                        className="absolute -top-10 pointer-events-none"
                        style={isEn ? { right: '2px' } : { left: '2px' }}
                      >
                        <CarrierStamp
                          carrierEn={data.carrier.nameEn}
                          polCode={data.routing.polCode}
                          date={data.shippedOnBoardDate}
                          scac={data.carrier.scac}
                          className="w-[84px] h-[84px]"
                        />
                      </div>
                    )}
                  </div>

                  <div className="border-t border-[#0F2238] pt-1 mt-0.5">
                    <div className="fs-[7.5] font-bold text-[#0F2238] leading-tight">
                      {pick(data.signatory.nameAr, data.signatory.nameEn)}
                    </div>
                    <div className="fs-[6.2] text-[#526071] leading-tight">
                      {pick(data.signatory.titleAr, data.signatory.titleEn)}
                    </div>
                  </div>
                </div>

                {data.options.showQr && (
                  <div className="shrink-0 flex flex-col items-center p-1 bg-white border border-[#BCC4CF] rounded-[2px] relative z-10">
                    <QrCodeSvg payload={qrPayload} size={58} />
                    <span className="font-mono-code text-[5.4px] text-[#526071] mt-0.5 tracking-[0.06em]" dir="ltr">
                      VERIFY B/L
                    </span>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Bottom micro-footer */}
          <footer
            {...sec('p1_footer')}
            className="relative z-10 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 px-3 py-[3.5px] border-t border-[#9A7B38]/70 bg-[#F4F1E8] fs-[6.2] text-[#526071]"
          >
            <span>
              {isEn
                ? 'Customizable shipping document template (illustrative sample data) — Subject to Terms & Conditions on Page 2.'
                : 'نموذج وثيقة بوليصة شحن قابل للتخصيص (بيانات توضيحية) — تخضع للشروط والأحكام الواردة في الملحق.'}
            </span>
            <span className="font-mono-code font-semibold text-[#0F2238]" dir="ltr">
              {data.blNumber} • {data.vehicle.vin}
            </span>
          </footer>
        </div>
      </div>
    </article>
  );
};
