import React, { useRef } from 'react';
import {
  ALargeSmall,
  Car,
  FileText,
  Plus,
  Receipt,
  RotateCcw,
  Ship,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {
  COPY_TYPE_META,
  CURRENCY_META,
  CURRENCY_RATES_FROM_USD,
  DEFAULT_VEHICLE_PHOTO,
  GOLD_COLOR_PRESETS,
  ROLLS_ROYCE_PRESETS,
  SAUDI_PORTS,
  SYDNEY_PORTS,
} from '../data/defaultBol';
import { countModifiedFontScales } from '../data/fontSections';
import type {
  BillOfLadingData,
  CopyType,
  CurrencyCode,
  DocumentOptions,
  FontSectionId,
  FreightCharge,
  LanguageMode,
} from '../types/bol';
import { calcVehicleMetrics, formatMoney, formatNumber } from '../utils/codes';
import { FontControlsTab } from './FontControlsTab';

export type EditorTabId = 'doc' | 'vehicle' | 'route' | 'parties' | 'charges' | 'fonts';

interface Props {
  open: boolean;
  onClose: () => void;
  activeTab: EditorTabId;
  onTabChange: (tab: EditorTabId) => void;
  data: BillOfLadingData;
  onChange: (next: BillOfLadingData) => void;
  onReset: () => void;
  fontMode: boolean;
  onToggleFontMode: () => void;
  selectedFontSection: FontSectionId | null;
  onFocusFontSection: (id: FontSectionId) => void;
  onHoverFontSection: (id: FontSectionId | null) => void;
  onSetSectionScale: (id: FontSectionId, value: number) => void;
  onSetManyScales: (ids: FontSectionId[], value: number) => void;
  onShiftManyScales: (ids: FontSectionId[] | 'all', delta: number) => void;
  onSetAllScales: (value: number) => void;
  onResetAllFonts: () => void;
  pageOverflow: { p1: number; p2: number };
}

const TABS: { id: EditorTabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'doc', label: 'الوثيقة', icon: FileText },
  { id: 'vehicle', label: 'السيارة', icon: Car },
  { id: 'route', label: 'المسار', icon: Ship },
  { id: 'parties', label: 'الأطراف', icon: Users },
  { id: 'charges', label: 'الرسوم', icon: Receipt },
  { id: 'fonts', label: 'الخطوط', icon: ALargeSmall },
];

const inputCls =
  'w-full rounded-md border border-[#CBD2DC] bg-white px-2.5 py-1.5 text-[12.5px] text-[#0F2238] placeholder:text-[#94A3B8] focus:border-[#0F2238] focus:outline-none focus:ring-2 focus:ring-[#9A7B38]/20 transition';
const labelCls = 'block text-[11px] font-semibold text-[#475569] mb-1';
const sectionTitleCls =
  'text-[11.5px] font-bold text-[#0F2238] pb-1 mb-2.5 border-b border-[#E2DDD0] flex items-center justify-between';

