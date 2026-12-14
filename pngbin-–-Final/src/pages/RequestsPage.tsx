import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowBigUp,
  CheckCircle2,
  Clock,
  ExternalLink,
  FilePlus2,
  Search,
  Sparkles,
} from 'lucide-react';
import { useCatalog } from '../contexts/CatalogContext.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import {
  DesignRequest,
  DesignRequestAssetType,
  DesignRequestStatus,
} from '../types.ts';

const VOTED_STORAGE_KEY = 'pngbin_voted_requests_v1';
const ASSET_TYPE_OPTIONS: DesignRequestAssetType[] = [
  'PNG',
  'CDR',
  'PNG + CDR',
  'AI',
  'EPS',
  'SVG',
];

function readVotedIds(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(VOTED_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set();
  } catch {
    return new Set();
  }
}

function saveVotedIds(ids: Set<string>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(VOTED_STORAGE_KEY, JSON.stringify(Array.from(ids).slice(-200)));
  } catch {
    // Ignore storage quota restrictions
  }
}

function isSafeInternalOrHttpsUrl(url: string): boolean {
  if (!url) return false;
  return (
    /^\/([^/][a-zA-Z0-9_\-/?=&.%]*)?$/.test(url) ||
    /^https:\/\/[a-zA-Z0-9.\-]+(:[0-9]+)?(\/.*)?$/.test(url)
  );
}

