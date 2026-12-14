import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  PenTool,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  canvasToBlob,
  copyPngBlobToClipboard,
  loadHtmlImage,
  triggerBlobDownload,
} from '../lib/imageTools.ts';
import {
  ASPECT_DIMENSIONS,
  FontScriptGroup,
  TEMPLATE_CATEGORY_LABELS,
  TEXT_FOIL_PRESETS,
  TEXT_STUDIO_FONTS,
  TemplateCategory,
  TextBadgeShape,
  TextCanvasAspect,
  TextFoilConfig,
  TextFoilPreset,
  TextFoilStyleId,
  buildEditableTextFoilSvg,
  ensureStudioFontsLoaded,
  renderTextFoilCanvas,
} from '../lib/textFoilStudio.ts';
import { vectorizeHtmlImage } from '../lib/vectorizer.ts';

type PreviewBg = 'checkerboard' | 'dark' | 'emerald' | 'light';

interface TextFoilStudioProps {
  initialTemplateId?: string;
}

const STYLE_OPTIONS: Array<{ id: TextFoilStyleId; label: string; swatch: string }> = [
  {
    id: 'gold-foil',
    label: '24K Gold Foil',
    swatch: 'linear-gradient(135deg,#FEF08A,#D97706,#78350F)',
  },
  {
    id: 'rose-gold',
    label: 'Rose Gold',
    swatch: 'linear-gradient(135deg,#FFE4E6,#FB7185,#881337)',
  },
  {
    id: 'silver-chrome',
    label: 'Silver Chrome',
    swatch: 'linear-gradient(135deg,#FFFFFF,#94A3B8,#1E293B)',
  },
  {
    id: '3d-bevel',
    label: '3D Bevel',
    swatch: 'linear-gradient(135deg,#93C5FD,#2563EB,#1E3A8A)',
  },
  {
    id: 'neon-glow',
    label: 'Neon Glow',
    swatch: 'linear-gradient(135deg,#E0F2FE,#06B6D4,#083344)',
  },
  {
    id: 'islamic-ribbon',
    label: 'Islamic Gold',
    swatch: 'linear-gradient(135deg,#FDE047,#059669,#064E3B)',
  },
];

const BADGE_OPTIONS: Array<{ id: TextBadgeShape; label: string }> = [
  { id: 'none', label: 'Text Only' },
  { id: 'ribbon', label: 'Ribbon' },
  { id: 'arch', label: 'Islamic Arch' },
  { id: 'badge', label: 'Crest Seal' },
  { id: 'stamp', label: 'Circle Stamp' },
  { id: 'royal-frame', label: 'Royal Frame' },
  { id: 'flourish', label: 'Flourish' },
];

const ACCENT_PRESETS = [
  { hex: '#991B1B', name: 'Royal Maroon' },
  { hex: '#065F46', name: 'Islamic Emerald' },
  { hex: '#2563EB', name: 'Cobalt Blue' },
  { hex: '#1E293B', name: 'Deep Navy' },
  { hex: '#D97706', name: 'Saffron Gold' },
  { hex: '#06B6D4', name: 'Neon Cyan' },
  { hex: '#DB2777', name: 'Magenta' },
];

const FONT_TABS: Array<{ id: 'ALL' | FontScriptGroup; label: string }> = [
  { id: 'ALL', label: 'All (20)' },
  { id: 'EN', label: 'English (8)' },
  { id: 'HI', label: 'Hindi (6)' },
  { id: 'UR', label: 'Urdu / AR (6)' },
];

