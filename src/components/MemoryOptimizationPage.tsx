import { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  ComposedChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  Search,
  ArrowUpDown,
  CheckCircle2,
  AlertTriangle,
  TrendingDown,
  TrendingUp,
  Minus,
  Check,
} from 'lucide-react';
import {
  MEMORY_TIME_RANGES,
  MEMORY_DATA_BY_RANGE,
  MEMORY_COMPARISON_PROFILES,
  BASE_MEMORY_ROWS,
  MEMORY_SUGGESTIONS,
  type MemoryTimeRange,
  type MemoryOptStatus,
} from '../data/memoryData';

interface MemoryOptimizationPageProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

type SortField =
  | 'name'
  | 'allocatedMb'
  | 'peakUsedMb'
  | 'avgUsedMb'
  | 'executionDurationMs'
  | 'recommendedMb';
type SortDir = 'asc' | 'desc';

const STATUS_FILTERS: ReadonlyArray<'All' | MemoryOptStatus> = [
  'All',
  'Overallocated',
  'Underprovisioned',
  'Optimal',
];

const AXIS_TICK = { fill: '#64748B', fontSize: 11, fontFamily: 'var(--font-mono)' };
const GRID_COLOR = 'rgba(148, 163, 184, 0.1)';

interface TooltipEntry {
  name?: string;
  value?: number | string;
  color?: string;
  dataKey?: string;
}

