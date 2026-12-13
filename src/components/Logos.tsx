type LogoProps = {
  className?: string;
  color?: string;
};

/**
 * The palm tree and crossed swords mark.
 * Returned as a <g> so it can be embedded in any SVG artwork.
 */
export function PalmSwordsMark({ color = "currentColor" }: { color?: string }) {
  return (
    <g
      fill="none"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* trunk */}
      <path d="M32 21.6c-.8 5.2-.4 10.2 1.2 15.2" strokeWidth="2.1" />
      {/* palm fronds */}
      <path
        d="M32.4 22.3c-4.7-1.5-9.2-.9-12.4 1.8 4.3-.5 8.2.3 12 1.7"
        strokeWidth="1.8"
      />
      <path
        d="M32.1 20.7c-4.8-3.6-9.3-4.6-13.2-3.2 4.1 1.1 7.7 3.2 11.1 6.1"
        strokeWidth="1.8"
      />
      <path
        d="M32.1 19.7c-3.4-4.7-7.5-7.2-11.7-7.3 3.7 1.8 6.7 4.6 8.8 8"
        strokeWidth="1.8"
      />
      <path
        d="M32 19.3c-.2-3.8 1-6.6 3.4-8.5-.7 3.2-.4 5.8 1 8.2"
        strokeWidth="1.8"
      />
      <path
        d="M32.2 19.7c3.5-4.7 7.6-7.2 11.8-7.3-3.8 1.8-6.8 4.6-8.9 8"
        strokeWidth="1.8"
      />
      <path
        d="M32.2 20.7c4.8-3.6 9.4-4.6 13.3-3.2-4.2 1.1-7.8 3.2-11.2 6.1"
        strokeWidth="1.8"
      />
      <path
        d="M32.4 22.3c4.8-1.5 9.3-.9 12.5 1.8-4.4-.5-8.3.3-12.1 1.7"
        strokeWidth="1.8"
      />
      {/* ground line */}
      <path d="M22 43.2c6.6 2.1 13.3 2.1 20 0" strokeWidth="1.9" />
      {/* crossed swords */}
      <path d="M12.6 54.6 46 36.1" strokeWidth="2.2" />
      <path d="M51.4 54.6 18 36.1" strokeWidth="2.2" />
      <path d="m15.3 39.6 4.1-2.5M48.7 39.6l-4.1-2.5" strokeWidth="1.7" />
      <path d="m10.7 50.4 3.7 6.2M53.3 50.4l-3.7 6.2" strokeWidth="2.2" />
    </g>
  );
}

export function NationalEmblem({
  className = "",
  color = "currentColor",
}: LogoProps) {
  return (
    <div
      className={`flex select-none flex-col items-center ${className}`}
      style={{ color }}
    >
      <svg viewBox="0 0 76 62" className="h-[54px] w-[80px]" aria-hidden="true">
        <g transform="translate(6 2) scale(1.02)">
          <PalmSwordsMark color={color} />
        </g>
      </svg>
      <span
        className="mt-[4px] whitespace-nowrap text-center text-[9.5px] font-semibold leading-none drop-shadow-[0_1px_1px_rgba(0,0,0,0.18)]"
        style={{ letterSpacing: "0.01em" }}
      >
        المملكة العربية السعودية
      </span>
    </div>
  );
}

export function SamaWordmark({ className = "" }: LogoProps) {
  return (
    <div className={`select-none ${className}`} aria-label="البنك المركزي السعودي">
      <div className="flex items-center justify-center gap-2 text-[#0b4b3b]">
        <span className="h-px w-4 bg-[#0b4b3b]/60" />
        <span className="font-naskh whitespace-nowrap text-[17px] font-bold leading-none tracking-[0.005em]">
          البنك المركزي السعودي
        </span>
        <span className="h-px w-4 bg-[#0b4b3b]/60" />
      </div>
      <div className="mt-[6px] border-t border-[#0b4b3b]/55 pt-[4px] text-center">
        <div className="whitespace-nowrap font-serif text-[21px] font-semibold leading-none tracking-[-0.025em] text-[#17493c]">
          Saudi Central Bank
        </div>
      </div>
    </div>
  );
}

type SealProps = {
  size?: number;
  tone?: "solid" | "outline" | "muted";
  className?: string;
  arcText?: string;
  bottomText?: string;
};

/**
 * Circular SAMA seal with circular Arabic lettering based on vector paths.
 */
