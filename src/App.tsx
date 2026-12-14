import { Component, type ReactNode, useState } from "react";
import SamaViewer from "./components/SamaViewer";
import MidadApp from "./midad/src/App";

type DocType = "sama" | "midad";

type BoundaryProps = {
  children: ReactNode;
};

type BoundaryState = {
  error: Error | null;
};

class MidadErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div
          dir="rtl"
          className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#f6f5f0] p-6 text-center text-[#1f2d27]"
        >
          <p className="text-sm font-extrabold text-[#8b1e1e]">
            تعذر عرض وثيقة مؤسسة الوليد بسبب خطأ برمجي
          </p>
          <pre
            dir="ltr"
            className="max-h-64 w-full max-w-xl overflow-auto rounded-lg border border-[#d6ddd8] bg-white p-3 text-left text-xs text-[#2b3a33]"
          >
            {this.state.error.message}
            {"\n"}
            {this.state.error.stack}
          </pre>
          <button
            type="button"
            onClick={() => this.setState({ error: null })}
            className="rounded-full bg-[#2d4a3e] px-4 py-1.5 text-xs font-bold text-white"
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
      {/* زر التبديل بين إشعار البنك المركزي السعودي ووثيقة مؤسسة الوليد */}
      <div
        dir="rtl"
        className="no-print fixed bottom-4 left-4 z-[200] flex items-center gap-1 rounded-full border border-[#d6ddd8] bg-white/95 p-1 shadow-[0_8px_28px_rgba(20,40,30,0.22)] backdrop-blur"
      >
        <button
          type="button"
          onClick={() => setActiveDoc("sama")}
          className={`rounded-full px-3.5 py-1.5 text-[11px] font-extrabold transition ${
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
          className={`rounded-full px-3.5 py-1.5 text-[11px] font-extrabold transition ${
            activeDoc === "midad"
              ? "bg-[#2d4a3e] text-white shadow-sm"
              : "text-[#51635a] hover:bg-[#f1f5f3]"
          }`}
        >
          مؤسسة الوليد
        </button>
      </div>

      {/* عرض الوثيقة المختارة */}
      {activeDoc === "sama" ? (
        <SamaViewer />
      ) : (
        <MidadErrorBoundary>
          <MidadApp />
        </MidadErrorBoundary>
      )}
    </div>
  );
}
