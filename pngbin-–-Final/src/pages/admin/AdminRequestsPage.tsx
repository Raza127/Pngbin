import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  MessageSquarePlus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useCatalog } from '../../contexts/CatalogContext.tsx';
import { AdminLayout } from '../../components/AdminLayout.tsx';
import { DesignRequest, DesignRequestStatus } from '../../types.ts';

export const AdminRequestsPage: React.FC = () => {
  const { designRequests, updateDesignRequestStatus, deleteDesignRequest } = useCatalog();

  const [statusFilter, setStatusFilter] = useState<'all' | DesignRequestStatus>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [draftUrls, setDraftUrls] = useState<Record<string, string>>({});
  const [draftStatuses, setDraftStatuses] = useState<Record<string, DesignRequestStatus>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const filteredRequests = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return designRequests.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return `${item.title} ${item.assetType} ${item.categoryName} ${item.details}`
        .toLowerCase()
        .includes(q);
    });
  }, [designRequests, statusFilter, searchTerm]);

  const counts = useMemo(
    () => ({
      all: designRequests.length,
      pending: designRequests.filter((r) => r.status === 'pending').length,
      in_progress: designRequests.filter((r) => r.status === 'in_progress').length,
      uploaded: designRequests.filter((r) => r.status === 'uploaded').length,
    }),
    [designRequests]
  );

  const handleSaveRow = async (item: DesignRequest) => {
    setErrorMsg(null);
    setSavingId(item.id);
    const nextStatus = draftStatuses[item.id] ?? item.status;
    const nextUrl = draftUrls[item.id] ?? item.fulfilledUrl;
    try {
      await updateDesignRequestStatus(item.id, {
        status: nextStatus,
        fulfilledUrl: nextUrl,
      });
      setSavedId(item.id);
      setTimeout(() => setSavedId(null), 2000);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update request.');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <AdminLayout title="File Requests">
      <div className="space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-slate-500">Total Requests</div>
            <div className="font-mono tabular-nums text-2xl font-bold text-slate-900 mt-1">
              {counts.all}
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-amber-700 font-medium flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              Pending
            </div>
            <div className="font-mono tabular-nums text-2xl font-bold text-slate-900 mt-1">
              {counts.pending}
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-blue-700 font-medium flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              In Progress
            </div>
            <div className="font-mono tabular-nums text-2xl font-bold text-slate-900 mt-1">
              {counts.in_progress}
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs text-emerald-700 font-medium flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Uploaded
            </div>
            <div className="font-mono tabular-nums text-2xl font-bold text-slate-900 mt-1">
              {counts.uploaded}
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(
              [
                { id: 'all', label: `All (${counts.all})` },
                { id: 'pending', label: `Pending (${counts.pending})` },
                { id: 'in_progress', label: `In Progress (${counts.in_progress})` },
                { id: 'uploaded', label: `Uploaded (${counts.uploaded})` },
              ] as Array<{ id: 'all' | DesignRequestStatus; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  statusFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search title, format, category..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
            {errorMsg}
          </div>
        )}

        {filteredRequests.length > 0 ? (
          <div className="space-y-3">
            {filteredRequests.map((item) => {
              const currentStatus = draftStatuses[item.id] ?? item.status;
              const currentUrl = draftUrls[item.id] ?? item.fulfilledUrl;

              return (
                <div
                  key={item.id}
                  className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <h3 className="font-display text-base font-semibold text-slate-900">
                        {item.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-blue-600">
                          {item.assetType}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-slate-700">{item.categoryName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums font-semibold text-slate-800">
                          {item.votes} votes
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {item.createdAt.toLocaleDateString()}
                        </span>
                      </div>
                      {item.details && (
                        <p className="text-xs text-slate-600 pt-1">{item.details}</p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => void deleteDesignRequest(item)}
                      className="self-start inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>

                  <div className="pt-3 border-t border-slate-100 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                    <div className="md:col-span-3">
                      <label className="sr-only" htmlFor={`status-${item.id}`}>
                        Status
                      </label>
                      <select
                        id={`status-${item.id}`}
                        value={currentStatus}
                        onChange={(e) =>
                          setDraftStatuses((prev) => ({
                            ...prev,
                            [item.id]: e.target.value as DesignRequestStatus,
                          }))
                        }
                        className="w-full px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-white"
                      >
                        <option value="pending">Pending</option>
                        <option value="in_progress">In Progress</option>
                        <option value="uploaded">Uploaded (Fulfilled)</option>
                      </select>
                    </div>

                    <div className="md:col-span-7">
                      <input
                        type="text"
                        value={currentUrl}
                        onChange={(e) =>
                          setDraftUrls((prev) => ({
                            ...prev,
                            [item.id]: e.target.value,
                          }))
                        }
                        placeholder="Fulfilled URL, e.g. /vectors/eid-calligraphy-cdr/ or /islamic/crescent-png/"
                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600 font-mono"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <button
                        type="button"
                        disabled={savingId === item.id}
                        onClick={() => void handleSaveRow(item)}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap"
                      >
                        {savedId === item.id ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            Saved
                          </>
                        ) : savingId === item.id ? (
                          'Saving...'
                        ) : (
                          'Save'
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-2">
            <MessageSquarePlus className="w-9 h-9 text-slate-300 mx-auto" />
            <h2 className="font-display text-base font-semibold text-slate-900">
              No visitor requests found
            </h2>
            <p className="text-xs text-slate-500">
              Requests submitted by visitors on /request will appear here sorted by votes.
            </p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};
