import { useCallback, useEffect, useRef, type PointerEvent as ReactPointerEvent } from "react";
import {
  OVERLAY_KEYS,
  formatGregorian,
  type DocumentData,
  type OverlayItem,
  type OverlayKey,
  type OverlayMap,
} from "../data/document";
import { OfficialStamp, SamaSeal } from "./Logos";

export const OVERLAY_META: Record<OverlayKey, { label: string; short: string; help: string }> = {
  stamp: { label: "الخاتم الرسمي", short: "الخاتم", help: "اسحب الخاتم إلى المكان المناسب" },
  sig1: { label: "توقيع المُعِد", short: "توقيع ١", help: "توقيع معدّ الوثيقة" },
  sig2: { label: "توقيع المراجع", short: "توقيع ٢", help: "توقيع المراجع / الامتثال" },
  sig3: { label: "توقيع المعتمد", short: "توقيع ٣", help: "توقيع الاعتماد النهائي" },
  watermark: { label: "العلامة المائية", short: "العلامة", help: "علامة خلفية كبيرة وشفافة" },
  logo1: { label: "شعار إضافي ١", short: "شعار ١", help: "شعار مخصص يوضع في أي مكان" },
  logo2: { label: "شعار إضافي ٢", short: "شعار ٢", help: "شعار مخصص ثانٍ" },
};

export const MIN_OVERLAY_WIDTH = 28;
export const MAX_OVERLAY_WIDTH = 380;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

const SIGNATURE_PATHS = [
  "M4 21c6-2 7-14 13-12 5 2-4 13 3 12 6-1 9-8 15-9 5-1 2 6 8 6 5 0 8-4 12-8",
  "M6 22c4-9 8-16 13-13 4 2-6 10-1 12 4 2 8-11 13-9 4 2-2 9 3 10 5 1 10-5 14-9",
  "M4 19c7 3 9-12 15-11 5 1-3 12 3 13 6 1 8-8 14-7 5 0 4 6 9 5 4-1 6-4 9-7",
];

function DefaultSignature({ index }: { index: number }) {
  return (
    <svg viewBox="0 0 80 28" className="block h-auto w-full text-[#1a6552]" fill="none" aria-hidden="true">
      <path
        d={SIGNATURE_PATHS[index % SIGNATURE_PATHS.length]}
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.9"
      />
      <path d="M57 7.5 62 4" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" opacity="0.6" />
    </svg>
  );
}

function DefaultContent({ itemKey, item, data }: { itemKey: OverlayKey; item: OverlayItem; data: DocumentData }) {
  if (itemKey === "stamp") {
    return <OfficialStamp reference={data.reference} date={formatGregorian(data.valueDate)} size={item.width} />;
  }
  if (itemKey === "sig1" || itemKey === "sig2" || itemKey === "sig3") {
    return <DefaultSignature index={itemKey === "sig1" ? 0 : itemKey === "sig2" ? 1 : 2} />;
  }
  if (itemKey === "watermark") {
    if (data.logoOverrides?.seal) {
      return (
        <img
          src={data.logoOverrides.seal}
          alt="العلامة المائية"
          className="block h-auto w-full select-none object-contain"
          draggable={false}
        />
      );
    }
    return <SamaSeal size={item.width} tone="outline" />;
  }
  return (
    <div className="flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-[#7fb8a5] bg-[#eef7f2]/90 px-1 text-center">
      <svg viewBox="0 0 24 24" className="h-4 w-4 text-[#4b8a75]" fill="none" aria-hidden="true">
        <path d="M12 16V5m0 0L8 9m4-4 4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
      <span className="text-[6px] font-bold leading-2 text-[#3d7764]">ارفع صورة</span>
    </div>
  );
}

interface OverlayLayerProps {
  data: DocumentData;
  editing: boolean;
  selected: OverlayKey | null;
  onSelect: (key: OverlayKey) => void;
  onChange: (key: OverlayKey, patch: Partial<OverlayItem>) => void;
  items?: OverlayMap;
}

interface DragState {
  key: OverlayKey;
  pointerX: number;
  pointerY: number;
  startX: number;
  startY: number;
  stageWidth: number;
  stageHeight: number;
  scaleX: number;
  mode: "move" | "resize";
  startWidth: number;
}

