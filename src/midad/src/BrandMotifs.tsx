type MotifProps = {
  accent?: string;
  gold?: string;
  paper?: string;
};

export function BrandEmblem({
  accent = "#1c5b3c",
  gold = "#b3975f",
  paper = "#fffefa",
  className = "",
}: MotifProps & { className?: string }) {
  return (
    <svg viewBox="0 0 168 168" className={className} role="img" aria-label="شعار المؤسسة">
      <defs>
        <path id="seal-top-arc" d="M 26 84 A 58 58 0 0 1 142 84" fill="none" />
        <path id="seal-bottom-arc" d="M 23 88 A 61 61 0 0 0 145 88" fill="none" />
        <clipPath id="emblem-globe-clip">
          <circle cx="84" cy="84" r="47" />
        </clipPath>
      </defs>
      <circle cx="84" cy="84" r="82" fill={paper} stroke={accent} strokeWidth="2.5" />
      <circle cx="84" cy="84" r="77" fill="none" stroke={gold} strokeWidth="0.8" opacity="0.8" />
      <text fill={accent} fontSize="8.7" fontWeight="700" fontFamily="'Noto Naskh Arabic', serif">
        <textPath href="#seal-top-arc" startOffset="50%" textAnchor="middle">
          مؤسسة الوليد للإنسانية
        </textPath>
      </text>
      <text
        fill={accent}
        fontSize="5.1"
        fontFamily="'Cairo', sans-serif"
        letterSpacing="0.55"
        fontWeight="600"
      >
        <textPath href="#seal-bottom-arc" startOffset="50%" textAnchor="middle">
          ALWALEED PHILANTHROPIES
        </textPath>
      </text>
      <circle cx="84" cy="84" r="48" fill={accent} />
      <g clipPath="url(#emblem-globe-clip)">
        <circle cx="84" cy="84" r="47" fill={accent} />
        <g fill={paper} stroke={paper} strokeWidth="0.7" opacity="0.95">
          <path d="M54 57l8-5 8 2 4 6-3 6-7 1-3 7-5-1-4-7z" />
          <path d="M68 73l10-2 8 5 3 9-4 12-6 10-7-2-3-12-5-9z" />
          <path d="M84 55l10-5 13 1 8 5 5 7-3 5-9-1-5 5-8 1-5-6-8-3z" />
          <path d="M103 69l10 1 7 7-1 7-7 4-6-3-5-8z" />
          <path d="M95 93l8-2 6 5-2 7-8 3-5-5z" />
          <path d="M36 65l7-3 5 4-2 6-7 1-4-4z" />
          <path d="M40 88l7-4 5 6-2 10-6 5-5-7z" />
          <path d="M109 112l8-2 5 5-3 6-7 1-4-5z" />
        </g>
        <g fill="none" stroke={paper} strokeWidth="0.65" opacity="0.38">
          <path d="M37 74h94" />
          <path d="M37 92h94" />
          <path d="M84 37v94" />
          <path d="M51 37c12 30 12 64 0 94" />
          <path d="M117 37c-12 30-12 64 0 94" />
        </g>
        <ellipse cx="84" cy="122" rx="42" ry="10" fill={paper} opacity="0.13" />
      </g>
      <circle cx="84" cy="84" r="48" fill="none" stroke={paper} strokeWidth="1.4" opacity="0.7" />
      <path
        d="M84 33l2.3 4.7 5.2.7-3.8 3.7.9 5.2-4.6-2.5-4.6 2.5.9-5.2-3.8-3.7 5.2-.7z"
        fill={gold}
      />
    </svg>
  );
}