export const RequestsPage: React.FC = () => {
  const {
    categories,
    designRequests,
    submitDesignRequest,
    upvoteDesignRequest,
  } = useCatalog();

  const [title, setTitle] = useState('');
  const [assetType, setAssetType] = useState<DesignRequestAssetType>('PNG + CDR');
  const [categoryName, setCategoryName] = useState('Islamic');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [statusFilter, setStatusFilter] = useState<'all' | DesignRequestStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [votedIds, setVotedIds] = useState<Set<string>>(() => readVotedIds());
  const [upvotingId, setUpvotingId] = useState<string | null>(null);

  const categoryChoices = useMemo(() => {
    const names = categories.map((c) => c.name);
    if (!names.includes('General')) names.push('General');
    return names;
  }, [categories]);

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return designRequests.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      const hay = `${item.title} ${item.assetType} ${item.categoryName} ${item.details}`.toLowerCase();
      return hay.includes(q);
    });
  }, [designRequests, statusFilter, searchQuery]);

  const counts = useMemo(
    () => ({
      all: designRequests.length,
      pending: designRequests.filter((r) => r.status === 'pending').length,
      in_progress: designRequests.filter((r) => r.status === 'in_progress').length,
      uploaded: designRequests.filter((r) => r.status === 'uploaded').length,
    }),
    [designRequests]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitMessage(null);
    if (title.trim().length < 3) {
      setSubmitMessage({
        type: 'err',
        text: 'Please describe the PNG or CDR file you need (at least 3 characters).',
      });
      return;
    }

    setSubmitting(true);
    try {
      const id = await submitDesignRequest({
        title,
        assetType,
        categoryName,
        details,
      });
      if (id) {
        const nextVoted = new Set(votedIds);
        nextVoted.add(id);
        setVotedIds(nextVoted);
        saveVotedIds(nextVoted);
      }
      setTitle('');
      setDetails('');
      setSubmitMessage({
        type: 'ok',
        text: 'Your request is live on the community board. Check back anytime to download once uploaded.',
      });
    } catch (err) {
      setSubmitMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Could not submit request right now.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpvote = async (item: DesignRequest) => {
    if (votedIds.has(item.id) || upvotingId === item.id) return;
    setUpvotingId(item.id);
    try {
      await upvoteDesignRequest(item);
      const next = new Set(votedIds);
      next.add(item.id);
      setVotedIds(next);
      saveVotedIds(next);
    } catch {
      // Ignore transient vote failure
    } finally {
      setUpvotingId(null);
    }
  };

  const renderStatusLabel = (status: DesignRequestStatus) => {
    if (status === 'uploaded') {
      return (
        <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          Uploaded
        </span>
      );
    }
    if (status === 'in_progress') {
      return (
        <span className="inline-flex items-center gap-1 font-medium text-blue-700">
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          In Progress
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 font-medium text-amber-700">
        <Clock className="w-3.5 h-3.5 shrink-0" />
        Pending
      </span>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <SeoHead
        title="Request a Free PNG or CDR File | PNGbin"
        description="Submit and upvote community requests for upcoming free transparent PNG cutouts and editable CorelDRAW (.cdr) vector templates on PNGbin.com."
        canonicalPath="/request"
        keywords="request png file, request cdr file, free coreldraw request, pngbin community requests"
      />

      {/* Header */}
      <div className="border-b border-slate-200 pb-6 mb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <nav aria-label="Breadcrumb" className="text-xs text-slate-500 flex items-center gap-2">
            <Link to="/" className="hover:text-blue-600">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-slate-900 font-medium">Request a File</span>
          </nav>
          <h1
            className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight"
            style={{ textWrap: 'balance' }}
          >
            Request a Transparent PNG or CDR File
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Could not find the graphic you needed? Submit a request below or upvote existing requests so our design team prioritizes the most-wanted PNG and CorelDRAW files next.
          </p>
        </div>

        <div className="flex items-center gap-5 text-xs text-slate-500 font-mono tabular-nums shrink-0">
          <span>{counts.all} total</span>
          <span aria-hidden="true">·</span>
          <span>{counts.uploaded} fulfilled</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Request Submission Form */}
        <section className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-xs">
          <div className="flex items-center gap-2.5">
            <FilePlus2 className="w-5 h-5 text-blue-600 shrink-0" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Submit New Request
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="req-title" className="block text-xs font-semibold text-slate-700 mb-1.5">
                What file do you need?
              </label>
              <input
                id="req-title"
                type="text"
                required
                minLength={3}
                maxLength={140}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Golden Eid Mubarak 3D Calligraphy CDR"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="req-type" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Format Needed
                </label>
                <select
                  id="req-type"
                  value={assetType}
                  onChange={(e) => setAssetType(e.target.value as DesignRequestAssetType)}
                  className="w-full px-3 py-2.5 text-xs font-medium border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-blue-600"
                >
                  {ASSET_TYPE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="req-category" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Category
                </label>
                <select
                  id="req-category"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  className="w-full px-3 py-2.5 text-xs font-medium border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-blue-600"
                >
                  {categoryChoices.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="req-details" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Style or dimension notes (optional)
              </label>
              <textarea
                id="req-details"
                rows={3}
                maxLength={600}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Print banner size, CorelDRAW version, color style, transparent background details..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 resize-none"
              />
            </div>

            {submitMessage && (
              <div
                className={`p-3 rounded-xl text-xs leading-relaxed border ${
                  submitMessage.type === 'ok'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-red-50 border-red-200 text-red-700'
                }`}
              >
                {submitMessage.text}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              {submitting ? 'Posting Request...' : 'Post Request'}
            </button>
            <p className="text-[11px] text-slate-500 text-center">
              No account needed · Requests are public on this board
            </p>
          </form>
        </section>

        {/* Right: Community Requests Queue */}
        <section className="lg:col-span-8 space-y-5">
          {/* Filter Tabs & Search */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl">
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
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    statusFilter === tab.id
                      ? 'bg-white text-slate-900 shadow-xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search requests..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          {filteredRequests.length > 0 ? (
            <div className="space-y-3">
              {filteredRequests.map((reqItem) => {
                const hasVoted = votedIds.has(reqItem.id);
                const safeFulfilledUrl = isSafeInternalOrHttpsUrl(reqItem.fulfilledUrl)
                  ? reqItem.fulfilledUrl
                  : '';
                const isInternalFulfilled = safeFulfilledUrl.startsWith('/');

                return (
                  <article
                    key={reqItem.id}
                    className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex items-start justify-between gap-4 hover:border-slate-300 transition-colors"
                  >
                    <div className="flex-1 min-w-0 space-y-2">
                      <h3 className="font-display text-base font-semibold text-slate-900 leading-snug">
                        {reqItem.title}
                      </h3>

                      {reqItem.details && (
                        <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                          {reqItem.details}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-blue-600">
                          {reqItem.assetType}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-slate-700">{reqItem.categoryName}</span>
                        <span aria-hidden="true">·</span>
                        {renderStatusLabel(reqItem.status)}
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {reqItem.createdAt.toLocaleDateString()}
                        </span>
                      </div>

                      {reqItem.status === 'uploaded' && safeFulfilledUrl && (
                        <div className="pt-1">
                          {isInternalFulfilled ? (
                            <Link
                              to={safeFulfilledUrl}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap"
                            >
                              Open Uploaded File
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Link>
                          ) : (
                            <a
                              href={safeFulfilledUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap"
                            >
                              Open Uploaded File
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={hasVoted || upvotingId === reqItem.id}
                      onClick={() => void handleUpvote(reqItem)}
                      title={hasVoted ? 'You already upvoted this request' : 'Upvote this request'}
                      className={`shrink-0 min-w-[68px] px-3 py-2 rounded-xl border flex flex-col items-center justify-center transition-colors ${
                        hasVoted
                          ? 'bg-blue-50 border-blue-200 text-blue-700 cursor-default'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-blue-300 hover:text-blue-600 cursor-pointer'
                      }`}
                    >
                      <ArrowBigUp className={`w-4 h-4 ${hasVoted ? 'fill-current' : ''}`} />
                      <span className="text-xs font-mono font-bold tabular-nums mt-0.5">
                        {reqItem.votes}
                      </span>
                    </button>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-12 text-center space-y-2">
              <FilePlus2 className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="font-display text-base font-semibold text-slate-900">
                No matching requests yet
              </h3>
              <p className="text-xs text-slate-600 max-w-md mx-auto">
                Be the first to request a transparent PNG or CorelDRAW (.cdr) template on the left form.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