export default function OverlayLayer({
  data,
  editing,
  selected,
  onSelect,
  onChange,
  items,
}: OverlayLayerProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const overlays = items ?? data.overlays;

  const changeRef = useRef(onChange);
  changeRef.current = onChange;

  useEffect(() => {
    if (!editing) return;

    const handleMove = (event: PointerEvent) => {
      const drag = dragRef.current;
      const root = rootRef.current;
      if (!drag || !root) return;
      const rect = root.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dx = event.clientX - drag.pointerX;
      const dy = event.clientY - drag.pointerY;

      if (drag.mode === "move") {
        const x = drag.startX + (dx / rect.width) * 100;
        const y = drag.startY + (dy / rect.height) * 100;
        changeRef.current(drag.key, {
          x: Math.round(clamp(x, -3, 103) * 10) / 10,
          y: Math.round(clamp(y, -3, 99) * 10) / 10,
        });
      } else {
        const stageScale = rect.width / 718;
        const width = drag.startWidth + dx / (stageScale || 1);
        changeRef.current(drag.key, {
          width: Math.round(clamp(width, MIN_OVERLAY_WIDTH, MAX_OVERLAY_WIDTH)),
        });
      }
    };

    const stop = () => {
      dragRef.current = null;
    };

    window.addEventListener("pointermove", handleMove, { passive: false });
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
  }, [editing]);

  const beginDrag = useCallback(
    (key: OverlayKey) => (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!editing) return;
      event.preventDefault();
      event.stopPropagation();
      onSelect(key);
      const root = rootRef.current;
      if (!root) return;
      const rect = root.getBoundingClientRect();
      const item = overlays[key];
      dragRef.current = {
        key,
        pointerX: event.clientX,
        pointerY: event.clientY,
        startX: item.x,
        startY: item.y,
        stageWidth: 718,
        stageHeight: rect.height,
        scaleX: rect.width / 718,
        mode: "move",
        startWidth: item.width,
      };
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        /* older browsers: window listeners still handle the drag */
      }
    },
    [editing, onSelect, overlays],
  );

  const beginResize = useCallback(
    (key: OverlayKey) => (event: ReactPointerEvent<HTMLButtonElement>) => {
      if (!editing) return;
      event.preventDefault();
      event.stopPropagation();
      onSelect(key);
      const root = rootRef.current;
      if (!root) return;
      const rect = root.getBoundingClientRect();
      dragRef.current = {
        key,
        pointerX: event.clientX,
        pointerY: event.clientY,
        startX: overlays[key].x,
        startY: overlays[key].y,
        stageWidth: 718,
        stageHeight: rect.height,
        scaleX: rect.width / 718,
        mode: "resize",
        startWidth: overlays[key].width,
      };
    },
    [editing, onSelect, overlays],
  );

  return (
    <div ref={rootRef} className="pointer-events-none absolute inset-0 z-30">
      {OVERLAY_KEYS.map((key) => {
        const item = overlays[key];
        if (!item?.enabled) return null;
        const isCustomLogo = key === "logo1" || key === "logo2";
        if (isCustomLogo && !item.src && !editing) return null;
        const isSelected = editing && selected === key;

        return (
          <div
            key={key}
            className={`overlay-item absolute ${isSelected ? "z-40" : "z-30"} ${
              editing ? "pointer-events-auto" : "pointer-events-none"
            }`}
            style={{
              left: `${item.x}%`,
              top: `${item.y}%`,
              width: `${item.width}px`,
              opacity: item.opacity,
              transform: `rotate(${item.rotation}deg)`,
            }}
          >
            <div
              onPointerDown={beginDrag(key)}
              role={editing ? "button" : undefined}
              tabIndex={editing && isSelected ? 0 : undefined}
              aria-label={editing ? `تحريك ${OVERLAY_META[key].label}` : undefined}
              onKeyDown={(event) => {
                if (!editing) return;
                const step = event.shiftKey ? 2 : 0.5;
                if (event.key === "ArrowLeft") {
                  event.preventDefault();
                  onChange(key, { x: Math.round((item.x - step) * 10) / 10 });
                } else if (event.key === "ArrowRight") {
                  event.preventDefault();
                  onChange(key, { x: Math.round((item.x + step) * 10) / 10 });
                } else if (event.key === "ArrowUp") {
                  event.preventDefault();
                  onChange(key, { y: Math.round((item.y - step) * 10) / 10 });
                } else if (event.key === "ArrowDown") {
                  event.preventDefault();
                  onChange(key, { y: Math.round((item.y + step) * 10) / 10 });
                }
              }}
              className={`relative w-full outline-none ${
                editing ? "cursor-move touch-none select-none active:cursor-grabbing" : ""
              } ${isSelected ? "overlay-selected" : ""}`}
            >
              {item.src ? (
                <img
                  src={item.src}
                  alt={OVERLAY_META[key].label}
                  draggable={false}
                  className="block h-auto w-full select-none object-contain"
                />
              ) : (
                <DefaultContent itemKey={key} item={item} data={data} />
              )}

              {isSelected && (
                <>
                  <span className="overlay-handle pointer-events-none absolute -inset-1 rounded-[3px] border border-dashed border-[#12886a]" />
                  <span className="no-print pointer-events-none absolute -top-4 right-0 rounded-[2px] bg-[#0b6b52] px-1 py-[1px] text-[6px] font-bold text-white">
                    {OVERLAY_META[key].short}
                  </span>
                  <button
                    type="button"
                    onPointerDown={beginResize(key)}
                    className="no-print absolute -bottom-2 -left-2 flex h-[14px] w-[14px] touch-none cursor-nwse-resize items-center justify-center rounded-full border border-white bg-[#0b6b52] text-white shadow-sm"
                    aria-label={`تغيير حجم ${OVERLAY_META[key].label}`}
                  >
                    <svg viewBox="0 0 10 10" className="h-[7px] w-[7px]" fill="none" aria-hidden="true">
                      <path d="M2 8 8 2M5 8l3-3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                    </svg>
                  </button>
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}