export function BrandCalligraphy({
  gold = "#b3975f",
  text = "مؤسسة الوليد للإنسانية",
  className = "",
}: MotifProps & { text?: string; className?: string }) {
  return (
    <svg viewBox="0 0 420 82" className={className} role="img" aria-label={text}>
      <defs>
        <linearGradient id="calligraphy-gold" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={gold} stopOpacity="0.15" />
          <stop offset="0.18" stopColor={gold} stopOpacity="0.85" />
          <stop offset="0.5" stopColor={gold} stopOpacity="1" />
          <stop offset="0.82" stopColor={gold} stopOpacity="0.85" />
          <stop offset="1" stopColor={gold} stopOpacity="0.15" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#calligraphy-gold)" strokeWidth="1.25" strokeLinecap="round">
        <path d="M10 52c20 0 34-7 46-17 6-5 12-8 20-8 6 0 10 2 14 5" />
        <path d="M10 58c17 1 29 4 40 9" opacity="0.55" />
        <path d="M72 24c6-2 11-1 15 3" opacity="0.8" />
        <circle cx="96" cy="32" r="2.1" fill={gold} stroke="none" />
        <path d="M410 52c-20 0-34-7-46-17-6-5-12-8-20-8-6 0-10 2-14 5" />
        <path d="M410 58c-17 1-29 4-40 9" opacity="0.55" />
        <path d="M348 24c-6-2-11-1-15 3" opacity="0.8" />
        <circle cx="324" cy="32" r="2.1" fill={gold} stroke="none" />
      </g>
      <text
        x="210"
        y="47"
        textAnchor="middle"
        fill={gold}
        fontFamily="'Amiri', serif"
        fontWeight="700"
        fontSize="31"
        letterSpacing="0.2"
      >
        {text}
      </text>
      <g fill="none" stroke="url(#calligraphy-gold)" strokeLinecap="round">
        <path d="M182 57h20M218 57h20" strokeWidth="0.9" opacity="0.8" />
      </g>
      <path d="M210 63l3.2 3.2-3.2 3.2-3.2-3.2z" fill={gold} opacity="0.9" />
      <g fill="none" stroke={gold} strokeWidth="1" opacity="0.6">
        <path d="M187 73l-7-4 7-4M233 73l7-4-7-4" />
      </g>
    </svg>
  );
}

const SEAL_BLUE = "#173a88";

export function RoundSeal({
  color = SEAL_BLUE,
  className = "",
  center = "الختـم المعتمـد",
  code = "2026",
}: {
  color?: string;
  className?: string;
  center?: string;
  code?: string;
}) {
  return (
    <svg viewBox="0 0 160 160" className={className} role="img" aria-label="ختم رسمي دائري">
      <defs>
        <path id="roundSealTop" d="M 24 80 A 56 56 0 0 1 136 80" />
        <path id="roundSealBottom" d="M 20 86 A 60 60 0 0 0 140 86" />
      </defs>
      <g fill="none" stroke={color}>
        <circle cx="80" cy="80" r="76" strokeWidth="2.5" />
        <circle cx="80" cy="80" r="70" strokeWidth="1" />
        <circle cx="80" cy="80" r="47" strokeWidth="2" />
        <circle cx="80" cy="80" r="43" strokeWidth="0.8" strokeDasharray="2 3" />
      </g>
      <text fill={color} fontSize="10" fontWeight="700" fontFamily="'Noto Naskh Arabic', serif">
        <textPath href="#roundSealTop" startOffset="50%" textAnchor="middle">
          مؤسسة الوليد للإنسانية
        </textPath>
      </text>
      <text fill={color} fontSize="6.4" fontFamily="'Cairo', sans-serif" fontWeight="700" letterSpacing="0.7">
        <textPath href="#roundSealBottom" startOffset="50%" textAnchor="middle">
          ALWALEED FOUNDATION • {code}
        </textPath>
      </text>
      {[0, 90, 180, 270].map((angle) => (
        <path
          key={angle}
          d="M73 7.5l2 4 4 .5-3 2.8.8 4-3.8-2-3.8 2 .8-4-3-2.8 4-.5z"
          fill={color}
          transform={`rotate(${angle} 80 80)`}
        />
      ))}
      <text
        x="80"
        y="75"
        fill={color}
        fontSize="9.2"
        textAnchor="middle"
        fontWeight="700"
        fontFamily="'Noto Naskh Arabic', serif"
      >
        {center}
      </text>
      <path d="M58 83h44" stroke={color} strokeWidth="0.8" />
      <text x="80" y="96" fill={color} fontSize="6" textAnchor="middle" fontFamily="'Cairo', sans-serif">
        إدارة المنح والمساعدات
      </text>
      <text x="80" y="112" fill={color} fontSize="7.5" textAnchor="middle" fontFamily="'Cairo', sans-serif" letterSpacing="1">
        {code}
      </text>
    </svg>
  );
}

