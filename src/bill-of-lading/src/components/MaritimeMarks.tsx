import React, { useEffect, useMemo, useState } from 'react';
import { encodeCode128B, formatDisplayDate, generateQrSvgString } from '../utils/codes';

/**
 * Refined geometric maritime emblem for the fictional carrier (compass + stylized lighthouse/wave).
 */
export const CarrierEmblem: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <rect x="2" y="2" width="60" height="60" rx="4" fill="#0F2238" />
    <rect x="5" y="5" width="54" height="54" rx="2.5" stroke="#C4A04E" strokeWidth="1.1" />
    {/* Subtle compass ring */}
    <circle cx="32" cy="30" r="17" stroke="#C4A04E" strokeWidth="0.8" strokeOpacity="0.55" strokeDasharray="2 2" />
    {/* Stylized Al-Manar (beacon) & anchor-compass star */}
    <path d="M32 10L35.2 22H28.8L32 10Z" fill="#E6CC84" />
    <path d="M27.5 23.5H36.5L38.5 41H25.5L27.5 23.5Z" stroke="#E6CC84" strokeWidth="1.4" fill="#163250" />
    <line x1="26.5" y1="30" x2="37.5" y2="30" stroke="#E6CC84" strokeWidth="1.2" />
    <line x1="26" y1="35.5" x2="38" y2="35.5" stroke="#E6CC84" strokeWidth="1.2" />
    {/* Beacon light rays */}
    <line x1="15" y1="20" x2="24" y2="21.5" stroke="#C4A04E" strokeWidth="1.1" strokeLinecap="round" />
    <line x1="49" y1="20" x2="40" y2="21.5" stroke="#C4A04E" strokeWidth="1.1" strokeLinecap="round" />
    {/* Twin ocean waves */}
    <path
      d="M12 45.5C16.5 42.5 21 42.5 25.5 45.5C30 48.5 34 48.5 38.5 45.5C43 42.5 47.5 42.5 52 45.5"
      stroke="#E6CC84"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path
      d="M16 50.5C20 48.2 24 48.2 28 50.5C32 52.8 36 52.8 40 50.5C43.5 48.5 46 48.5 48 50"
      stroke="#C4A04E"
      strokeWidth="1.1"
      strokeLinecap="round"
      strokeOpacity="0.85"
    />
  </svg>
);

/**
 * Tiny engraved corner brackets inside the A4 double-rule frame.
 */
export const FrameCorners: React.FC = () => (
  <>
    <span className="pointer-events-none absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 border-[#0F2238]" />
    <span className="pointer-events-none absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 border-[#0F2238]" />
    <span className="pointer-events-none absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 border-[#0F2238]" />
    <span className="pointer-events-none absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 border-[#0F2238]" />
  </>
);

/**
 * Authentic circular carrier authentication stamp (fictional carrier, not a government seal).
 */
export const CarrierStamp: React.FC<{
  carrierEn: string;
  polCode: string;
  date: string;
  scac: string;
  className?: string;
}> = ({ carrierEn, polCode, date, scac, className = 'w-[92px] h-[92px]' }) => {
  const topText = (carrierEn || 'AL-MANAR MARITIME LINES').toUpperCase().slice(0, 26);
  const formattedDate = formatDisplayDate(date);
  return (
    <svg
      viewBox="0 0 140 140"
      className={`pointer-events-none select-none ${className}`}
      style={{ transform: 'rotate(-8deg)', opacity: 0.86, direction: 'ltr' }}
      aria-hidden="true"
    >
      <defs>
        <path id="stampTopArc" d="M 21,70 A 49,49 0 1,1 119,70" />
        <path id="stampBottomArc" d="M 16,70 A 54,54 0 0,0 124,70" />
      </defs>
      <circle cx="70" cy="70" r="65" fill="none" stroke="#163A5F" strokeWidth="2.4" />
      <circle cx="70" cy="70" r="60" fill="none" stroke="#163A5F" strokeWidth="0.9" strokeDasharray="3 1.5" />
      <circle cx="70" cy="70" r="40" fill="none" stroke="#163A5F" strokeWidth="1.4" />

      <text fill="#163A5F" fontSize="7.9" fontWeight="700" letterSpacing="1.15" fontFamily="IBM Plex Mono, monospace">
        <textPath href="#stampTopArc" startOffset="50%" textAnchor="middle">
          {topText}
        </textPath>
      </text>
      <text fill="#163A5F" fontSize="7.2" fontWeight="600" letterSpacing="1.2" fontFamily="IBM Plex Mono, monospace">
        <textPath href="#stampBottomArc" startOffset="50%" textAnchor="middle">
          {`• ${polCode || 'SAJED'} • ${scac || 'AMML'} •`}
        </textPath>
      </text>

      <line x1="33" y1="56" x2="107" y2="56" stroke="#163A5F" strokeWidth="0.9" />
      <line x1="33" y1="84" x2="107" y2="84" stroke="#163A5F" strokeWidth="0.9" />

      <text
        x="70"
        y="50"
        textAnchor="middle"
        fill="#163A5F"
        fontSize="5.7"
        fontWeight="700"
        letterSpacing="0.55"
        fontFamily="IBM Plex Mono, monospace"
      >
        SHIPPED ON BOARD
      </text>
      <text
        x="70"
        y="68"
        textAnchor="middle"
        fill="#163A5F"
        fontSize="9.4"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {formattedDate}
      </text>
      <text
        x="70"
        y="79"
        textAnchor="middle"
        fill="#163A5F"
        fontSize="6.8"
        fontWeight="600"
        fontFamily="IBM Plex Sans Arabic, sans-serif"
      >
        شُحنت على متن السفينة
      </text>
      <text
        x="70"
        y="95"
        textAnchor="middle"
        fill="#163A5F"
        fontSize="6.2"
        fontWeight="600"
        letterSpacing="0.7"
        fontFamily="IBM Plex Mono, monospace"
      >
        DOCUMENTATION
      </text>
    </svg>
  );
};

