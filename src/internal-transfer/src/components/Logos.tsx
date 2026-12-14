interface SealProps {
  size?: number;
  tone?: "solid" | "outline";
  className?: string;
}

/**
 * An original illustrative emblem for the Saudi Central Bank document demo.
 * It uses a palm-tree and crossed-swords motif inside a double ring.
 */
export function SamaSeal({ size = 72, tone = "solid", className = "" }: SealProps) {
  const solid = tone === "solid";
  const field = solid ? "#0b4f3f" : "transparent";
  const line = solid ? "#f6f2e7" : "#0b4f3f";
  const gold = solid ? "#d6bc85" : "#a98b4f";

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label="شعار البنك المركزي السعودي"
    >
      <defs>
        <linearGradient id="seal-field" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#12634f" />
          <stop offset="55%" stopColor="#0b4f3f" />
          <stop offset="100%" stopColor="#06382c" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="48" fill={solid ? "url(#seal-field)" : field} stroke={gold} strokeWidth="1.6" />
      <circle cx="50" cy="50" r="43.2" fill="none" stroke={line} strokeOpacity={solid ? 0.5 : 0.35} strokeWidth="0.9" />
      <circle cx="50" cy="50" r="40.4" fill="none" stroke={gold} strokeWidth="0.7" strokeDasharray="1 2.1" opacity="0.9" />
      {Array.from({ length: 12 }).map((_, index) => (
        <circle
          key={index}
          cx={50 + 46 * Math.cos((index * Math.PI) / 6)}
          cy={50 + 46 * Math.sin((index * Math.PI) / 6)}
          r="0.9"
          fill={gold}
          opacity="0.85"
        />
      ))}

      {/* palm tree */}
      <g fill="none" stroke={line} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M50 59c0-8-.6-14.4-.4-21" stroke={gold} strokeWidth="2.5" />
        <path d="M49.6 39.4c-4.6-4.8-9.6-7.2-15.3-7.6" />
        <path d="M49.7 38.2c-3.3-5.8-7.4-9.4-12.9-11.6" />
        <path d="M50 37.5c-.2-6.2 1-11.4 4.1-16.1" />
        <path d="M50.4 38.4c4-4.9 9-7.9 14.6-9" />
        <path d="M50.5 39.6c5.2-2.4 10.5-2.8 15.7-1.2" />
        <path d="M47 58.5c-3 .9-5.4 2.7-7.4 5.1M53 58.5c3 .9 5.4 2.7 7.4 5.1" strokeWidth="1.6" opacity="0.85" />
      </g>
      <g fill={gold}>
        <circle cx="44.2" cy="34.3" r="1.5" />
        <circle cx="51.3" cy="30.8" r="1.5" />
        <circle cx="56.6" cy="35.1" r="1.4" />
      </g>

      {/* crossed swords */}
      <g stroke={line} strokeLinecap="round" fill="none" strokeWidth="1.9">
        <path d="M31 75.2c7.6-2.1 14.1-5.2 19-9.3" />
        <path d="M69 75.2c-7.6-2.1-14.1-5.2-19-9.3" />
        <path d="M28.4 72.7l4.5 1.4M71.6 72.7l-4.5 1.4" strokeWidth="3.6" />
      </g>
      <circle cx="50" cy="65.4" r="1.9" fill={gold} />
      <path d="M38 80.6h24" stroke={gold} strokeWidth="0.9" opacity="0.7" />
    </svg>
  );
}

export function SamaWordmark({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-col items-center gap-0.5 ${className}`} dir="rtl">
      <span className="text-[9px] font-bold tracking-[0.14em] text-[#0b4f3f]">البنك المركزي السعودي</span>
      <span dir="ltr" className="text-[5.5px] font-semibold uppercase tracking-[0.32em] text-[#8a7748]">
        Saudi Central Bank
      </span>
    </div>
  );
}

interface StampProps {
  reference: string;
  date: string;
  size?: number;
}

export function OfficialStamp({ reference, date, size = 122 }: StampProps) {
  const shortRef = reference.split("/").slice(-2).join(" / ");
  return (
    <svg
      viewBox="0 0 160 160"
      width={size}
      height={size}
      role="img"
      aria-label="خاتم اعتماد إلكتروني"
      className="text-[#176d57]"
    >
      <defs>
        <path id="stamp-arc-top" d="M80 154a74 74 0 1 1 0-148 74 74 0 0 1 0 148Z" />
      </defs>
      <circle cx="80" cy="80" r="76" fill="#f7fbf8" fillOpacity="0.55" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="80" cy="80" r="70.5" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.8" />
      <circle cx="80" cy="80" r="50" fill="none" stroke="currentColor" strokeWidth="1.1" strokeDasharray="2 2.6" opacity="0.75" />
      <g fill="currentColor" fontSize="9.4" fontWeight="700" textAnchor="middle" style={{ direction: "rtl" }}>
        <textPath href="#stamp-arc-top" startOffset="50%">
          البنك المركزي السعودي — إدارة العمليات المصرفية
        </textPath>
      </g>
      <g fill="currentColor" textAnchor="middle" style={{ direction: "rtl" }}>
        <text x="80" y="69" fontSize="8.4" fontWeight="600" letterSpacing="0.6">
          خاتم اعتماد إلكتروني
        </text>
        <text x="80" y="88" fontSize="16" fontWeight="800" letterSpacing="1.5">
          معتمد
        </text>
        <text x="80" y="102" fontFamily="monospace" fontSize="6.5" letterSpacing="0.5">
          {shortRef}
        </text>
        <text x="80" y="115" fontSize="6.8" fontWeight="500" letterSpacing="0.2">
          {date}
        </text>
      </g>
      <g fill="currentColor">
        <path d="m80 18 2.2 4.6 5 .7-3.6 3.6.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.6 5-.7Z" opacity="0.9" transform="translate(0 -2)" />
      </g>
      <g stroke="currentColor" strokeWidth="0.9" opacity="0.55">
        <path d="M38 44h9M38 48h6M122 44h-9M122 48h-6" />
      </g>
    </svg>
  );
}

function pseudoRandom(seed: string) {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return () => {
    hash += 0x6d2b79f5;
    let t = hash;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function QrMark({ value, size = 58 }: { value: string; size?: number }) {
  const cells = 21;
  const random = pseudoRandom(value || "SAMA");
  const isFinder = (row: number, col: number) => {
    const inTopLeft = row < 7 && col < 7;
    const inTopRight = row < 7 && col >= cells - 7;
    const inBottomLeft = row >= cells - 7 && col < 7;
    return inTopLeft || inTopRight || inBottomLeft;
  };
  const finderFill = (row: number, col: number) => {
    const localRow = row < 7 ? row : row - (cells - 7);
    const localCol = col < 7 ? col : col - (cells - 7);
    const edge = localRow === 0 || localRow === 6 || localCol === 0 || localCol === 6;
    const core = localRow >= 2 && localRow <= 4 && localCol >= 2 && localCol <= 4;
    return edge || core;
  };

  return (
    <svg viewBox={`0 0 ${cells} ${cells}`} width={size} height={size} role="img" aria-label="رمز تحقق إلكتروني">
      <rect width={cells} height={cells} fill="#ffffff" />
      {Array.from({ length: cells }).map((_, row) =>
        Array.from({ length: cells }).map((__, col) => {
          const filled = isFinder(row, col) ? finderFill(row, col) : random() > 0.52;
          if (!filled) return null;
          return <rect key={`${row}-${col}`} x={col} y={row} width="1" height="1" fill="#0b4f3f" />;
        }),
      )}
    </svg>
  );
}