export function SquareStamp({ className = "", color = SEAL_BLUE }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 180 130" className={className} role="img" aria-label="ختم مربع معتمد">
      <g fill="none" stroke={color}>
        <rect x="3" y="3" width="174" height="124" rx="3" strokeWidth="2.5" />
        <rect x="9" y="9" width="162" height="112" rx="2" strokeWidth="0.8" />
        <circle cx="90" cy="65" r="43" strokeWidth="1.4" />
        <circle cx="90" cy="65" r="38" strokeWidth="0.7" strokeDasharray="2 2" />
      </g>
      <text x="90" y="25" textAnchor="middle" fill={color} fontSize="10" fontWeight="700" fontFamily="'Noto Naskh Arabic', serif">
        مؤسسة الوليد للإنسانية
      </text>
      <text x="90" y="45" textAnchor="middle" fill={color} fontSize="8.4" fontFamily="'Noto Naskh Arabic', serif">
        الإدارة المالية
      </text>
      <path d="M67 50h46" stroke={color} strokeWidth="0.6" />
      <text x="90" y="78" textAnchor="middle" fill={color} fontSize="22" fontWeight="700" fontFamily="'Cairo', sans-serif" letterSpacing="1">
        351
      </text>
      <text x="90" y="109" textAnchor="middle" fill={color} fontSize="8" fontFamily="'Noto Naskh Arabic', serif">
        ختم معتمد — إدارة المنح
      </text>
      <g fill={color}>
        <circle cx="28" cy="24" r="2" />
        <circle cx="152" cy="24" r="2" />
        <circle cx="28" cy="107" r="2" />
        <circle cx="152" cy="107" r="2" />
      </g>
    </svg>
  );
}

export function OvalStamp({ className = "", color = SEAL_BLUE }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 220 100" className={className} role="img" aria-label="ختم بيضاوي">
      <defs>
        <path id="ovalTopArc" d="M 24 53 A 86 36 0 0 1 196 53" />
      </defs>
      <g fill="none" stroke={color}>
        <ellipse cx="110" cy="50" rx="106" ry="46" strokeWidth="2.2" />
        <ellipse cx="110" cy="50" rx="100" ry="41" strokeWidth="0.8" />
        <ellipse cx="110" cy="50" rx="66" ry="27" strokeWidth="0.8" strokeDasharray="3 3" />
      </g>
      <text fill={color} fontSize="9" fontWeight="700" fontFamily="'Noto Naskh Arabic', serif">
        <textPath href="#ovalTopArc" startOffset="50%" textAnchor="middle">
          مؤسسة الوليد للإنسانية — ختم رسمي معتمد
        </textPath>
      </text>
      <text x="110" y="52" textAnchor="middle" fill={color} fontSize="12.5" fontWeight="700" fontFamily="'Noto Naskh Arabic', serif">
        صاحب السمو الملكي الأمير الوليد بن طلال
      </text>
      <path d="M76 61h68" stroke={color} strokeWidth="0.6" />
      <text x="110" y="76" textAnchor="middle" fill={color} fontSize="7.2" fontFamily="'Cairo', sans-serif" letterSpacing="0.5">
        ALWALEED BIN TALAL FOUNDATION • KSA
      </text>
      <g fill="none" stroke={color} strokeWidth="1.2">
        <path d="M14 50h8M198 50h8" />
        <path d="M18 46v8M198 46v8" />
      </g>
    </svg>
  );
}

