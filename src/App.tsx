import { Component, type ReactNode, useEffect, useState } from "react";
import SamaViewer from "./components/SamaViewer";
import MidadApp from "./midad/src/App";
import InternalTransferApp from "./internal-transfer/src/App";
import BillOfLadingApp from "./bill-of-lading/src/App";

type DocType = "sama" | "midad" | "internal" | "bol";

interface DocOption {
  id: DocType;
  title: string;
  subtitle: string;
  accent: string;
}

const DOCS: DocOption[] = [
  {
    id: "sama",
    title: "إشعار SAMA",
    subtitle: "البنك المركزي السعودي",
    accent: "#14533c",
  },
  {
    id: "midad",
    title: "مؤسسة الوليد",
    subtitle: "وثيقة مؤسسة الوليد",
    accent: "#2d4a3e",
  },
  {
    id: "internal",
    title: "إشعار تحويل داخلي",
    subtitle: "تحويل داخلي وحركات مالية",
    accent: "#0b4f3f",
  },
  {
    id: "bol",
    title: "بوليصة شحن سيارة",
    subtitle: "شحن دولي ومحضر فحص المركبة",
    accent: "#0f2238",
  },
];

interface ErrorBoundaryProps {
  children: ReactNode;
  fallbackLabel?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class DocErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error("Error rendering document:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#f7faf8] p-6 text-center"
        >
          <p className="text-[13px] font-bold text-[#153f33]">
            تعذر عرض {this.props.fallbackLabel ?? "الوثيقة المحددة"}
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="rounded-full bg-[#0b4f3f] px-4 py-1.5 text-[11.5px] font-semibold text-white transition hover:bg-[#083e31]"
          >
            إعادة المحاولة
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

function MoreDotsIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <circle cx="10" cy="4" r="1.75" />
      <circle cx="10" cy="10" r="1.75" />
      <circle cx="10" cy="16" r="1.75" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 5l10 10M15 5L5 15" />
    </svg>
  );
}

export default function App() {
  const [activeDoc, setActiveDoc] = useState<DocType>("sama");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const currentDoc = DOCS.find((d) => d.id === activeDoc) ?? DOCS[0];

  useEffect(() => {
    if (!drawerOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [drawerOpen]);

  const handleSelectDoc = (doc: DocType) => {
    setActiveDoc(doc);
    setDrawerOpen(false);
  };

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#efede6]">
      {/* زر الثلاث نقاط في أعلى الواجهة لفتح اللوحة الجانبية */}
      <div dir="rtl" className="no-print fixed top-3 left-3 z-[220]">
        <button
          type="button"
          aria-label="فتح قائمة الوثائق"
          aria-expanded={drawerOpen}
          onClick={() => setDrawerOpen(true)}
          className="flex h-9 items-center gap-1.5 rounded-full border border-[#cfd8d2] bg-white/95 px-2.5 text-[#123f32] shadow-[0_6px_20px_rgba(15,40,30,0.16)] backdrop-blur transition hover:border-[#0b4f3f] hover:bg-[#f6faf7] active:scale-[0.98] cursor-pointer"
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: currentDoc.accent }}
          />
          <span className="max-w-[115px] truncate text-[11px] font-bold">
            {currentDoc.title}
          </span>
          <MoreDotsIcon />
        </button>
      </div>

      {/* خلفية معتمة عند فتح اللوحة الجانبية */}
      {drawerOpen && (
        <div
          onClick={() => setDrawerOpen(false)}
          className="no-print fixed inset-0 z-[240] bg-[#0b231b]/35 backdrop-blur-[1px] transition-opacity"
          aria-hidden="true"
        />
      )}

      {/* اللوحة الجانبية للوثائق */}
      <aside
        dir="rtl"
        aria-label="لوحة الوثائق الجانبية"
        className={`no-print fixed top-0 left-0 z-[250] flex h-[100dvh] w-[285px] max-w-[85vw] flex-col border-r border-[#d4ddd8] bg-[#fbfcfa] shadow-[0_18px_45px_rgba(10,30,22,0.24)] transition-transform duration-200 ease-out ${
          drawerOpen ? "translate-x-0" : "-translate-x-full pointer-events-none"
        }`}
      >
        {/* رأس اللوحة الجانبية */}
        <div className="flex items-center justify-between border-b border-[#e5ece8] px-4 py-3.5">
          <div>
            <h2 className="text-[13px] font-extrabold text-[#123f32]">الوثائق المتاحة</h2>
            <p className="text-[10px] text-[#6d8077]">اختر وثيقة لإغلاق اللوحة والانتقال</p>
          </div>
          <button
            type="button"
            aria-label="إغلاق اللوحة الجانبية"
            onClick={() => setDrawerOpen(false)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#dce4df] bg-white text-[#355248] transition hover:bg-[#eef4f0] cursor-pointer"
          >
            <CloseIcon />
          </button>
        </div>

        {/* قائمة الوثائق */}
        <div className="flex-1 space-y-1.5 overflow-y-auto p-3">
          {DOCS.map((doc, index) => {
            const isSelected = doc.id === activeDoc;
            return (
              <button
                key={doc.id}
                type="button"
                onClick={() => handleSelectDoc(doc.id)}
                className={`flex w-full items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 text-right transition cursor-pointer ${
                  isSelected
                    ? "border-[#0b4f3f] bg-[#0b4f3f] text-white shadow-xs"
                    : "border-[#e4ebe7] bg-white text-[#1b382e] hover:border-[#b8c9c0] hover:bg-[#f4f8f6]"
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10.5px] font-extrabold ${
                      isSelected
                        ? "bg-white/15 text-white"
                        : "bg-[#eaf2ed] text-[#285e4c]"
                    }`}
                  >
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[12px] font-bold leading-4">
                      {doc.title}
                    </p>
                    <p
                      className={`truncate text-[10px] leading-4 ${
                        isSelected ? "text-[#cce3d9]" : "text-[#73867d]"
                      }`}
                    >
                      {doc.subtitle}
                    </p>
                  </div>
                </div>

                {isSelected && (
                  <span className="shrink-0 rounded-full bg-white/20 px-2 py-0.5 text-[9.5px] font-bold">
                    الحالية
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* تذييل بسيط يوضح الوثيقة النشطة */}
        <div className="border-t border-[#e5ece8] bg-[#f4f8f6] px-4 py-2.5 text-[10px] text-[#5e7268]">
          الوثيقة النشطة:{" "}
          <span className="font-bold text-[#123f32]">{currentDoc.title}</span>
        </div>
      </aside>

      {/* عرض الوثيقة المختارة */}
      {activeDoc === "sama" && (
        <DocErrorBoundary fallbackLabel="إشعار SAMA">
          <SamaViewer />
        </DocErrorBoundary>
      )}
      {activeDoc === "midad" && (
        <DocErrorBoundary fallbackLabel="وثيقة مؤسسة الوليد">
          <MidadApp />
        </DocErrorBoundary>
      )}
      {activeDoc === "internal" && (
        <DocErrorBoundary fallbackLabel="إشعار التحويل الداخلي">
          <InternalTransferApp />
        </DocErrorBoundary>
      )}
      {activeDoc === "bol" && (
        <DocErrorBoundary fallbackLabel="بوليصة شحن سيارة">
          <BillOfLadingApp />
        </DocErrorBoundary>
      )}
    </div>
  );
}