/**
 * Rectangular maritime endorsement stamp: CLEAN ON BOARD.
 */
export const CleanOnBoardStamp: React.FC<{ date: string; isClean?: boolean }> = ({
  date,
  isClean = true,
}) => {
  const color = isClean ? '#19574B' : '#9A6312';
  return (
    <div
      className="pointer-events-none select-none inline-flex flex-col items-center justify-center px-2.5 py-1 rounded-[2px] leading-none"
      style={{
        border: `1.5px solid ${color}`,
        outline: `0.6px solid ${color}`,
        outlineOffset: '-3px',
        color,
        transform: 'rotate(-2.5deg)',
        opacity: 0.9,
        backgroundColor: isClean ? 'rgba(25, 87, 75, 0.04)' : 'rgba(154, 99, 18, 0.05)',
      }}
    >
      <span className="font-mono-code text-[8px] font-semibold tracking-[0.12em] uppercase" dir="ltr">
        {isClean ? 'CLEAN ON BOARD' : 'SEE CONDITION RPT'}
      </span>
      <span className="text-[7.5px] font-semibold mt-0.5">
        {isClean ? 'شُحنت بحالة ظاهرية سليمة' : 'وفق محضر الفحص المرفق'}
      </span>
      <span className="font-mono-code text-[6.5px] mt-0.5 opacity-80" dir="ltr">
        {formatDisplayDate(date)}
      </span>
    </div>
  );
};

/**
 * Subtle fountain-pen signature flourish.
 */
export const SignatureStroke: React.FC<{ className?: string; variant?: 'primary' | 'secondary' }> = ({
  className = 'w-28 h-9',
  variant = 'primary',
}) =>
  variant === 'primary' ? (
    <svg viewBox="0 0 180 56" fill="none" className={className} aria-hidden="true">
      <path
        d="M14 40C28 24 44 10 49 12C54 14 38 39 45 40C52 41 68 18 74 22C80 26 67 38 76 38C84 38 93 26 101 29C108 32 104 39 114 36C124 33 136 22 145 27C152 31 158 30 168 25"
        stroke="#0F2238"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22 44C62 39 112 37 156 41"
        stroke="#0F2238"
        strokeWidth="0.95"
        strokeLinecap="round"
        strokeOpacity="0.7"
      />
      <path
        d="M36 16C48 13 62 12 72 13"
        stroke="#0F2238"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeOpacity="0.8"
      />
    </svg>
  ) : (
    <svg viewBox="0 0 160 46" fill="none" className={className} aria-hidden="true">
      <path
        d="M16 32C26 18 35 12 40 16C44 20 35 33 43 32C51 31 61 20 69 24C77 28 84 31 95 25C106 19 117 28 131 24C138 22 142 20 146 19"
        stroke="#1B3654"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M28 36C66 33 102 33 134 35" stroke="#1B3654" strokeWidth="0.8" strokeLinecap="round" strokeOpacity="0.65" />
    </svg>
  );

/**
 * Real scannable Code 128B SVG barcode.
 */
export const BarcodeSvg: React.FC<{ value: string; height?: number; className?: string }> = ({
  value,
  height = 22,
  className = 'w-full',
}) => {
  const { rects, totalWidth } = useMemo(() => encodeCode128B(value), [value]);
  return (
    <svg
      viewBox={`0 0 ${totalWidth} ${height}`}
      preserveAspectRatio="none"
      className={className}
      style={{ height }}
      role="img"
      aria-label={`Barcode ${value}`}
    >
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={0} width={r.width} height={height} fill="#0F2238" />
      ))}
    </svg>
  );
};

/**
 * Real scannable QR code rendered as crisp inline SVG.
 */
export const QrCodeSvg: React.FC<{ payload: string; size?: number }> = ({ payload, size = 64 }) => {
  const [svgHtml, setSvgHtml] = useState<string>('');

  useEffect(() => {
    let active = true;
    generateQrSvgString(payload, '#0F2238')
      .then((svg) => {
        if (active) setSvgHtml(svg);
      })
      .catch(() => {
        if (active) setSvgHtml('');
      });
    return () => {
      active = false;
    };
  }, [payload]);

  return (
    <div
      style={{ width: size, height: size }}
      className="shrink-0 [&>svg]:w-full [&>svg]:h-full"
      dangerouslySetInnerHTML={{ __html: svgHtml }}
      aria-label="QR Verification Code"
    />
  );
};

/**
 * Metallic gold paint swatch chip matching the selected vehicle color.
 */
export const PaintSwatch: React.FC<{
  hex: string;
  light: string;
  dark: string;
  size?: 'sm' | 'md';
}> = ({ hex, light, dark, size = 'sm' }) => (
  <span
    className={`inline-block shrink-0 rounded-[2px] border border-[#0F2238]/30 ${
      size === 'md' ? 'w-5 h-5' : 'w-3.5 h-3.5'
    }`}
    style={{
      background: `linear-gradient(135deg, ${dark} 0%, ${hex} 34%, ${light} 52%, ${hex} 72%, ${dark} 100%)`,
    }}
    aria-hidden="true"
  />
);