export function SignatureScribble({ color = "#22305c", className = "" }: { color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 240 100" className={className} aria-label="التوقيع">
      <g fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 61c22-6 38-25 58-32 12-4 21 3 9 13-12 10-31 21-35 33-3 8 6 13 17 6 18-11 32-36 47-45 8-5 14 0 8 10-7 11-17 24-13 33 4 8 17 3 27-5" />
        <path d="M139 45c15 11 31 20 52 23" />
        <path d="M169 63c16 2 29 4 48 2" />
        <path d="M206 44c7 7 10 17 7 29" />
      </g>
      <g fill="none" stroke={color} strokeWidth="0.75" opacity="0.6">
        <path d="M51 92c39-4 80 0 127-8" />
        <path d="M42 80c17-5 33-15 52-29" />
      </g>
    </svg>
  );
}

export function TableHandwriting({ color = "#15223d", className = "" }: { color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 560 170" className={className} aria-hidden="true">
      <g fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.82">
        <path d="M42 39c46-16 80-22 123-22 30 0 23 15 4 22-28 10-72 13-77 26-4 10 16 13 37 3 27-13 53-37 80-45" />
        <path d="M207 36c17 2 30 7 45 4M205 47c25 1 53 6 78 3" />
        <path d="M301 30c20 9 39 17 65 16 13-1 20-7 11-12-9-5-31 1-43 13-9 9-11 23 7 24 26 2 64-15 84-29" />
        <path d="M436 24c-6 18-8 32-7 48M411 58c21 8 41 15 65 16" />
        <path d="M100 102c39-7 67-3 111-12M255 92c33-6 50 4 85-2M376 90c24-3 44 3 59 13M160 130c53-8 124 5 201-11M299 118c32-3 74 2 118 5" />
        <path d="M62 146c94 8 236 5 346-1 42-2 72-6 95-14" opacity="0.55" />
      </g>
      <text
        x="300"
        y="78"
        textAnchor="middle"
        fill={color}
        fontFamily="'Amiri', serif"
        fontSize="23"
        transform="rotate(-5 300 78)"
        opacity="0.85"
      >
        الدفع إلى الحساب البنكي المعتمد
      </text>
    </svg>
  );
}

export function ScrollBadge({ accent = "#1c5b3c", gold = "#b3975f", className = "" }: MotifProps & { className?: string }) {
  return (
    <svg viewBox="0 0 74 82" className={className} aria-hidden="true">
      <rect x="17" y="8" width="46" height="64" rx="4" fill="#fff" stroke={accent} strokeWidth="1.6" />
      <g stroke={gold} strokeWidth="1.3" strokeLinecap="round">
        <path d="M27 24h27M27 32h27M27 40h21M27 48h25M27 56h17" opacity="0.9" />
      </g>
      <g>
        <rect x="8" y="4" width="16" height="72" rx="8" fill="#fbfaf6" stroke={accent} strokeWidth="1.6" />
        <path d="M8 12h16M8 68h16" stroke={accent} strokeWidth="1.1" />
        <ellipse cx="16" cy="15" rx="5.5" ry="3.5" fill={gold} opacity="0.8" />
        <ellipse cx="16" cy="65" rx="5.5" ry="3.5" fill={gold} opacity="0.8" />
      </g>
      <path d="M62 6v9M58 10.5h8" stroke={gold} strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function GoldDivider({ gold = "#b3975f", className = "" }: MotifProps & { className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px flex-1" style={{ background: `linear-gradient(90deg, transparent, ${gold})` }} />
      <svg viewBox="0 0 60 14" className="h-3 w-14">
        <path d="M30 2l4 5-4 5-4-5z" fill="none" stroke={gold} strokeWidth="1" />
        <circle cx="30" cy="7" r="1.6" fill={gold} />
        <path d="M2 7h20M38 7h20" stroke={gold} strokeWidth="0.8" />
        <circle cx="2" cy="7" r="1" fill={gold} />
        <circle cx="58" cy="7" r="1" fill={gold} />
      </svg>
      <span className="h-px flex-1" style={{ background: `linear-gradient(270deg, transparent, ${gold})` }} />
    </div>
  );
}

export function MiniStampPreview() {
  return (
    <div className="flex h-full w-full items-center justify-center gap-0.5 overflow-hidden">
      <RoundSeal className="h-10 w-10 shrink-0" />
      <SquareStamp className="h-7 w-10 shrink-0" />
    </div>
  );
}
