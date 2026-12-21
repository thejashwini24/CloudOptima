import { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Info,
  CheckCircle2,
  AlertTriangle,
  OctagonAlert,
  Eye,
  X,
  RotateCcw,
  Check,
  Ban,
} from 'lucide-react';
import {
  RECOMMENDATION_CATEGORIES,
  INITIAL_RECOMMENDATIONS,
  INITIAL_HISTORY,
  BEFORE_AFTER_COMPARISON,
  type RecommendationItem,
  type RecommendationPriority,
  type RecommendationCategory,
  type HistoryItem,
} from '../data/recommendationsData';

interface RecommendationsPageProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

type PriorityFilter = 'All' | RecommendationPriority;

const PRIORITY_FILTERS: ReadonlyArray<{ id: PriorityFilter; label: string }> = [
  { id: 'All', label: 'All' },
  { id: 'High', label: 'High Priority' },
  { id: 'Medium', label: 'Medium Priority' },
  { id: 'Low', label: 'Low Priority' },
] as const;

function PriorityLabel({ priority }: { priority: RecommendationPriority }) {
  const cfg =
    priority === 'High'
      ? { icon: OctagonAlert, color: 'text-rose-400', text: 'High Priority' }
      : priority === 'Medium'
        ? { icon: AlertTriangle, color: 'text-amber-400', text: 'Medium Priority' }
        : { icon: CheckCircle2, color: 'text-sky-400', text: 'Low Priority' };
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 text-[12px] font-medium whitespace-nowrap ${cfg.color}`}>
      <Icon aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
      <span>{cfg.text}</span>
    </span>
  );
}

export function RecommendationsPage({
  searchQuery,
  onSearchChange,
}: RecommendationsPageProps) {
  const [recommendations, setRecommendations] =
    useState<RecommendationItem[]>(INITIAL_RECOMMENDATIONS);
  const [history, setHistory] = useState<HistoryItem[]>(INITIAL_HISTORY);
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | RecommendationCategory>('All');
  const [selectedRecId, setSelectedRecId] = useState<string | null>(null);
  const [expandedAnalysisId, setExpandedAnalysisId] = useState<string>(
    INITIAL_RECOMMENDATIONS[0].id
  );

  const selectedRec = useMemo(
    () => recommendations.find((r) => r.id === selectedRecId) ?? null,
    [recommendations, selectedRecId]
  );

  useEffect(() => {
    if (!selectedRecId) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedRecId(null);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [selectedRecId]);

  const summary = useMemo(() => {
    const highCount = recommendations.filter((r) => r.priority === 'High').length;
    const monthlySavings = recommendations.reduce((sum, r) => sum + r.estimatedMonthlySavingsUsd, 0);
    const perfCount = recommendations.filter(
      (r) =>
        r.category === 'Performance Improvement' ||
        r.category === 'Cold Start Reduction' ||
        r.category === 'Concurrency Optimization'
    ).length;
    return {
      total: recommendations.length,
      highCount,
      monthlySavings,
      perfCount,
    };
  }, [recommendations]);

  const categoryCounts = useMemo(() => {
    const map = new Map<RecommendationCategory, number>();
    for (const cat of RECOMMENDATION_CATEGORIES) {
      map.set(cat, 0);
    }
    for (const rec of recommendations) {
      map.set(rec.category, (map.get(rec.category) ?? 0) + 1);
    }
    return map;
  }, [recommendations]);

  const filteredRecommendations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return recommendations.filter((item) => {
      if (priorityFilter !== 'All' && item.priority !== priorityFilter) return false;
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (!query) return true;
      return (
        item.title.toLowerCase().includes(query) ||
        item.affectedFunction.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.detectedProblem.toLowerCase().includes(query)
      );
    });
  }, [recommendations, priorityFilter, categoryFilter, searchQuery]);

  const handleMarkReviewed = (item: RecommendationItem) => {
    setRecommendations((prev) => prev.filter((r) => r.id !== item.id));
    setHistory((prev) => [
      {
        id: `hist-${Date.now()}-${item.id}`,
        title: item.title,
        affectedFunction: item.affectedFunction,
        category: item.category,
        priority: item.priority,
        action: 'Reviewed',
        reviewedAt: 'Just now',
        estimatedMonthlySavingsUsd: item.estimatedMonthlySavingsUsd,
        outcomeNote: `Marked as reviewed · ${item.recommendedConfig}`,
        originalItem: item,
      },
      ...prev,
    ]);
    if (selectedRecId === item.id) setSelectedRecId(null);
  };

  const handleDismiss = (item: RecommendationItem) => {
    setRecommendations((prev) => prev.filter((r) => r.id !== item.id));
    setHistory((prev) => [
      {
        id: `hist-${Date.now()}-${item.id}`,
        title: item.title,
        affectedFunction: item.affectedFunction,
        category: item.category,
        priority: item.priority,
        action: 'Dismissed',
        reviewedAt: 'Just now',
        estimatedMonthlySavingsUsd: item.estimatedMonthlySavingsUsd,
        outcomeNote: 'Dismissed from active optimization queue.',
        originalItem: item,
      },
      ...prev,
    ]);
    if (selectedRecId === item.id) setSelectedRecId(null);
  };

  const handleRestore = (histItem: HistoryItem) => {
    if (!histItem.originalItem) return;
    setHistory((prev) => prev.filter((h) => h.id !== histItem.id));
    setRecommendations((prev) => [histItem.originalItem!, ...prev]);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-[22px] sm:text-[24px] font-semibold tracking-[-0.02em] text-slate-50 leading-tight">
            Recommendations
          </h2>
          <p className="mt-1 text-[13.5px] text-slate-400">
            Prioritized optimization actions across concurrency, memory, cold starts, latency, and AWS spend
          </p>
        </div>
      </div>

      {/* Estimate Disclaimer */}
      <p className="flex items-start gap-2 text-[12.5px] text-slate-400 leading-relaxed">
        <Info aria-hidden="true" className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
        <span>
          All performance improvements and cost savings shown below are{' '}
          <strong className="font-medium text-slate-200">sample estimates</strong>, not guaranteed
          production results. Validate configuration changes in staging before rollout.
        </span>
      </p>

      {/* 4 Summary Cards */}
      <section
        aria-label="Recommendations summary metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5"
      >
        <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 flex flex-col justify-between">
          <h3 className="text-[13px] font-medium text-slate-400">Total Recommendations</h3>
          <div className="mt-3">
            <p className="font-display font-semibold tabular-nums text-[28px] leading-none tracking-[-0.025em] text-slate-50">
              {summary.total}
            </p>
            <p className="mt-2.5 text-[12px] text-slate-500">
              Active items · {history.length} in history
            </p>
          </div>
        </article>

        <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 flex flex-col justify-between">
          <h3 className="text-[13px] font-medium text-slate-400">High Priority Issues</h3>
          <div className="mt-3">
            <p className="font-display font-semibold tabular-nums text-[28px] leading-none tracking-[-0.025em] text-rose-400">
              {summary.highCount}
            </p>
            <p className="mt-2.5 text-[12px] text-slate-500">
              Affecting peak latency or throttles
            </p>
          </div>
        </article>

        <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 flex flex-col justify-between">
          <h3 className="text-[13px] font-medium text-slate-400">Potential Monthly Savings</h3>
          <div className="mt-3">
            <p className="font-display font-semibold tabular-nums text-[28px] leading-none tracking-[-0.025em] text-emerald-400">
              ${summary.monthlySavings.toLocaleString()}/mo
            </p>
            <p className="mt-2.5 text-[12px] text-slate-500">
              Sample estimate across active queue
            </p>
          </div>
        </article>

        <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 flex flex-col justify-between">
          <h3 className="text-[13px] font-medium text-slate-400">
            Performance Improvement Opportunities
          </h3>
          <div className="mt-3">
            <p className="font-display font-semibold tabular-nums text-[28px] leading-none tracking-[-0.025em] text-sky-400">
              {summary.perfCount}
            </p>
            <p className="mt-2.5 text-[12px] text-slate-500">
              Latency, cold start & concurrency
            </p>
          </div>
        </article>
      </section>

      {/* Recommendation Categories Strip (Interactive) */}
      <section aria-label="Recommendation categories" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {RECOMMENDATION_CATEGORIES.map((category) => {
          const active = categoryFilter === category;
          const count = categoryCounts.get(category) ?? 0;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setCategoryFilter(active ? 'All' : category)}
              aria-pressed={active}
              className={`rounded-xl p-4 text-left border transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 ${
                active
                  ? 'bg-blue-600/15 border-blue-500/40 text-slate-50'
                  : 'bg-[#0B1426] border-slate-800/90 text-slate-300 hover:border-slate-700'
              }`}
            >
              <p className="text-[12.5px] font-medium leading-snug">{category}</p>
              <p className="mt-2 font-mono tabular-nums text-[20px] font-semibold text-slate-50">
                {count}
              </p>
            </button>
          );
        })}
      </section>

      {/* Filter Bar */}
      <section
        aria-label="Filter recommendations"
        className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1"
      >
        <div
          role="group"
          aria-label="Filter by priority"
          className="inline-flex items-center p-1 rounded-lg bg-[#0B1426] border border-slate-800 self-start overflow-x-auto max-w-full"
        >
          {PRIORITY_FILTERS.map((opt) => {
            const active = priorityFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPriorityFilter(opt.id)}
                aria-pressed={active}
                className={`px-3 py-1.5 rounded-md text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 w-full lg:w-auto">
          <div className="relative flex-1 sm:w-[250px]">
            <Search
              aria-hidden="true"
              className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search recommendations…"
              aria-label="Search recommendations"
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#0B1426] border border-slate-800 text-[13px] text-slate-100 placeholder:text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 focus-visible:border-blue-500"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as 'All' | RecommendationCategory)
            }
            aria-label="Filter by optimization category"
            className="h-9 px-3 rounded-lg bg-[#0B1426] border border-slate-800 text-[13px] text-slate-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60"
          >
            <option value="All" className="bg-[#0B1426]">
              All Categories
            </option>
            {RECOMMENDATION_CATEGORIES.map((cat) => (
              <option key={cat} value={cat} className="bg-[#0B1426]">
                {cat}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Recommendation Cards Grid */}
      <section aria-label="Active recommendations">
        {filteredRecommendations.length === 0 ? (
          <div className="rounded-xl bg-[#0B1426] border border-slate-800/90 px-6 py-12 text-center">
            <p className="text-[14.5px] font-medium text-slate-200">
              No active recommendations match your filters
            </p>
            <p className="mt-1 text-[13px] text-slate-400">
              Reset your filters or restore previously reviewed recommendations from history below.
            </p>
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                setPriorityFilter('All');
                setCategoryFilter('All');
              }}
              className="mt-4 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-[13px] font-medium text-slate-100 border border-slate-700 transition-colors cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {filteredRecommendations.map((item) => (
              <article
                key={item.id}
                className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6 flex flex-col justify-between transition-colors hover:border-slate-700"
              >
                <div>
                  {/* Quiet Metadata Row (Zero static pills) */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-slate-400">
                      <PriorityLabel priority={item.priority} />
                      <span aria-hidden="true" className="text-slate-600">
                        ·
                      </span>
                      <span>{item.category}</span>
                    </div>
                    <span className="font-mono text-[11.5px] text-slate-500">
                      {item.region}
                    </span>
                  </div>

                  <h3 className="font-display text-[16px] font-semibold text-slate-50 tracking-[-0.015em] leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-1 font-mono text-[12.5px] text-blue-400">
                    {item.affectedFunction}
                    <span aria-hidden="true" className="mx-1.5 text-slate-600">
                      ·
                    </span>
                    <span className="text-slate-400">{item.runtime}</span>
                  </p>

                  <p className="mt-3 text-[13px] leading-relaxed text-slate-300">
                    {item.detectedProblem}
                  </p>

                  {/* Configuration & Impact Grid */}
                  <dl className="mt-4 pt-4 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-3 text-[12.5px]">
                    <div>
                      <dt className="text-slate-500">Current Configuration</dt>
                      <dd className="mt-0.5 font-mono text-slate-300">{item.currentConfig}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Recommended Configuration</dt>
                      <dd className="mt-0.5 font-mono text-sky-400">{item.recommendedConfig}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Expected Performance Improvement</dt>
                      <dd className="mt-0.5 font-medium text-slate-100">
                        {item.expectedPerformanceImprovement}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Estimated Monthly Savings</dt>
                      <dd className="mt-0.5 font-mono tabular-nums font-semibold text-emerald-400">
                        {item.estimatedMonthlySavingsUsd > 0
                          ? `$${item.estimatedMonthlySavingsUsd.toLocaleString()}/mo (est.)`
                          : 'Quota efficiency'}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Card Actions */}
                <div className="mt-5 pt-4 border-t border-slate-800/80 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRecId(item.id);
                      setExpandedAnalysisId(item.id);
                    }}
                    className="h-9 px-3.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-[12.5px] font-medium text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Eye aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>View Details</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMarkReviewed(item)}
                    className="h-9 px-3.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[12.5px] font-medium text-slate-100 border border-slate-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Check aria-hidden="true" className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Mark as Reviewed</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDismiss(item)}
                    className="h-9 px-3 rounded-lg text-[12.5px] font-medium text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ml-auto"
                  >
                    <Ban aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>Dismiss</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Before vs After Comparison */}
      <section
        aria-labelledby="before-after-heading"
        className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6"
      >
        <header className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
          <div>
            <h3
              id="before-after-heading"
              className="font-display text-[15.5px] font-semibold text-slate-50 tracking-[-0.01em]"
            >
              Before vs After Comparison
            </h3>
            <p className="mt-1 text-[12.5px] text-slate-400">
              Projected portfolio impact if all recommended tuning changes are applied
            </p>
          </div>
          <span className="text-[12px] text-slate-500">Sample estimates · Not guaranteed</span>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {BEFORE_AFTER_COMPARISON.map((row) => (
            <div key={row.id} className="space-y-2.5">
              <div className="flex items-baseline justify-between gap-3">
                <h4 className="text-[13.5px] font-medium text-slate-100">{row.metric}</h4>
                <span className="font-mono tabular-nums text-[12px] font-medium text-emerald-400 whitespace-nowrap">
                  {row.changeLabel}
                </span>
              </div>

              <div className="space-y-2 text-[12px] font-mono tabular-nums">
                <div>
                  <div className="flex justify-between text-slate-400 mb-1">
                    <span>Before</span>
                    <span>{row.before}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden" aria-hidden="true">
                    <div
                      className="h-full rounded-full bg-slate-500"
                      style={{ width: `${row.beforePct}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-slate-200 mb-1">
                    <span>After (est.)</span>
                    <span>{row.after}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden" aria-hidden="true">
                    <div
                      className={`h-full rounded-full ${row.accentClass}`}
                      style={{ width: `${row.afterPct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Detailed Recommendation Analysis Section */}
      {filteredRecommendations.length > 0 && (
        <section
          aria-labelledby="rec-analysis-heading"
          className="rounded-xl bg-[#0B1426] border border-slate-800/90 overflow-hidden"
        >
          <div className="px-5 sm:px-6 py-4 border-b border-slate-800/80">
            <h3
              id="rec-analysis-heading"
              className="font-display text-[15.5px] font-semibold text-slate-50 tracking-[-0.01em]"
            >
              Recommendation Analysis
            </h3>
            <p className="mt-1 text-[12.5px] text-slate-400">
              Engineering rationale, supporting telemetry evidence, and rollout notes explaining why
              each recommendation is suggested
            </p>
          </div>
          <div className="divide-y divide-slate-800/80">
            {filteredRecommendations.map((item) => {
              const isOpen = expandedAnalysisId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    onClick={() => setExpandedAnalysisId(isOpen ? '' : item.id)}
                    aria-expanded={isOpen}
                    className="w-full px-5 sm:px-6 py-4 text-left flex flex-wrap items-center justify-between gap-3 hover:bg-slate-800/30 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-semibold text-slate-100">{item.title}</p>
                      <p className="mt-0.5 text-[12px] font-mono text-slate-400">
                        {item.affectedFunction}
                        <span aria-hidden="true" className="mx-1.5 text-slate-600">
                          ·
                        </span>
                        <span className="font-sans">{item.category}</span>
                      </p>
                    </div>
                    <span className="text-[12px] font-medium text-blue-400 whitespace-nowrap">
                      {isOpen ? 'Hide rationale' : 'Read rationale'}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 pt-1 space-y-3 bg-[#081020]/50">
                      <p className="text-[13px] leading-relaxed text-slate-300">
                        {item.analysisRationale}
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-800/70 text-[12.5px]">
                        <div>
                          <span className="text-slate-500 block">Supporting evidence</span>
                          <span className="mt-0.5 block text-slate-200">{item.evidenceSummary}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">Implementation note</span>
                          <span className="mt-0.5 block text-slate-200">
                            {item.implementationNote}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Recommendation History Section */}
      <section
        aria-labelledby="rec-history-heading"
        className="rounded-xl bg-[#0B1426] border border-slate-800/90 overflow-hidden"
      >
        <div className="px-5 sm:px-6 py-4 border-b border-slate-800/80">
          <h3
            id="rec-history-heading"
            className="font-display text-[15.5px] font-semibold text-slate-50 tracking-[-0.01em]"
          >
            Recommendation History
          </h3>
          <p className="mt-1 text-[12.5px] text-slate-400">
            Previously reviewed and dismissed recommendations ({history.length} total)
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-slate-800/80 text-[12px] font-medium text-slate-400 bg-[#081020]/50">
                <th scope="col" className="px-5 sm:px-6 py-3 font-medium">
                  Recommendation
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Category
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Outcome
                </th>
                <th scope="col" className="px-4 py-3 font-medium text-right">
                  Est. Savings
                </th>
                <th scope="col" className="px-4 py-3 font-medium text-right">
                  Updated
                </th>
                <th scope="col" className="px-5 sm:px-6 py-3 font-medium text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {history.map((h) => (
                <tr key={h.id} className="hover:bg-slate-800/25 transition-colors">
                  <td className="px-5 sm:px-6 py-3.5">
                    <p className="text-[13px] font-medium text-slate-100">{h.title}</p>
                    <p className="mt-0.5 text-[11.5px] font-mono text-slate-500">
                      {h.affectedFunction}
                      <span aria-hidden="true" className="mx-1.5 text-slate-700">
                        ·
                      </span>
                      <span className="font-sans text-slate-400">{h.outcomeNote}</span>
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-[12.5px] text-slate-300 whitespace-nowrap">
                    {h.category}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[12.5px] font-medium ${
                        h.action === 'Reviewed' ? 'text-emerald-400' : 'text-slate-400'
                      }`}
                    >
                      {h.action === 'Reviewed' ? (
                        <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />
                      ) : (
                        <Ban aria-hidden="true" className="h-3.5 w-3.5" />
                      )}
                      <span>{h.action}</span>
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[12.5px] text-slate-200 whitespace-nowrap">
                    {h.estimatedMonthlySavingsUsd > 0
                      ? `$${h.estimatedMonthlySavingsUsd}/mo`
                      : '—'}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[12px] text-slate-400 whitespace-nowrap">
                    {h.reviewedAt}
                  </td>
                  <td className="px-5 sm:px-6 py-3.5 text-right">
                    {h.originalItem ? (
                      <button
                        type="button"
                        onClick={() => handleRestore(h)}
                        className="inline-flex items-center gap-1 text-[12px] font-medium text-blue-400 hover:text-blue-300 cursor-pointer whitespace-nowrap"
                      >
                        <RotateCcw aria-hidden="true" className="h-3 w-3" />
                        <span>Restore</span>
                      </button>
                    ) : (
                      <span className="text-[12px] text-slate-600">Archived</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Slide-Over View Details Drawer */}
      {selectedRec && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rec-drawer-title"
        >
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
            onClick={() => setSelectedRecId(null)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-full max-w-[460px] h-full bg-[#091224] border-l border-slate-800 shadow-2xl shadow-black/70 flex flex-col">
            <header className="px-6 py-5 border-b border-slate-800 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[12px] text-slate-400 mb-2">
                  <PriorityLabel priority={selectedRec.priority} />
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <span>{selectedRec.category}</span>
                </div>
                <h3
                  id="rec-drawer-title"
                  className="font-display text-[17px] font-semibold text-slate-50 leading-snug"
                >
                  {selectedRec.title}
                </h3>
                <p className="mt-1 font-mono text-[12.5px] text-blue-400">
                  {selectedRec.affectedFunction} · {selectedRec.runtime} · {selectedRec.region}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRecId(null)}
                aria-label="Close recommendation details"
                className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 transition-colors cursor-pointer shrink-0"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              <div>
                <h4 className="text-[12px] font-medium text-slate-400 mb-1.5">Detected Problem</h4>
                <p className="text-[13.5px] leading-relaxed text-slate-200">
                  {selectedRec.detectedProblem}
                </p>
              </div>

              <dl className="divide-y divide-slate-800/80 border-y border-slate-800/80 text-[13px]">
                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-slate-400">Current Configuration</dt>
                  <dd className="font-mono text-slate-200 text-right">{selectedRec.currentConfig}</dd>
                </div>
                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-slate-400">Recommended Configuration</dt>
                  <dd className="font-mono text-sky-400 text-right">
                    {selectedRec.recommendedConfig}
                  </dd>
                </div>
                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-slate-400">Expected Performance</dt>
                  <dd className="font-medium text-slate-100 text-right">
                    {selectedRec.expectedPerformanceImprovement}
                  </dd>
                </div>
                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-slate-400">Estimated Monthly Savings</dt>
                  <dd className="font-mono tabular-nums font-semibold text-emerald-400 text-right">
                    {selectedRec.estimatedMonthlySavingsUsd > 0
                      ? `$${selectedRec.estimatedMonthlySavingsUsd}/mo (est.)`
                      : 'Quota efficiency'}
                  </dd>
                </div>
              </dl>

              <div>
                <h4 className="text-[12px] font-medium text-slate-400 mb-1.5">
                  Why This Is Suggested
                </h4>
                <p className="text-[13.5px] leading-relaxed text-slate-300">
                  {selectedRec.analysisRationale}
                </p>
              </div>

              <div>
                <h4 className="text-[12px] font-medium text-slate-400 mb-1.5">
                  Telemetry Evidence
                </h4>
                <p className="text-[13px] leading-relaxed text-slate-300">
                  {selectedRec.evidenceSummary}
                </p>
              </div>

              <div>
                <h4 className="text-[12px] font-medium text-slate-400 mb-1.5">
                  Rollout Guidance
                </h4>
                <p className="text-[13px] leading-relaxed text-slate-300">
                  {selectedRec.implementationNote}
                </p>
              </div>

              <p className="text-[12px] leading-relaxed text-slate-500">
                Sample estimate only — not guaranteed results or live AWS billing data.
              </p>
            </div>

            <footer className="px-6 py-4 border-t border-slate-800 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleMarkReviewed(selectedRec)}
                className="flex-1 h-10 rounded-lg bg-blue-600 hover:bg-blue-500 text-[13.5px] font-medium text-white inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Check aria-hidden="true" className="h-4 w-4" />
                <span>Mark as Reviewed</span>
              </button>
              <button
                type="button"
                onClick={() => handleDismiss(selectedRec)}
                className="h-10 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 text-[13.5px] font-medium text-slate-200 border border-slate-700 transition-colors cursor-pointer"
              >
                Dismiss
              </button>
            </footer>
          </aside>
        </div>
      )}
    </div>
  );
}
