import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  RotateCw,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useCatalog } from '../../contexts/CatalogContext.tsx';
import { formatBytes, parseTagsInput, slugify } from '../../lib/utils.ts';
import { ImageStatus, UploadQueueItem } from '../../types.ts';
import { AdminLayout } from '../../components/AdminLayout.tsx';

function readImageDimensions(url: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve({ width: 0, height: 0 });
    img.src = url;
  });
}

function cleanTitleFromFilename(name: string): string {
  return name
    .replace(/\.png$/i, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function buildSeoTitle(baseTitle: string): string {
  const suffix = ' – Free Transparent PNG | PNGbin';
  const maxBase = Math.max(10, 160 - suffix.length);
  return `${baseTitle.slice(0, maxBase).trim()}${suffix}`.slice(0, 160);
}

function formatUploadError(err: unknown): string {
  if (!(err instanceof Error)) return 'Upload failed.';
  try {
    const parsed = JSON.parse(err.message) as {
      error?: string;
      path?: string;
      operationType?: string;
    };
    if (parsed && typeof parsed.error === 'string') {
      if (parsed.error.toLowerCase().includes('permission')) {
        return `${parsed.error} (path: ${parsed.path || 'images'}). Ensure you are signed in with a verified admin Google account and all fields/category are valid.`;
      }
      return parsed.path ? `${parsed.error} (${parsed.path})` : parsed.error;
    }
  } catch {
    // Plain error message
  }
  return err.message || 'Upload failed.';
}

export const AdminUploadPage: React.FC = () => {
  const { getIdToken } = useAuth();
  const { categories, siteConfig, createImageRecord } = useCatalog();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [queue, setQueue] = useState<UploadQueueItem[]>([]);
  const queueRef = useRef<UploadQueueItem[]>([]);
  queueRef.current = queue;

  const [dragActive, setDragActive] = useState(false);
  const [isUploadingAll, setIsUploadingAll] = useState(false);
  const [batchCategoryId, setBatchCategoryId] = useState(categories[0]?.id || '');
  const [batchStatus, setBatchStatus] = useState<ImageStatus>('published');
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (categories.length === 0) return;
    const validIds = new Set(categories.map((c) => c.id));
    if (!batchCategoryId || !validIds.has(batchCategoryId)) {
      setBatchCategoryId(categories[0].id);
    }
    setQueue((prev) =>
      prev.some((item) => !item.categoryId || !validIds.has(item.categoryId))
        ? prev.map((item) =>
            !item.categoryId || !validIds.has(item.categoryId)
              ? { ...item, categoryId: categories[0].id }
              : item
          )
        : prev
    );
  }, [categories, batchCategoryId]);

  const effectiveDefaultCat =
    (batchCategoryId && categories.some((c) => c.id === batchCategoryId)
      ? batchCategoryId
      : categories[0]?.id) || '';

  const enqueueFiles = async (fileList: FileList | File[]) => {
    setNotice(null);
    const incomingFiles = Array.from(fileList);
    const availableSlots = Math.max(0, siteConfig.bulkLimit - queueRef.current.length);
    if (incomingFiles.length > availableSlots) {
      setNotice(`Batch limit is ${siteConfig.bulkLimit} PNGs at once. Extra files were skipped.`);
    }

    const accepted = incomingFiles.slice(0, availableSlots);
    const newItems: UploadQueueItem[] = [];

    for (const file of accepted) {
      const previewUrl = URL.createObjectURL(file);
      const dims = await readImageDimensions(previewUrl);
      const baseTitle = (cleanTitleFromFilename(file.name) || 'Transparent PNG').slice(0, 160);
      const slug = slugify(baseTitle).slice(0, 180);
      const defaultCat = categories.find((c) => c.id === effectiveDefaultCat) || categories[0];

      newItems.push({
        localId: `q_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        file,
        previewUrl,
        title: baseTitle,
        slug,
        description: `High-resolution ${baseTitle} transparent PNG ready for free download.`.slice(0, 4000),
        categoryId: defaultCat?.id || '',
        tagsInput: baseTitle
          .toLowerCase()
          .split(' ')
          .filter((w) => w.length > 2)
          .slice(0, 6)
          .join(', '),
        altText: baseTitle.slice(0, 350),
        seoTitle: buildSeoTitle(baseTitle),
        seoDescription: `Download ${baseTitle} transparent PNG (${dims.width || 1024}x${dims.height || 1024}) for free on PNGbin.com.`.slice(0, 400),
        status: batchStatus,
        scheduledAtInput: '',
        isFeatured: false,
        detectedWidth: dims.width,
        detectedHeight: dims.height,
        progress: 0,
        uploadState: 'pending',
      });
    }

    setQueue((prev) => [...prev, ...newItems]);
  };

  const updateItem = (localId: string, patch: Partial<UploadQueueItem>) => {
    setQueue((prev) =>
      prev.map((item) => (item.localId === localId ? { ...item, ...patch } : item))
    );
  };

  const removeItem = (localId: string) => {
    setQueue((prev) => {
      const target = prev.find((i) => i.localId === localId);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((i) => i.localId !== localId);
    });
  };

  const applyBatchDefaults = () => {
    setQueue((prev) =>
      prev.map((item) =>
        item.uploadState === 'pending' || item.uploadState === 'error'
          ? { ...item, categoryId: effectiveDefaultCat, status: batchStatus }
          : item
      )
    );
  };

  const sendPngBinary = (
    item: UploadQueueItem,
    token: string
  ): Promise<{
    imagePath: string;
    thumbnailPath: string;
    width: number;
    height: number;
    fileSize: number;
    fileType: string;
  }> => {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', '/api/upload');
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);

      xhr.upload.onprogress = (evt) => {
        if (evt.lengthComputable) {
          const pct = Math.min(90, Math.round((evt.loaded / evt.total) * 90));
          updateItem(item.localId, { progress: pct });
        }
      };

      xhr.onload = () => {
        try {
          const parsed = JSON.parse(xhr.responseText);
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(parsed);
          } else {
            const err = new Error(parsed.error || `Upload failed (${xhr.status})`) as Error & {
              status?: number;
            };
            err.status = xhr.status;
            reject(err);
          }
        } catch {
          const err = new Error(`Server error (${xhr.status})`) as Error & { status?: number };
          err.status = xhr.status;
          reject(err);
        }
      };

      xhr.onerror = () => reject(new Error('Network error during PNG upload.'));

      const fd = new FormData();
      fd.append('file', item.file);
      fd.append('customSlug', item.slug || item.title);
      fd.append('maxSizeMb', String(siteConfig.maxUploadMb));
      fd.append('requireAlpha', String(siteConfig.requireAlpha));
      xhr.send(fd);
    });
  };

  const uploadSingleItem = async (itemSnapshot: UploadQueueItem) => {
    const item = queueRef.current.find((q) => q.localId === itemSnapshot.localId) || itemSnapshot;
    const isRetry = item.uploadState === 'error';

    const token = await getIdToken(isRetry);
    if (!token) {
      updateItem(item.localId, {
        uploadState: 'error',
        errorMessage: 'Session expired. Please sign in again.',
      });
      return;
    }

    if (item.file.size > siteConfig.maxUploadMb * 1024 * 1024) {
      updateItem(item.localId, {
        uploadState: 'error',
        errorMessage: `File exceeds ${siteConfig.maxUploadMb} MB limit.`,
      });
      return;
    }

    if (item.status === 'scheduled' && !item.scheduledAtInput) {
      updateItem(item.localId, {
        uploadState: 'error',
        errorMessage: 'Select a schedule date/time before uploading.',
      });
      return;
    }

    let uploadedMeta = item.uploadedMeta;
    updateItem(item.localId, {
      uploadState: 'uploading',
      progress: uploadedMeta ? 92 : 5,
      errorMessage: undefined,
    });

    try {
      if (!uploadedMeta) {
        try {
          uploadedMeta = await sendPngBinary(item, token);
        } catch (binaryErr: unknown) {
          const status = (binaryErr as { status?: number })?.status;
          if (status === 401) {
            const refreshed = await getIdToken(true);
            if (refreshed) {
              uploadedMeta = await sendPngBinary(item, refreshed);
            } else {
              throw binaryErr;
            }
          } else {
            throw binaryErr;
          }
        }
        updateItem(item.localId, { progress: 92, uploadedMeta });
      }

      updateItem(item.localId, { progress: 95 });

      const cat = categories.find((c) => c.id === item.categoryId) || categories[0];
      if (!cat) {
        throw new Error('Please select a valid category.');
      }

      const scheduledAt =
        item.status === 'scheduled' && item.scheduledAtInput
          ? new Date(item.scheduledAtInput)
          : null;

      await createImageRecord({
        title: (item.title.trim() || 'Transparent PNG').slice(0, 160),
        slug: slugify(item.slug || item.title).slice(0, 180),
        description: item.description.trim().slice(0, 4000),
        imagePath: uploadedMeta.imagePath,
        thumbnailPath: uploadedMeta.thumbnailPath,
        categoryId: cat.id,
        categorySlug: cat.slug,
        categoryName: cat.name,
        tags: parseTagsInput(item.tagsInput),
        width: uploadedMeta.width,
        height: uploadedMeta.height,
        fileSize: uploadedMeta.fileSize,
        fileType: uploadedMeta.fileType,
        altText: (item.altText.trim() || item.title.trim() || 'Transparent PNG').slice(0, 350),
        seoTitle: (item.seoTitle.trim() || `${item.title.trim()} | PNGbin`).slice(0, 160),
        seoDescription: item.seoDescription.trim().slice(0, 400),
        status: item.status,
        scheduledAt,
        isFeatured: item.isFeatured,
      });

      updateItem(item.localId, { progress: 100, uploadState: 'success', errorMessage: undefined });
    } catch (err: unknown) {
      updateItem(item.localId, {
        uploadState: 'error',
        progress: uploadedMeta ? 90 : 0,
        uploadedMeta,
        errorMessage: formatUploadError(err),
      });
    }
  };

  const handleUploadAll = async () => {
    const pendingItems = queueRef.current.filter(
      (i) => i.uploadState === 'pending' || i.uploadState === 'error'
    );
    if (pendingItems.length === 0) return;

    setIsUploadingAll(true);
    for (const item of pendingItems) {
      await uploadSingleItem(item);
    }
    setIsUploadingAll(false);
  };

  const pendingCount = queue.filter((i) => i.uploadState === 'pending' || i.uploadState === 'error').length;
  const successCount = queue.filter((i) => i.uploadState === 'success').length;

  return (
    <AdminLayout title="Upload PNG Images">
      <div className="space-y-6">
        {/* Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            if (e.dataTransfer.files?.length) {
              void enqueueFiles(e.dataTransfer.files);
            }
          }}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-10 text-center transition-colors cursor-pointer ${
            dragActive
              ? 'border-blue-600 bg-blue-50'
              : 'border-slate-300 bg-white hover:border-blue-500'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".png,image/png"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) {
                void enqueueFiles(e.target.files);
                e.target.value = '';
              }
            }}
          />
          <UploadCloud className="w-10 h-10 text-blue-600 mx-auto mb-3" />
          <h1 className="font-display text-lg font-bold text-slate-900">
            Drag &amp; Drop Transparent PNGs or Browse Files
          </h1>
          <p className="text-xs text-slate-600 mt-1.5 max-w-lg mx-auto">
            Upload single PNGs or batches up to {siteConfig.bulkLimit} files (max {siteConfig.maxUploadMb} MB each). Server validates actual PNG signatures, preserves 100% transparency, and generates WebP previews automatically.
          </p>
        </div>

        {notice && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
            {notice}
          </div>
        )}

        {/* Batch Controls */}
        {queue.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="text-xs font-semibold text-slate-700">
                Queue: <span className="font-mono tabular-nums">{queue.length}</span> files
                {successCount > 0 && (
                  <span className="text-emerald-700 ml-2">({successCount} uploaded)</span>
                )}
              </div>

              <select
                value={effectiveDefaultCat}
                onChange={(e) => setBatchCategoryId(e.target.value)}
                aria-label="Batch category"
                className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>

              <select
                value={batchStatus}
                onChange={(e) => setBatchStatus(e.target.value as ImageStatus)}
                aria-label="Batch publish status"
                className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white"
              >
                <option value="published">Publish Immediately</option>
                <option value="draft">Save as Draft</option>
                <option value="scheduled">Schedule Publishing</option>
              </select>

              <button
                type="button"
                onClick={applyBatchDefaults}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
              >
                Apply to Pending
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isUploadingAll}
                onClick={() => {
                  queue.forEach((i) => URL.revokeObjectURL(i.previewUrl));
                  setQueue([]);
                }}
                className="px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer disabled:opacity-50"
              >
                Clear Queue
              </button>
              <button
                type="button"
                disabled={isUploadingAll || pendingCount === 0}
                onClick={() => void handleUploadAll()}
                className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-50 cursor-pointer"
              >
                {isUploadingAll
                  ? 'Uploading Batch...'
                  : `Upload ${pendingCount} ${pendingCount === 1 ? 'PNG' : 'PNGs'}`}
              </button>
            </div>
          </div>
        )}

        {/* Per-Image Queue Editor */}
        <div className="space-y-4">
          {queue.map((item) => (
            <div
              key={item.localId}
              className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
            >
              <div className="flex flex-col md:flex-row gap-5">
                {/* Preview & File Info */}
                <div className="w-full md:w-48 shrink-0 space-y-2">
                  <div className="aspect-square checkerboard-bg border border-slate-200 rounded-xl p-3 flex items-center justify-center overflow-hidden">
                    <img
                      src={item.previewUrl}
                      alt={item.title}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div className="text-[11px] font-mono tabular-nums text-slate-500 space-y-0.5">
                    <div>
                      {item.detectedWidth || '?'} × {item.detectedHeight || '?'} px
                    </div>
                    <div>
                      {formatBytes(item.file.size)} · {item.file.type || 'image/png'}
                    </div>
                  </div>
                </div>

                {/* Metadata & SEO Form */}
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Image Title
                    </label>
                    <input
                      type="text"
                      maxLength={160}
                      value={item.title}
                      disabled={item.uploadState === 'success'}
                      onChange={(e) => updateItem(item.localId, { title: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Custom URL Slug
                    </label>
                    <input
                      type="text"
                      maxLength={180}
                      value={item.slug}
                      disabled={item.uploadState === 'success'}
                      onChange={(e) => updateItem(item.localId, { slug: slugify(e.target.value).slice(0, 180) })}
                      className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Category
                    </label>
                    <select
                      value={item.categoryId}
                      disabled={item.uploadState === 'success'}
                      onChange={(e) => updateItem(item.localId, { categoryId: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-blue-600"
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Tags &amp; Keywords (comma separated)
                    </label>
                    <input
                      type="text"
                      value={item.tagsInput}
                      disabled={item.uploadState === 'success'}
                      onChange={(e) => updateItem(item.localId, { tagsInput: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Description
                    </label>
                    <textarea
                      rows={2}
                      maxLength={4000}
                      value={item.description}
                      disabled={item.uploadState === 'success'}
                      onChange={(e) => updateItem(item.localId, { description: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      SEO Title ({item.seoTitle.length}/160)
                    </label>
                    <input
                      type="text"
                      maxLength={160}
                      value={item.seoTitle}
                      disabled={item.uploadState === 'success'}
                      onChange={(e) => updateItem(item.localId, { seoTitle: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Image Alt Text ({item.altText.length}/350)
                    </label>
                    <input
                      type="text"
                      maxLength={350}
                      value={item.altText}
                      disabled={item.uploadState === 'success'}
                      onChange={(e) => updateItem(item.localId, { altText: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      SEO Meta Description ({item.seoDescription.length}/400)
                    </label>
                    <input
                      type="text"
                      maxLength={400}
                      value={item.seoDescription}
                      disabled={item.uploadState === 'success'}
                      onChange={(e) => updateItem(item.localId, { seoDescription: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-4 sm:col-span-2 pt-1">
                    <select
                      value={item.status}
                      disabled={item.uploadState === 'success'}
                      onChange={(e) =>
                        updateItem(item.localId, { status: e.target.value as ImageStatus })
                      }
                      aria-label="Publishing status"
                      className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                    >
                      <option value="published">Publish Immediately</option>
                      <option value="draft">Save as Draft</option>
                      <option value="scheduled">Schedule Publishing</option>
                    </select>

                    {item.status === 'scheduled' && (
                      <input
                        type="datetime-local"
                        value={item.scheduledAtInput}
                        disabled={item.uploadState === 'success'}
                        onChange={(e) =>
                          updateItem(item.localId, { scheduledAtInput: e.target.value })
                        }
                        className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                      />
                    )}

                    <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={item.isFeatured}
                        disabled={item.uploadState === 'success'}
                        onChange={(e) =>
                          updateItem(item.localId, { isFeatured: e.target.checked })
                        }
                        className="rounded border-slate-300 text-blue-600"
                      />
                      Mark as Featured
                    </label>
                  </div>
                </div>
              </div>

              {/* Progress & Action Footer */}
              <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex-1 space-y-1.5">
                  <div className="flex items-center justify-between text-xs gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      {item.uploadState === 'success' && (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          Uploaded &amp; Saved
                        </span>
                      )}
                      {item.uploadState === 'error' && (
                        <span className="inline-flex items-start gap-1 text-red-700 font-semibold">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>{item.errorMessage || 'Upload Failed'}</span>
                        </span>
                      )}
                      {item.uploadState === 'uploading' && (
                        <span className="text-blue-700 font-semibold">
                          {item.uploadedMeta
                            ? 'Saving metadata to Firestore...'
                            : 'Validating & Uploading PNG...'}
                        </span>
                      )}
                      {item.uploadState === 'pending' && (
                        <span className="text-slate-500">Ready to upload</span>
                      )}
                    </div>
                    <span className="font-mono tabular-nums text-slate-600 shrink-0">
                      {item.progress}%
                    </span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-150 ${
                        item.uploadState === 'error'
                          ? 'bg-red-500'
                          : item.uploadState === 'success'
                          ? 'bg-emerald-500'
                          : 'bg-blue-600'
                      }`}
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {item.uploadState === 'error' && (
                    <button
                      type="button"
                      onClick={() => void uploadSingleItem(item)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg cursor-pointer"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                      Retry
                    </button>
                  )}
                  {item.uploadState === 'pending' && (
                    <button
                      type="button"
                      onClick={() => void uploadSingleItem(item)}
                      className="px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer"
                    >
                      Upload One
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => removeItem(item.localId)}
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg cursor-pointer"
                    title="Remove from queue"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
};

