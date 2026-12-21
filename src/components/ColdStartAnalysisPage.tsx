import { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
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
  OctagonAlert,
  TrendingDown,
  TrendingUp,
  Minus,
} from 'lucide-react';
import {
  COLD_START_TIME_RANGES,
  COLD_START_DATA_BY_RANGE,
  BASE_COLD_START_ROWS,
  COLD_START_RUNTIMES,
  COLD_START_INSIGHTS,
  COLD_START_CAUSES,
  COLD_START_SUGGESTIONS,
  type ColdStartTimeRange,
  type ColdStartStatus,
} from '../data/coldStartData';

interface ColdStartAnalysisPageProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

type SortField = 'name' | 'coldStartCount' | 'avgDurationMs' | 'maxDurationMs';
type SortDir = 'asc' | 'desc';

const STATUS_FILTERS: ReadonlyArray<'All' | ColdStartStatus> = [
  'All',
  'Optimal',
  'Elevated',
  'Critical',
];

const AXIS_TICK = { fill: '#64748B', fontSize: 11, fontFamily: 'var(--font-mono)' };
const GRID_COLOR = 'rgba(148, 163, 184, 0.1)';

function formatCompact(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(value >= 100_000 ? 0 : 1)}K`;
  return Math.round(value).toLocaleString();
}

interface TooltipEntry {
  name?: string;
  value?: number | string;
  color?: string;
  dataKey?: string;
}

function ColdStartTooltip({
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

function StatusLabel({ status }: { status: ColdStartStatus }) {
  const cfg =
    status === 'Optimal'
      ? { icon: CheckCircle2, color: 'text-emerald-400' }
      : status === 'Elevated'
        ? { icon: AlertTriangle, color: 'text-amber-400' }
        : { icon: OctagonAlert, color: 'text-rose-400' };
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 text-[12.5px] font-medium whitespace-nowrap ${cfg.color}`}>
      <Icon aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
      <span>{status}</span>
    </span>
  );
}

