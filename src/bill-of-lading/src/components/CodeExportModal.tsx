import React, { useEffect, useState } from 'react';
import { Check, Code2, Copy, Download, X } from 'lucide-react';
import type { BillOfLadingData } from '../types/bol';
import { buildStandaloneBolHtml } from '../utils/exportHtml';

interface Props {
  open: boolean;
  onClose: () => void;
  data: BillOfLadingData;
}

export const CodeExportModal: React.FC<Props> = ({ open, onClose, data }) => {
  const [embedPhoto, setEmbedPhoto] = useState(false);
  const [html, setHtml] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    let active = true;
    buildStandaloneBolHtml(data, embedPhoto).then((code) => {
      if (active) setHtml(code);
    });
    return () => {
      active = false;
    };
  }, [open, data, embedPhoto]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(html);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = html;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bill-of-lading-${data.blNumber || 'rolls-royce'}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const sizeKb = Math.max(1, Math.round(new Blob([html]).size / 1024));

  return (
    <div
      dir="rtl"
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#0F2238]/55 backdrop-blur-[2px] p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="كود HTML وثيقة بوليصة الشحن"
    >
      <div
        className="w-full max-w-4xl max-h-[86vh] bg-[#FAF9F5] border border-[#C8C2B6] rounded-lg shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 bg-white border-b border-[#DDD8CE]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-md bg-[#0F2238] text-[#E6CC84] flex items-center justify-center">
              <Code2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-[14.5px] font-bold text-[#0F2238]">
                كود وثيقة بوليصة الشحن (HTML + CSS مستقل)
              </h2>
              <p className="text-[11.5px] text-[#64748B]">
                ملف واحد جاهز للفتح في أي متصفح والطباعة بمقاس A4 — يعكس جميع تعديلاتك الحالية ({sizeKb} KB)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="p-1.5 rounded-md text-[#526071] hover:bg-[#F1EFE9] hover:text-[#0F2238] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-2.5 bg-[#F2EFE8] border-b border-[#DDD8CE]">
          <label className="inline-flex items-center gap-2 text-[12px] font-medium text-[#334155] cursor-pointer">
            <input
              type="checkbox"
              checked={embedPhoto}
              onChange={(e) => setEmbedPhoto(e.target.checked)}
              className="w-4 h-4 accent-[#0F2238] cursor-pointer"
            />
            <span>تضمين صورة السيارة داخل الكود (Base64)</span>
          </label>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#CBD2DC] bg-white text-[12px] font-semibold text-[#0F2238] hover:border-[#0F2238] transition cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#1B5E52]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'تم نسخ الكود' : 'نسخ الكود'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#0F2238] text-white text-[12px] font-semibold hover:bg-[#183454] transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>تحميل ملف HTML</span>
            </button>
          </div>
        </div>

        <pre
          dir="ltr"
          className="flex-1 overflow-auto thin-scroll bg-[#0F1B2A] text-[#E5ECF4] p-4 text-[11.5px] leading-relaxed font-mono-code text-left select-all"
        >
          <code>{html}</code>
        </pre>
      </div>
    </div>
  );
};
