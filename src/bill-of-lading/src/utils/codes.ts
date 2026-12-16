import QRCode from 'qrcode';
import type { BillOfLadingData, CurrencyCode } from '../types/bol';

// Standard Code 128 bar/space width patterns (indices 0..106)
const CODE128_PATTERNS: string[] = [
  '212222', '222122', '222221', '121223', '121322', '131222', '122213', '122312',
  '132212', '221213', '221312', '231212', '112232', '122132', '122231', '113222',
  '123122', '123221', '223211', '221132', '221231', '213212', '223112', '312131',
  '311222', '321122', '321221', '312212', '322112', '322211', '212123', '212321',
  '232121', '111323', '131123', '131321', '112313', '132113', '132311', '211313',
  '231113', '231311', '112133', '112331', '132131', '113123', '113321', '133121',
  '313121', '211331', '231131', '213113', '213311', '213131', '311123', '311321',
  '331121', '312113', '312311', '332111', '314111', '221411', '431111', '111224',
  '111422', '121124', '121421', '141122', '141221', '112214', '112412', '122114',
  '122411', '142112', '142211', '241211', '221114', '413111', '241112', '134111',
  '111242', '121142', '121241', '114212', '124112', '124211', '411212', '421112',
  '421211', '212141', '214121', '412121', '111143', '111341', '131141', '114113',
  '114311', '411113', '411311', '113141', '114131', '311141', '411131', '211412',
  '211214', '211232', '2331112',
];

export interface BarcodeRect {
  x: number;
  width: number;
}

export function encodeCode128B(raw: string): { rects: BarcodeRect[]; totalWidth: number } {
  const sanitized = (raw || 'AMML-0000')
    .split('')
    .filter((ch) => {
      const code = ch.charCodeAt(0);
      return code >= 32 && code <= 126;
    })
    .join('')
    .slice(0, 32) || 'AMML-0000';

  const codes: number[] = [104]; // Start Code B
  let checksum = 104;

  for (let i = 0; i < sanitized.length; i++) {
    const val = sanitized.charCodeAt(i) - 32;
    codes.push(val);
    checksum += val * (i + 1);
  }

  codes.push(checksum % 103);
  codes.push(106); // Stop

  const rects: BarcodeRect[] = [];
  let x = 6; // quiet zone

  for (const code of codes) {
    const pattern = CODE128_PATTERNS[code];
    for (let i = 0; i < pattern.length; i++) {
      const w = Number(pattern[i]);
      if (i % 2 === 0) {
        rects.push({ x, width: w });
      }
      x += w;
    }
  }

  return { rects, totalWidth: x + 6 };
}

export function buildQrPayload(data: BillOfLadingData): string {
  return [
    `B/L: ${data.blNumber}`,
    `STATUS: ${data.copyType}`,
    `CARRIER: ${data.carrier.nameEn} (${data.carrier.scac})`,
    `ROUTE: ${data.routing.polCode} -> ${data.routing.podCode}`,
    `VESSEL: ${data.routing.vesselName} ${data.routing.voyageNo}`,
    `VEHICLE: ${data.vehicle.year} ${data.vehicle.makeEn} ${data.vehicle.modelEn}`,
    `COLOR: ${data.vehicle.colorEn} (${data.vehicle.colorCode})`,
    `VIN: ${data.vehicle.vin}`,
    `CNTR/SEAL: ${data.container.containerNo} / ${data.container.sealNo}`,
    `SOB: ${data.shippedOnBoardDate}`,
  ].join('\n');
}

export async function generateQrSvgString(payload: string, color = '#0F2238'): Promise<string> {
  return QRCode.toString(payload, {
    type: 'svg',
    margin: 0,
    errorCorrectionLevel: 'M',
    color: {
      dark: color,
      light: '#00000000',
    },
  });
}

export function calcVehicleMetrics(data: BillOfLadingData) {
  const net = Number(data.vehicle.netWeightKg) || 0;
  const lashing = Number(data.vehicle.lashingWeightKg) || 0;
  const tare = Number(data.container.tareWeightKg) || 0;
  const gross = net + lashing;
  const vgm = gross + tare;
  const l = Number(data.vehicle.lengthM) || 0;
  const w = Number(data.vehicle.widthM) || 0;
  const h = Number(data.vehicle.heightM) || 0;
  const cbm = l * w * h;

  const prepaidTotal = data.charges
    .filter((c) => c.term === 'PREPAID')
    .reduce((sum, c) => sum + (Number(c.amount) || 0), 0);
  const collectTotal = data.charges
    .filter((c) => c.term === 'COLLECT')
    .reduce((sum, c) => sum + (Number(c.amount) || 0), 0);

  return {
    net,
    lashing,
    tare,
    gross,
    vgm,
    cbm,
    prepaidTotal,
    collectTotal,
    grandTotal: prepaidTotal + collectTotal,
  };
}

export function formatMoney(amount: number, currency: CurrencyCode, includeCode = false): string {
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);

  if (includeCode) return `${currency} ${formatted}`;
  if (currency === 'USD') return `$${formatted}`;
  if (currency === 'AUD') return `A$${formatted}`;
  return `${formatted} SAR`;
}

export function formatNumber(n: number, decimals = 0): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Number.isFinite(n) ? n : 0);
}

export function formatDisplayDate(iso: string): string {
  if (!iso) return '—';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const m = Number(parts[1]) - 1;
  if (m < 0 || m > 11) return iso;
  return `${parts[2]} ${months[m]} ${parts[0]}`;
}

export function escapeHtml(str: string): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
