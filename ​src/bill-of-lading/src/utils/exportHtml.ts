import { COPY_TYPE_META } from '../data/defaultBol';
import { FONT_SCALE_DEFAULT, PAGE_1_SECTION_IDS } from '../data/fontSections';
import type { BillOfLadingData, FontSectionId } from '../types/bol';
import {
  buildQrPayload,
  calcVehicleMetrics,
  encodeCode128B,
  escapeHtml,
  formatDisplayDate,
  formatMoney,
  formatNumber,
  generateQrSvgString,
} from './codes';

export async function buildStandaloneBolHtml(
  data: BillOfLadingData,
  embedPhoto: boolean
): Promise<string> {
  const e = escapeHtml;
  const isEn = data.languageMode === 'en';
  const dir = isEn ? 'ltr' : 'rtl';
  const metrics = calcVehicleMetrics(data);
  const copyMeta = COPY_TYPE_META[data.copyType];
  const { rects, totalWidth } = encodeCode128B(data.blNumber);
  const barcodeRects = rects
    .map((r) => `<rect x="${r.x}" y="0" width="${r.width}" height="24" fill="#0F2238"/>`)
    .join('');
  const qrSvg = data.options.showQr
    ? await generateQrSvgString(buildQrPayload(data), '#0F2238')
    : '';

  const getScale = (id: FontSectionId): number =>
    (data.fontScales?.[id] ?? FONT_SCALE_DEFAULT) / 100;

  const fmtScale = (id: FontSectionId): string => {
    const s = getScale(id);
    return Number(s.toFixed(2)).toString();
  };

  const fsVar = (id: FontSectionId): string =>
    (data.fontScales?.[id] ?? FONT_SCALE_DEFAULT) !== FONT_SCALE_DEFAULT
      ? `--fs:${fmtScale(id)};`
      : '';

  const fsAttr = (id: FontSectionId, extraStyle = ''): string => {
    const combined = `${fsVar(id)}${extraStyle}`;
    return combined ? ` style="${combined}"` : '';
  };

  const hasEnlargedFont = PAGE_1_SECTION_IDS.some(
    (id) => (data.fontScales?.[id] ?? FONT_SCALE_DEFAULT) > FONT_SCALE_DEFAULT
  );
  const allowPrintExpand = hasEnlargedFont && data.options.autoExpandPages;

  const cntrGrow = Math.min(1.22, Math.max(1, 1 + (getScale('p1_container') - 1) * 0.35));
  const wtGrow = Math.min(1.22, Math.max(1, 1 + (getScale('p1_weights') - 1) * 0.35));
  const cargoCols = `${Math.round(122 * cntrGrow)}px ${Math.round(44 * cntrGrow)}px minmax(0, 1fr) ${Math.round(90 * wtGrow)}px ${Math.round(80 * wtGrow)}px`;

  const chargeRows = data.charges
    .map(
      (c) => `
          <tr>
            <td>
              <strong>${e(isEn ? c.labelEn : c.labelAr)}</strong>
              ${data.languageMode === 'bilingual' ? `<div class="sub ltr-right">${e(c.labelEn)}</div>` : ''}
            </td>
            <td class="center mono">${e(c.basis)}</td>
            <td class="num mono">${c.term === 'PREPAID' ? e(formatMoney(c.amount, data.currency)) : '—'}</td>
            <td class="num mono">${c.term === 'COLLECT' ? e(formatMoney(c.amount, data.currency)) : '—'}</td>
          </tr>`
    )
    .join('');

  const photoMarkup =
    embedPhoto && data.vehicle.photoUrl
      ? `<figure class="ref-photo">
           <img src="${data.vehicle.photoUrl}" alt="${e(data.vehicle.makeEn)} ${e(data.vehicle.modelEn)}" />
           <figcaption class="mono">REF. PHOTO • ${e(data.routing.polCode)}</figcaption>
         </figure>`
      : '';

  return `<!DOCTYPE html>
<html lang="${isEn ? 'en' : 'ar'}" dir="${dir}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>بوليصة شحن بحري — ${e(data.blNumber)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Amiri:wght@700&family=IBM+Plex+Mono:wght@400;600&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Libre+Baskerville:wght@700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --navy: #0F2238;
      --ink: #1A2433;
      --muted: #526071;
      --gold: #9A7B38;
      --gold-tint: #F6F1E3;
      --rule: #BCC4CF;
      --paper: #FCFBF8;
      /* يمكنك تغيير معامل --fs لأي فقرة عبر style="--fs:1.25" لتكبير أو تصغير خطها */
      --fs: 1;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: "IBM Plex Sans Arabic", Arial, sans-serif;
      background: #E6E3DC;
      color: var(--ink);
      padding: 24px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 14px;
    }
    .print-btn {
      background: var(--navy);
      color: #fff;
      border: 0;
      padding: 9px 18px;
      border-radius: 6px;
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .sheet {
      width: 210mm;
      min-height: 297mm;
      background: var(--paper);
      padding: 6mm;
      box-shadow: 0 12px 32px rgba(15, 34, 56, 0.16);
      position: relative;
      overflow-wrap: anywhere;
    }
    .outer { border: 1.6px solid var(--navy); padding: 3px; height: 100%; }
    .inner { border: 0.8px solid var(--gold); display: flex; flex-direction: column; min-height: 282mm; position: relative; overflow: hidden; }
    .mono { font-family: "IBM Plex Mono", monospace; font-variant-numeric: tabular-nums; direction: ltr; unicode-bidi: embed; }
    .ltr-right { direction: ltr; text-align: ${isEn ? 'left' : 'right'}; }
    .topbar {
      background: var(--navy); color: #E9DFC6; font-size: calc(8px * var(--fs, 1));
      padding: 4px 10px; display: flex; flex-wrap: wrap; gap: 4px 8px; justify-content: space-between; align-items: center;
    }
    .header {
      display: grid; grid-template-columns: 1.3fr 0.9fr 1fr;
      border-bottom: 1.5px solid var(--navy); background: linear-gradient(180deg, #fff, #F8F5EC);
    }
    .header > div { padding: 9px 11px; border-inline-end: 1px solid var(--rule); min-width: 0; }
    .header > div:last-child { border-inline-end: 0; background: rgba(246, 241, 227, 0.65); }
    .carrier-ar { font-family: "Amiri", serif; font-size: calc(18px * var(--fs, 1)); color: var(--navy); line-height: 1.2; }
    .carrier-en { font-family: "Libre Baskerville", serif; font-size: calc(10px * var(--fs, 1)); letter-spacing: 0.06em; color: var(--navy); }
    .doc-title { text-align: center; display: flex; flex-direction: column; justify-content: center; align-items: center; }
    .doc-title h1 { font-family: "Amiri", serif; font-size: calc(22px * var(--fs, 1)); color: var(--navy); line-height: 1.1; }
    .doc-title .en { font-family: "Libre Baskerville", serif; font-size: calc(9.5px * var(--fs, 1)); letter-spacing: 0.09em; color: var(--navy); margin-top: 2px; }
    .badge {
      margin-top: 5px; border: 1px solid var(--navy); background: #EEF2F6; color: var(--navy);
      padding: 2px 8px; font-size: calc(8px * var(--fs, 1)); font-weight: 700; border-radius: 2px;
    }
    .bl-box {
      background: #fff; border: 1px solid var(--gold); padding: 3px 6px;
      text-align: center; font-size: calc(12px * var(--fs, 1)); font-weight: 600; color: var(--navy); margin: 4px 0;
    }
    .grid-2 { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); border-bottom: 1px solid var(--navy); }
    .grid-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); }
    .cell { padding: 6px 9px; border-bottom: 1px solid var(--rule); border-inline-end: 1px solid var(--rule); font-size: calc(9.5px * var(--fs, 1)); line-height: 1.38; min-width: 0; }
    .cell:last-child { border-inline-end: 0; }
    .col-stack { display: flex; flex-direction: column; border-inline-end: 1px solid var(--rule); min-width: 0; }
    .col-stack:last-child { border-inline-end: 0; }
    .col-stack > .cell { border-inline-end: 0; flex: 1; }
    .col-stack > .cell:last-child { border-bottom: 0; }
    .lbl { display: flex; flex-wrap: wrap; gap: 2px 4px; justify-content: space-between; font-size: calc(8px * var(--fs, 1)); font-weight: 600; color: var(--muted); margin-bottom: 2px; }
    .lbl .en { font-family: "IBM Plex Mono", monospace; font-size: calc(7px * var(--fs, 1)); text-transform: uppercase; }
    .val { font-weight: 700; color: var(--navy); font-size: calc(10.5px * var(--fs, 1)); }
    .sub { font-size: calc(8px * var(--fs, 1)); color: var(--muted); }
    .route-bar {
      background: var(--gold-tint); padding: 8px 11px; display: flex; align-items: center;
      justify-content: space-between; gap: 8px; font-size: calc(9px * var(--fs, 1));
    }
    .route-line { flex: 1; border-top: 1px dashed var(--gold); text-align: center; font-size: calc(7.5px * var(--fs, 1)); color: #6B521B; }
    .banner {
      background: var(--navy); color: #fff; padding: 5px 10px; font-size: calc(9.5px * var(--fs, 1));
      font-weight: 700; display: flex; flex-wrap: wrap; gap: 4px 8px; justify-content: space-between; align-items: center;
    }
    .cargo { display: grid; grid-template-columns: ${cargoCols}; border-bottom: 1px solid var(--rule); }
    .cargo-head { background: #EFECE3; font-size: calc(8px * var(--fs, 1)); font-weight: 700; color: var(--navy); }
    .cargo > div { padding: 7px 8px; border-inline-end: 1px solid var(--rule); font-size: calc(8.8px * var(--fs, 1)); min-width: 0; }
    .cargo > div:last-child { border-inline-end: 0; }
    .veh-top { display: flex; justify-content: space-between; gap: 10px; padding-bottom: 6px; border-bottom: 1px solid #D8C89B; margin-bottom: 6px; }
    .gold-chip {
      display: inline-flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 5px;
      background: var(--gold-tint); border: 1px solid #C4A04E; padding: 3px 8px; border-radius: 2px; font-size: calc(9px * var(--fs, 1)); font-weight: 700;
    }
    .swatch {
      width: 14px; height: 14px; border-radius: 2px; border: 1px solid rgba(15,34,56,0.3); flex-shrink: 0;
      background: linear-gradient(135deg, ${e(data.vehicle.colorHexDark)}, ${e(data.vehicle.colorHexLight)}, ${e(data.vehicle.colorHex)});
    }
    .ref-photo { width: 118px; border: 1px solid var(--gold); padding: 2px; background: #fff; flex-shrink: 0; }
    .ref-photo img { width: 100%; height: 68px; object-fit: cover; display: block; }
    .ref-photo figcaption { font-size: 6.5px; text-align: center; color: var(--muted); padding-top: 2px; }
    .vin-bar {
      display: flex; flex-wrap: wrap; gap: 4px 8px; justify-content: space-between; align-items: center;
      background: #F2F4F7; border: 1px solid var(--rule); padding: 4px 8px; margin-bottom: 6px; font-size: calc(9px * var(--fs, 1));
    }
    .specs { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 4px 12px; font-size: calc(8.3px * var(--fs, 1)); }
    .specs div { display: flex; flex-wrap: wrap; gap: 2px 4px; justify-content: space-between; border-bottom: 1px dotted #CBD2DC; padding-bottom: 2px; }
    .notes { background: #F8F5EC; padding: 7px 10px; font-size: calc(8px * var(--fs, 1)); line-height: 1.45; border-bottom: 1px solid var(--rule); border-inline-start: 3px solid var(--gold); }
    .totals-strip {
      display: flex; flex-wrap: wrap; gap: 4px 8px; justify-content: space-between; padding: 5px 10px;
      background: #EEF1F5; border-bottom: 1.5px solid var(--navy); font-size: calc(8.8px * var(--fs, 1)); font-weight: 700;
    }
    .lower { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); flex: 1; }
    .lower > div:first-child { border-inline-end: 1px solid var(--navy); display: flex; flex-direction: column; }
    table { width: 100%; border-collapse: collapse; font-size: calc(8.3px * var(--fs, 1)); }
    th, td { padding: 4px 8px; border-bottom: 1px solid #E2E6EC; text-align: start; }
    th { background: #FAF9F5; color: var(--muted); font-size: calc(7.6px * var(--fs, 1)); }
    .center { text-align: center; }
    .num { text-align: end; }
    .grand {
      margin-top: auto; background: var(--gold-tint); border-top: 1px solid var(--gold);
      padding: 7px 10px; display: flex; flex-wrap: wrap; gap: 4px 8px; justify-content: space-between; font-weight: 700; font-size: calc(11px * var(--fs, 1)); color: var(--navy);
    }
    .sign-box { padding: 9px 11px; display: flex; flex-direction: column; justify-content: space-between; font-size: calc(8px * var(--fs, 1)); }
    .sign-row { display: flex; align-items: flex-end; justify-content: space-between; gap: 10px; margin-top: 14px; }
    .qr { width: 64px; height: 64px; padding: 3px; border: 1px solid var(--rule); background: #fff; flex-shrink: 0; }
    .qr svg { width: 100%; height: 100%; }
    .stamp {
      display: inline-block; border: 1.5px solid #19574B; color: #19574B;
      padding: 3px 8px; font-size: 7.5px; font-weight: 700; text-align: center; transform: rotate(-3deg);
    }
    .footer {
      background: #F4F1E8; border-top: 1px solid var(--gold); padding: 4px 10px;
      font-size: calc(7.4px * var(--fs, 1)); color: var(--muted); display: flex; flex-wrap: wrap; gap: 4px 8px; justify-content: space-between;
    }
    @media print {
      @page { size: A4 portrait; margin: 0; }
      body { background: #fff; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .print-btn { display: none; }
      .sheet { box-shadow: none; width: 210mm; ${allowPrintExpand ? 'height: auto; min-height: 297mm;' : 'height: 297mm;'} }
    }
  </style>
</head>
<body>
  <button class="print-btn" onclick="window.print()">طباعة الوثيقة / حفظ PDF</button>
  <article class="sheet">
    <div class="outer">
      <div class="inner">
        <div class="topbar"${fsAttr('p1_footer')}>
          <span class="mono">FORM ${e(data.carrier.scac)}-OBL/2026 • OCEAN BILL OF LADING</span>
          <span class="mono">${e(data.routing.polCode)} → ${e(data.routing.podCode)}</span>
          <span>PAGE 1 OF 1</span>
        </div>

        <header class="header">
          <div${fsAttr('p1_carrier')}>
            <div class="carrier-ar">${e(data.carrier.nameAr)}</div>
            <div class="carrier-en ltr-right">${e(data.carrier.nameEn)}</div>
            <div class="sub" style="margin-top:3px">${e(data.carrier.address)}</div>
            <div class="sub mono" style="margin-top:2px">${e(data.carrier.phone)} • ${e(data.carrier.email)}</div>
          </div>
          <div class="doc-title"${fsAttr('p1_title')}>
            <h1>بوليصة شحن بحري</h1>
            <div class="en">BILL OF LADING</div>
            <div class="badge">${e(copyMeta.labelAr)} • ${e(copyMeta.labelEn)}</div>
          </div>
          <div${fsAttr('p1_bl_number')}>
            <div class="lbl"><span>رقم البوليصة</span><span class="en">B/L NO.</span></div>
            <div class="bl-box mono">${e(data.blNumber)}</div>
            ${
              data.options.showBarcode
                ? `<svg viewBox="0 0 ${totalWidth} 24" preserveAspectRatio="none" style="width:100%;height:22px">${barcodeRects}</svg>`
                : ''
            }
          </div>
        </header>

        <section class="grid-2">
          <div class="col-stack">
            <div class="cell"${fsAttr('p1_shipper')}>
              <div class="lbl"><span>1. الشاحن / المُصدِّر</span><span class="en">SHIPPER</span></div>
              <div class="val">${e(data.shipper.nameAr)}</div>
              <div class="sub ltr-right">${e(data.shipper.nameEn)}</div>
              <div>${e(data.shipper.address)} — ${e(data.shipper.cityCountryAr)}</div>
              <div class="sub mono">Tel: ${e(data.shipper.phone)} • ${e(data.shipper.email)}</div>
            </div>
            <div class="cell"${fsAttr('p1_consignee')}>
              <div class="lbl"><span>2. المُرسَل إليه</span><span class="en">CONSIGNEE</span></div>
              <div class="val">${e(data.consignee.nameAr)}</div>
              <div class="sub ltr-right">${e(data.consignee.nameEn)}</div>
              <div><span class="mono">${e(data.consignee.address)}</span> — ${e(data.consignee.cityCountryAr)}</div>
              <div class="sub mono">Tel: ${e(data.consignee.phone)} • ${e(data.consignee.taxIdLabel)}: ${e(data.consignee.taxId)}</div>
            </div>
            <div class="cell"${fsAttr('p1_notify')}>
              <div class="lbl"><span>3. جهة الإخطار</span><span class="en">NOTIFY PARTY</span></div>
              <div class="val">${e(data.notifyParty.nameAr)}</div>
              <div class="sub ltr-right">${e(data.notifyParty.nameEn)}</div>
              <div class="sub mono">${e(data.notifyParty.address)} • ${e(data.notifyParty.phone)}</div>
            </div>
          </div>
          <div class="col-stack">
            <div${fsAttr('p1_refs')}>
              <div class="grid-2" style="border-bottom:1px solid var(--rule)">
                <div class="cell" style="border-bottom:0">
                  <div class="lbl"><span>4. رقم الحجز</span><span class="en">BOOKING</span></div>
                  <div class="val mono">${e(data.bookingNo)}</div>
                </div>
                <div class="cell" style="border-bottom:0">
                  <div class="lbl"><span>5. مرجع التصدير</span><span class="en">EXPORT REF</span></div>
                  <div class="val mono">${e(data.exportRef)}</div>
                </div>
              </div>
              <div class="grid-2" style="border-bottom:1px solid var(--rule)">
                <div class="cell" style="border-bottom:0">
                  <div class="lbl"><span>6. موافقة الاستيراد</span><span class="en">AU VIA</span></div>
                  <div class="val mono">${e(data.importApprovalRef)}</div>
                </div>
                <div class="cell" style="border-bottom:0">
                  <div class="lbl"><span>7. النسخ الأصلية</span><span class="en">ORIGINALS</span></div>
                  <div class="val">${e(data.originalsCountAr)}</div>
                </div>
              </div>
            </div>
            <div class="cell"${fsAttr('p1_service')}>
              <div class="lbl"><span>طريقة الشحن وشروط التسليم</span><span class="en">SERVICE / INCOTERMS</span></div>
              <div class="val">${e(data.routing.shippingMethodAr)} — <span class="mono">${e(data.routing.serviceMode)}</span></div>
              <div class="sub mono">${e(data.routing.incoterms)}</div>
            </div>
            <div class="cell"${fsAttr('p1_agent')}>
              <div class="lbl"><span>وكيل التسليم في سيدني</span><span class="en">DELIVERY AGENT</span></div>
              <div class="val ltr-right">${e(data.routing.deliveryAgentName)}</div>
              <div class="sub ltr-right">${e(data.routing.deliveryAgentAddress)} • ${e(data.routing.deliveryAgentPhone)}</div>
            </div>
            <div class="route-bar"${fsAttr('p1_corridor')}>
              <div><strong class="mono">${e(data.routing.polCode)}</strong><div class="sub">السعودية</div></div>
              <div class="route-line mono">${e(data.routing.tspCode ? `VIA ${data.routing.tspCode} • ` : '')}${e(data.routing.distanceNm)} • ~${data.routing.transitDays} DAYS</div>
              <div><strong class="mono">${e(data.routing.podCode)}</strong><div class="sub">سيدني، أستراليا</div></div>
            </div>
          </div>
        </section>

        <div${fsAttr('p1_routing')}>
          <section class="grid-4" style="background:#FAF9F5">
            <div class="cell"><div class="lbl"><span>8. مكان الاستلام</span><span class="en">RECEIPT</span></div><div class="val">${e(data.routing.placeOfReceiptAr)}</div></div>
            <div class="cell"><div class="lbl"><span>9. السفينة / الرحلة</span><span class="en">VESSEL</span></div><div class="val mono" style="font-size:calc(9px * var(--fs, 1))">${e(data.routing.vesselName)} ${e(data.routing.voyageNo)}</div></div>
            <div class="cell"><div class="lbl"><span>10. ميناء الشحن</span><span class="en">POL</span></div><div class="val">${e(data.routing.portOfLoadingAr)}</div><div class="sub mono">${e(data.routing.polCode)}</div></div>
            <div class="cell"><div class="lbl"><span>11. ميناء العبور</span><span class="en">T/S</span></div><div class="val">${e(data.routing.transshipmentAr)}</div><div class="sub mono">${e(data.routing.tspCode)}</div></div>
          </section>
          <section class="grid-4" style="background:#FAF9F5;border-bottom:1.5px solid var(--navy)">
            <div class="cell" style="border-bottom:0"><div class="lbl"><span>12. ميناء التفريغ</span><span class="en">POD</span></div><div class="val">${e(data.routing.portOfDischargeAr)}</div><div class="sub mono">${e(data.routing.podCode)}</div></div>
            <div class="cell" style="border-bottom:0"><div class="lbl"><span>13. التسليم النهائي</span><span class="en">DELIVERY</span></div><div class="val">${e(data.routing.placeOfDeliveryAr)}</div></div>
            <div class="cell" style="border-bottom:0"><div class="lbl"><span>14. تاريخ الشحن</span><span class="en">ON BOARD</span></div><div class="val mono">${e(formatDisplayDate(data.shippedOnBoardDate))}</div></div>
            <div class="cell" style="border-bottom:0"><div class="lbl"><span>15. الوصول المتوقع</span><span class="en">ETA</span></div><div class="val mono">${e(formatDisplayDate(data.etaDate))}</div></div>
          </section>
        </div>

        <div${fsAttr('p1_cargo_header')}>
          <div class="banner">
            <span>بيانات الشحنة والمركبة المشحونة (وفق إقرار الشاحن)</span>
            <span class="mono" style="font-size:calc(7.8px * var(--fs, 1));color:#E6CC84">PARTICULARS FURNISHED BY SHIPPER</span>
          </div>

          <div class="cargo cargo-head">
            <div>الحاوية والأختام</div>
            <div class="center">العدد</div>
            <div>وصف المركبة والمواصفات الفنية</div>
            <div class="center">الوزن (KG)</div>
            <div class="center">الحجم (CBM)</div>
          </div>
        </div>
        <div class="cargo">
          <div${fsAttr('p1_container')}>
            <div class="sub">رقم الحاوية</div>
            <div class="val mono" style="font-size:calc(9.2px * var(--fs, 1))">${e(data.container.containerNo)}</div>
            <div class="sub">${e(data.container.containerType)}</div>
            <div class="sub" style="margin-top:6px">الختم الأمني</div>
            <div class="mono"><strong>${e(data.container.sealNo)}</strong></div>
            <div class="sub" style="margin-top:6px">الختم الجمركي</div>
            <div class="mono">${e(data.container.customsSealNo)}</div>
          </div>
          <div class="center"${fsAttr('p1_container')}>
            <div class="val mono" style="font-size:calc(16px * var(--fs, 1))">${data.container.packageCount}</div>
            <div class="sub">مركبة</div>
          </div>
          <div>
            <div class="veh-top">
              <div${fsAttr('p1_vehicle_title', 'min-width:0;flex:1')}>
                <div class="val" style="font-size:calc(14px * var(--fs, 1))">${e(data.vehicle.makeAr)} ${e(data.vehicle.modelAr)} — ${e(data.vehicle.year)}</div>
                <div class="sub ltr-right">${e(data.vehicle.makeEn)} ${e(data.vehicle.modelEn)} (${e(data.vehicle.bodyTypeEn)})</div>
                <div class="gold-chip">
                  <span class="swatch"></span>
                  <span>اللون: ${e(data.vehicle.colorAr)} (${e(data.vehicle.colorEn)})</span>
                  <span class="mono">${e(data.vehicle.colorCode)}</span>
                </div>
              </div>
              ${photoMarkup}
            </div>
            <div class="vin-bar"${fsAttr('p1_vin')}>
              <strong>رقم الهيكل / VIN</strong>
              <strong class="mono" style="font-size:calc(11px * var(--fs, 1));letter-spacing:0.1em">${e(data.vehicle.vin)}</strong>
            </div>
            <div class="specs"${fsAttr('p1_vehicle_specs')}>
              <div><span class="sub">رقم المحرك</span><span class="mono">${e(data.vehicle.engineNo)}</span></div>
              <div><span class="sub">المحرك</span><span class="mono">${e(data.vehicle.engineSpec)}</span></div>
              <div><span class="sub">الداخلية</span><span>${e(data.vehicle.interiorAr)}</span></div>
              <div><span class="sub">المقود / الوقود</span><span>${e(data.vehicle.steering)} • ${e(data.vehicle.fuelTypeAr)}</span></div>
              <div><span class="sub">العداد</span><span class="mono">${formatNumber(data.vehicle.odometerKm)} km</span></div>
              <div><span class="sub">الرمز المنسق HS</span><span class="mono">${e(data.vehicle.hsCode)}</span></div>
              <div><span class="sub">تصنيف UN</span><span class="mono">${e(data.vehicle.unCode)}</span></div>
              <div><span class="sub">الحالة</span><span>${e(data.vehicle.conditionAr)}</span></div>
            </div>
          </div>
          <div class="center"${fsAttr('p1_weights')}>
            <div class="sub">الإجمالي</div>
            <div class="val mono">${formatNumber(metrics.gross, 2)}</div>
            <div class="sub" style="margin-top:6px">الصافي: <span class="mono">${formatNumber(metrics.net)}</span></div>
            <div class="sub">الحاوية: <span class="mono">${formatNumber(metrics.tare)}</span></div>
            <div style="margin-top:10px;padding:4px;background:var(--gold-tint);border:1px solid #D8C89B">
              <div class="sub">SOLAS VGM</div>
              <strong class="mono">${formatNumber(metrics.vgm)} kg</strong>
            </div>
          </div>
          <div class="center"${fsAttr('p1_weights')}>
            <div class="sub">الحجم</div>
            <div class="val mono">${formatNumber(metrics.cbm, 2)}</div>
            <div class="sub mono" style="margin-top:8px">
              L: ${data.vehicle.lengthM.toFixed(2)} m<br/>
              W: ${data.vehicle.widthM.toFixed(2)} m<br/>
              H: ${data.vehicle.heightM.toFixed(2)} m
            </div>
          </div>
        </div>

        <div class="notes"${fsAttr('p1_handling')}>
          <strong>تعليمات المناولة والأمن الحيوي (DAFF): </strong>${e(data.vehicle.handlingNotesAr)}
          <div class="sub ltr-right" style="margin-top:2px">${e(data.vehicle.handlingNotesEn)}</div>
        </div>

        <div class="totals-strip"${fsAttr('p1_summary')}>
          <span>الإجمالي: ${e(data.container.packageDescAr)}</span>
          <span>القيمة المصرح بها للتأمين: <span class="mono">${e(formatMoney(data.vehicle.declaredValue, data.currency, true))}</span></span>
        </div>

        <section class="lower">
          <div${fsAttr('p1_charges')}>
            <div style="padding:5px 10px;background:#EFECE3;border-bottom:1px solid var(--rule);font-size:calc(9px * var(--fs, 1));font-weight:700;display:flex;justify-content:space-between">
              <span>16. أجور الشحن والرسوم</span>
              <span class="mono">${e(data.currency)}</span>
            </div>
            <table>
              <thead>
                <tr>
                  <th>البيان</th>
                  <th class="center">الأساس</th>
                  <th class="num">مسبق (Prepaid)</th>
                  <th class="num">آجل (Collect)</th>
                </tr>
              </thead>
              <tbody>${chargeRows}
              </tbody>
            </table>
            <div class="grand">
              <span>إجمالي أجور الشحن والرسوم</span>
              <span class="mono">${e(formatMoney(metrics.grandTotal, data.currency, true))}</span>
            </div>
          </div>
          <div class="sign-box">
            <p class="sub"${fsAttr('p1_receipt_clause', 'line-height:1.5')}>
              أُقرّ باستلام المركبة المبينة أعلاه بحالة ظاهرية سليمة لنقلها من ميناء الشحن إلى ميناء التفريغ وفق شروط وأحكام النقل البحري القياسية (قواعد لاهاي-فيسبي).
            </p>
            <div${fsAttr('p1_issue', 'display:flex;flex-wrap:wrap;gap:6px;justify-content:space-between;border-top:1px dashed var(--rule);border-bottom:1px dashed var(--rule);padding:6px 0;margin:8px 0;font-size:calc(8px * var(--fs, 1))')}>
              <div><div class="sub">مكان الإصدار</div><strong>${e(data.issuePlaceAr)}</strong></div>
              <div><div class="sub">تاريخ الإصدار</div><strong class="mono">${e(formatDisplayDate(data.issueDate))}</strong></div>
            </div>
            <div style="text-align:center;margin:4px 0">
              <span class="stamp">CLEAN ON BOARD • شُحنت بحالة سليمة<br/><span class="mono">${e(formatDisplayDate(data.shippedOnBoardDate))}</span></span>
            </div>
            <div class="sign-row">
              <div${fsAttr('p1_signature', 'flex:1;border-top:1px solid var(--navy);padding-top:4px;font-size:calc(8.5px * var(--fs, 1))')}>
                <strong>${e(data.signatory.nameAr)}</strong>
                <div class="sub">${e(data.signatory.titleAr)}</div>
              </div>
              ${qrSvg ? `<div class="qr">${qrSvg}</div>` : ''}
            </div>
          </div>
        </section>

        <footer class="footer"${fsAttr('p1_footer')}>
          <span>نموذج وثيقة بوليصة شحن قابل للتخصيص — بيانات توضيحية</span>
          <span class="mono">${e(data.blNumber)} • ${e(data.vehicle.vin)}</span>
        </footer>
      </div>
    </div>
  </article>
</body>
</html>`;
}
