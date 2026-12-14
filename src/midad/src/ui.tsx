import type { InputHTMLAttributes, ReactNode } from "react";
import { ChevronDown, RotateCcw, Upload } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function Field({
  label,
  value,
  onChange,
  placeholder,
  textarea,
  rows = 3,
  dir,
  inputMode,
  className,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  textarea?: boolean;
  rows?: number;
  dir?: "rtl" | "ltr";
  inputMode?: InputHTMLAttributes<HTMLInputElement>["inputMode"];
  className?: string;
  hint?: ReactNode;
}) {
  const shared = cn(
    "mt-1.5 w-full rounded-xl border border-[#ddd9cc] bg-white px-3 text-[13px] text-[#27352f] shadow-[0_1px_0_rgba(255,255,255,0.8)_inset] outline-none transition placeholder:text-[#aaa79d]",
    "focus:border-[var(--ui-accent)] focus:ring-2 focus:ring-[var(--ui-accent)]/10"
  );
  return (
    <label className={cn("block min-w-0", className)}>
      <span className="block text-[11px] font-semibold tracking-[0.01em] text-[#6f756f]">{label}</span>
      {textarea ? (
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          rows={rows}
          dir={dir}
          className={cn(shared, "resize-y py-2.5 leading-[1.8]")}
        />
      ) : (
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          dir={dir}
          inputMode={inputMode}
          className={cn(shared, "h-10")}
        />
      )}
      {hint && <span className="mt-1.5 block text-[10px] leading-relaxed text-[#989b92]">{hint}</span>}
    </label>
  );
}

export function Section({
  title,
  caption,
  icon,
  children,
  defaultOpen = false,
}: {
  title: string;
  caption?: string;
  icon?: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details open={defaultOpen} className="section-card group rounded-2xl border border-[#e7e3d8] bg-[#fbfaf6]">
      <summary className="flex cursor-pointer list-none items-center gap-2.5 px-3.5 py-3 [&::-webkit-details-marker]:hidden">
        {icon && (
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-[#61766b] shadow-sm ring-1 ring-[#e9e5da]">
            {icon}
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block text-[12.5px] font-bold text-[#2d3b35]">{title}</span>
          {caption && <span className="mt-0.5 block text-[10px] text-[#91958b]">{caption}</span>}
        </span>
        <ChevronDown size={15} className="shrink-0 text-[#8b9188] transition-transform duration-200 group-open:rotate-180" />
      </summary>
      <div className="border-t border-[#ece8de] px-3.5 pb-3.5 pt-3">
        <div className="space-y-3">{children}</div>
      </div>
    </details>
  );
}

export function SliderControl({
  label,
  value,
  onChange,
  min = 0.5,
  max = 1.6,
  step = 0.01,
  displayValue,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  displayValue?: string;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="text-[11.5px] font-medium text-[#5e6760]">{label}</span>
        <span className="min-w-10 rounded-md bg-white px-1.5 py-0.5 text-center text-[10.5px] font-bold tabular-nums text-[#4b5a52] ring-1 ring-[#e8e4da]">
          {displayValue ?? `${Math.round(value * 100)}%`}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="ui-slider w-full"
        aria-label={label}
      />
    </div>
  );
}

export function Toggle({
  label,
  caption,
  checked,
  onChange,
}: {
  label: string;
  caption?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 rounded-xl border border-transparent px-0.5 py-1 text-right transition hover:border-[#ece8dd]"
    >
      <span className="min-w-0">
        <span className="block text-[11.5px] font-semibold text-[#4d5b53]">{label}</span>
        {caption && <span className="mt-0.5 block text-[10px] text-[#9a9d93]">{caption}</span>}
      </span>
      <span
        className={cn(
          "relative h-[23px] w-[41px] shrink-0 rounded-full transition-colors duration-200",
          checked ? "bg-[var(--ui-accent)]" : "bg-[#d8d7cf]"
        )}
      >
        <span
          className={cn(
            "absolute top-[3px] h-[17px] w-[17px] rounded-full bg-white shadow-sm transition-all duration-200",
            checked ? "right-[3px]" : "right-[21px]"
          )}
        />
      </span>
    </button>
  );
}

export function ColorControl({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-2 rounded-xl border border-[#e6e2d7] bg-white px-2.5 py-2">
      <span className="text-[11px] font-semibold text-[#5d665f]">{label}</span>
      <span className="flex items-center gap-1.5">
        <span dir="ltr" className="text-[10px] font-semibold uppercase tracking-wide text-[#878c83]">
          {value}
        </span>
        <span
          className="relative flex h-7 w-7 items-center justify-center overflow-hidden rounded-lg ring-1 ring-black/10"
          style={{ backgroundColor: value }}
        >
          <input
            type="color"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className="absolute inset-0 h-10 w-10 cursor-pointer opacity-0"
            aria-label={`اختيار ${label}`}
          />
        </span>
      </span>
    </label>
  );
}

export function AssetCard({
  title,
  caption,
  preview,
  fileName,
  hasCustom,
  onFile,
  onReset,
}: {
  title: string;
  caption: string;
  preview: ReactNode;
  fileName?: string;
  hasCustom: boolean;
  onFile: (file: File) => void;
  onReset: () => void;
}) {
  return (
    <div className="rounded-2xl border border-[#e4e0d4] bg-white p-2.5 shadow-[0_1px_2px_rgba(37,43,34,0.03)]">
      <div className="flex items-center gap-2.5">
        <div className="relative flex h-[52px] w-[52px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#e8e3d7] bg-[#faf9f4] p-1">
          {preview}
          {hasCustom && (
            <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-[#3a8b60] ring-2 ring-white" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11.5px] font-bold text-[#35443c]">{title}</p>
          <p className="mt-0.5 line-clamp-2 text-[9.5px] leading-relaxed text-[#979b91]">
            {hasCustom && fileName ? fileName : caption}
          </p>
        </div>
      </div>
      <div className="mt-2 flex items-center gap-1.5">
        <label className="flex h-8 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#f0eee6] text-[10.5px] font-bold text-[#4e5c54] transition hover:bg-[#e8e5da] active:scale-[0.99]">
          <Upload size={12} />
          {hasCustom ? "استبدال الصورة" : "رفع صورة"}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) onFile(file);
              event.target.value = "";
            }}
          />
        </label>
        {hasCustom && (
          <button
            type="button"
            onClick={onReset}
            aria-label={`إزالة ${title}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e4dfd2] bg-white text-[#858b82] transition hover:bg-[#f7f4ed] hover:text-[#a35240]"
          >
            <RotateCcw size={12.5} />
          </button>
        )}
      </div>
    </div>
  );
}
