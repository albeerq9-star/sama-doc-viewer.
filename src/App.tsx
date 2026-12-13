import { useState } from "react";
import SamaViewer from "./components/SamaViewer";
import MidadApp from "./midad/src/App";

type DocType = "sama" | "midad";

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
      {activeDoc === "sama" ? <SamaViewer /> : <MidadApp />}
    </div>
  );
}