function MemoryTooltip({
  active,
  payload,
  label,
  unit = '',
  formatFn,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string;
  unit?: string;
  formatFn?: (val: number, name: string) => string;
}) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-lg bg-[#081020]/95 border border-slate-700/80 px-3.5 py-2.5 shadow-xl shadow-black/50 backdrop-blur-sm">
      {label && <p className="text-[12px] font-medium text-slate-300 mb-1.5">{label}</p>}
      <div className="space-y-1">
        {payload.map((entry, idx) => {
          const val = typeof entry.value === 'number' ? entry.value : Number(entry.value ?? 0);
          const name = String(entry.name ?? entry.dataKey ?? '');
          return (
            <div key={`${name}-${idx}`} className="flex items-center justify-between gap-5 text-[12px]">
              <span className="inline-flex items-center gap-2 text-slate-400">
                <span
                  className="inline-block h-2 w-2 rounded-sm shrink-0"
                  style={{ backgroundColor: entry.color || '#3B82F6' }}
                  aria-hidden="true"
                />
                <span>{name}</span>
              </span>
              <span className="font-mono tabular-nums font-medium text-slate-100">
                {formatFn ? formatFn(val, name) : `${val.toLocaleString()}${unit}`}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StatusLabel({ status }: { status: MemoryOptStatus }) {
  const cfg =
    status === 'Optimal'
      ? { icon: CheckCircle2, color: 'text-emerald-400' }
      : status === 'Overallocated'
        ? { icon: TrendingDown, color: 'text-sky-400' }
        : { icon: AlertTriangle, color: 'text-amber-400' };
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 text-[12.5px] font-medium whitespace-nowrap ${cfg.color}`}>
      <Icon aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
      <span>{status}</span>
    </span>
  );
}

export function MemoryOptimizationPage({
  searchQuery,
  onSearchChange,
}: MemoryOptimizationPageProps) {
  const [timeRange, setTimeRange] = useState<MemoryTimeRange>('24h');
  const [selectedProfileId, setSelectedProfileId] = useState<string>(MEMORY_COMPARISON_PROFILES[0].id);
  const [statusFilter, setStatusFilter] = useState<'All' | MemoryOptStatus>('All');
  const [sortField, setSortField] = useState<SortField>('allocatedMb');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [queuedSuggestions, setQueuedSuggestions] = useState<Record<string, boolean>>({});

  const data = MEMORY_DATA_BY_RANGE[timeRange];

  const activeProfile = useMemo(
    () =>
      MEMORY_COMPARISON_PROFILES.find((p) => p.id === selectedProfileId) ??
      MEMORY_COMPARISON_PROFILES[0],
    [selectedProfileId]
  );

  const scaledRows = useMemo(
    () =>
      BASE_MEMORY_ROWS.map((row) => ({
        ...row,
        peakUsedMb: Math.min(row.allocatedMb, Math.round(row.peakUsedMb * data.usageFactor)),
        avgUsedMb: Math.min(row.allocatedMb, Math.round(row.avgUsedMb * data.usageFactor)),
        executionDurationMs: Math.round(row.executionDurationMs * data.durationFactor),
      })),
    [data.usageFactor, data.durationFactor]
  );

  const overallocatedFunctions = useMemo(
    () => scaledRows.filter((r) => r.status === 'Overallocated'),
    [scaledRows]
  );

  const memoryIntensiveFunctions = useMemo(
    () => [...scaledRows].sort((a, b) => b.peakUsedMb - a.peakUsedMb).slice(0, 4),
    [scaledRows]
  );

  const underutilizedFunctions = useMemo(
    () =>
      [...scaledRows]
        .filter((r) => r.peakUsedMb / r.allocatedMb < 0.48)
        .sort((a, b) => a.peakUsedMb / a.allocatedMb - b.peakUsedMb / b.allocatedMb),
    [scaledRows]
  );

  const filteredRows = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return scaledRows
      .filter((row) => {
        if (statusFilter !== 'All' && row.status !== statusFilter) return false;
        if (!query) return true;
        return (
          row.name.toLowerCase().includes(query) ||
          row.runtime.toLowerCase().includes(query) ||
          row.region.toLowerCase().includes(query) ||
          row.status.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        if (sortField === 'name') {
          return sortDir === 'asc'
            ? a.name.localeCompare(b.name)
            : b.name.localeCompare(a.name);
        }
        const diff = a[sortField] - b[sortField];
        return sortDir === 'asc' ? diff : -diff;
      });
  }, [scaledRows, searchQuery, statusFilter, sortField, sortDir]);

  const queuedCount = useMemo(
    () => Object.values(queuedSuggestions).filter(Boolean).length,
    [queuedSuggestions]
  );

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir(field === 'name' ? 'asc' : 'desc');
    }
  };

  const toggleSuggestion = (id: string) => {
    setQueuedSuggestions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      {/* Header & Time Filters */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-[22px] sm:text-[24px] font-semibold tracking-[-0.02em] text-slate-50 leading-tight">
            Memory Optimization
          </h2>
          <p className="mt-1 text-[13.5px] text-slate-400">
            Memory-to-CPU power tuning, allocation efficiency, and Lambda cost savings
            <span aria-hidden="true" className="mx-2 text-slate-600">
              ·
            </span>
            {data.label}
          </p>
        </div>

        <div
          role="group"
          aria-label="Select memory optimization time range"
          className="inline-flex items-center self-start sm:self-auto p-1 rounded-lg bg-[#0B1426] border border-slate-800 shrink-0 overflow-x-auto max-w-full"
        >
          {MEMORY_TIME_RANGES.map((opt) => {
            const active = timeRange === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTimeRange(opt.id)}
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
      </div>

      {/* 4 Summary Cards */}
      <section
        aria-label="Memory summary metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5"
      >
        {data.summary.map((card) => {
          const DeltaIcon =
            card.deltaTone === 'positive'
              ? TrendingDown
              : card.deltaTone === 'negative'
                ? TrendingUp
                : Minus;

          const deltaColor =
            card.deltaTone === 'positive'
              ? 'text-emerald-400'
              : card.deltaTone === 'negative'
                ? 'text-amber-400'
                : 'text-slate-400';

          return (
            <article
              key={card.id}
              className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 flex flex-col justify-between transition-colors hover:border-slate-700/90"
            >
              <div className="flex items-start justify-between gap-2.5">
                <h3 className="text-[13px] font-medium text-slate-400 leading-snug">
                  {card.label}
                </h3>
                <span
                  className={`inline-flex items-center gap-1 text-[12px] font-mono tabular-nums font-medium whitespace-nowrap shrink-0 ${deltaColor}`}
                >
                  <DeltaIcon aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>{card.delta}</span>
                </span>
              </div>
              <div className="mt-3">
                <p className="font-display font-semibold tabular-nums text-[28px] leading-none tracking-[-0.025em] text-slate-50">
                  {card.value}
                </p>
                <p className="mt-2.5 text-[12px] text-slate-500">
                  {card.sublabel}
                  <span aria-hidden="true" className="mx-1.5 text-slate-700">
                    ·
                  </span>
                  {data.comparisonLabel}
                </p>
              </div>
            </article>
          );
        })}
      </section>

      {/* Top Charts: Utilization Over Time + Usage by Function */}
      <section aria-label="Memory analytics charts" className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6 flex flex-col min-w-0">
          <header className="flex flex-wrap items-start justify-between gap-3 mb-5">
            <div>
              <h3 className="font-display text-[15px] font-semibold text-slate-50 tracking-[-0.01em]">
                Memory Utilization Over Time
              </h3>
              <p className="mt-1 text-[12.5px] text-slate-400">
                Fleet-wide average and peak memory utilization ({data.label.toLowerCase()})
              </p>
            </div>
            <div className="flex items-center gap-4 text-[12px] text-slate-400">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="h-2 w-2 rounded-xs bg-sky-400" aria-hidden="true" />
                <span>Peak %</span>
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="h-2 w-2 rounded-xs bg-blue-500" aria-hidden="true" />
                <span>Average %</span>
              </span>
            </div>
          </header>
          <div className="h-[250px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={data.utilizationOverTime}
                margin={{ top: 6, right: 12, left: -10, bottom: 0 }}
              >
                <CartesianGrid stroke={GRID_COLOR} vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="time" tick={AXIS_TICK} axisLine={false} tickLine={false} dy={8} />
                <YAxis
                  tick={AXIS_TICK}
                  axisLine={false}
                  tickLine={false}
                  domain={[0, 100]}
                  tickFormatter={(v: number) => `${v}%`}
                  width={46}
                />
                <Tooltip
                  cursor={{ stroke: 'rgba(148,163,184,0.22)', strokeWidth: 1 }}
                  content={<MemoryTooltip unit="%" />}
                />
                <Line
                  type="monotone"
                  dataKey="peakPct"
                  name="Peak utilization"
                  stroke="#38BDF8"
                  strokeWidth={1.75}
                  strokeDasharray="4 4"
                  dot={false}
                  activeDot={{ r: 3.5, fill: '#38BDF8', stroke: '#0B1426', strokeWidth: 2 }}
                />
                <Line
                  type="monotone"
                  dataKey="avgPct"
                  name="Average utilization"
                  stroke="#3B82F6"
                  strokeWidth={2.25}
                  dot={false}
                  activeDot={{ r: 4, fill: '#3B82F6', stroke: '#0B1426', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>

        {/* Memory Usage by Lambda Function */}
        <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6 flex flex-col min-w-0">
          <header className="flex flex-wrap items-start justify-between gap-3 mb-5">
            <div>
              <h3 className="font-display text-[15px] font-semibold text-slate-50 tracking-[-0.01em]">
                Memory Usage by Lambda Function
              </h3>
              <p className="mt-1 text-[12.5px] text-slate-400">
                Allocated vs. peak and average memory consumption (MB)
              </p>
            </div>
            <div className="flex items-center gap-4 text-[12px] text-slate-400">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="h-2 w-2 rounded-xs bg-slate-600" aria-hidden="true" />
                <span>Allocated</span>
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="h-2 w-2 rounded-xs bg-sky-400" aria-hidden="true" />
                <span>Peak used</span>
              </span>
            </div>
          </header>
          <div className="h-[250px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.usageByFunction}
                layout="vertical"
                margin={{ top: 4, right: 18, left: 6, bottom: 0 }}
                barGap={-14}
              >
                <CartesianGrid stroke={GRID_COLOR} horizontal={false} strokeDasharray="3 3" />
                <XAxis
                  type="number"
                  tick={AXIS_TICK}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => `${v}`}
                />
                <YAxis
                  type="category"
                  dataKey="fn"
                  tick={{ fill: '#CBD5E1', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                  axisLine={false}
                  tickLine={false}
                  width={124}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(148, 163, 184, 0.05)' }}
                  content={<MemoryTooltip unit=" MB" />}
                />
                <Bar
                  dataKey="allocatedMb"
                  name="Allocated"
                  fill="#1E293B"
                  radius={[0, 4, 4, 0]}
                  barSize={14}
                />
                <Bar
                  dataKey="peakUsedMb"
                  name="Peak used"
                  fill="#38BDF8"
                  radius={[0, 4, 4, 0]}
                  barSize={14}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>

      {/* Memory vs Execution Duration + Memory Optimization Comparison */}
      <section className="grid grid-cols-1 xl:grid-cols-[1.35fr_1fr] gap-5">
        {/* Memory vs Execution Duration Chart */}
        <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6 flex flex-col min-w-0">
          <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-5">
            <div>
              <h3 className="font-display text-[15px] font-semibold text-slate-50 tracking-[-0.01em]">
                Memory vs Execution Duration
              </h3>
              <p className="mt-1 text-[12.5px] text-slate-400">
                Simulated latency and cost per 1M invocations across memory tiers
              </p>
            </div>
            <select
              value={selectedProfileId}
              onChange={(e) => setSelectedProfileId(e.target.value)}
              aria-label="Select Lambda function for power tuning comparison"
              className="h-8.5 px-3 rounded-lg bg-[#070D1B] border border-slate-700/80 text-[12.5px] font-mono text-slate-100 cursor-pointer self-start focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60"
            >
              {MEMORY_COMPARISON_PROFILES.map((profile) => (
                <option
                  key={profile.id}
                  value={profile.id}
                  className="bg-[#0B1426] text-slate-100"
                >
                  {profile.label}
                </option>
              ))}
            </select>
          </header>

          <div className="h-[250px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={activeProfile.curve}
                margin={{ top: 6, right: 12, left: -8, bottom: 0 }}
              >
                <CartesianGrid stroke={GRID_COLOR} vertical={false} strokeDasharray="3 3" />
                <XAxis
                  dataKey="memoryLabel"
                  tick={AXIS_TICK}
                  axisLine={false}
                  tickLine={false}
                  dy={8}
                />
                <YAxis
                  yAxisId="left"
                  tick={AXIS_TICK}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => `${v}ms`}
                  width={54}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ ...AXIS_TICK, fill: '#38BDF8' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => `$${v}`}
                  width={44}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(148, 163, 184, 0.05)' }}
                  content={
                    <MemoryTooltip
                      formatFn={(val, name) =>
                        name.toLowerCase().includes('cost')
                          ? `$${val.toFixed(2)} / 1M`
                          : `${val.toLocaleString()} ms`
                      }
                    />
                  }
                />
                <Bar
                  yAxisId="right"
                  dataKey="costPerMillion"
                  name="Est. cost / 1M"
                  fill="#1E40AF"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={38}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="durationMs"
                  name="Duration"
                  stroke="#38BDF8"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: '#38BDF8', stroke: '#0B1426', strokeWidth: 2 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </article>

        {/* Memory Optimization Comparison Panel */}
        <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6 flex flex-col justify-between min-w-0">
          <div>
            <header className="mb-4">
              <h3 className="font-display text-[15px] font-semibold text-slate-50 tracking-[-0.01em]">
                Memory Optimization Comparison
              </h3>
              <p className="mt-1 font-mono text-[12px] text-blue-400 truncate">
                {activeProfile.label}
              </p>
            </header>

            <dl className="divide-y divide-slate-800/80 border-y border-slate-800/80">
              <div className="py-3 flex items-center justify-between gap-4">
                <dt className="text-[13px] text-slate-400">Current Memory Allocation</dt>
                <dd className="font-mono tabular-nums text-[13.5px] font-medium text-slate-200">
                  {activeProfile.currentMemoryMb}
                </dd>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <dt className="text-[13px] text-slate-400">Recommended Memory Allocation</dt>
                <dd className="font-mono tabular-nums text-[13.5px] font-semibold text-sky-400">
                  {activeProfile.recommendedMemoryMb}
                </dd>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <dt className="text-[13px] text-slate-400">Current Execution Duration</dt>
                <dd className="font-mono tabular-nums text-[13.5px] font-medium text-slate-200">
                  {activeProfile.currentDurationMs}
                </dd>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <dt className="text-[13px] text-slate-400">Expected Execution Duration</dt>
                <dd className="font-mono tabular-nums text-[13.5px] font-medium text-slate-100">
                  {activeProfile.expectedDurationMs}
                </dd>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <dt className="text-[13px] text-slate-400">Estimated Cost Difference</dt>
                <dd
                  className={`font-mono tabular-nums text-[13.5px] font-semibold ${
                    activeProfile.costTone === 'savings' ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {activeProfile.costDifference}
                </dd>
              </div>
            </dl>
          </div>

          <p className="mt-4 text-[12.5px] leading-relaxed text-slate-400">{activeProfile.note}</p>
        </article>
      </section>

      {/* Lambda Memory Details Table */}
      <section
        aria-labelledby="memory-table-heading"
        className="rounded-xl bg-[#0B1426] border border-slate-800/90 overflow-hidden"
      >
        <div className="px-5 sm:px-6 py-4 border-b border-slate-800/80 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h3
                id="memory-table-heading"
                className="font-display text-[15px] font-semibold text-slate-50 tracking-[-0.01em]"
              >
                Lambda Memory Details
              </h3>
              <p className="mt-0.5 text-[12.5px] text-slate-400">
                Showing {filteredRows.length} of {scaledRows.length} functions (
                {data.label.toLowerCase()})
              </p>
            </div>

            <div
              role="group"
              aria-label="Filter by memory optimization status"
              className="inline-flex items-center p-1 rounded-lg bg-[#070D1B] border border-slate-800 self-start lg:self-auto overflow-x-auto max-w-full"
            >
              {STATUS_FILTERS.map((status) => {
                const active = statusFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    aria-pressed={active}
                    className={`px-3 py-1 rounded-md text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 ${
                      active
                        ? 'bg-slate-800 text-slate-50'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative max-w-md">
            <Search
              aria-hidden="true"
              className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Filter by function name, runtime, or region…"
              aria-label="Filter memory details table"
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#070D1B] border border-slate-800 text-[13px] text-slate-100 placeholder:text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 focus-visible:border-blue-500"
            />
          </div>
        </div>

        {filteredRows.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-[14px] font-medium text-slate-200">No matching functions found</p>
            <p className="mt-1 text-[13px] text-slate-400">
              Clear your search term or pick a different optimization status filter.
            </p>
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                setStatusFilter('All');
              }}
              className="mt-4 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-[13px] font-medium text-slate-100 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[880px]">
              <thead>
                <tr className="border-b border-slate-800/80 text-[12px] font-medium text-slate-400 bg-[#081020]/50">
                  <th scope="col" className="px-5 sm:px-6 py-3 font-medium">
                    <button
                      type="button"
                      onClick={() => handleSort('name')}
                      className={`inline-flex items-center gap-1 hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap ${
                        sortField === 'name' ? 'text-blue-400' : ''
                      }`}
                    >
                      <span>Function Name</span>
                      <ArrowUpDown aria-hidden="true" className="h-3 w-3" />
                    </button>
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('allocatedMb')}
                      className={`inline-flex items-center gap-1 hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap ${
                        sortField === 'allocatedMb' ? 'text-blue-400' : ''
                      }`}
                    >
                      <span>Allocated Memory</span>
                      <ArrowUpDown aria-hidden="true" className="h-3 w-3" />
                    </button>
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('peakUsedMb')}
                      className={`inline-flex items-center gap-1 hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap ${
                        sortField === 'peakUsedMb' ? 'text-blue-400' : ''
                      }`}
                    >
                      <span>Peak Memory Used</span>
                      <ArrowUpDown aria-hidden="true" className="h-3 w-3" />
                    </button>
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('avgUsedMb')}
                      className={`inline-flex items-center gap-1 hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap ${
                        sortField === 'avgUsedMb' ? 'text-blue-400' : ''
                      }`}
                    >
                      <span>Average Memory Used</span>
                      <ArrowUpDown aria-hidden="true" className="h-3 w-3" />
                    </button>
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('executionDurationMs')}
                      className={`inline-flex items-center gap-1 hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap ${
                        sortField === 'executionDurationMs' ? 'text-blue-400' : ''
                      }`}
                    >
                      <span>Execution Duration</span>
                      <ArrowUpDown aria-hidden="true" className="h-3 w-3" />
                    </button>
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('recommendedMb')}
                      className={`inline-flex items-center gap-1 hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap ${
                        sortField === 'recommendedMb' ? 'text-blue-400' : ''
                      }`}
                    >
                      <span>Recommended Memory</span>
                      <ArrowUpDown aria-hidden="true" className="h-3 w-3" />
                    </button>
                  </th>
                  <th scope="col" className="px-5 sm:px-6 py-3 font-medium">
                    Optimization Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredRows.map((row) => {
                  const pct = Math.round((row.peakUsedMb / row.allocatedMb) * 100);
                  const deltaMb = row.recommendedMb - row.allocatedMb;
                  const barColor =
                    pct >= 85 ? 'bg-rose-500' : pct >= 70 ? 'bg-amber-400' : 'bg-sky-400';

                  return (
                    <tr
                      key={row.id}
                      className="hover:bg-slate-800/30 transition-colors duration-100"
                    >
                      <td className="px-5 sm:px-6 py-3.5">
                        <div className="font-mono text-[13px] font-medium text-slate-100">
                          {row.name}
                        </div>
                        <div className="mt-0.5 text-[11.5px] text-slate-500">
                          {row.runtime}
                          <span aria-hidden="true" className="mx-1.5 text-slate-700">
                            ·
                          </span>
                          {row.region}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[13px] text-slate-200">
                        {row.allocatedMb.toLocaleString()} MB
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex flex-col items-end gap-1.5 min-w-[118px]">
                          <span className="font-mono tabular-nums text-[12.5px] text-slate-200">
                            {row.peakUsedMb.toLocaleString()} MB ({pct}%)
                          </span>
                          <div
                            className="w-24 h-1.5 rounded-full bg-slate-800 overflow-hidden"
                            aria-hidden="true"
                          >
                            <div
                              className={`h-full rounded-full ${barColor}`}
                              style={{ width: `${Math.min(100, pct)}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[13px] text-slate-300">
                        {row.avgUsedMb.toLocaleString()} MB
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[13px] text-slate-200">
                        {row.executionDurationMs} ms
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[13px]">
                        <span className="text-slate-100 font-medium">
                          {row.recommendedMb.toLocaleString()} MB
                        </span>
                        {deltaMb !== 0 && (
                          <span
                            className={`block text-[11px] ${
                              deltaMb < 0 ? 'text-sky-400' : 'text-amber-400'
                            }`}
                          >
                            {deltaMb > 0 ? `+${deltaMb}` : deltaMb} MB
                          </span>
                        )}
                      </td>
                      <td className="px-5 sm:px-6 py-3.5">
                        <StatusLabel status={row.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Optimization Insights (2x2 Grid) */}
      <section aria-labelledby="memory-insights-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3
              id="memory-insights-heading"
              className="font-display text-[17px] font-semibold tracking-[-0.015em] text-slate-50"
            >
              Optimization Insights
            </h3>
            <p className="mt-1 text-[13px] text-slate-400">
              Overallocated tiers, memory-heavy workloads, underutilized pools, and tuning actions
            </p>
          </div>
          {queuedCount > 0 && (
            <p className="text-[12.5px] font-medium text-emerald-400">
              {queuedCount} of {MEMORY_SUGGESTIONS.length} preview changes queued
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {/* Overallocated Functions */}
          <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6">
            <h4 className="font-display text-[14.5px] font-semibold text-slate-100 mb-4">
              Overallocated Functions
            </h4>
            <div className="divide-y divide-slate-800/80">
              {overallocatedFunctions.map((fn) => (
                <div
                  key={fn.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-[13px] font-medium text-slate-100 truncate">
                      {fn.name}
                    </p>
                    <p className="mt-0.5 text-[12px] text-slate-500 font-mono tabular-nums">
                      {fn.allocatedMb} MB → {fn.recommendedMb} MB recommended
                    </p>
                  </div>
                  <span className="font-mono tabular-nums text-[12.5px] font-medium text-emerald-400 whitespace-nowrap shrink-0">
                    Save ${fn.monthlySavingsUsd.toFixed(0)}/mo
                  </span>
                </div>
              ))}
            </div>
          </article>

          {/* Memory Intensive Functions */}
          <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6">
            <h4 className="font-display text-[14.5px] font-semibold text-slate-100 mb-4">
              Memory Intensive Functions
            </h4>
            <div className="space-y-4">
              {memoryIntensiveFunctions.map((fn) => {
                const pct = Math.round((fn.peakUsedMb / fn.allocatedMb) * 100);
                return (
                  <div key={fn.id}>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-mono text-[13px] font-medium text-slate-100 truncate">
                        {fn.name}
                      </span>
                      <span className="font-mono tabular-nums text-[12.5px] text-slate-300 shrink-0">
                        {fn.peakUsedMb.toLocaleString()} MB peak{' '}
                        <span className={pct >= 85 ? 'text-rose-400' : 'text-amber-400'}>
                          ({pct}%)
                        </span>
                      </span>
                    </div>
                    <div
                      className="mt-2 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden"
                      aria-hidden="true"
                    >
                      <div
                        className={`h-full rounded-full ${pct >= 85 ? 'bg-rose-500' : 'bg-blue-500'}`}
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </article>

          {/* Underutilized Functions */}
          <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6">
            <h4 className="font-display text-[14.5px] font-semibold text-slate-100 mb-4">
              Underutilized Functions
            </h4>
            <div className="divide-y divide-slate-800/80">
              {underutilizedFunctions.map((fn) => {
                const pct = Math.round((fn.peakUsedMb / fn.allocatedMb) * 100);
                return (
                  <div
                    key={fn.id}
                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-[13px] font-medium text-slate-100 truncate">
                        {fn.name}
                      </p>
                      <p className="mt-0.5 text-[12px] text-slate-500 font-mono tabular-nums">
                        Avg {fn.avgUsedMb} MB · Peak {fn.peakUsedMb} MB of {fn.allocatedMb} MB
                      </p>
                    </div>
                    <span className="font-mono tabular-nums text-[12.5px] font-medium text-sky-400 whitespace-nowrap shrink-0">
                      {pct}% peak
                    </span>
                  </div>
                );
              })}
            </div>
          </article>

          {/* Memory Optimization Suggestions */}
          <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6">
            <h4 className="font-display text-[14.5px] font-semibold text-slate-100 mb-4">
              Memory Optimization Suggestions
            </h4>
            <div className="divide-y divide-slate-800/80">
              {MEMORY_SUGGESTIONS.map((item) => {
                const queued = Boolean(queuedSuggestions[item.id]);
                return (
                  <div
                    key={item.id}
                    className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span className="font-mono text-[13px] font-medium text-slate-100">
                          {item.fnName}
                        </span>
                        <span className="font-mono tabular-nums text-[12px] text-blue-400">
                          {item.changeLabel}
                        </span>
                      </div>
                      <p className="mt-1 text-[12px] text-slate-400 leading-relaxed">
                        {item.reason}
                        <span aria-hidden="true" className="mx-1.5 text-slate-700">
                          ·
                        </span>
                        <span className="text-emerald-400">{item.impactLabel}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSuggestion(item.id)}
                      aria-pressed={queued}
                      className={`h-8 px-3 rounded-md text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 ${
                        queued
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700'
                      }`}
                    >
                      {queued && <Check aria-hidden="true" className="h-3.5 w-3.5" />}
                      <span>{queued ? 'Queued' : 'Queue'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
