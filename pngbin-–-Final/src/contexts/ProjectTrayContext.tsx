import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { createZipBlob, triggerBlobDownload } from '../lib/imageTools.ts';
import { PngImage, ProjectTrayItem, VectorFile } from '../types.ts';

const TRAY_STORAGE_KEY = 'pngbin_project_tray_v1';
const MAX_TRAY_ITEMS = 60;

export function pngToTrayItem(image: PngImage): ProjectTrayItem {
  return {
    id: image.id,
    kind: 'png',
    title: image.title,
    slug: image.slug,
    categoryName: image.categoryName,
    categorySlug: image.categorySlug,
    format: 'PNG',
    previewPath: image.thumbnailPath || image.imagePath,
    assetPath: image.imagePath,
    fileSize: image.fileSize,
    savedAt: Date.now(),
  };
}

export function vectorToTrayItem(vector: VectorFile): ProjectTrayItem {
  return {
    id: vector.id,
    kind: 'vector',
    title: vector.title,
    slug: vector.slug,
    categoryName: vector.categoryName,
    categorySlug: vector.categorySlug,
    format: vector.format,
    previewPath: vector.previewPath,
    assetPath: vector.filePath,
    fileSize: vector.fileSize,
    savedAt: Date.now(),
  };
}

interface ProjectTrayContextValue {
  items: ProjectTrayItem[];
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  isSaved: (id: string, kind: 'png' | 'vector') => boolean;
  toggleItem: (item: ProjectTrayItem) => boolean;
  removeItem: (id: string, kind: 'png' | 'vector') => void;
  clearTray: () => void;
  downloadAllAsZip: () => Promise<{ bundled: number; failed: number }>;
}

const ProjectTrayContext = createContext<ProjectTrayContextValue | null>(null);

function readStoredTray(): ProjectTrayItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(TRAY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is ProjectTrayItem =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          (item.kind === 'png' || item.kind === 'vector') &&
          typeof item.title === 'string' &&
          typeof item.assetPath === 'string'
      )
      .slice(0, MAX_TRAY_ITEMS);
  } catch {
    return [];
  }
}

export const ProjectTrayProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<ProjectTrayItem[]>(() => readStoredTray());
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(TRAY_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore quota errors in restricted browsing contexts
    }
  }, [items]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const isSaved = useCallback(
    (id: string, kind: 'png' | 'vector') =>
      items.some((item) => item.id === id && item.kind === kind),
    [items]
  );

  const toggleItem = useCallback((item: ProjectTrayItem): boolean => {
    let added = false;
    setItems((prev) => {
      const exists = prev.some((i) => i.id === item.id && i.kind === item.kind);
      if (exists) {
        added = false;
        return prev.filter((i) => !(i.id === item.id && i.kind === item.kind));
      }
      added = true;
      return [item, ...prev].slice(0, MAX_TRAY_ITEMS);
    });
    return added;
  }, []);

  const removeItem = useCallback((id: string, kind: 'png' | 'vector') => {
    setItems((prev) => prev.filter((i) => !(i.id === id && i.kind === kind)));
  }, []);

  const clearTray = useCallback(() => {
    setItems([]);
  }, []);

  const downloadAllAsZip = useCallback(async () => {
    if (items.length === 0) return { bundled: 0, failed: 0 };

    const usedNames = new Set<string>();
    const files: Array<{ name: string; data: Uint8Array }> = [];
    let failed = 0;

    for (const item of items) {
      try {
        const filename = item.assetPath.split('/').pop() || `${item.slug}.${item.format.toLowerCase()}`;
        const endpoint =
          item.kind === 'png'
            ? `/api/download/${encodeURIComponent(filename)}?name=${encodeURIComponent(item.slug)}`
            : `/api/download-vector/${encodeURIComponent(filename)}?name=${encodeURIComponent(item.slug)}`;

        let response = await fetch(endpoint);
        if (!response.ok && item.assetPath.startsWith('/')) {
          response = await fetch(item.assetPath);
        }
        if (!response.ok) {
          failed += 1;
          continue;
        }

        const buffer = await response.arrayBuffer();
        const ext = item.kind === 'png' ? 'png' : item.format.toLowerCase();
        const baseSlug = item.slug.replace(/[^a-z0-9\-_]/gi, '-') || 'asset';
        let zipName = `${item.kind === 'vector' ? 'vectors' : 'pngs'}/${baseSlug}.${ext}`;
        let suffix = 2;
        while (usedNames.has(zipName)) {
          zipName = `${item.kind === 'vector' ? 'vectors' : 'pngs'}/${baseSlug}-${suffix}.${ext}`;
          suffix += 1;
        }
        usedNames.add(zipName);
        files.push({ name: zipName, data: new Uint8Array(buffer) });
      } catch {
        failed += 1;
      }
    }

    if (files.length === 0) {
      return { bundled: 0, failed };
    }

    const manifestLines = [
      'PNGbin Project Pack',
      'Downloaded from https://pngbin.com',
      `Total Files: ${files.length}`,
      '',
      'Included Assets:',
      ...items.map((item, idx) => `${idx + 1}. [${item.format}] ${item.title} (${item.categoryName})`),
    ];
    files.push({
      name: 'README.txt',
      data: new TextEncoder().encode(manifestLines.join('\n')),
    });

    const zipBlob = createZipBlob(files);
    triggerBlobDownload(zipBlob, `pngbin-project-pack-${files.length - 1}-files.zip`);
    return { bundled: files.length - 1, failed };
  }, [items]);

  return (
    <ProjectTrayContext.Provider
      value={{
        items,
        isDrawerOpen,
        openDrawer,
        closeDrawer,
        isSaved,
        toggleItem,
        removeItem,
        clearTray,
        downloadAllAsZip,
      }}
    >
      {children}
    </ProjectTrayContext.Provider>
  );
};

export function useProjectTray(): ProjectTrayContextValue {
  const ctx = useContext(ProjectTrayContext);
  if (!ctx) {
    throw new Error('useProjectTray must be used inside ProjectTrayProvider');
  }
  return ctx;
}