export const TextFoilStudio: React.FC<TextFoilStudioProps> = ({ initialTemplateId }) => {
  const initialPreset = useMemo(
    () =>
      TEXT_FOIL_PRESETS.find((p) => p.id === initialTemplateId) || TEXT_FOIL_PRESETS[0],
    [initialTemplateId]
  );

  const [config, setConfig] = useState<TextFoilConfig>(initialPreset.config);
  const [activePresetId, setActivePresetId] = useState<string>(initialPreset.id);
  const [fontTab, setFontTab] = useState<'ALL' | FontScriptGroup>('ALL');
  const [templateFilter, setTemplateFilter] = useState<'all' | TemplateCategory>('all');
  const [previewBg, setPreviewBg] = useState<PreviewBg>('checkerboard');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [fontsReady, setFontsReady] = useState(false);

  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [copiedPng, setCopiedPng] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const stageTopRef = useRef<HTMLDivElement>(null);
  const presetStripRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialTemplateId) {
      const found = TEXT_FOIL_PRESETS.find((p) => p.id === initialTemplateId);
      if (found) {
        setConfig(found.config);
        setActivePresetId(found.id);
      }
    }
  }, [initialTemplateId]);

  const activeDims = ASPECT_DIMENSIONS[config.aspect || 'wide'];

  useEffect(() => {
    let active = true;
    void ensureStudioFontsLoaded(config.fontId).then(() => {
      if (active) setFontsReady(true);
    });
    return () => {
      active = false;
    };
  }, [config.fontId]);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        await ensureStudioFontsLoaded(config.fontId);
        if (cancelled) return;
        const canvas = renderTextFoilCanvas(config, activeDims.previewW, activeDims.previewH);
        const blob = await canvasToBlob(canvas, 'image/png');
        if (!blob || cancelled) return;
        const nextUrl = URL.createObjectURL(blob);
        setPreviewUrl((prev) => {
          if (prev.startsWith('blob:')) URL.revokeObjectURL(prev);
          return nextUrl;
        });
      } catch {
        // Keep previous preview safely
      }
    }, 35);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [config, fontsReady, activeDims.previewW, activeDims.previewH]);

  useEffect(() => {
    return () => {
      if (previewUrl.startsWith('blob:')) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const visibleFonts = useMemo(() => {
    if (fontTab === 'ALL') return TEXT_STUDIO_FONTS;
    return TEXT_STUDIO_FONTS.filter((f) => f.scriptTag === fontTab);
  }, [fontTab]);

  const filteredTemplates = useMemo(() => {
    if (templateFilter === 'all') return TEXT_FOIL_PRESETS;
    return TEXT_FOIL_PRESETS.filter((p) => p.category === templateFilter);
  }, [templateFilter]);

  const applyPreset = (preset: TextFoilPreset, scrollToStage = false) => {
    setConfig(preset.config);
    setActivePresetId(preset.id);
    setStatusMessage(null);
    if (scrollToStage && stageTopRef.current) {
      stageTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const slugBase =
    (config.headline.trim() || 'pngbin-text')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'pngbin-text-foil';

  const handleDownloadHdPng = async () => {
    setBusyAction('png');
    setStatusMessage(null);
    try {
      await ensureStudioFontsLoaded(config.fontId);
      const canvas = renderTextFoilCanvas(config, activeDims.exportW, activeDims.exportH);
      const blob = await canvasToBlob(canvas, 'image/png');
      if (!blob) throw new Error('Could not generate PNG');
      triggerBlobDownload(blob, `${slugBase}-${activeDims.exportW}x${activeDims.exportH}.png`);
      setStatusMessage(
        `Downloaded ${activeDims.exportW}×${activeDims.exportH} lossless transparent PNG.`
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleCopyPng = async () => {
    setBusyAction('copy');
    setStatusMessage(null);
    try {
      await ensureStudioFontsLoaded(config.fontId);
      const canvas = renderTextFoilCanvas(config, activeDims.previewW, activeDims.previewH);
      const blob = await canvasToBlob(canvas, 'image/png');
      if (!blob) throw new Error('Could not encode PNG');
      await copyPngBlobToClipboard(blob);
      setCopiedPng(true);
      setStatusMessage('Copied transparent PNG to clipboard.');
      setTimeout(() => setCopiedPng(false), 2200);
    } catch (err) {
      setStatusMessage(
        err instanceof Error ? err.message : 'Browser blocked clipboard copy. Use Download PNG instead.'
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleDownloadSvg = () => {
    setBusyAction('svg');
    setStatusMessage(null);
    try {
      const svg = buildEditableTextFoilSvg(config);
      const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
      triggerBlobDownload(blob, `${slugBase}-editable.svg`);
      setStatusMessage('Downloaded editable Vector SVG.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleDownloadOutlinedCurvesSvg = async () => {
    setBusyAction('curves');
    setStatusMessage(null);
    try {
      await ensureStudioFontsLoaded(config.fontId);
      const traceW = Math.round(activeDims.previewW * 1.35);
      const traceH = Math.round(activeDims.previewH * 1.35);
      const canvas = renderTextFoilCanvas(config, traceW, traceH);
      const blob = await canvasToBlob(canvas, 'image/png');
      if (!blob) throw new Error('Could not trace curves');
      const objUrl = URL.createObjectURL(blob);
      try {
        const img = await loadHtmlImage(objUrl);
        const result = vectorizeHtmlImage(img, {
          mode: 'color',
          colorCount: 8,
          smoothness: 6,
          detail: 8,
          silhouetteColor: config.accentColor,
        });
        const svgBlob = new Blob([result.svgString], { type: 'image/svg+xml;charset=utf-8' });
        triggerBlobDownload(svgBlob, `${slugBase}-curves-coreldraw.svg`);
        setStatusMessage(
          `Exported ${result.pathCount} CorelDRAW-ready outlined vector curves (zero font dependency).`
        );
      } finally {
        URL.revokeObjectURL(objUrl);
      }
    } finally {
      setBusyAction(null);
    }
  };

  const stageClass =
    previewBg === 'dark'
      ? 'bg-slate-900'
      : previewBg === 'emerald'
      ? 'bg-emerald-950'
      : previewBg === 'light'
      ? 'bg-white'
      : 'checkerboard-bg';

  return (
    <div ref={stageTopRef} className="space-y-10 scroll-mt-20">
      {/* Main Studio Workspace */}
      <div className="space-y-4">
        {/* Clean Arrow-Controlled Quick Templates Bar */}
        <div className="bg-slate-50/80 border border-slate-200 rounded-2xl px-3 py-2 flex items-center gap-2">
          <div className="text-xs font-semibold text-slate-800 hidden sm:flex items-center gap-1.5 whitespace-nowrap shrink-0 pl-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            Presets:
          </div>

          <button
            type="button"
            onClick={() => presetStripRef.current?.scrollBy({ left: -240, behavior: 'smooth' })}
            aria-label="Scroll presets left"
            className="hidden sm:inline-flex items-center justify-center w-7 h-7 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100 shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          <div
            ref={presetStripRef}
            className="flex items-center gap-2 overflow-x-auto no-scrollbar flex-1 py-0.5"
          >
            {TEXT_FOIL_PRESETS.slice(0, 10).map((preset) => {
              const active = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white border-slate-900 font-semibold shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full shrink-0 border border-black/10"
                    style={{ background: preset.swatch }}
                  />
                  <span>{preset.label}</span>
                  <span className={active ? 'text-slate-300 text-[11px]' : 'text-slate-400 text-[11px]'}>
                    {preset.language}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => presetStripRef.current?.scrollBy({ left: 240, behavior: 'smooth' })}
            aria-label="Scroll presets right"
            className="hidden sm:inline-flex items-center justify-center w-7 h-7 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100 shrink-0 cursor-pointer"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => applyPreset(TEXT_FOIL_PRESETS[0])}
            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-500 hover:text-slate-900 shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>

        {/* 2-Column Studio Grid (side-by-side from md/900px upward) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-6 items-start">
          {/* Left: Sticky Live Transparent Stage & Export Controls */}
          <div className="md:col-span-7 md:sticky md:top-20 space-y-3">
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
              <div className="px-4 py-2.5 bg-slate-50/80 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <span className="font-semibold text-slate-900">Live Alpha Studio</span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="font-mono tabular-nums text-[11px]">
                    {activeDims.exportW} × {activeDims.exportH} px
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <div className="flex items-center gap-0.5 p-0.5 bg-slate-200/70 rounded-lg">
                    {(['wide', 'square', 'banner'] as TextCanvasAspect[]).map((asp) => (
                      <button
                        key={asp}
                        type="button"
                        onClick={() => setConfig((prev) => ({ ...prev, aspect: asp }))}
                        className={`px-2 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          (config.aspect || 'wide') === asp
                            ? 'bg-white text-slate-900 shadow-xs font-semibold'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {ASPECT_DIMENSIONS[asp].label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-0.5 p-0.5 bg-slate-200/70 rounded-lg">
                    {(
                      [
                        { id: 'checkerboard', label: 'Grid' },
                        { id: 'dark', label: 'Dark' },
                        { id: 'emerald', label: 'Emerald' },
                        { id: 'light', label: 'Light' },
                      ] as Array<{ id: PreviewBg; label: string }>
                    ).map((bg) => (
                      <button
                        key={bg.id}
                        type="button"
                        onClick={() => setPreviewBg(bg.id)}
                        className={`px-2 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          previewBg === bg.id
                            ? 'bg-white text-slate-900 shadow-xs font-semibold'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {bg.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className={`h-[260px] sm:h-[320px] ${stageClass} flex items-center justify-center p-4 sm:p-5 overflow-hidden transition-colors`}>
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt={config.headline || 'Text & Gold-Foil Preview'}
                    className="max-h-full max-w-full w-auto h-auto object-contain select-none drop-shadow-xs"
                  />
                ) : (
                  <div className="text-xs text-slate-500">Rendering typography studio...</div>
                )}
              </div>

              {/* Export Action Bar */}
              <div className="p-3.5 sm:p-4 bg-slate-50 border-t border-slate-200 space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={() => void handleDownloadHdPng()}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-4 h-4" />
                    {busyAction === 'png' ? 'Rendering HD PNG...' : 'Download Transparent PNG'}
                  </button>

                  <button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={() => void handleDownloadOutlinedCurvesSvg()}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-xs disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <PenTool className="w-4 h-4 text-amber-400" />
                    {busyAction === 'curves' ? 'Tracing Curves...' : 'Download CorelDRAW Curves SVG'}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={() => void handleCopyPng()}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {copiedPng ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        Copied PNG!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-blue-600" />
                        Copy Transparent PNG
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={handleDownloadSvg}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <PenTool className="w-3.5 h-3.5 text-blue-600" />
                    Download Editable SVG
                  </button>
                </div>

                {statusMessage && (
                  <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span>{statusMessage}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right: Typography, Fonts & Effect Controls */}
          <div className="md:col-span-5 bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="space-y-2.5">
              <div>
                <label htmlFor="foil-kicker" className="block text-xs font-semibold text-slate-700 mb-1">
                  Top Eyebrow / Mantra Line (optional)
                </label>
                <input
                  id="foil-kicker"
                  type="text"
                  maxLength={60}
                  value={config.kicker}
                  onChange={(e) => setConfig((prev) => ({ ...prev, kicker: e.target.value }))}
                  placeholder="e.g., || श्री गणेशाय नमः || · BISMILLAH"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="foil-headline" className="text-xs font-semibold text-slate-700">
                    Main Text (English, Hindi, Urdu/Arabic)
                  </label>
                  <span className="text-[11px] text-slate-400">Up to 3 lines</span>
                </div>
                <textarea
                  id="foil-headline"
                  rows={2}
                  maxLength={80}
                  value={config.headline}
                  onChange={(e) => setConfig((prev) => ({ ...prev, headline: e.target.value }))}
                  placeholder="Type Hindi, Urdu, Arabic, or English text..."
                  className="w-full px-3 py-2 text-sm font-medium border border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 resize-none"
                />
              </div>

              <div>
                <label htmlFor="foil-subtitle" className="block text-xs font-semibold text-slate-700 mb-1">
                  Ribbon / Subtitle Text (optional)
                </label>
                <input
                  id="foil-subtitle"
                  type="text"
                  maxLength={70}
                  value={config.subtitle}
                  onChange={(e) => setConfig((prev) => ({ ...prev, subtitle: e.target.value }))}
                  placeholder="e.g., EID MUBARAK · सप्रेम निमंत्रण · FLAT 50% OFF"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            {/* Visual Multilingual Font Picker */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700">
                  Typography Font (20 Fonts)
                </span>
              </div>

              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                {FONT_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFontTab(tab.id)}
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      fontTab === tab.id
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-1.5 max-h-44 overflow-y-auto pr-0.5">
                {visibleFonts.map((f) => {
                  const selected = config.fontId === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setConfig((prev) => ({ ...prev, fontId: f.id }))}
                      className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                        selected
                          ? 'bg-blue-50 border-blue-600 ring-1 ring-blue-200'
                          : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] font-semibold text-slate-900 truncate">
                          {f.label}
                        </div>
                        <div className="text-[10px] text-slate-500">{f.scriptTag}</div>
                      </div>
                      <span
                        className="text-sm font-bold text-slate-800 shrink-0 leading-none"
                        style={{ fontFamily: f.family }}
                      >
                        {f.sample}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Finish & Foil Effect */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Finish &amp; Foil Effect
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {STYLE_OPTIONS.map((opt) => {
                  const selected = config.style === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setConfig((prev) => ({ ...prev, style: opt.id }))}
                      className={`flex items-center gap-1.5 py-2 px-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
                        selected
                          ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full shrink-0 border border-black/15"
                        style={{ background: opt.swatch }}
                      />
                      <span className="truncate">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Ornamental Frame & Stamp */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Ornamental Frame &amp; Stamp
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                {BADGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, badge: opt.id }))}
                    className={`py-1.5 px-2 text-[11px] font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                      config.badge === opt.id
                        ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Accent Color */}
            <div className="flex items-center justify-between gap-3 pt-0.5">
              <span className="text-xs font-semibold text-slate-700 shrink-0">
                Frame / Glow Color
              </span>
              <div className="flex items-center gap-1.5 flex-wrap justify-end">
                {ACCENT_PRESETS.map((swatch) => (
                  <button
                    key={swatch.hex}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, accentColor: swatch.hex }))}
                    title={swatch.name}
                    aria-label={swatch.name}
                    className={`w-6 h-6 rounded-md border cursor-pointer transition-transform ${
                      config.accentColor.toUpperCase() === swatch.hex
                        ? 'border-blue-600 ring-2 ring-blue-200 scale-105'
                        : 'border-slate-300'
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  />
                ))}
                <input
                  type="color"
                  value={config.accentColor}
                  onChange={(e) => setConfig((prev) => ({ ...prev, accentColor: e.target.value }))}
                  aria-label="Custom accent color"
                  className="w-7 h-7 rounded border border-slate-200 cursor-pointer"
                />
              </div>
            </div>

            {/* Precision Sliders */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 pt-1">
              <div>
                <div className="flex justify-between text-[11px] text-slate-600 mb-0.5">
                  <span>Text Size</span>
                  <span className="font-mono tabular-nums">{config.fontSize}%</span>
                </div>
                <input
                  type="range"
                  min={65}
                  max={135}
                  value={config.fontSize}
                  onChange={(e) => setConfig((prev) => ({ ...prev, fontSize: Number(e.target.value) }))}
                  className="w-full"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-slate-600 mb-0.5">
                  <span>Letter Spacing</span>
                  <span className="font-mono tabular-nums">{config.letterSpacing}px</span>
                </div>
                <input
                  type="range"
                  min={-2}
                  max={14}
                  value={config.letterSpacing}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, letterSpacing: Number(e.target.value) }))
                  }
                  className="w-full"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-slate-600 mb-0.5">
                  <span>3D Depth</span>
                  <span className="font-mono tabular-nums">{config.depth}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={16}
                  value={config.depth}
                  onChange={(e) => setConfig((prev) => ({ ...prev, depth: Number(e.target.value) }))}
                  className="w-full"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-slate-600 mb-0.5">
                  <span>Outline Width</span>
                  <span className="font-mono tabular-nums">{config.outlineWidth}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={10}
                  value={config.outlineWidth}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, outlineWidth: Number(e.target.value) }))
                  }
                  className="w-full"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-600 mb-0.5">
                <span>Dynamic Tilt Angle</span>
                <span className="font-mono tabular-nums">{config.tilt}°</span>
              </div>
              <input
                type="range"
                min={-8}
                max={8}
                value={config.tilt}
                onChange={(e) => setConfig((prev) => ({ ...prev, tilt: Number(e.target.value) }))}
                className="w-full"
              />
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-0.5">
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.shadowEnabled}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, shadowEnabled: e.target.checked }))
                  }
                  className="rounded border-slate-300 text-blue-600"
                />
                Drop Shadow / Glow
              </label>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.sparklesEnabled}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, sparklesEnabled: e.target.checked }))
                  }
                  className="rounded border-slate-300 text-blue-600"
                />
                Foil Sparkle Glints
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Categorized 22-Template Library */}
      <section className="pt-6 border-t border-slate-200 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Ready-Made Designer Templates
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Click any Urdu, Hindi, Arabic, or English template to customize it instantly above.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {TEMPLATE_CATEGORY_LABELS.map((cat) => {
            const active = templateFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setTemplateFilter(cat.id)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredTemplates.map((preset) => {
            const isSelected = activePresetId === preset.id;
            const fontDef =
              TEXT_STUDIO_FONTS.find((f) => f.id === preset.config.fontId) || TEXT_STUDIO_FONTS[0];
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset, true)}
                className={`group text-left bg-white border rounded-2xl overflow-hidden transition-all cursor-pointer hover:-translate-y-0.5 hover:shadow-md ${
                  isSelected
                    ? 'border-blue-600 ring-2 ring-blue-100'
                    : 'border-slate-200 hover:border-blue-300'
                }`}
              >
                <div
                  className="h-28 px-4 flex flex-col items-center justify-center text-center relative overflow-hidden"
                  style={{
                    background:
                      preset.config.style === 'neon-glow'
                        ? '#090D16'
                        : preset.config.badge !== 'none'
                        ? preset.config.accentColor
                        : '#0F172A',
                  }}
                >
                  {preset.config.kicker && (
                    <span className="text-[9px] font-semibold tracking-wider text-amber-200/90 uppercase truncate max-w-full mb-0.5">
                      {preset.config.kicker}
                    </span>
                  )}
                  <div
                    className="text-lg font-bold text-amber-100 leading-tight truncate max-w-full"
                    style={{ fontFamily: fontDef.family }}
                  >
                    {preset.config.headline.replace('\n', ' ')}
                  </div>
                  {preset.config.subtitle && (
                    <span className="text-[10px] text-white/80 truncate max-w-full mt-1">
                      {preset.config.subtitle}
                    </span>
                  )}
                  <span
                    className="absolute top-2.5 right-2.5 w-3.5 h-3.5 rounded-full border border-white/40"
                    style={{ background: preset.swatch }}
                  />
                </div>

                <div className="px-4 py-3 flex items-center justify-between gap-2 bg-white">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate group-hover:text-blue-600 transition-colors">
                      {preset.label}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {preset.language} · {ASPECT_DIMENSIONS[preset.config.aspect].label}
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-blue-600 shrink-0">
                    Use →
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
