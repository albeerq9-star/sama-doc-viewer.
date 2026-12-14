import { Component, type ReactNode, useState } from "react";
import SamaViewer from "./components/SamaViewer";
import MidadApp from "./midad/src/App";
import InternalTransferApp from "./internal-transfer/src/App";

type DocType = "sama" | "midad" | "internal";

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

export default function App() {
  const [activeDoc, setActiveDoc] = useState<DocType>("sama");

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#efede6]">
      {/* زر التبديل بين إشعار البنك المركزي السعودي ووثيقة مؤسسة الوليد وإشعار التحويل الداخلي */}
      <div
        dir="rtl"
        className="no-print fixed bottom-4 left-4 z-[200] flex max-w-[calc(100vw-2rem)] items-center gap-1 overflow-x-auto rounded-full border border-[#d6ddd8] bg-white/95 p-1 shadow-[0_8px_28px_rgba(20,40,30,0.22)] backdrop-blur"
      >
        <button
          type="button"
          onClick={() => setActiveDoc("sama")}
          className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-extrabold transition ${
            activeDoc === "sama"
              ? "bg-[#14533c] text-white shadow-sm"
              : "text-[#51635a] hover:bg-[#f1f5f3]"
          }`}
        >
          إشعار SAMA
        </button>
        <button
          type="button"
          onClick={() => setActiveDoc("midad")}
          className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-extrabold transition ${
            activeDoc === "midad"
              ? "bg-[#2d4a3e] text-white shadow-sm"
              : "text-[#51635a] hover:bg-[#f1f5f3]"
          }`}
        >
          مؤسسة الوليد
        </button>
        <button
          type="button"
          onClick={() => setActiveDoc("internal")}
          className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-extrabold transition ${
            activeDoc === "internal"
              ? "bg-[#0b4f3f] text-white shadow-sm"
              : "text-[#51635a] hover:bg-[#f1f5f3]"
          }`}
        >
          إشعار تحويل داخلي
        </button>
      </div>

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
    </div>
  );
}
