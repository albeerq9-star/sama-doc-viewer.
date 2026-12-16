import React, { useMemo } from 'react';
import { COPY_TYPE_META } from '@/bill-of-lading/src/data/defaultBol';
import type { BillOfLadingData, LanguageMode } from '@/bill-of-lading/src/types/bol';
import {
  buildQrPayload,
  calcVehicleMetrics,
  formatDisplayDate,
  formatMoney,
  formatNumber,
} from '@/bill-of-lading/src/utils/codes';
import { useFontSection } from '@/bill-of-lading/src/components/FontScaleContext';
import {
  BarcodeSvg,
  CarrierEmblem,
  CarrierStamp,
  CleanOnBoardStamp,
  FrameCorners,
  PaintSwatch,
  QrCodeSvg,
  SignatureStroke,
} from '@/bill-of-lading/src/components/MaritimeMarks';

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