export function SamaSeal({
  size = 62,
  tone = "solid",
  className = "",
  arcText = "البنك المركزي السعودي",
  bottomText = "Saudi Central Bank",
}: SealProps) {
  const solid = tone === "solid";
  const muted = tone === "muted";
  const main = solid ? "#f3fbf7" : "#0e5b49";
  const ring = solid ? "#f3fbf7" : "#0e5b49";
  const fill = solid ? "#0d5b49" : muted ? "rgba(14, 91, 73, 0.06)" : "#ffffff";
  const pathId = `seal-${tone}-${size}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <circle cx="64" cy="64" r="62" fill={fill} />
      <circle cx="64" cy="64" r="59.5" fill="none" stroke={ring} strokeWidth="1" opacity="0.85" />
      <circle cx="64" cy="64" r="54" fill="none" stroke={ring} strokeWidth="2" />
      <circle cx="64" cy="64" r="41" fill="none" stroke={ring} strokeWidth="1" opacity="0.85" />

      <defs>
        <path id={`${pathId}-top`} d="M107 68 Q64 16 21 68" fill="none" />
        <path id={`${pathId}-bottom`} d="M24 72 Q64 105 104 72" fill="none" />
      </defs>

      <text
        fill={main}
        fontSize="8.2"
        fontWeight="600"
        fontFamily="'IBM Plex Sans Arabic', sans-serif"
        direction="rtl"
      >
        <textPath href={`#${pathId}-top`} startOffset="50%" textAnchor="middle">
          {arcText}
        </textPath>
      </text>
      <text
        fill={main}
        fontSize="6.4"
        fontWeight="500"
        letterSpacing="0.04em"
        fontFamily="Georgia, serif"
        direction="ltr"
      >
        <textPath href={`#${pathId}-bottom`} startOffset="50%" textAnchor="middle">
          {bottomText}
        </textPath>
      </text>

      {/* small stars on the sides */}
      <circle cx="18" cy="64" r="1.35" fill={ring} />
      <circle cx="110" cy="64" r="1.35" fill={ring} />

      <g transform="translate(45 44) scale(0.59)">
        <PalmSwordsMark color={main} />
      </g>
      <path
        d="M50 81.5h28"
        stroke={ring}
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.75"
      />
    </svg>
  );
}

/** The secondary, darker institutional medallion in the letterhead. */
export function OfficialMedallion({ size = 56, className = "" }: LogoProps & { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <circle cx="50" cy="50" r="48" fill="#0d5a47" />
      <circle cx="50" cy="50" r="44" fill="none" stroke="#c9e3da" strokeWidth="1.2" />
      <circle cx="50" cy="50" r="38" fill="none" stroke="#c9e3da" strokeWidth="1.8" />
      <circle cx="50" cy="50" r="30" fill="none" stroke="#c9e3da" strokeWidth="0.8" opacity="0.8" />
      <defs>
        <path id="medallion-top" d="M82 53 Q50 20 18 53" fill="none" />
      </defs>
      <text fill="#e9f6f0" fontSize="5.9" fontWeight="600" fontFamily="'IBM Plex Sans Arabic', sans-serif" direction="rtl">
        <textPath href="#medallion-top" startOffset="50%" textAnchor="middle">
          البنك المركزي السعودي
        </textPath>
      </text>
      <g transform="translate(32 31) scale(0.56)">
        <PalmSwordsMark color="#f1fbf6" />
      </g>
      <text
        x="50"
        y="73"
        fill="#e9f6f0"
        fontSize="5"
        textAnchor="middle"
        fontFamily="'IBM Plex Sans Arabic', sans-serif"
        letterSpacing="0.3"
      >
        SAMA
      </text>
      <path d="M36 78h28" stroke="#c9e3da" strokeWidth="0.8" opacity="0.8" />
    </svg>
  );
}

export function PhoneGlyph({ className = "" }: LogoProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M6.62 10.79a15.5 15.5 0 0 0 6.59 6.59l2.2-2.2a1.2 1.2 0 0 1 1.23-.29c1.34.45 2.78.7 4.26.7a1.2 1.2 0 0 1 1.2 1.2V20a1.2 1.2 0 0 1-1.2 1.2C10.94 21.2 2.8 13.06 2.8 3.1A1.2 1.2 0 0 1 4 1.9h3.41a1.2 1.2 0 0 1 1.2 1.2c0 1.48.25 2.92.7 4.26a1.2 1.2 0 0 1-.3 1.23l-2.4 2.2Z" />
    </svg>
  );
}

export function WarningGlyph({ className = "" }: LogoProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 3.8 21 19.2H3L12 3.8Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M12 9.2v4.7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="12" cy="16.7" r="1" fill="currentColor" />
    </svg>
  );
}

export function SignatureMark({
  className = "",
  style,
}: LogoProps & { style?: React.CSSProperties }) {
  return (
    <svg
      viewBox="0 0 172 64"
      className={className}
      style={style}
      fill="none"
      aria-hidden="true"
    >
      <g stroke="#244a3f" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 46c10 1 17-6 26-13 5-4 8-5 9-1 1 5-7 14-11 18-3 4-1 5 4 4 7-2 15-8 22-14 4-4 8-6 9-2 1 3-3 8-5 12-1 3 1 4 5 2 8-4 17-12 24-18" strokeWidth="1.9" />
        <path d="M20 52c16 4 37-1 57-8 12-4 25-7 41-6" strokeWidth="1.1" opacity="0.8" />
        <path d="M83 25c1-7 7-10 12-7 6 4 2 12-4 14" strokeWidth="1.2" opacity="0.75" />
        <path d="M114 38c8-8 15-12 21-11 5 1 6 6 1 9-7 4-15 2-22-1" strokeWidth="1.3" opacity="0.8" />
        <path d="M131 30c8-7 16-11 25-10" strokeWidth="1.1" opacity="0.7" />
      </g>
      <g stroke="#2e5b4d" strokeWidth="0.7" opacity="0.55">
        <path d="M108 45c11-2 21-2 31 0" />
        <path d="M112 49c9-1 17-1 24 0" />
      </g>
    </svg>
  );
}
