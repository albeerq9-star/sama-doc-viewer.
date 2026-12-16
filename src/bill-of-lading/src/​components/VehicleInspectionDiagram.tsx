import React from 'react';
import { INSPECTION_ZONES, ZONE_STATUS_META } from '../data/defaultBol';
import type { InspectionZoneId, LanguageMode, ZoneStatus } from '../types/bol';

interface Props {
  zones: Record<InspectionZoneId, ZoneStatus>;
  onCycleZone: (id: InspectionZoneId) => void;
  colorHex: string;
  colorLight: string;
  languageMode: LanguageMode;
}

const PIN_COORDS: Record<InspectionZoneId, { cx: number; cy: number; view: 'top' | 'side' }> = {
  front_bumper: { cx: 34, cy: 76, view: 'top' },
  hood: { cx: 92, cy: 76, view: 'top' },
  right_fender: { cx: 100, cy: 31, view: 'top' },
  right_doors: { cx: 186, cy: 29, view: 'top' },
  roof_glass: { cx: 196, cy: 76, view: 'top' },
  left_fender: { cx: 100, cy: 121, view: 'top' },
  left_doors: { cx: 186, cy: 123, view: 'top' },
  rear_trunk: { cx: 310, cy: 76, view: 'top' },
  wheels: { cx: 95, cy: 211, view: 'side' },
  interior: { cx: 226, cy: 163, view: 'side' },
};

/**
 * Crisp architectural top-down & side-profile technical inspection diagram
 * of a long-wheelbase luxury saloon (Rolls-Royce Phantom proportions).
 */
