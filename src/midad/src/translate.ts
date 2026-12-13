import type { DocContent } from "../types";
import type { LangPack } from "./i18nCore";

/** الحقول النصية التي تُترجم تلقائيًا بين النسخ اللغوية */
export const TRANSLATABLE_KEYS = [
  "countryAr",
  "countryEn",
  "orgAr",
  "orgEn",
  "officeAr",
  "officeEn",
  "calligraphyText",
  "subject",
  "recipientLabel",
  "recipientHonorific",
  "greeting",
  "intro",
  "amountWords",
  "confirmation",
  "closing",
  "underTitle",
  "patronName",
  "secretaryTitle",
  "secretaryName",
  "chairmanTitle",
  "chairmanName",
  "footerAddress",
] as const;

export type TranslatableKey = (typeof TRANSLATABLE_KEYS)[number];
export type TranslatablePatch = Partial<Record<TranslatableKey, string>>;

const GOOGLE_CODES: Record<string, string> = {
  zh: "zh-CN",
  pt: "pt",
  he: "iw",
};

const MEMORY_CODES: Record<string, string> = {
  zh: "zh-CN",
  pt: "pt-PT",
  he: "he",
};

const CACHE_KEY = "midad-translation-cache-v2";
const MAX_CACHE = 600;

function loadCache(): Map<string, string> {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return new Map();
    const parsed = JSON.parse(raw) as Record<string, string>;
    if (!parsed || typeof parsed !== "object") return new Map();
    return new Map(Object.entries(parsed));
  } catch {
    return new Map();
  }
}

const cache = loadCache();
let persistTimer: ReturnType<typeof setTimeout> | null = null;

function persistCache() {
  if (persistTimer) clearTimeout(persistTimer);
  persistTimer = setTimeout(() => {
    try {
      const entries = Array.from(cache.entries()).slice(-MAX_CACHE);
      localStorage.setItem(CACHE_KEY, JSON.stringify(Object.fromEntries(entries)));
    } catch {
      /* تجاهل امتلاء مساحة التخزين */
    }
  }, 600);
}

function decodeEntities(value: string) {
  return value
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ");
}

function chunks(text: string, max = 850): string[] {
  if (text.length <= max) return [text];
  const sentences = text.match(/[^.!?؟\n]+[.!?؟]?[\n]?/g) ?? [text];
  const output: string[] = [];
  let buffer = "";
  for (const sentence of sentences) {
    if ((buffer + sentence).length > max) {
      if (buffer.trim()) output.push(buffer);
      if (sentence.length > max) {
        for (let index = 0; index < sentence.length; index += max) output.push(sentence.slice(index, index + max));
        buffer = "";
      } else {
        buffer = sentence;
      }
    } else {
      buffer += sentence;
    }
  }
  if (buffer.trim()) output.push(buffer);
  return output.filter((item) => item.length > 0);
}

async function googleTranslate(text: string, _from: string, to: string, signal?: AbortSignal): Promise<string> {
  // نستخدم الكشف التلقائي ليعمل التعديل حتى لو كُتب النص بلغة مختلفة عن لغة النموذج
  const source = "auto";
  const target = GOOGLE_CODES[to] ?? to;
  const parts = chunks(text);
  const translated: string[] = [];
  for (const part of parts) {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(source)}&tl=${encodeURIComponent(target)}&dt=t&q=${encodeURIComponent(part)}`;
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error(`google:${response.status}`);
    const data = (await response.json()) as unknown;
    const first = Array.isArray(data) ? (data as unknown[])[0] : undefined;
    if (!Array.isArray(first)) throw new Error("google:bad-response");
    const joined = (first as unknown[])
      .map((segment) => (Array.isArray(segment) ? String(segment[0] ?? "") : ""))
      .join("");
    if (!joined.trim()) throw new Error("google:empty");
    translated.push(joined);
    if (parts.length > 1) await new Promise((resolve) => setTimeout(resolve, 120));
  }
  return decodeEntities(translated.join(" ")).trim();
}

async function myMemoryTranslate(text: string, from: string, to: string, signal?: AbortSignal): Promise<string> {
  const source = MEMORY_CODES[from] ?? from;
  const target = MEMORY_CODES[to] ?? to;
  const parts = chunks(text, 450);
  const translated: string[] = [];
  for (const part of parts) {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(part)}&langpair=${encodeURIComponent(source)}|${encodeURIComponent(target)}`;
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error(`mymemory:${response.status}`);
    const data = (await response.json()) as {
      responseStatus?: number | string;
      responseData?: { translatedText?: string };
    };
    const value = data.responseData?.translatedText;
    if (String(data.responseStatus) !== "200" || !value) throw new Error("mymemory:bad-response");
    translated.push(decodeEntities(value));
    if (parts.length > 1) await new Promise((resolve) => setTimeout(resolve, 220));
  }
  return translated.join(" ").trim();
}

export async function translateText(
  text: string,
  from: string,
  to: string,
  signal?: AbortSignal
): Promise<string> {
  const clean = text.trim();
  if (!clean || from === to) return text;
  const key = `auto|${to}|${clean}`;
  const cached = cache.get(key);
  if (cached) return cached;
  let result = "";
  try {
    result = await googleTranslate(clean, from, to, signal);
  } catch (error) {
    if ((error as Error)?.name === "AbortError") throw error;
    result = await myMemoryTranslate(clean, from, to, signal);
  }
  if (!result) throw new Error("translation-empty");
  cache.set(key, result);
  persistCache();
  return result;
}

export function translatableSnapshot(pack: LangPack, content: DocContent): TranslatablePatch {
  const snapshot = { ...content } as unknown as Record<string, string>;
  const result: TranslatablePatch = {};
  for (const key of TRANSLATABLE_KEYS) result[key] = snapshot[key] ?? "";
  if (!result.amountWords) result.amountWords = pack.amountWords;
  return result;
}

export function pickTranslatablePatch(patch: Partial<DocContent>): TranslatablePatch {
  const source = patch as Record<string, unknown>;
  const result: TranslatablePatch = {};
  for (const key of TRANSLATABLE_KEYS) {
    const value = source[key];
    if (typeof value === "string") result[key] = value;
  }
  return result;
}

export const TRANSLATION_FIELD_LABELS: Record<TranslatableKey, string> = {
  countryAr: "الدولة",
  countryEn: "الدولة (ثانوي)",
  orgAr: "هوية المؤسسة",
  orgEn: "اسم المؤسسة (ثانوي)",
  officeAr: "المكتب / الإدارة",
  officeEn: "الإدارة (قصير)",
  calligraphyText: "الخط الزخرفي",
  subject: "الموضوع",
  recipientLabel: "عنوان المخاطبة",
  recipientHonorific: "صفة التكريم",
  greeting: "التحية",
  intro: "نص المنحة",
  amountWords: "المبلغ كتابةً",
  confirmation: "نص الإقرار",
  closing: "الخاتمة",
  underTitle: "عبارة الرعاية",
  patronName: "اسم صاحب الرعاية",
  secretaryTitle: "صفة الأمين العام",
  secretaryName: "اسم الأمين العام",
  chairmanTitle: "صفة رئيس المجلس",
  chairmanName: "اسم رئيس المجلس",
  footerAddress: "عنوان التذييل",
};