export function ColdStartAnalysisPage({
  searchQuery,
  onSearchChange,
}: ColdStartAnalysisPageProps) {
  const [timeRange, setTimeRange] = useState<ColdStartTimeRange>('24h');
  const [statusFilter, setStatusFilter] = useState<'All' | ColdStartStatus>('All');
  const [runtimeFilter, setRuntimeFilter] = useState<string>('All Runtimes');
  const [sortField, setSortField] = useState<SortField>('coldStartCount');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  const data = COLD_START_DATA_BY_RANGE[timeRange];

  const scaledRows = useMemo(
    () =>
      BASE_COLD_START_ROWS.map((row) => ({
        ...row,
        coldStartCount: Math.max(20, Math.round(row.coldStartCount * data.countScale)),
        avgDurationMs: Math.round(row.avgDurationMs * data.durationScale),
        maxDurationMs: Math.round(row.maxDurationMs * data.durationScale),
      })),
    [data.countScale, data.durationScale]
  );

  const mostAffected = useMemo(() => scaledRows.slice(0, 4), [scaledRows]);
  const maxAffectedCount = mostAffected[0]?.coldStartCount || 1;

  const filteredRows = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return scaledRows
      .filter((row) => {
        if (statusFilter !== 'All' && row.status !== statusFilter) return false;
        if (runtimeFilter !== 'All Runtimes' && row.runtime !== runtimeFilter) return false;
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
  }, [scaledRows, searchQuery, statusFilter, runtimeFilter, sortField, sortDir]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir(field === 'name' ? 'asc' : 'desc');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Time Filters */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-[22px] sm:text-[24px] font-semibold tracking-[-0.02em] text-slate-50 leading-tight">
            Cold Start Analysis
          </h2>
          <p className="mt-1 text-[13.5px] text-slate-400">
            Initialization overhead, runtime bootstrap delays, and mitigation opportunities
            <span aria-hidden="true" className="mx-2 text-slate-600">
              ·
            </span>
            {data.label}
          </p>
        </div>

        <div
          role="group"
          aria-label="Select cold start time range"
          className="inline-flex items-center self-start sm:self-auto p-1 rounded-lg bg-[#0B1426] border border-slate-800 shrink-0 overflow-x-auto max-w-full"
        >
          {COLD_START_TIME_RANGES.map((opt) => {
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
        aria-label="Cold start summary metrics"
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

      {/* Cold Start Analytics Charts */}
      <section aria-label="Cold start analytics charts" className="space-y-5">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {/* Cold Starts Over Time */}
          <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6 flex flex-col min-w-0">
            <header className="flex flex-wrap items-start justify-between gap-3 mb-5">
              <div>
                <h3 className="font-display text-[15px] font-semibold text-slate-50 tracking-[-0.01em]">
                  Cold Starts Over Time
                </h3>
                <p className="mt-1 text-[12.5px] text-slate-400">
                  Cold start occurrences and average init duration ({data.label.toLowerCase()})
                </p>
              </div>
              <div className="flex items-center gap-4 text-[12px] text-slate-400">
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <span className="h-2 w-2 rounded-xs bg-amber-400" aria-hidden="true" />
                  <span>Cold starts</span>
                </span>
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <span className="h-2 w-2 rounded-xs bg-blue-500" aria-hidden="true" />
                  <span>Avg init (ms)</span>
                </span>
              </div>
            </header>
            <div className="h-[255px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.overTime} margin={{ top: 6, right: 12, left: -10, bottom: 0 }}>
                  <CartesianGrid stroke={GRID_COLOR} vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="time" tick={AXIS_TICK} axisLine={false} tickLine={false} dy={8} />
                  <YAxis
                    yAxisId="left"
                    tick={AXIS_TICK}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={formatCompact}
                    width={48}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tick={{ ...AXIS_TICK, fill: '#60A5FA' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v: number) => `${v}ms`}
                    width={52}
                  />
                  <Tooltip
                    cursor={{ stroke: 'rgba(148,163,184,0.22)', strokeWidth: 1 }}
                    content={
                      <ColdStartTooltip
                        formatFn={(val, name) =>
                          name.toLowerCase().includes('init')
                            ? `${val.toLocaleString()} ms`
                            : val.toLocaleString()
                        }
                      />
                    }
                  />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="coldStarts"
                    name="Cold starts"
                    stroke="#FBBF24"
                    strokeWidth={2.25}
                    dot={false}
                    activeDot={{ r: 4, fill: '#FBBF24', stroke: '#0B1426', strokeWidth: 2 }}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="avgInitMs"
                    name="Avg init duration"
                    stroke="#3B82F6"
                    strokeWidth={1.75}
                    strokeDasharray="4 4"
                    dot={false}
                    activeDot={{ r: 3.5, fill: '#3B82F6', stroke: '#0B1426', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </article>

          {/* Cold Start Duration Distribution */}
          <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6 flex flex-col min-w-0">
            <header className="mb-5">
              <h3 className="font-display text-[15px] font-semibold text-slate-50 tracking-[-0.01em]">
                Cold Start Duration Distribution
              </h3>
              <p className="mt-1 text-[12.5px] text-slate-400">
                Frequency of cold start events grouped by initialization latency bucket
              </p>
            </header>
            <div className="h-[255px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.distribution} margin={{ top: 6, right: 12, left: -10, bottom: 0 }}>
                  <CartesianGrid stroke={GRID_COLOR} vertical={false} strokeDasharray="3 3" />
                  <XAxis
                    dataKey="range"
                    tick={{ ...AXIS_TICK, fontSize: 10.5 }}
                    axisLine={false}
                    tickLine={false}
                    dy={8}
                  />
                  <YAxis
                    tick={AXIS_TICK}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={formatCompact}
                    width={48}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(148, 163, 184, 0.06)' }}
                    content={<ColdStartTooltip unit=" events" />}
                  />
                  <Bar
                    dataKey="count"
                    name="Cold starts"
                    fill="#3B82F6"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={42}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </article>
        </div>

        {/* Cold Starts by Lambda Function (Full-Width Horizontal Bar Chart) */}
        <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6 flex flex-col min-w-0">
          <header className="flex flex-wrap items-start justify-between gap-3 mb-5">
            <div>
              <h3 className="font-display text-[15px] font-semibold text-slate-50 tracking-[-0.01em]">
                Cold Starts by Lambda Function
              </h3>
              <p className="mt-1 text-[12.5px] text-slate-400">
                Functions generating the highest volume of cold start events ({data.label.toLowerCase()})
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[12px] text-slate-400 whitespace-nowrap">
              <span className="h-2 w-2 rounded-xs bg-sky-400" aria-hidden="true" />
              <span>Cold start count</span>
            </span>
          </header>
          <div className="h-[245px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.byFunction}
                layout="vertical"
                margin={{ top: 4, right: 24, left: 6, bottom: 0 }}
              >
                <CartesianGrid stroke={GRID_COLOR} horizontal={false} strokeDasharray="3 3" />
                <XAxis
                  type="number"
                  tick={AXIS_TICK}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={formatCompact}
                />
                <YAxis
                  type="category"
                  dataKey="fn"
                  tick={{ fill: '#CBD5E1', fontSize: 11.5, fontFamily: 'var(--font-mono)' }}
                  axisLine={false}
                  tickLine={false}
                  width={136}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(148, 163, 184, 0.05)' }}
                  content={
                    <ColdStartTooltip
                      formatFn={(val) => `${val.toLocaleString()} cold starts`}
                    />
                  }
                />
                <Bar
                  dataKey="count"
                  name="Cold starts"
                  fill="#38BDF8"
                  radius={[0, 4, 4, 0]}
                  barSize={18}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>

      {/* Cold Start Details Table */}
      <section
        aria-labelledby="cold-start-table-heading"
        className="rounded-xl bg-[#0B1426] border border-slate-800/90 overflow-hidden"
      >
        <div className="px-5 sm:px-6 py-4 border-b border-slate-800/80 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h3
                id="cold-start-table-heading"
                className="font-display text-[15px] font-semibold text-slate-50 tracking-[-0.01em]"
              >
                Cold Start Details
              </h3>
              <p className="mt-0.5 text-[12.5px] text-slate-400">
                Showing {filteredRows.length} of {scaledRows.length} functions (
                {data.label.toLowerCase()})
              </p>
            </div>

            <div
              role="group"
              aria-label="Filter cold start status"
              className="inline-flex items-center p-1 rounded-lg bg-[#070D1B] border border-slate-800 self-start lg:self-auto"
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

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1 min-w-0 max-w-md">
              <Search
                aria-hidden="true"
                className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Filter by function name, runtime, or region…"
                aria-label="Filter cold start details"
                className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#070D1B] border border-slate-800 text-[13px] text-slate-100 placeholder:text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 focus-visible:border-blue-500"
              />
            </div>

            <select
              value={runtimeFilter}
              onChange={(e) => setRuntimeFilter(e.target.value)}
              aria-label="Filter by runtime"
              className="h-9 px-3 rounded-lg bg-[#070D1B] border border-slate-800 text-[13px] text-slate-200 cursor-pointer self-start sm:self-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 focus-visible:border-blue-500"
            >
              {COLD_START_RUNTIMES.map((runtime) => (
                <option key={runtime} value={runtime} className="bg-[#0B1426] text-slate-100">
                  {runtime}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredRows.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-[14px] font-medium text-slate-200">No matching functions found</p>
            <p className="mt-1 text-[13px] text-slate-400">
              Try resetting your search query, runtime filter, or status selection.
            </p>
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                setStatusFilter('All');
                setRuntimeFilter('All Runtimes');
              }}
              className="mt-4 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-[13px] font-medium text-slate-100 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[840px]">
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
                  <th scope="col" className="px-4 py-3 font-medium">
                    Runtime
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('coldStartCount')}
                      className={`inline-flex items-center gap-1 hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap ${
                        sortField === 'coldStartCount' ? 'text-blue-400' : ''
                      }`}
                    >
                      <span>Cold Start Count</span>
                      <ArrowUpDown aria-hidden="true" className="h-3 w-3" />
                    </button>
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('avgDurationMs')}
                      className={`inline-flex items-center gap-1 hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap ${
                        sortField === 'avgDurationMs' ? 'text-blue-400' : ''
                      }`}
                    >
                      <span>Average Duration</span>
                      <ArrowUpDown aria-hidden="true" className="h-3 w-3" />
                    </button>
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('maxDurationMs')}
                      className={`inline-flex items-center gap-1 hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap ${
                        sortField === 'maxDurationMs' ? 'text-blue-400' : ''
                      }`}
                    >
                      <span>Maximum Duration</span>
                      <ArrowUpDown aria-hidden="true" className="h-3 w-3" />
                    </button>
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium text-right">
                    Last Detected
                  </th>
                  <th scope="col" className="px-5 sm:px-6 py-3 font-medium">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredRows.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-slate-800/30 transition-colors duration-100"
                  >
                    <td className="px-5 sm:px-6 py-3.5">
                      <div className="font-mono text-[13px] font-medium text-slate-100">
                        {row.name}
                      </div>
                      <div className="mt-0.5 text-[11.5px] text-slate-500">
                        {row.region}
                        <span aria-hidden="true" className="mx-1.5 text-slate-700">
                          ·
                        </span>
                        <span className="font-mono tabular-nums">
                          {row.coldStartPct.toFixed(2)}% rate
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-[13px] text-slate-300 whitespace-nowrap">
                      {row.runtime}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[13px] text-slate-200">
                      {row.coldStartCount.toLocaleString()}
                    </td>
                    <td
                      className={`px-4 py-3.5 text-right font-mono tabular-nums text-[13px] ${
                        row.avgDurationMs >= 1000
                          ? 'text-rose-400 font-medium'
                          : row.avgDurationMs >= 550
                            ? 'text-amber-400'
                            : 'text-slate-200'
                      }`}
                    >
                      {row.avgDurationMs.toLocaleString()} ms
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[13px] text-slate-300">
                      {row.maxDurationMs.toLocaleString()} ms
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[12px] text-slate-400 whitespace-nowrap">
                      {row.lastDetected}
                    </td>
                    <td className="px-5 sm:px-6 py-3.5">
                      <StatusLabel status={row.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Insights, Causes & Optimization Suggestions (2x2 Grid) */}
      <section aria-labelledby="cold-start-insights-heading" className="space-y-4">
        <div>
          <h3
            id="cold-start-insights-heading"
            className="font-display text-[17px] font-semibold tracking-[-0.015em] text-slate-50"
          >
            Cold Start Diagnostics & Optimization
          </h3>
          <p className="mt-1 text-[13px] text-slate-400">
            Highest-impact workloads, observed runtime patterns, root causes, and recommended
            mitigations
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {/* Functions Most Affected */}
          <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6">
            <h4 className="font-display text-[14.5px] font-semibold text-slate-100 mb-4">
              Functions Most Affected by Cold Starts
            </h4>
            <div className="space-y-4">
              {mostAffected.map((fn) => {
                const widthPct = Math.max(12, Math.round((fn.coldStartCount / maxAffectedCount) * 100));
                return (
                  <div key={fn.id}>
                    <div className="flex items-baseline justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-mono text-[13px] font-medium text-slate-100 truncate">
                          {fn.name}
                        </p>
                        <p className="text-[11.5px] text-slate-500">
                          {fn.runtime}
                          <span aria-hidden="true" className="mx-1.5 text-slate-700">
                            ·
                          </span>
                          <span className="font-mono tabular-nums">
                            {fn.coldStartPct.toFixed(2)}% cold rate
                          </span>
                        </p>
                      </div>
                      <div className="text-right shrink-0 font-mono tabular-nums">
                        <span className="text-[13px] font-medium text-slate-100">
                          {fn.coldStartCount.toLocaleString()}
                        </span>
                        <span className="mx-1.5 text-slate-700" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-[12px] text-amber-400">
                          {fn.avgDurationMs.toLocaleString()} ms
                        </span>
                      </div>
                    </div>
                    <div
                      className="mt-2 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden"
                      aria-hidden="true"
                    >
                      <div
                        className="h-full rounded-full bg-amber-400"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </article>

          {/* Cold Start Performance Insights */}
          <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6">
            <h4 className="font-display text-[14.5px] font-semibold text-slate-100 mb-4">
              Cold Start Performance Insights
            </h4>
            <div className="divide-y divide-slate-800/80">
              {COLD_START_INSIGHTS.map((item) => (
                <div key={item.id} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-[13px] font-semibold text-slate-100 leading-snug">
                      {item.title}
                    </p>
                    <span className="font-mono tabular-nums text-[12px] font-medium text-sky-400 whitespace-nowrap shrink-0">
                      {item.metric}
                    </span>
                  </div>
                  <p className="mt-1 text-[12.5px] text-slate-400 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </article>

          {/* Possible Causes */}
          <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6">
            <h4 className="font-display text-[14.5px] font-semibold text-slate-100 mb-4">
              Possible Causes
            </h4>
            <div className="divide-y divide-slate-800/80">
              {COLD_START_CAUSES.map((item) => (
                <div key={item.id} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-[13px] font-semibold text-slate-100">{item.cause}</p>
                    <span className="text-[12px] text-slate-400 whitespace-nowrap shrink-0">
                      {item.affectedCount} functions
                    </span>
                  </div>
                  <p className="mt-1 text-[12.5px] text-slate-400 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </article>

          {/* Optimization Suggestions */}
          <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6">
            <h4 className="font-display text-[14.5px] font-semibold text-slate-100 mb-4">
              Optimization Suggestions
            </h4>
            <div className="divide-y divide-slate-800/80">
              {COLD_START_SUGGESTIONS.map((item) => (
                <div key={item.id} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-[13px] font-semibold text-slate-100 leading-snug">
                      {item.action}
                    </p>
                    <span className="font-mono tabular-nums text-[12px] font-medium text-emerald-400 whitespace-nowrap shrink-0">
                      {item.expectedImpact}
                    </span>
                  </div>
                  <p className="mt-1 text-[12px] font-mono text-slate-400">{item.target}</p>
                </div>
              ))}
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
