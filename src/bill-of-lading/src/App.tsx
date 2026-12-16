  const langBadge =
    data.languageMode === 'bilingual'
      ? 'عربي / EN'
      : data.languageMode === 'ar'
      ? 'عربي'
      : 'EN';

  const showP1OnScreen = viewMode === 'all' || viewMode === 'p1' || !data.options.includePage2;
  const showP2OnScreen = data.options.includePage2 && (viewMode === 'all' || viewMode === 'p2');

  const adjustZoom = (delta: number) => {
    const next = Math.min(1.4, Math.max(0.4, Math.round((scale + delta) * 20) / 20));
    setManualZoom(next);
  };

  const fontContextValue = useMemo(
    () => ({
      fontScales: data.fontScales,
      fontMode,
      selectedSection: selectedFontSection,
      hoveredSection: hoveredFontSection,
      onSelectSection: (id: FontSectionId) => setSelectedFontSection(id),
    }),
    [data.fontScales, fontMode, selectedFontSection, hoveredFontSection]
  );

  const isFontsActive = fontMode || (drawerOpen && drawerTab === 'fonts');

  return (
    <div dir="rtl" className="min-h-screen flex flex-col bg-[#E6E3DC]">
      {/* Top Toolbar (screen only) */}
      <header className="no-print sticky top-0 z-30 h-14 bg-[#F9F8F4]/95 backdrop-blur-md border-b border-[#CFCAC0] px-3 sm:px-5 flex items-center justify-between gap-2">
        {/* Brand / Document Identity */}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <CarrierEmblem className="w-8 h-8 shrink-0" />
          <div className="min-w-0 leading-tight">
            <div className="text-[13px] sm:text-[14.5px] font-bold text-[#0F2238] truncate">
              <span className="sm:hidden">بوليصة الشحن</span>
              <span className="hidden sm:inline">بوليصة شحن سيارة دولية</span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-[#526071] truncate">
              <span>{data.vehicle.makeAr} {data.vehicle.modelAr.split('(')[0].trim()}</span>
              <span className="inline-block w-2 h-2 rounded-full border border-[#0F2238]/25 shrink-0" style={{ backgroundColor: data.vehicle.colorHex }} />
              <span className="truncate">{data.vehicle.colorAr}</span>
              <span className="text-[#9A7B38]">•</span>
              <span className="font-mono-code text-[10.5px] shrink-0" dir="ltr">
                {data.routing.polCode} → {data.routing.podCode}
              </span>
            </div>
          </div>
        </div>

        {/* Center Page Switcher */}
        {data.options.includePage2 && (
          <div className="hidden lg:inline-flex items-center rounded-md bg-[#EAE6DC] p-0.5 border border-[#D4CFC4] shrink-0">
            {(
              [
                { id: 'all', label: 'الصفحتان' },
                { id: 'p1', label: '1. البوليصة' },
                { id: 'p2', label: '2. الفحص والشروط' },
              ] as { id: ViewMode; label: string }[]
            ).map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setViewMode(v.id)}
                className={`px-2.5 py-1 rounded-[5px] text-[11.5px] font-semibold transition cursor-pointer ${
                  viewMode === v.id
                    ? 'bg-white text-[#0F2238] shadow-xs'
                    : 'text-[#526071] hover:text-[#0F2238]'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={cycleLanguage}
            title="تبديل لغة الوثيقة"
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#CBC5B9] bg-white text-[12px] font-semibold text-[#334155] hover:border-[#0F2238] hover:text-[#0F2238] transition cursor-pointer"
          >
            <Languages className="w-3.5 h-3.5 text-[#745A20]" />
            <span>{langBadge}</span>
          </button>

          <button
            type="button"
            aria-label="حجم الخطوط"
            aria-pressed={isFontsActive}
            title="التحكم بحجم الخط لكل فقرة على حدة"
            onClick={handleToolbarFontClick}
            className={`relative inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md border text-[12px] font-semibold transition cursor-pointer ${
              isFontsActive
                ? 'border-[#9A7B38] bg-[#F6F1E3] text-[#0F2238] ring-1 ring-[#9A7B38]/40'
                : 'border-[#CBC5B9] bg-white text-[#0F2238] hover:border-[#0F2238]'
            }`}
          >
            <ALargeSmall className="w-4 h-4 text-[#745A20]" />
            <span className="hidden sm:inline">
              <span className="hidden xl:inline">حجم </span>الخطوط
            </span>
            {modifiedFontsCount > 0 && (
              <span
                className="font-mono-code text-[9.5px] font-bold leading-none px-1 py-0.5 rounded-full bg-[#0F2238] text-[#F2E1A9]"
                dir="ltr"
              >
                {modifiedFontsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            aria-label="تعديل البيانات"
            onClick={handleToolbarEditClick}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md border text-[12px] font-semibold transition cursor-pointer ${
              drawerOpen && drawerTab !== 'fonts'
                ? 'border-[#9A7B38] bg-[#F6F1E3] text-[#0F2238]'
                : 'border-[#CBC5B9] bg-white text-[#0F2238] hover:border-[#0F2238]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">تعديل</span>
            <span className="hidden xl:inline">البيانات</span>
          </button>

          <button
            type="button"
            aria-label="كود HTML"
            onClick={() => setCodeOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md border border-[#CBC5B9] bg-white text-[12px] font-semibold text-[#0F2238] hover:border-[#0F2238] transition cursor-pointer"
          >
            <Code2 className="w-3.5 h-3.5 text-[#745A20]" />
            <span className="hidden md:inline">كود HTML</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-md bg-[#0F2238] text-white text-[12px] font-semibold hover:bg-[#193556] transition shadow-xs cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-[#E6CC84]" />
            <span className="sm:hidden">طباعة</span>
            <span className="hidden sm:inline">طباعة / PDF</span>
          </button>
        </div>
      </header>

      {/* Mobile backdrop when drawer is open */}
      {drawerOpen && (
        <div
          className="no-print fixed inset-0 z-30 bg-[#0F2238]/35 lg:hidden"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Workspace */}
      <div className="flex-1 flex min-w-0">
        <EditorDrawer
          open={drawerOpen}
          onClose={() => {
            setDrawerOpen(false);
            setHoveredFontSection(null);
          }}
          activeTab={drawerTab}
          onTabChange={handleDrawerTabChange}
          data={data}
          onChange={setData}
          onReset={handleReset}
          fontMode={fontMode}
          onToggleFontMode={() =>
            setFontMode((prev) => {
              if (prev) setSelectedFontSection(null);
              return !prev;
            })
          }
          selectedFontSection={selectedFontSection}
          onFocusFontSection={handleFocusFontSection}
          onHoverFontSection={setHoveredFontSection}
          onSetSectionScale={handleSetSectionScale}
          onSetManyScales={handleSetManyScales}
          onShiftManyScales={handleShiftManyScales}
          onSetAllScales={handleSetAllScales}
          onResetAllFonts={handleResetAllFonts}
          pageOverflow={{ p1: sheetMetrics.p1Overflow, p2: sheetMetrics.p2Overflow }}
        />

        <main
          ref={deskRef}
          className={`desk-surface flex-1 min-w-0 overflow-x-auto px-3 sm:px-7 pt-5 sm:pt-7 ${
            fontMode ? 'pb-28 sm:pb-24' : 'pb-5 sm:pb-7'
          }`}
        >
          {/* Mobile/Tablet quick page switcher */}
          {data.options.includePage2 && (
            <div className="no-print flex lg:hidden items-center justify-center mb-4">
              <div className="inline-flex items-center rounded-md bg-[#F9F8F4] p-0.5 border border-[#CFCAC0]">
                {(
                  [
                    { id: 'all', label: 'الصفحتان' },
                    { id: 'p1', label: 'البوليصة' },
                    { id: 'p2', label: 'الفحص والشروط' },
                  ] as { id: ViewMode; label: string }[]
                ).map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setViewMode(v.id)}
                    className={`px-3 py-1 rounded-[5px] text-[11.5px] font-semibold transition cursor-pointer ${
                      viewMode === v.id
                        ? 'bg-[#0F2238] text-white'
                        : 'text-[#526071]'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <FontScaleProvider value={fontContextValue}>
            <div
              className="print-stack flex flex-col items-center gap-7 mx-auto"
              style={{ minWidth: scaledW }}
            >
              {/* PAGE 1 */}
              <div
                className={`print-page-wrap ${showP1OnScreen ? 'flex flex-col items-center' : 'hidden print-only-show'}`}
              >
                <div
                  className="no-print flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#526071] mb-1.5 px-0.5"
                  style={{ width: scaledW }}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="font-medium truncate">
                      الصفحة 1 — بوليصة الشحن البحري (A4)
                    </span>
                    {sheetMetrics.p1Overflow > 2 && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-[1px] rounded bg-[#FDF5E6] border border-[#B47412]/45 text-[#875408] text-[10px] font-semibold shrink-0">
                        <AlertTriangle className="w-3 h-3" />
                        <span>
                          {data.options.autoExpandPages ? 'مُمَدَّدة' : 'تجاوزت A4'}{' '}
                          <span className="font-mono-code" dir="ltr">(+{sheetMetrics.p1Overflow}px)</span>
                        </span>
                      </span>
                    )}
                  </span>
                  <span className="font-mono-code text-[10.5px] shrink-0" dir="ltr">
                    {data.blNumber}
                  </span>
                </div>
                <div
                  className={`sheet-scale-box ${p1Expanded ? 'is-expanded' : ''}`}
                  style={{ width: scaledW, height: p1ScaledH }}
                >
                  <div
                    ref={p1WrapRef}
                    className={`sheet-scale-inner ${p1Expanded ? 'is-expanded' : ''}`}
                    style={{
                      width: SHEET_W,
                      height: sheetMetrics.p1Height,
                      transform: `scale(${scale})`,
                      transformOrigin: 'top right',
                    }}
                  />
                </div>
              </div>

              {/* PAGE 2 */}
              {data.options.includePage2 && (
                <div
                  className={`print-page-wrap ${showP2OnScreen ? 'flex flex-col items-center' : 'hidden print-only-show'}`}
                >
                  <div
                    className="no-print flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#526071] mb-1.5 px-0.5"
                    style={{ width: scaledW }}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="font-medium truncate">
                        الصفحة 2 — محضر فحص المركبة والشروط (A4)
                      </span>
                      {sheetMetrics.p2Overflow > 2 && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-[1px] rounded bg-[#FDF5E6] border border-[#B47412]/45 text-[#875408] text-[10px] font-semibold shrink-0">
                          <AlertTriangle className="w-3 h-3" />
                          <span>
                            {data.options.autoExpandPages ? 'مُمَدَّدة' : 'تجاوزت A4'}{' '}
                            <span className="font-mono-code" dir="ltr">(+{sheetMetrics.p2Overflow}px)</span>
                          </span>
                        </span>
                      )}
                    </span>
                    <span className="font-mono-code text-[10.5px] shrink-0 whitespace-nowrap" dir="ltr">
                      {data.inspection.reportNo}
                    </span>
                  </div>
                  <div
                    className={`sheet-scale-box ${p2Expanded ? 'is-expanded' : ''}`}
                    style={{ width: scaledW, height: p2ScaledH }}
                  >
                    <div
                      ref={p2WrapRef}
                      className={`sheet-scale-inner ${p2Expanded ? 'is-expanded' : ''}`}
                      style={{
                        width: SHEET_W,
                        height: sheetMetrics.p2Height,
                        transform: `scale(${scale})`,
                        transformOrigin: 'top right',
                      }}
                    >
                      <BolPageTwo
                        data={data}
                        onCycleZone={handleCycleZone}
                        onToggleChecklist={handleToggleChecklist}
                        isExpanded={p2Expanded}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </FontScaleProvider>
        </main>
      </div>

      {/* Floating contextual per-paragraph font-size bar (screen only) */}
      <FloatingFontBar
        visible={fontMode}
        drawerOpen={drawerOpen}
        drawerOnFonts={drawerOpen && drawerTab === 'fonts'}
        selectedSection={selectedFontSection}
        fontScales={data.fontScales}
        onChangeScale={handleSetSectionScale}
        onShiftAll={(delta) => handleShiftManyScales('all', delta)}
        onOpenFontsList={() => {
          setDrawerTab('fonts');
          setDrawerOpen(true);
        }}
        onDone={handleExitFontMode}
      />

      {/* Discreet Zoom Pill (screen only) */}
      <div
        dir="ltr"
        className={`no-print fixed left-4 z-20 inline-flex items-center gap-0.5 rounded-full bg-[#F9F8F4]/95 backdrop-blur-md border border-[#C8C2B6] shadow-md px-1.5 py-1 text-[#0F2238] transition-all ${
          fontMode ? 'bottom-[108px] sm:bottom-4' : 'bottom-4'
        }`}
        aria-label="التحكم بالتكبير"
      >
        <button
          type="button"
          onClick={() => adjustZoom(-0.1)}
          aria-label="تصغير"
          className="p-1 rounded-full hover:bg-[#EAE6DC] transition cursor-pointer"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setManualZoom(manualZoom === null ? 1 : null)}
          title="ملاءمة العرض / 100%"
          className="font-mono-code text-[11px] font-semibold px-1.5 py-0.5 rounded hover:bg-[#EAE6DC] transition cursor-pointer min-w-[44px] text-center"
        >
          {Math.round(scale * 100)}%
        </button>
        <button
          type="button"
          onClick={() => adjustZoom(0.1)}
          aria-label="تكبير"
          className="p-1 rounded-full hover:bg-[#EAE6DC] transition cursor-pointer"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        {manualZoom !== null && (
          <button
            type="button"
            onClick={() => setManualZoom(null)}
            aria-label="ملاءمة تلقائية"
            title="ملاءمة تلقائية"
            className="p-1 rounded-full hover:bg-[#EAE6DC] text-[#745A20] transition cursor-pointer"
          >
            <Maximize2 className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* Standalone HTML Code Modal */}
      <CodeExportModal open={codeOpen} onClose={() => setCodeOpen(false)} data={data} />
    </div>
  );
}

export default App;