export const VehicleInspectionDiagram: React.FC<Props> = ({
  zones,
  onCycleZone,
  colorHex,
  colorLight,
  languageMode,
}) => {
  const isEn = languageMode === 'en';

  return (
    <div dir="ltr" className="relative bg-[#F9F7F1] border border-[#C6CDD6] rounded-[2px] p-2 select-none">
      <svg style={{ direction: 'ltr' }} viewBox="0 0 356 232" className="w-full h-auto block" role="group" aria-label="Vehicle inspection diagram">
        <defs>
          <linearGradient id="rrGoldBody" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={colorLight} stopOpacity="0.55" />
            <stop offset="50%" stopColor={colorHex} stopOpacity="0.34" />
            <stop offset="100%" stopColor={colorLight} stopOpacity="0.5" />
          </linearGradient>
          <linearGradient id="rrGlass" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#263B54" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#0F2238" stopOpacity="0.12" />
          </linearGradient>
        </defs>

        {/* Subtle technical axis lines */}
        <line x1="12" y1="76" x2="344" y2="76" stroke="#BCC4CF" strokeWidth="0.6" strokeDasharray="3 3" />
        <line x1="12" y1="215" x2="344" y2="215" stroke="#9AA5B4" strokeWidth="0.8" />

        {/* View labels */}
        <text x="12" y="13" fontSize="6.8" fill="#526071" fontFamily="IBM Plex Mono, monospace" letterSpacing="0.5">
          TOP PLAN VIEW (← FRONT)
        </text>
        {!isEn && (
          <text x="344" y="13" textAnchor="end" fontSize="7.4" fontWeight="600" fill="#526071" fontFamily="IBM Plex Sans Arabic, sans-serif">
            المسقط العلوي (المقدمة يساراً)
          </text>
        )}
        <text x="12" y="145" fontSize="6.8" fill="#526071" fontFamily="IBM Plex Mono, monospace" letterSpacing="0.5">
          SIDE ELEVATION (LWB SALOON)
        </text>
        {!isEn && (
          <text x="344" y="145" textAnchor="end" fontSize="7.4" fontWeight="600" fill="#526071" fontFamily="IBM Plex Sans Arabic, sans-serif">
            المسقط الجانبي
          </text>
        )}

        {/* ===== TOP-DOWN PLAN VIEW (Front on left, Rear on right) ===== */}
        {/* Side mirrors */}
        <path d="M138 35 L133 24 L144 25 L146 35 Z" fill="url(#rrGoldBody)" stroke="#0F2238" strokeWidth="1" />
        <path d="M138 117 L133 128 L144 127 L146 117 Z" fill="url(#rrGoldBody)" stroke="#0F2238" strokeWidth="1" />

        {/* Outer body silhouette */}
        <path
          d="M36 47 C27 49, 25 58, 25 76 C25 94, 27 103, 36 105 L56 111 C78 115, 118 116, 178 116 C238 116, 286 114, 312 108 C323 105, 326 95, 326 76 C326 57, 323 47, 312 44 C286 38, 238 36, 178 36 C118 36, 78 37, 56 41 Z"
          fill="url(#rrGoldBody)"
          stroke="#0F2238"
          strokeWidth="1.35"
        />

        {/* Upright Pantheon grille (front left) */}
        <rect x="24" y="60" width="5" height="32" rx="1" fill="#E3E7EC" stroke="#0F2238" strokeWidth="0.9" />
        {/* Headlamps */}
        <rect x="27" y="46" width="8" height="10" rx="1.5" fill="#FFFFFF" stroke="#0F2238" strokeWidth="0.8" />
        <rect x="27" y="96" width="8" height="10" rx="1.5" fill="#FFFFFF" stroke="#0F2238" strokeWidth="0.8" />
        {/* Taillamps */}
        <rect x="319" y="47" width="5.5" height="10" rx="1" fill="#C97A73" fillOpacity="0.5" stroke="#0F2238" strokeWidth="0.7" />
        <rect x="319" y="95" width="5.5" height="10" rx="1" fill="#C97A73" fillOpacity="0.5" stroke="#0F2238" strokeWidth="0.7" />

        {/* Long bonnet crease lines */}
        <path d="M31 59 L134 50" stroke="#0F2238" strokeWidth="0.65" strokeOpacity="0.6" />
        <path d="M31 93 L134 102" stroke="#0F2238" strokeWidth="0.65" strokeOpacity="0.6" />
        <path d="M35 45 L136 43 L136 109 L35 107" fill="none" stroke="#0F2238" strokeWidth="0.7" strokeOpacity="0.55" />
        {/* Mascot dot */}
        <circle cx="32" cy="76" r="1.6" fill="#0F2238" />

        {/* Windshield */}
        <path d="M136 44 L164 49 L164 103 L136 108 Z" fill="url(#rrGlass)" stroke="#0F2238" strokeWidth="0.9" />
        {/* Roof panel */}
        <rect x="164" y="49" width="86" height="54" rx="3" fill="url(#rrGoldBody)" stroke="#0F2238" strokeWidth="0.95" />
        {/* Rear window */}
        <path d="M250 49 L276 46 L276 106 L250 103 Z" fill="url(#rrGlass)" stroke="#0F2238" strokeWidth="0.9" />
        {/* Boot lid */}
        <path d="M276 48 L317 51 L317 101 L276 104 Z" fill="none" stroke="#0F2238" strokeWidth="0.75" strokeOpacity="0.7" />
        {/* Side window trims */}
        <line x1="142" y1="41" x2="268" y2="42" stroke="#0F2238" strokeWidth="0.7" />
        <line x1="142" y1="111" x2="268" y2="110" stroke="#0F2238" strokeWidth="0.7" />
        {/* B-pillar line */}
        <line x1="205" y1="41" x2="205" y2="49" stroke="#0F2238" strokeWidth="0.8" />
        <line x1="205" y1="103" x2="205" y2="111" stroke="#0F2238" strokeWidth="0.8" />

        {/* ===== SIDE ELEVATION VIEW (Front on left, Rear on right) ===== */}
        {/* Body */}
        <path
          d="M30 198 L30 177 C30 174, 33 172, 38 172 L132 170 L158 154 C163 151, 170 150, 179 150 L248 150 C258 150, 267 153, 275 159 L292 172 L322 175 C325 176, 326 179, 326 183 L325 198 L294 200 L292 196 A21 21 0 0 0 250 196 L248 200 L118 200 L116 196 A21 21 0 0 0 74 196 L72 200 Z"
          fill="url(#rrGoldBody)"
          stroke="#0F2238"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        {/* Upright grille & mascot */}
        <line x1="30" y1="173" x2="30" y2="193" stroke="#0F2238" strokeWidth="2.2" />
        <line x1="34" y1="172" x2="34" y2="167" stroke="#0F2238" strokeWidth="1" />
        {/* Side greenhouse windows */}
        <path
          d="M142 170 L162 156 L246 156 C254 156, 260 159, 267 166 L271 170 Z"
          fill="url(#rrGlass)"
          stroke="#0F2238"
          strokeWidth="0.9"
        />
        {/* B-pillar & coach-door seam */}
        <line x1="204" y1="156" x2="204" y2="198" stroke="#0F2238" strokeWidth="0.85" />
        <line x1="145" y1="170" x2="145" y2="198" stroke="#0F2238" strokeWidth="0.65" strokeOpacity="0.7" />
        <line x1="262" y1="170" x2="254" y2="192" stroke="#0F2238" strokeWidth="0.65" strokeOpacity="0.7" />
        {/* Iconic paired coach-door handles */}
        <line x1="196" y1="177" x2="202" y2="177" stroke="#0F2238" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="206" y1="177" x2="212" y2="177" stroke="#0F2238" strokeWidth="1.4" strokeLinecap="round" />
        {/* Coachline */}
        <line x1="34" y1="174" x2="322" y2="176" stroke="#7D5E1E" strokeWidth="0.6" strokeOpacity="0.75" />
        {/* Front & Rear wheels */}
        {[95, 271].map((wx) => (
          <g key={wx}>
            <circle cx={wx} cy={198} r="16.5" fill="#223042" stroke="#0F2238" strokeWidth="1" />
            <circle cx={wx} cy={198} r="11.2" fill="#E9ECEF" stroke="#0F2238" strokeWidth="0.8" />
            <circle cx={wx} cy={198} r="4.2" fill="#0F2238" />
            <circle cx={wx} cy={198} r="1.5" fill="#E6CC84" />
          </g>
        ))}

        {/* Interactive inspection pins */}
        {INSPECTION_ZONES.map((zone) => {
          const pos = PIN_COORDS[zone.id];
          const status = zones[zone.id] || 'OK';
          const meta = ZONE_STATUS_META[status];
          return (
            <g
              key={zone.id}
              onClick={() => onCycleZone(zone.id)}
              className="cursor-pointer transition-transform"
              role="button"
              tabIndex={0}
              aria-label={`${zone.num}. ${zone.labelAr}: ${meta.labelAr}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onCycleZone(zone.id);
                }
              }}
            >
              <title>{`${zone.num}. ${zone.labelAr} (${zone.labelEn}) — ${meta.labelAr} / ${meta.labelEn}`}</title>
              <circle cx={pos.cx} cy={pos.cy} r="9.2" fill="#FCFBF8" stroke={meta.fill} strokeWidth="1.6" />
              <circle cx={pos.cx} cy={pos.cy} r="7.2" fill={meta.fill} />
              <text
                x={pos.cx}
                y={pos.cy + 2.6}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="7.4"
                fontWeight="700"
                fontFamily="IBM Plex Mono, monospace"
              >
                {zone.num}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
