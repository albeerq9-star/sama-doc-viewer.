import { useCallback, useEffect, useRef, type PointerEvent as ReactPointerEvent } from "react";
import type { CustomBox } from "../data/document";

interface Props {
  boxes: CustomBox[];
  editing: boolean;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onChange: (id: string, patch: Partial<CustomBox>) => void;
}

interface DragState {
  id: string;
  mode: "move" | "resize";
  pointerX: number;
  pointerY: number;
  startX: number;
  startY: number;
  startWidth: number;
  startHeight: number;
}

const MIN_W = 80;
const MIN_H = 28;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export default function CustomBoxLayer({ boxes, editing, selectedId, onSelect, onChange }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const changeRef = useRef(onChange);
  changeRef.current = onChange;

  useEffect(() => {
    if (!editing) return;

    const move = (event: PointerEvent) => {
      const drag = dragRef.current;
      const root = rootRef.current;
      if (!drag || !root) return;
      const rect = root.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dx = event.clientX - drag.pointerX;
      const dy = event.clientY - drag.pointerY;

      if (drag.mode === "move") {
        changeRef.current(drag.id, {
          x: Math.round(clamp(drag.startX + (dx / rect.width) * 100, -2, 102) * 10) / 10,
          y: Math.round(clamp(drag.startY + (dy / rect.height) * 100, -2, 99) * 10) / 10,
        });
      } else {
        const scale = rect.width / 718;
        changeRef.current(drag.id, {
          width: Math.round(clamp(drag.startWidth + dx / (scale || 1), MIN_W, 480)),
          height: Math.round(clamp(drag.startHeight + dy / (scale || 1), MIN_H, 320)),
        });
      }
    };

    const stop = () => {
      dragRef.current = null;
    };

    window.addEventListener("pointermove", move, { passive: false });
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
  }, [editing]);

  const startMove = useCallback(
    (box: CustomBox) => (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!editing) return;
      event.preventDefault();
      event.stopPropagation();
      onSelect(box.id);
      dragRef.current = {
        id: box.id,
        mode: "move",
        pointerX: event.clientX,
        pointerY: event.clientY,
        startX: box.x,
        startY: box.y,
        startWidth: box.width,
        startHeight: box.height,
      };
    },
    [editing, onSelect],
  );

  const startResize = useCallback(
    (box: CustomBox) => (event: ReactPointerEvent<HTMLButtonElement>) => {
      if (!editing) return;
      event.preventDefault();
      event.stopPropagation();
      onSelect(box.id);
      dragRef.current = {
        id: box.id,
        mode: "resize",
        pointerX: event.clientX,
        pointerY: event.clientY,
        startX: box.x,
        startY: box.y,
        startWidth: box.width,
        startHeight: box.height,
      };
    },
    [editing, onSelect],
  );

  return (
    <div ref={rootRef} className="pointer-events-none absolute inset-0 z-20">
      {boxes.map((box) => {
        const selected = editing && selectedId === box.id;
        return (
          <div
            key={box.id}
            className={`custom-box absolute ${editing ? "pointer-events-auto" : "pointer-events-none"}`}
            style={{
              left: `${box.x}%`,
              top: `${box.y}%`,
              width: `${box.width}px`,
              minHeight: `${box.height}px`,
              transform: "rotate(0deg)",
            }}
          >
            <div
              onPointerDown={startMove(box)}
              role={editing ? "button" : undefined}
              tabIndex={editing ? 0 : undefined}
              aria-label={editing ? "تحريك خانة الإضافة" : undefined}
              onKeyDown={(event) => {
                if (!editing) return;
                const step = event.shiftKey ? 2 : 0.5;
                if (event.key === "ArrowLeft") {
                  event.preventDefault();
                  onChange(box.id, { x: Math.round(clamp(box.x - step, -2, 102) * 10) / 10 });
                } else if (event.key === "ArrowRight") {
                  event.preventDefault();
                  onChange(box.id, { x: Math.round(clamp(box.x + step, -2, 102) * 10) / 10 });
                } else if (event.key === "ArrowUp") {
                  event.preventDefault();
                  onChange(box.id, { y: Math.round(clamp(box.y - step, -2, 99) * 10) / 10 });
                } else if (event.key === "ArrowDown") {
                  event.preventDefault();
                  onChange(box.id, { y: Math.round(clamp(box.y + step, -2, 99) * 10) / 10 });
                }
              }}
              className={`relative box-border flex w-full outline-none ${editing ? "cursor-move touch-none" : ""}`}
              style={{
                minHeight: `${box.height}px`,
                fontSize: `${box.fontSize}px`,
                color: box.color,
                backgroundColor: box.background,
                borderColor: box.border,
                borderRadius: `${box.radius}px`,
                fontWeight: box.bold ? 700 : 500,
                textAlign: box.align,
                padding: "6px 8px",
                lineHeight: 1.5,
                borderWidth: 1,
                borderStyle: "solid",
                boxShadow: selected ? "0 0 0 1.5px #12886a" : "0 1px 2px rgba(9,55,44,0.06)",
              }}
            >
              <span className="custom-box-text w-full">{box.text}</span>
              {selected && (
                <>
                  <span className="no-print pointer-events-none absolute -top-4 right-0 z-10 rounded-[2px] bg-[#0b6b52] px-1 py-[1px] text-[7px] font-bold text-white">
                    إضافة مخصصة
                  </span>
                  <button
                    type="button"
                    onPointerDown={startResize(box)}
                    className="no-print absolute -bottom-2 -left-2 flex h-[16px] w-[16px] touch-none cursor-nwse-resize items-center justify-center rounded-full border border-white bg-[#0b6b52] text-white shadow"
                    aria-label="تغيير حجم خانة الإضافة"
                  >
                    <svg viewBox="0 0 10 10" className="h-[8px] w-[8px]" fill="none" aria-hidden="true">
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
