import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Check,
  Download,
  ExternalLink,
  FolderArchive,
  Trash2,
  X,
} from 'lucide-react';
import { useProjectTray } from '../contexts/ProjectTrayContext.tsx';
import { formatBytes } from '../lib/utils.ts';

export const ProjectTrayDrawer: React.FC = () => {
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    openDrawer,
    removeItem,
    clearTray,
    downloadAllAsZip,
  } = useProjectTray();

  const [bundling, setBundling] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const totalBytes = useMemo(
    () => items.reduce((sum, item) => sum + (Number(item.fileSize) || 0), 0),
    [items]
  );

  const handleBulkZip = async () => {
    setBundling(true);
    setStatusNote(null);
    try {
      const result = await downloadAllAsZip();
      if (result.bundled > 0 && result.failed === 0) {
        setStatusNote(`Packed ${result.bundled} files into ZIP.`);
      } else if (result.bundled > 0) {
        setStatusNote(`Packed ${result.bundled} files (${result.failed} skipped).`);
      } else {
        setStatusNote('Could not bundle saved files. Try individual downloads.');
      }
    } finally {
      setBundling(false);
      setTimeout(() => setStatusNote(null), 4000);
    }
  };

  return (
    <>
      {/* Compact floating tray button (renders only when items exist so mobile sticky height stays strictly under 15%) */}
      {items.length > 0 && !isDrawerOpen && (
        <button
          type="button"
          onClick={openDrawer}
          aria-label={`Open Project Tray (${items.length} saved)`}
          className="fixed bottom-3 right-3 z-30 h-9 px-3.5 inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-lg border border-slate-700/80 transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
        >
          <FolderArchive className="w-3.5 h-3.5 text-blue-400 shrink-0" />
          <span>Project Tray</span>
          <span className="font-mono tabular-nums text-blue-300">({items.length})</span>
        </button>
      )}

      {/* Slide-Over Project Tray Drawer */}
      {isDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Project Tray"
        >
          <div
            className="flex-1 bg-slate-900/45 backdrop-blur-[1px]"
            onClick={closeDrawer}
          />

          <aside className="w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Bookmark className="w-4 h-4 text-blue-600 shrink-0" />
                  <h2 className="font-display text-base font-bold text-slate-900 truncate">
                    My Project Tray
                  </h2>
                </div>
                <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                  {items.length} {items.length === 1 ? 'file' : 'files'} · {formatBytes(totalBytes)} total
                </p>
              </div>

              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close Project Tray"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {items.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <FolderArchive className="w-10 h-10 text-slate-300 mx-auto" />
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    Your Project Tray is empty
                  </h3>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
                    Click Save on any PNG or CDR vector card while browsing, then download your entire pack in one ZIP file. No login required.
                  </p>
                  <div className="pt-2 flex items-center justify-center gap-2">
                    <Link
                      to="/all"
                      onClick={closeDrawer}
                      className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                    >
                      Browse PNGs
                    </Link>
                    <Link
                      to="/vectors"
                      onClick={closeDrawer}
                      className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg"
                    >
                      Browse CDRs
                    </Link>
                  </div>
                </div>
              ) : (
                items.map((item) => {
                  const detailHref =
                    item.kind === 'vector'
                      ? `/vectors/${item.slug}/`
                      : `/${item.categorySlug}/${item.slug}/`;
                  return (
                    <div
                      key={`${item.kind}_${item.id}`}
                      className="p-3 rounded-xl border border-slate-200 bg-white flex items-center gap-3 hover:border-slate-300 transition-colors"
                    >
                      <Link
                        to={detailHref}
                        onClick={closeDrawer}
                        className="w-16 h-14 rounded-lg checkerboard-bg border border-slate-100 flex items-center justify-center p-1.5 shrink-0 overflow-hidden"
                      >
                        <img
                          src={item.previewPath}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="max-h-full max-w-full object-contain"
                        />
                      </Link>

                      <div className="flex-1 min-w-0">
                        <Link
                          to={detailHref}
                          onClick={closeDrawer}
                          className="text-xs font-semibold text-slate-900 hover:text-blue-600 line-clamp-1"
                        >
                          {item.title}
                        </Link>
                        <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500">
                          <span className="font-mono font-semibold text-blue-600">{item.format}</span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{item.categoryName}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums shrink-0">{formatBytes(item.fileSize)}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <Link
                          to={detailHref}
                          onClick={closeDrawer}
                          title="Open asset page"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id, item.kind)}
                          title="Remove from tray"
                          aria-label={`Remove ${item.title}`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {items.length > 0 && (
              <div className="p-5 border-t border-slate-200 bg-slate-50/80 space-y-3">
                {statusNote && (
                  <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span>{statusNote}</span>
                  </div>
                )}

                <button
                  type="button"
                  disabled={bundling}
                  onClick={() => void handleBulkZip()}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-4 h-4" />
                  {bundling ? 'Building ZIP Pack...' : `Download All as ZIP (${items.length})`}
                </button>

                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Saved locally in your browser</span>
                  <button
                    type="button"
                    onClick={clearTray}
                    className="font-medium text-slate-600 hover:text-red-600 cursor-pointer"
                  >
                    Clear tray
                  </button>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
};