export const EditorDrawer: React.FC<Props> = ({
  open,
  onClose,
  activeTab: tab,
  onTabChange: setTab,
  data,
  onChange,
  onReset,
  fontMode,
  onToggleFontMode,
  selectedFontSection,
  onFocusFontSection,
  onHoverFontSection,
  onSetSectionScale,
  onSetManyScales,
  onShiftManyScales,
  onSetAllScales,
  onResetAllFonts,
  pageOverflow,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const modifiedFontsCount = countModifiedFontScales(data.fontScales);

  if (!open) return null;

  const metrics = calcVehicleMetrics(data);

  const setRoot = <K extends keyof BillOfLadingData>(key: K, value: BillOfLadingData[K]) => {
    onChange({ ...data, [key]: value });
  };

  const setNested = <
    S extends 'carrier' | 'shipper' | 'consignee' | 'notifyParty' | 'routing' | 'container' | 'vehicle' | 'signatory' | 'inspection',
    K extends keyof BillOfLadingData[S]
  >(
    section: S,
    key: K,
    value: BillOfLadingData[S][K]
  ) => {
    onChange({
      ...data,
      [section]: {
        ...data[section],
        [key]: value,
      },
    });
  };

  const toggleOption = (key: keyof DocumentOptions) => {
    onChange({
      ...data,
      options: { ...data.options, [key]: !data.options[key] },
    });
  };

  const applyModelPreset = (presetId: string) => {
    const p = ROLLS_ROYCE_PRESETS.find((item) => item.id === presetId);
    if (!p) return;
    const rate = CURRENCY_RATES_FROM_USD[data.currency];
    onChange({
      ...data,
      container: { ...data.container, containerType: p.containerType },
      vehicle: {
        ...data.vehicle,
        makeAr: 'رولز رويس',
        makeEn: 'Rolls-Royce',
        modelAr: p.modelAr,
        modelEn: p.modelEn,
        bodyTypeAr: p.bodyTypeAr,
        bodyTypeEn: p.bodyTypeEn,
        engineSpec: p.engineSpec,
        fuelTypeAr: p.fuelTypeAr,
        fuelTypeEn: p.fuelTypeEn,
        hsCode: p.hsCode,
        unCode: p.unCode,
        netWeightKg: p.netWeightKg,
        lengthM: p.lengthM,
        widthM: p.widthM,
        heightM: p.heightM,
        declaredValue: Math.round(p.declaredValueUsd * rate),
      },
    });
  };

  const applyGoldPreset = (presetId: string) => {
    const g = GOLD_COLOR_PRESETS.find((item) => item.id === presetId);
    if (!g) return;
    onChange({
      ...data,
      vehicle: {
        ...data.vehicle,
        colorAr: g.colorAr,
        colorEn: g.colorEn,
        colorCode: g.colorCode,
        colorHex: g.hex,
        colorHexLight: g.light,
        colorHexDark: g.dark,
      },
    });
  };

  const applySaudiPort = (code: string) => {
    const p = SAUDI_PORTS.find((item) => item.code === code);
    if (!p) return;
    onChange({
      ...data,
      issuePlaceAr: p.cityAr,
      issuePlaceEn: p.cityEn,
      routing: {
        ...data.routing,
        polCode: p.code,
        portOfLoadingAr: p.ar,
        portOfLoadingEn: p.en,
        placeOfReceiptAr: p.cityAr.replace('المملكة العربية السعودية', 'السعودية'),
        placeOfReceiptEn: p.cityEn.replace('Saudi Arabia', 'KSA'),
        transitDays: p.transitDays,
        distanceNm: p.distanceNm,
      },
    });
  };

  const applySydneyPort = (code: string) => {
    const p = SYDNEY_PORTS.find((item) => item.code === code);
    if (!p) return;
    onChange({
      ...data,
      routing: {
        ...data.routing,
        podCode: p.code,
        portOfDischargeAr: p.ar,
        portOfDischargeEn: p.en,
      },
    });
  };

  const handleCurrencySwitch = (nextCurrency: CurrencyCode, convertAmounts: boolean) => {
    if (nextCurrency === data.currency) return;
    if (!convertAmounts) {
      setRoot('currency', nextCurrency);
      return;
    }
    const factor = CURRENCY_RATES_FROM_USD[nextCurrency] / CURRENCY_RATES_FROM_USD[data.currency];
    onChange({
      ...data,
      currency: nextCurrency,
      vehicle: {
        ...data.vehicle,
        declaredValue: Math.round(data.vehicle.declaredValue * factor),
      },
      charges: data.charges.map((c) => ({
        ...c,
        amount: Math.round(c.amount * factor * 100) / 100,
      })),
    });
  };

  const updateCharge = (id: string, patch: Partial<FreightCharge>) => {
    setRoot(
      'charges',
      data.charges.map((c) => (c.id === id ? { ...c, ...patch } : c))
    );
  };

  const addCharge = () => {
    if (data.charges.length >= 7) return;
    setRoot('charges', [
      ...data.charges,
      {
        id: `c-${Date.now()}`,
        labelAr: 'رسوم إضافية',
        labelEn: 'Additional Charge',
        basis: 'Per Unit',
        amount: 150,
        term: 'PREPAID',
      },
    ]);
  };

  const removeCharge = (id: string) => {
    setRoot(
      'charges',
      data.charges.filter((c) => c.id !== id)
    );
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setNested('vehicle', 'photoUrl', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <aside
      dir="rtl"
      className="no-print fixed inset-y-0 right-0 z-40 w-full sm:w-[396px] lg:sticky lg:top-14 lg:z-20 lg:w-[396px] lg:shrink-0 bg-[#FAF9F5] border-l border-[#CFCAC0] shadow-2xl lg:shadow-none flex flex-col h-full lg:h-[calc(100vh-56px)]"
      aria-label="لوحة تعديل بيانات البوليصة"
    >
      {/* Drawer Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#DDD8CE] bg-white">
        <div>
          <h2 className="text-[14px] font-bold text-[#0F2238]">تخصيص بيانات البوليصة</h2>
          <p className="text-[11px] text-[#64748B]">تُحدَّث الوثيقة والكود مباشرةً أثناء الكتابة</p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onReset}
            title="استعادة البيانات الافتراضية"
            className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-[11px] font-medium text-[#526071] hover:bg-[#F1EFE9] hover:text-[#0F2238] transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>إعادة ضبط</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق لوحة التعديل"
            className="rounded-md p-1.5 text-[#526071] hover:bg-[#F1EFE9] hover:text-[#0F2238] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-6 border-b border-[#DDD8CE] bg-[#F2EFE8] px-1 pt-1.5 gap-0.5">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 py-2 px-0.5 rounded-t-md text-[10.5px] font-semibold transition cursor-pointer border-b-2 ${
                active
                  ? 'bg-[#FAF9F5] text-[#0F2238] border-[#9A7B38]'
                  : 'text-[#64748B] border-transparent hover:text-[#0F2238]'
              }`}
            >
              <Icon className={t.id === 'fonts' ? 'w-4 h-4' : 'w-3.5 h-3.5'} />
              <span className="whitespace-nowrap">{t.label}</span>
              {t.id === 'fonts' && modifiedFontsCount > 0 && (
                <span
                  className="absolute top-1 left-1.5 w-1.5 h-1.5 rounded-full bg-[#9A7B38]"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto thin-scroll p-4 space-y-5">
        {/* === TAB: DOCUMENT === */}
        {tab === 'doc' && (
          <>
            <div>
              <div className={sectionTitleCls}>
                <span>حالة النسخة واللغة</span>
              </div>
              <div className="space-y-3">
                <div>
                  <label className={labelCls}>نوع النسخة</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(Object.keys(COPY_TYPE_META) as CopyType[]).map((ct) => (
                      <button
                        key={ct}
                        type="button"
                        onClick={() => setRoot('copyType', ct)}
                        className={`px-2 py-1.5 rounded-md border text-[11px] font-semibold text-start transition cursor-pointer ${
                          data.copyType === ct
                            ? 'border-[#0F2238] bg-[#0F2238] text-white'
                            : 'border-[#CBD2DC] bg-white text-[#334155] hover:border-[#9A7B38]'
                        }`}
                      >
                        {COPY_TYPE_META[ct].labelAr}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className={labelCls}>لغة الوثيقة</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'bilingual', label: 'عربي / EN' },
                        { id: 'ar', label: 'عربي فقط' },
                        { id: 'en', label: 'English' },
                      ] as { id: LanguageMode; label: string }[]
                    ).map((l) => (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => setRoot('languageMode', l.id)}
                        className={`py-1.5 rounded-md border text-[11.5px] font-semibold transition cursor-pointer ${
                          data.languageMode === l.id
                            ? 'border-[#9A7B38] bg-[#F6F1E3] text-[#0F2238]'
                            : 'border-[#CBD2DC] bg-white text-[#475569]'
                        }`}
                      >
                        {l.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <div className={sectionTitleCls}>
                <span>الأرقام المرجعية والتواريخ</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="col-span-2">
                  <label className={labelCls}>رقم البوليصة (B/L No.)</label>
                  <input
                    dir="ltr"
                    className={`${inputCls} font-mono-code`}
                    value={data.blNumber}
                    onChange={(e) => setRoot('blNumber', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>رقم الحجز</label>
                  <input
                    dir="ltr"
                    className={`${inputCls} font-mono-code`}
                    value={data.bookingNo}
                    onChange={(e) => setRoot('bookingNo', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>مرجع التصدير</label>
                  <input
                    dir="ltr"
                    className={`${inputCls} font-mono-code`}
                    value={data.exportRef}
                    onChange={(e) => setRoot('exportRef', e.target.value)}
                  />
                </div>
                <div className="col-span-2">
                  <label className={labelCls}>موافقة الاستيراد الأسترالية (ROVER / VIA)</label>
                  <input
                    dir="ltr"
                    className={`${inputCls} font-mono-code`}
                    value={data.importApprovalRef}
                    onChange={(e) => setRoot('importApprovalRef', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>تاريخ الإصدار</label>
                  <input
                    type="date"
                    dir="ltr"
                    className={inputCls}
                    value={data.issueDate}
                    onChange={(e) => setRoot('issueDate', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>تاريخ الشحن الفعلي</label>
                  <input
                    type="date"
                    dir="ltr"
                    className={inputCls}
                    value={data.shippedOnBoardDate}
                    onChange={(e) => setRoot('shippedOnBoardDate', e.target.value)}
                  />
                </div>
                <div className="col-span-2">
                  <label className={labelCls}>تاريخ الوصول المتوقع لسيدني (ETA)</label>
                  <input
                    type="date"
                    dir="ltr"
                    className={inputCls}
                    value={data.etaDate}
                    onChange={(e) => setRoot('etaDate', e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div>
              <div className={sectionTitleCls}>
                <span>شركة الشحن (الناقل)</span>
              </div>
              <div className="space-y-2.5">
                <div>
                  <label className={labelCls}>اسم الناقل (عربي)</label>
                  <input
                    className={inputCls}
                    value={data.carrier.nameAr}
                    onChange={(e) => setNested('carrier', 'nameAr', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>اسم الناقل (إنجليزي)</label>
                  <input
                    dir="ltr"
                    className={inputCls}
                    value={data.carrier.nameEn}
                    onChange={(e) => setNested('carrier', 'nameEn', e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className={labelCls}>رمز الناقل (SCAC)</label>
                    <input
                      dir="ltr"
                      className={`${inputCls} font-mono-code`}
                      value={data.carrier.scac}
                      onChange={(e) => setNested('carrier', 'scac', e.target.value.toUpperCase())}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>الهاتف</label>
                    <input
                      dir="ltr"
                      className={`${inputCls} font-mono-code`}
                      value={data.carrier.phone}
                      onChange={(e) => setNested('carrier', 'phone', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div>
              <div className={sectionTitleCls}>
                <span>عناصر الإظهار والطباعة</span>
              </div>
              <div className="space-y-1.5">
                {(
                  [
                    ['showPhotoOnPage1', 'صورة السيارة في الصفحة الأولى'],
                    ['showStamp', 'الختم الدائري للناقل'],
                    ['showCleanStamp', 'ختم حالة الشحن (Clean on Board)'],
                    ['showSignature', 'التوقيع المعتمد'],
                    ['showQr', 'رمز الاستجابة السريعة (QR)'],
                    ['showBarcode', 'الباركود (Code 128)'],
                    ['showWatermark', 'العلامة المائية الخلفية'],
                    ['includePage2', 'تضمين صفحة 2 (محضر الفحص والشروط)'],
                  ] as [keyof DocumentOptions, string][]
                ).map(([key, label]) => (
                  <label
                    key={key}
                    className="flex items-center justify-between px-2.5 py-2 rounded-md bg-white border border-[#E2DDD0] cursor-pointer hover:border-[#9A7B38]/60"
                  >
                    <span className="text-[12px] font-medium text-[#1A2433]">{label}</span>
                    <input
                      type="checkbox"
                      checked={data.options[key]}
                      onChange={() => toggleOption(key)}
                      className="w-4 h-4 accent-[#0F2238] rounded cursor-pointer"
                    />
                  </label>
                ))}
              </div>
            </div>
          </>
        )}

        {/* === TAB: VEHICLE === */}
        {tab === 'vehicle' && (
          <>
            <div>
              <div className={sectionTitleCls}>
                <span>اختيار سريع لطراز رولز رويس</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ROLLS_ROYCE_PRESETS.map((p) => {
                  const active = data.vehicle.modelEn === p.modelEn;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyModelPreset(p.id)}
                      className={`px-2.5 py-1.5 rounded-md border text-[11px] font-semibold transition cursor-pointer ${
                        active
                          ? 'bg-[#0F2238] text-[#F2E1A9] border-[#0F2238]'
                          : 'bg-white text-[#334155] border-[#CBD2DC] hover:border-[#9A7B38]'
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className={sectionTitleCls}>
                <span>درجة اللون الذهبي</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 mb-2.5">
                {GOLD_COLOR_PRESETS.map((g) => {
                  const active = data.vehicle.colorCode === g.colorCode;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => applyGoldPreset(g.id)}
                      className={`flex items-center gap-2 px-2 py-1.5 rounded-md border text-start transition cursor-pointer ${
                        active
                          ? 'border-[#9A7B38] bg-[#F6F1E3] ring-1 ring-[#9A7B38]'
                          : 'border-[#CBD2DC] bg-white hover:border-[#9A7B38]/60'
                      }`}
                    >
                      <span
                        className="w-5 h-5 rounded-sm border border-[#0F2238]/25 shrink-0"
                        style={{
                          background: `linear-gradient(135deg, ${g.dark}, ${g.light}, ${g.hex})`,
                        }}
                      />
                      <span className="text-[11px] font-semibold text-[#0F2238] leading-tight truncate">
                        {g.colorAr}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={labelCls}>اللون (عربي)</label>
                  <input
                    className={inputCls}
                    value={data.vehicle.colorAr}
                    onChange={(e) => setNested('vehicle', 'colorAr', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>اللون (إنجليزي)</label>
                  <input
                    dir="ltr"
                    className={inputCls}
                    value={data.vehicle.colorEn}
                    onChange={(e) => setNested('vehicle', 'colorEn', e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div>
              <div className={sectionTitleCls}>
                <span>البيانات الأساسية للمركبة</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className={labelCls}>النوع (عربي)</label>
                  <input
                    className={inputCls}
                    value={data.vehicle.makeAr}
                    onChange={(e) => setNested('vehicle', 'makeAr', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>الطراز (عربي)</label>
                  <input
                    className={inputCls}
                    value={data.vehicle.modelAr}
                    onChange={(e) => setNested('vehicle', 'modelAr', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>سنة الصنع</label>
                  <input
                    dir="ltr"
                    className={`${inputCls} font-mono-code`}
                    value={data.vehicle.year}
                    onChange={(e) => setNested('vehicle', 'year', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>جهة المقود</label>
                  <select
                    className={inputCls}
                    value={data.vehicle.steering}
                    onChange={(e) => setNested('vehicle', 'steering', e.target.value as 'LHD' | 'RHD')}
                  >
                    <option value="LHD">يسار — LHD (خليجي)</option>
                    <option value="RHD">يمين — RHD (أسترالي)</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-semibold text-[#475569]">رقم الهيكل / الشاصيه (VIN)</label>
                    <span
                      className={`font-mono-code text-[10px] font-semibold ${
                        data.vehicle.vin.length === 17 ? 'text-[#1B5E52]' : 'text-[#B47412]'
                      }`}
                      dir="ltr"
                    >
                      {data.vehicle.vin.length}/17
                    </span>
                  </div>
                  <input
                    dir="ltr"
                    maxLength={20}
                    className={`${inputCls} font-mono-code tracking-wider uppercase`}
                    value={data.vehicle.vin}
                    onChange={(e) => setNested('vehicle', 'vin', e.target.value.toUpperCase())}
                  />
                </div>
                <div>
                  <label className={labelCls}>رقم المحرك</label>
                  <input
                    dir="ltr"
                    className={`${inputCls} font-mono-code`}
                    value={data.vehicle.engineNo}
                    onChange={(e) => setNested('vehicle', 'engineNo', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>لوحة التصدير</label>
                  <input
                    className={inputCls}
                    value={data.vehicle.plateNo}
                    onChange={(e) => setNested('vehicle', 'plateNo', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>عداد المسافة (كم)</label>
                  <input
                    type="number"
                    dir="ltr"
                    min={0}
                    className={`${inputCls} font-mono-code`}
                    value={data.vehicle.odometerKm}
                    onChange={(e) => setNested('vehicle', 'odometerKm', Number(e.target.value) || 0)}
                  />
                </div>
                <div>
                  <label className={labelCls}>مستوى الوقود (%)</label>
                  <input
                    type="number"
                    dir="ltr"
                    min={0}
                    max={100}
                    className={`${inputCls} font-mono-code`}
                    value={data.vehicle.fuelLevelPct}
                    onChange={(e) =>
                      setNested('vehicle', 'fuelLevelPct', Math.min(100, Math.max(0, Number(e.target.value) || 0)))
                    }
                  />
                </div>
                <div className="col-span-2">
                  <label className={labelCls}>اللون الداخلي</label>
                  <input
                    className={inputCls}
                    value={data.vehicle.interiorAr}
                    onChange={(e) => setNested('vehicle', 'interiorAr', e.target.value)}
                  />
                </div>
                <div className="col-span-2">
                  <label className={labelCls}>القيمة المصرح بها للتأمين ({data.currency})</label>
                  <input
                    type="number"
                    dir="ltr"
                    min={0}
                    className={`${inputCls} font-mono-code`}
                    value={data.vehicle.declaredValue}
                    onChange={(e) => setNested('vehicle', 'declaredValue', Number(e.target.value) || 0)}
                  />
                </div>
              </div>
            </div>

            <div>
              <div className={sectionTitleCls}>
                <span>الوزن والأبعاد (حساب تلقائي)</span>
                <span className="font-mono-code text-[10.5px] text-[#745A20]" dir="ltr">
                  {formatNumber(metrics.cbm, 2)} CBM
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className={labelCls}>الصافي (كجم)</label>
                  <input
                    type="number"
                    dir="ltr"
                    className={`${inputCls} font-mono-code`}
                    value={data.vehicle.netWeightKg}
                    onChange={(e) => setNested('vehicle', 'netWeightKg', Number(e.target.value) || 0)}
                  />
                </div>
                <div>
                  <label className={labelCls}>التثبيت (كجم)</label>
                  <input
                    type="number"
                    dir="ltr"
                    className={`${inputCls} font-mono-code`}
                    value={data.vehicle.lashingWeightKg}
                    onChange={(e) => setNested('vehicle', 'lashingWeightKg', Number(e.target.value) || 0)}
                  />
                </div>
                <div>
                  <label className={labelCls}>HS Code</label>
                  <input
                    dir="ltr"
                    className={`${inputCls} font-mono-code`}
                    value={data.vehicle.hsCode}
                    onChange={(e) => setNested('vehicle', 'hsCode', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>الطول (م)</label>
                  <input
                    type="number"
                    step="0.01"
                    dir="ltr"
                    className={`${inputCls} font-mono-code`}
                    value={data.vehicle.lengthM}
                    onChange={(e) => setNested('vehicle', 'lengthM', Number(e.target.value) || 0)}
                  />
                </div>
                <div>
                  <label className={labelCls}>العرض (م)</label>
                  <input
                    type="number"
                    step="0.01"
                    dir="ltr"
                    className={`${inputCls} font-mono-code`}
                    value={data.vehicle.widthM}
                    onChange={(e) => setNested('vehicle', 'widthM', Number(e.target.value) || 0)}
                  />
                </div>
                <div>
                  <label className={labelCls}>الارتفاع (م)</label>
                  <input
                    type="number"
                    step="0.01"
                    dir="ltr"
                    className={`${inputCls} font-mono-code`}
                    value={data.vehicle.heightM}
                    onChange={(e) => setNested('vehicle', 'heightM', Number(e.target.value) || 0)}
                  />
                </div>
              </div>
            </div>

            <div>
              <div className={sectionTitleCls}>
                <span>صورة المعاينة المرفقة</span>
              </div>
              <div className="flex items-center gap-2.5">
                <img
                  src={data.vehicle.photoUrl || DEFAULT_VEHICLE_PHOTO}
                  alt="صورة السيارة"
                  className="w-20 h-12 object-cover rounded border border-[#CBD2DC]"
                />
                <div className="flex flex-wrap gap-1.5">
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handlePhotoUpload}
                  />
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#CBD2DC] bg-white text-[11px] font-semibold text-[#0F2238] hover:border-[#9A7B38] cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>رفع صورة</span>
                  </button>
                  {data.vehicle.photoUrl !== DEFAULT_VEHICLE_PHOTO && (
                    <button
                      type="button"
                      onClick={() => setNested('vehicle', 'photoUrl', DEFAULT_VEHICLE_PHOTO)}
                      className="px-2 py-1.5 rounded-md text-[11px] text-[#64748B] hover:text-[#0F2238] cursor-pointer"
                    >
                      الافتراضية
                    </button>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {/* === TAB: ROUTE & CONTAINER === */}
        {tab === 'route' && (
          <>
            <div>
              <div className={sectionTitleCls}>
                <span>ميناء الشحن (السعودية)</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 mb-2.5">
                {SAUDI_PORTS.map((p) => (
                  <button
                    key={p.code}
                    type="button"
                    onClick={() => applySaudiPort(p.code)}
                    className={`px-2 py-1.5 rounded-md border text-start transition cursor-pointer ${
                      data.routing.polCode === p.code
                        ? 'border-[#0F2238] bg-[#0F2238] text-white'
                        : 'border-[#CBD2DC] bg-white text-[#334155] hover:border-[#9A7B38]'
                    }`}
                  >
                    <div className="text-[11px] font-semibold leading-tight truncate">{p.ar}</div>
                    <div className="font-mono-code text-[9.5px] opacity-75" dir="ltr">{p.code}</div>
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={labelCls}>مكان الاستلام</label>
                  <input
                    className={inputCls}
                    value={data.routing.placeOfReceiptAr}
                    onChange={(e) => setNested('routing', 'placeOfReceiptAr', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>ميناء العبور (اختياري)</label>
                  <input
                    className={inputCls}
                    value={data.routing.transshipmentAr}
                    onChange={(e) => setNested('routing', 'transshipmentAr', e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div>
              <div className={sectionTitleCls}>
                <span>ميناء التفريغ (سيدني، أستراليا)</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 mb-2.5">
                {SYDNEY_PORTS.map((p) => (
                  <button
                    key={p.code}
                    type="button"
                    onClick={() => applySydneyPort(p.code)}
                    className={`px-2 py-1.5 rounded-md border text-start transition cursor-pointer ${
                      data.routing.podCode === p.code
                        ? 'border-[#0F2238] bg-[#0F2238] text-white'
                        : 'border-[#CBD2DC] bg-white text-[#334155] hover:border-[#9A7B38]'
                    }`}
                  >
                    <div className="text-[11px] font-semibold leading-tight truncate">{p.ar}</div>
                    <div className="text-[9.5px] opacity-75">{p.code} • {p.note}</div>
                  </button>
                ))}
              </div>
              <div>
                <label className={labelCls}>شروط التسليم (Incoterms)</label>
                <select
                  className={inputCls}
                  value={data.routing.incoterms}
                  onChange={(e) => setNested('routing', 'incoterms', e.target.value)}
                >
                  <option value="CIF Sydney (Incoterms® 2020)">CIF Sydney — شامل الشحن والتأمين</option>
                  <option value="CFR Sydney (Incoterms® 2020)">CFR Sydney — شامل الشحن فقط</option>
                  <option value="FOB Jeddah (Incoterms® 2020)">FOB Jeddah — التسليم على متن السفينة</option>
                  <option value="DDP Sydney (Incoterms® 2020)">DDP Sydney — واصل خالص الرسوم</option>
                </select>
              </div>
            </div>

            <div>
              <div className={sectionTitleCls}>
                <span>السفينة والرحلة</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="col-span-2">
                  <label className={labelCls}>اسم السفينة</label>
                  <input
                    dir="ltr"
                    className={`${inputCls} font-mono-code`}
                    value={data.routing.vesselName}
                    onChange={(e) => setNested('routing', 'vesselName', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>رقم الرحلة</label>
                  <input
                    dir="ltr"
                    className={`${inputCls} font-mono-code`}
                    value={data.routing.voyageNo}
                    onChange={(e) => setNested('routing', 'voyageNo', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>رقم IMO</label>
                  <input
                    dir="ltr"
                    className={`${inputCls} font-mono-code`}
                    value={data.routing.imoNo}
                    onChange={(e) => setNested('routing', 'imoNo', e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div>
              <div className={sectionTitleCls}>
                <span>الحاوية والأختام الأمنية</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="col-span-2">
                  <label className={labelCls}>نوع الحاوية / طريقة التحميل</label>
                  <select
                    className={inputCls}
                    value={data.container.containerType}
                    onChange={(e) => setNested('container', 'containerType', e.target.value)}
                  >
                    <option value="1 × 40' HC (مغلقة مخصصة)">1 × 40&apos; HC — حاوية 40 قدم مرتفعة مخصصة</option>
                    <option value="1 × 20' GP (مغلقة مخصصة)">1 × 20&apos; GP — حاوية 20 قدم مخصصة</option>
                    <option value="Ro-Ro (شحن دحرجة مغطى)">Ro-Ro — سفينة سيارات (أسفل السطح)</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>رقم الحاوية</label>
                  <input
                    dir="ltr"
                    className={`${inputCls} font-mono-code`}
                    value={data.container.containerNo}
                    onChange={(e) => setNested('container', 'containerNo', e.target.value.toUpperCase())}
                  />
                </div>
                <div>
                  <label className={labelCls}>وزن الحاوية فارغة (كجم)</label>
                  <input
                    type="number"
                    dir="ltr"
                    className={`${inputCls} font-mono-code`}
                    value={data.container.tareWeightKg}
                    onChange={(e) => setNested('container', 'tareWeightKg', Number(e.target.value) || 0)}
                  />
                </div>
                <div>
                  <label className={labelCls}>الختم الأمني (الناقل)</label>
                  <input
                    dir="ltr"
                    className={`${inputCls} font-mono-code`}
                    value={data.container.sealNo}
                    onChange={(e) => setNested('container', 'sealNo', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>الختم الجمركي</label>
                  <input
                    dir="ltr"
                    className={`${inputCls} font-mono-code`}
                    value={data.container.customsSealNo}
                    onChange={(e) => setNested('container', 'customsSealNo', e.target.value)}
                  />
                </div>
              </div>
            </div>
          </>
        )}

        {/* === TAB: PARTIES === */}
        {tab === 'parties' && (
          <>
            {(
              [
                { key: 'shipper', title: '1. الشاحن / المُصدِّر (السعودية)' },
                { key: 'consignee', title: '2. المُرسَل إليه / المستلم (سيدني)' },
                { key: 'notifyParty', title: '3. جهة الإخطار عند الوصول' },
              ] as const
            ).map(({ key, title }) => {
              const p = data[key];
              return (
                <div key={key}>
                  <div className={sectionTitleCls}>
                    <span>{title}</span>
                  </div>
                  <div className="space-y-2">
                    <div>
                      <label className={labelCls}>الاسم (عربي)</label>
                      <input
                        className={inputCls}
                        value={p.nameAr}
                        onChange={(e) => setNested(key, 'nameAr', e.target.value)}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>الاسم (إنجليزي)</label>
                      <input
                        dir="ltr"
                        className={inputCls}
                        value={p.nameEn}
                        onChange={(e) => setNested(key, 'nameEn', e.target.value)}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>العنوان</label>
                      <input
                        className={inputCls}
                        value={p.address}
                        onChange={(e) => setNested(key, 'address', e.target.value)}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className={labelCls}>الهاتف</label>
                        <input
                          dir="ltr"
                          className={`${inputCls} font-mono-code`}
                          value={p.phone}
                          onChange={(e) => setNested(key, 'phone', e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>البريد الإلكتروني</label>
                        <input
                          dir="ltr"
                          className={inputCls}
                          value={p.email}
                          onChange={(e) => setNested(key, 'email', e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            <div>
              <div className={sectionTitleCls}>
                <span>الموقّع المفوّض</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={labelCls}>الاسم (عربي)</label>
                  <input
                    className={inputCls}
                    value={data.signatory.nameAr}
                    onChange={(e) => setNested('signatory', 'nameAr', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>الاسم (إنجليزي)</label>
                  <input
                    dir="ltr"
                    className={inputCls}
                    value={data.signatory.nameEn}
                    onChange={(e) => setNested('signatory', 'nameEn', e.target.value)}
                  />
                </div>
              </div>
            </div>
          </>
        )}

        {/* === TAB: CHARGES === */}
        {tab === 'charges' && (
          <>
            <div>
              <div className={sectionTitleCls}>
                <span>عملة الفوترة (مع تحويل تلقائي)</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(Object.keys(CURRENCY_META) as CurrencyCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleCurrencySwitch(code, true)}
                    className={`py-1.5 px-2 rounded-md border text-[11.5px] font-bold font-mono-code transition cursor-pointer ${
                      data.currency === code
                        ? 'bg-[#0F2238] text-[#F2E1A9] border-[#0F2238]'
                        : 'bg-white text-[#334155] border-[#CBD2DC] hover:border-[#9A7B38]'
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-[#64748B] mt-1">
                أسعار صرف استرشادية تقريبية (1 USD = 3.75 SAR ≈ 1.54 AUD).
              </p>
            </div>

            <div>
              <div className={sectionTitleCls}>
                <span>بنود أجور الشحن ({data.charges.length}/7)</span>
                {data.charges.length < 7 && (
                  <button
                    type="button"
                    onClick={addCharge}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#745A20] hover:text-[#0F2238] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>إضافة بند</span>
                  </button>
                )}
              </div>

              <div className="space-y-2.5">
                {data.charges.map((item) => (
                  <div key={item.id} className="p-2.5 rounded-md bg-white border border-[#DDD8CE] space-y-2">
                    <div className="flex items-center gap-1.5">
                      <input
                        className={`${inputCls} text-[11.5px]`}
                        value={item.labelAr}
                        onChange={(e) => updateCharge(item.id, { labelAr: e.target.value })}
                        placeholder="وصف البند بالعربية"
                      />
                      <button
                        type="button"
                        onClick={() => removeCharge(item.id)}
                        aria-label="حذف البند"
                        className="p-1.5 text-[#94A3B8] hover:text-[#9E2F28] rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-12 gap-1.5">
                      <input
                        type="number"
                        dir="ltr"
                        min={0}
                        step="10"
                        className={`${inputCls} col-span-5 font-mono-code text-[11.5px]`}
                        value={item.amount}
                        onChange={(e) => updateCharge(item.id, { amount: Number(e.target.value) || 0 })}
                      />
                      <select
                        className={`${inputCls} col-span-7 text-[11px]`}
                        value={item.term}
                        onChange={(e) =>
                          updateCharge(item.id, { term: e.target.value as 'PREPAID' | 'COLLECT' })
                        }
                      >
                        <option value="PREPAID">مدفوع مسبقاً (Prepaid)</option>
                        <option value="COLLECT">عند الوصول (Collect)</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-md bg-[#F6F1E3] border border-[#C4A04E]/70 space-y-1 text-[12px]">
              <div className="flex justify-between text-[#526071]">
                <span>مدفوع مسبقاً</span>
                <span className="font-mono-code" dir="ltr">{formatMoney(metrics.prepaidTotal, data.currency, true)}</span>
              </div>
              <div className="flex justify-between text-[#526071]">
                <span>عند الوصول</span>
                <span className="font-mono-code" dir="ltr">{formatMoney(metrics.collectTotal, data.currency, true)}</span>
              </div>
              <div className="flex justify-between font-bold text-[#0F2238] pt-1 border-t border-[#C4A04E]/50 text-[13.5px]">
                <span>الإجمالي الكلي</span>
                <span className="font-mono-code" dir="ltr">{formatMoney(metrics.grandTotal, data.currency, true)}</span>
              </div>
            </div>
          </>
        )}

        {/* === TAB: FONTS === */}
        {tab === 'fonts' && (
          <FontControlsTab
            fontScales={data.fontScales}
            includePage2={data.options.includePage2}
            autoExpandPages={data.options.autoExpandPages}
            onToggleAutoExpand={() => toggleOption('autoExpandPages')}
            fontMode={fontMode}
            onToggleFontMode={onToggleFontMode}
            selectedSection={selectedFontSection}
            onFocusSection={onFocusFontSection}
            onHoverSection={onHoverFontSection}
            onSetSectionScale={onSetSectionScale}
            onSetManyScales={onSetManyScales}
            onShiftManyScales={onShiftManyScales}
            onSetAllScales={onSetAllScales}
            onResetAllFonts={onResetAllFonts}
            pageOverflow={pageOverflow}
          />
        )}
      </div>
    </aside>
  );
};
