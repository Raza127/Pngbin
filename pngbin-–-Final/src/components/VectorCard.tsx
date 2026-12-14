import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Download, Eye, FileCode2 } from 'lucide-react';
import { useCatalog } from '../contexts/CatalogContext.tsx';
import { useProjectTray, vectorToTrayItem } from '../contexts/ProjectTrayContext.tsx';
import { formatBytes } from '../lib/utils.ts';
import { VectorFile } from '../types.ts';

interface VectorCardProps {
  vector: VectorFile;
}

export const VectorCard: React.FC<VectorCardProps> = ({ vector }) => {
  const { recordVectorDownloadAndTrigger } = useCatalog();
  const { isSaved, toggleItem } = useProjectTray();
  const [imgError, setImgError] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const detailUrl = `/vectors/${vector.slug}/`;
  const saved = isSaved(vector.id, 'vector');

  const handleQuickDownload = async () => {
    await recordVectorDownloadAndTrigger(vector);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 1600);
  };

  return (
    <article className="group bg-white border border-slate-200 hover:border-blue-300 rounded-xl overflow-hidden flex flex-col transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[4/3] checkerboard-bg border-b border-slate-100 overflow-hidden">
        <Link
          to={detailUrl}
          className="w-full h-full flex items-center justify-center p-3.5"
          aria-label={`View ${vector.title}`}
        >
          {!imgError && vector.previewPath ? (
            <img
              src={vector.previewPath}
              alt={vector.title}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="max-h-full max-w-full object-contain transition-transform duration-200 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-slate-400 gap-2">
              <FileCode2 className="w-8 h-8" />
              <span className="text-xs font-medium text-slate-500 text-center px-4">
                {vector.format} File · {vector.title}
              </span>
            </div>
          )}
        </Link>
        <span className="pointer-events-none absolute top-2.5 left-2.5 px-2 py-0.5 text-[10px] font-mono font-bold tracking-wider text-white bg-slate-900/90 rounded-md">
          {vector.format}
        </span>
        <button
          type="button"
          onClick={() => toggleItem(vectorToTrayItem(vector))}
          aria-label={saved ? `Remove ${vector.title} from Project Tray` : `Save ${vector.title} to Project Tray`}
          title={saved ? 'Saved in Project Tray' : 'Save to Project Tray'}
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-lg border flex items-center justify-center transition-colors cursor-pointer shadow-xs ${
            saved
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-white/95 text-slate-600 border-slate-200 hover:text-blue-600 hover:border-blue-300'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <Link to={detailUrl} className="block">
            <h3 className="font-display text-[15px] font-semibold text-slate-900 leading-snug line-clamp-2 group-hover:text-blue-600 transition-colors">
              {vector.title}
            </h3>
          </Link>

          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
            <span className="font-medium text-slate-700">{vector.categoryName}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono font-semibold text-blue-600">{vector.format}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{formatBytes(vector.fileSize)}</span>
          </div>
        </div>

        <div className="pt-2.5 border-t border-slate-100 flex items-center gap-2">
          <button
            type="button"
            onClick={() => void handleQuickDownload()}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {downloaded ? 'Downloading...' : `Download ${vector.format}`}
          </button>
          <Link
            to={detailUrl}
            className="inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-medium text-slate-700 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
          >
            <Eye className="w-3.5 h-3.5" />
            Details
          </Link>
        </div>
      </div>
    </article>
  );
};
