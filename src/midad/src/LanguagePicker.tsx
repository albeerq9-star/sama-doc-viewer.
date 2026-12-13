import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Languages, Search, X } from "lucide-react";
import { LANGUAGES } from "../lib/languages";
import { cn } from "../utils/cn";

type Props = {
  lang: string;
  onChange: (code: string) => void;
  accent: string;
};

export default function LanguagePicker({ lang, onChange, accent }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const current = LANGUAGES.find((item) => item.code === lang) ?? LANGUAGES[0];

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 80);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
      window.clearTimeout(timer);
    };
  }, [open]);

  const normalized = query.trim().toLowerCase();
  const filtered = LANGUAGES.filter(
    (item) =>
      !normalized ||
      item.native.toLowerCase().includes(normalized) ||
      item.english.toLowerCase().includes(normalized) ||
      item.code.includes(normalized)
  );

  return (
    <div className="relative" ref={wrapRef}>
      <button
        type="button"
        onClick={() => {
          setOpen((value) => !value);
          setQuery("");
        }}
        className="flex h-9 items-center gap-1.5 rounded-[10px] border border-[#dfdbcf] bg-white px-2 text-[11px] font-bold text-[#49584f] shadow-sm transition hover:border-[#cfcabb]"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="لغة الوثيقة"
      >
        <span className="text-[14px] leading-none">{current.flag}</span>
        <span className="hidden max-w-[86px] truncate sm:inline">{current.native}</span>
        <span className="rounded bg-[#f1efe7] px-1 py-[1px] text-[8px] font-extrabold uppercase tracking-wide text-[#8a9188]">
          {current.code}
        </span>
        <ChevronDown size={11} className={cn("text-[#8d948b] transition", open && "rotate-180")} />
      </button>

      {open && (
        <div className="export-menu absolute left-0 top-[calc(100%+8px)] z-[60] w-[308px] overflow-hidden rounded-2xl border border-[#e2ddd0] bg-[#fffefb] shadow-[0_18px_50px_rgba(33,48,38,0.22)]">
          <div className="flex items-center justify-between border-b border-[#eee9dd] bg-[#f8f6f0] px-3 py-2">
            <span className="flex items-center gap-1.5 text-[11px] font-extrabold text-[#34443b]">
              <Languages size={13} /> لغة الوثيقة
              <span className="rounded bg-white px-1 text-[8.5px] font-bold text-[#8b9388] ring-1 ring-[#e6e1d5]">{LANGUAGES.length} لغة</span>
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="flex h-5 w-5 items-center justify-center rounded text-[#8a9188] hover:bg-[#eae6da]"
              aria-label="إغلاق قائمة اللغات"
            >
              <X size={11} />
            </button>
          </div>
          <div className="border-b border-[#eee9dd] p-2">
            <label className="flex h-8 items-center gap-1.5 rounded-lg border border-[#e5e0d4] bg-white px-2">
              <Search size={12} className="shrink-0 text-[#9aa096]" />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="ابحث باسم اللغة…"
                className="h-full w-full border-0 bg-transparent p-0 text-[11px] outline-none placeholder:text-[#aeb2a9]"
                dir="auto"
              />
              {query && (
                <button type="button" onClick={() => setQuery("")} aria-label="مسح البحث" className="text-[#a4a89f]">
                  <X size={11} />
                </button>
              )}
            </label>
          </div>
          <div className="panel-scroll max-h-[298px] overflow-y-auto p-1.5" role="listbox" aria-label="اللغات المتاحة">
            {filtered.length === 0 && <p className="px-3 py-4 text-center text-[10px] text-[#9a9d94]">لا توجد لغة مطابقة</p>}
            {filtered.map((item) => {
              const active = item.code === lang;
              return (
                <button
                  key={item.code}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onChange(item.code);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-xl px-2 py-1.5 text-right transition",
                    active ? "bg-[#eef4ed]" : "hover:bg-[#f6f4ed]"
                  )}
                >
                  <span className="text-[15px] leading-none">{item.flag}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[11px] font-bold" style={{ color: active ? accent : "#3f4d45" }}>
                      {item.native}
                    </span>
                    <span className="block truncate text-[8.5px] text-[#989d93]">{item.english}</span>
                  </span>
                  <span
                    className={cn(
                      "rounded px-1 text-[7.5px] font-bold uppercase tracking-wide",
                      item.dir === "rtl" ? "bg-[#f1ede1] text-[#8b7c58]" : "bg-[#eef0ea] text-[#7f8c80]"
                    )}
                  >
                    {item.dir}
                  </span>
                  {active && <Check size={12} style={{ color: accent }} strokeWidth={3} />}
                </button>
              );
            })}
          </div>
          <p className="border-t border-[#eee9dd] bg-[#fbf9f3] px-3 py-1.5 text-[8.5px] leading-relaxed text-[#9a9b91]">
            لكل لغة نصوصها المستقلة، مع اتجاه كتابة وخط ولون موحّد للتصميم. تُحفظ التعديلات تلقائيًا.
          </p>
        </div>
      )}
    </div>
  );
}
