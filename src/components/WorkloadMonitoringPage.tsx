import { useState, useMemo, useEffect } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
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
  X,
  ChevronRight,
} from 'lucide-react';
import {
  MONITORING_TIME_RANGES,
  MONITORING_DATA_BY_RANGE,
  MONITORED_LAMBDA_FUNCTIONS,
  RUNTIME_OPTIONS,
  REGION_OPTIONS,
  type MonitoringTimeRange,
  type FunctionHealthStatus,
  type LambdaFunctionRow,
} from '../data/workloadMonitoringData';

interface WorkloadMonitoringPageProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

type SortField = 'name' | 'invocations' | 'avgDurationMs' | 'memoryPct' | 'errorRatePct';
type SortDir = 'asc' | 'desc';

const STATUS_FILTER_OPTIONS: ReadonlyArray<'All' | FunctionHealthStatus> = [
  'All',
  'Healthy',
  'Warning',
  'Critical',
];

const AXIS_TICK = { fill: '#64748B', fontSize: 11, fontFamily: 'var(--font-mono)' };
const GRID_COLOR = 'rgba(148, 163, 184, 0.1)';

function formatCompact(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(value >= 100_000 ? 0 : 1)}K`;
  return Math.round(value).toLocaleString();
}

interface TooltipPayloadEntry {
  name?: string;
  value?: number | string;
  color?: string;
  dataKey?: string;
}

function ChartTooltip({
  active,
  payload,
  label,
  unit = '',
  formatFn,
}: {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
  label?: string;
  unit?: string;
  formatFn?: (val: number) => string;
}) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-lg bg-[#081020]/95 border border-slate-700/80 px-3.5 py-2.5 shadow-xl shadow-black/50 backdrop-blur-sm">
      {label && <p className="text-[12px] font-medium text-slate-300 mb-1.5">{label}</p>}
      <div className="space-y-1">
        {payload.map((entry, idx) => {
          const numericVal = typeof entry.value === 'number' ? entry.value : Number(entry.value ?? 0);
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
                {formatFn ? formatFn(numericVal) : `${numericVal.toLocaleString()}${unit}`}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StatusLabel({ status }: { status: FunctionHealthStatus }) {
  const config =
    status === 'Healthy'
      ? { icon: CheckCircle2, className: 'text-emerald-400' }
      : status === 'Warning'
        ? { icon: AlertTriangle, className: 'text-amber-400' }
        : { icon: OctagonAlert, className: 'text-rose-400' };

  const Icon = config.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 text-[12.5px] font-medium whitespace-nowrap ${config.className}`}>
      <Icon aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
      <span>{status}</span>
    </span>
  );
}

export function WorkloadMonitoringPage({
  searchQuery,
  onSearchChange,
}: WorkloadMonitoringPageProps) {
  const [timeRange, setTimeRange] = useState<MonitoringTimeRange>('24h');
  const [statusFilter, setStatusFilter] = useState<'All' | FunctionHealthStatus>('All');
  const [runtimeFilter, setRuntimeFilter] = useState<string>('All Runtimes');
  const [regionFilter, setRegionFilter] = useState<string>('All Regions');
  const [sortField, setSortField] = useState<SortField>('invocations');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [selectedFnId, setSelectedFnId] = useState<string | null>(null);

  const rangeData = MONITORING_DATA_BY_RANGE[timeRange];

  const scaledFunctions = useMemo(
    () =>
      MONITORED_LAMBDA_FUNCTIONS.map((fn) => ({
        ...fn,
        invocations: Math.max(100, Math.round(fn.invocations * rangeData.invocationScale)),
        memoryPct: Math.round((fn.memoryUsedMb / fn.memoryAllocatedMb) * 100),
      })),
    [rangeData.invocationScale]
  );

  const statusCounts = useMemo(() => {
    const counts = { Healthy: 0, Warning: 0, Critical: 0 };
    for (const fn of scaledFunctions) {
      counts[fn.status] += 1;
    }
    return counts;
  }, [scaledFunctions]);

  const filteredFunctions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return scaledFunctions
      .filter((fn) => {
        if (statusFilter !== 'All' && fn.status !== statusFilter) return false;
        if (runtimeFilter !== 'All Runtimes' && fn.runtime !== runtimeFilter) return false;
        if (regionFilter !== 'All Regions' && fn.region !== regionFilter) return false;
        if (!query) return true;
        return (
          fn.name.toLowerCase().includes(query) ||
          fn.runtime.toLowerCase().includes(query) ||
          fn.region.toLowerCase().includes(query) ||
          fn.status.toLowerCase().includes(query)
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
  }, [scaledFunctions, searchQuery, statusFilter, runtimeFilter, regionFilter, sortField, sortDir]);

  const selectedFunction: (LambdaFunctionRow & { memoryPct: number }) | null = useMemo(
    () => scaledFunctions.find((fn) => fn.id === selectedFnId) ?? null,
    [scaledFunctions, selectedFnId]
  );

  useEffect(() => {
    if (!selectedFnId) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedFnId(null);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [selectedFnId]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    statusFilter !== 'All' ||
    runtimeFilter !== 'All Runtimes' ||
    regionFilter !== 'All Regions';

  const clearFilters = () => {
    onSearchChange('');
    setStatusFilter('All');
    setRuntimeFilter('All Runtimes');
    setRegionFilter('All Regions');
  };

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
      {/* Page Header & Time Range Selector */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-[22px] sm:text-[24px] font-semibold tracking-[-0.02em] text-slate-50 leading-tight">
            Workload Monitoring
          </h2>
          <p className="mt-1 text-[13.5px] text-slate-400">
            Invocation health, runtime duration, and concurrency usage across AWS Lambda functions
            <span aria-hidden="true" className="mx-2 text-slate-600">
              ·
            </span>
            {rangeData.label}
          </p>
        </div>

        <div
          role="group"
          aria-label="Select monitoring time range"
          className="inline-flex items-center self-start sm:self-auto p-1 rounded-lg bg-[#0B1426] border border-slate-800 shrink-0"
        >
          {MONITORING_TIME_RANGES.map((option) => {
            const active = timeRange === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setTimeRange(option.id)}
                aria-pressed={active}
                className={`px-3.5 py-1.5 rounded-md text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4 Summary Metric Cards */}
      <section
        aria-label="Workload summary metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5"
      >
        {rangeData.summary.map((card) => {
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
                  {rangeData.comparisonLabel}
                </p>
              </div>
            </article>
          );
        })}
      </section>

      {/* 2 Interactive Charts */}
      <section
        aria-label="Traffic and concurrency charts"
        className="grid grid-cols-1 xl:grid-cols-2 gap-5"
      >
        {/* Request Traffic Over Time */}
        <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6 flex flex-col min-w-0">
          <header className="flex flex-wrap items-start justify-between gap-3 mb-5">
            <div>
              <h3 className="font-display text-[15px] font-semibold text-slate-50 tracking-[-0.01em]">
                Request Traffic Over Time
              </h3>
              <p className="mt-1 text-[12.5px] text-slate-400">
                Total invocations and failed requests ({rangeData.label.toLowerCase()})
              </p>
            </div>
            <div className="flex items-center gap-4 text-[12px] text-slate-400">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="h-2 w-2 rounded-xs bg-blue-500" aria-hidden="true" />
                <span>Invocations</span>
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="h-2 w-2 rounded-xs bg-rose-500" aria-hidden="true" />
                <span>Failed</span>
              </span>
            </div>
          </header>
          <div className="h-[260px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={rangeData.traffic} margin={{ top: 6, right: 12, left: -8, bottom: 0 }}>
                <CartesianGrid stroke={GRID_COLOR} vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="time" tick={AXIS_TICK} axisLine={false} tickLine={false} dy={8} />
                <YAxis
                  yAxisId="left"
                  tick={AXIS_TICK}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={formatCompact}
                  width={52}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ ...AXIS_TICK, fill: '#FB7185' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={formatCompact}
                  width={44}
                />
                <Tooltip
                  cursor={{ stroke: 'rgba(148,163,184,0.22)', strokeWidth: 1 }}
                  content={<ChartTooltip formatFn={(val) => `${val.toLocaleString()} req`} />}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="invocations"
                  name="Invocations"
                  stroke="#3B82F6"
                  strokeWidth={2.25}
                  dot={false}
                  activeDot={{ r: 4, fill: '#3B82F6', stroke: '#0B1426', strokeWidth: 2 }}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="failed"
                  name="Failed"
                  stroke="#F43F5E"
                  strokeWidth={1.75}
                  dot={false}
                  activeDot={{ r: 3.5, fill: '#F43F5E', stroke: '#0B1426', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>

        {/* Concurrent Executions Chart */}
        <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6 flex flex-col min-w-0">
          <header className="flex flex-wrap items-start justify-between gap-3 mb-5">
            <div>
              <h3 className="font-display text-[15px] font-semibold text-slate-50 tracking-[-0.01em]">
                Concurrent Executions
              </h3>
              <p className="mt-1 text-[12.5px] text-slate-400">
                Average active and burst peak executions vs. 1,000 account limit
              </p>
            </div>
            <div className="flex items-center gap-4 text-[12px] text-slate-400">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="h-2 w-2 rounded-xs bg-sky-400" aria-hidden="true" />
                <span>Peak</span>
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="h-2 w-2 rounded-xs bg-blue-600" aria-hidden="true" />
                <span>Active avg</span>
              </span>
            </div>
          </header>
          <div className="h-[260px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={rangeData.concurrency}
                margin={{ top: 10, right: 12, left: -10, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="wm-peak-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38BDF8" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="#38BDF8" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="wm-active-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563EB" stopOpacity={0.34} />
                    <stop offset="100%" stopColor="#2563EB" stopOpacity={0.04} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={GRID_COLOR} vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="time" tick={AXIS_TICK} axisLine={false} tickLine={false} dy={8} />
                <YAxis
                  tick={AXIS_TICK}
                  axisLine={false}
                  tickLine={false}
                  domain={[0, 1100]}
                  width={48}
                />
                <ReferenceLine
                  y={1000}
                  stroke="rgba(245, 158, 11, 0.55)"
                  strokeDasharray="4 4"
                  label={{
                    value: 'Limit 1,000',
                    position: 'insideTopRight',
                    fill: '#FBBF24',
                    fontSize: 10,
                    fontFamily: 'var(--font-mono)',
                  }}
                />
                <Tooltip
                  cursor={{ stroke: 'rgba(148,163,184,0.22)', strokeWidth: 1 }}
                  content={<ChartTooltip unit=" exec" />}
                />
                <Area
                  type="monotone"
                  dataKey="peak"
                  name="Peak burst"
                  stroke="#38BDF8"
                  strokeWidth={1.75}
                  fill="url(#wm-peak-fill)"
                  activeDot={{ r: 3.5, fill: '#38BDF8', stroke: '#0B1426', strokeWidth: 2 }}
                />
                <Area
                  type="monotone"
                  dataKey="active"
                  name="Active avg"
                  stroke="#2563EB"
                  strokeWidth={2.25}
                  fill="url(#wm-active-fill)"
                  activeDot={{ r: 4, fill: '#2563EB', stroke: '#0B1426', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>

      {/* Lambda Functions Table */}
      <section
        aria-labelledby="lambda-functions-heading"
        className="rounded-xl bg-[#0B1426] border border-slate-800/90 overflow-hidden"
      >
        <div className="px-5 sm:px-6 py-4 border-b border-slate-800/80 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h3
                id="lambda-functions-heading"
                className="font-display text-[15px] font-semibold text-slate-50 tracking-[-0.01em]"
              >
                Lambda Functions
              </h3>
              <p className="mt-1 text-[12.5px] text-slate-400">
                <span>
                  {filteredFunctions.length} of {scaledFunctions.length} shown
                </span>
                <span aria-hidden="true" className="mx-2 text-slate-600">
                  ·
                </span>
                <span className="text-emerald-400/90">{statusCounts.Healthy} Healthy</span>
                <span aria-hidden="true" className="mx-2 text-slate-600">
                  ·
                </span>
                <span className="text-amber-400/90">{statusCounts.Warning} Warning</span>
                <span aria-hidden="true" className="mx-2 text-slate-600">
                  ·
                </span>
                <span className="text-rose-400/90">{statusCounts.Critical} Critical</span>
              </p>
            </div>

            {/* Segmented Status Filter */}
            <div
              role="group"
              aria-label="Filter functions by status"
              className="inline-flex items-center p-1 rounded-lg bg-[#070D1B] border border-slate-800 self-start lg:self-auto overflow-x-auto max-w-full"
            >
              {STATUS_FILTER_OPTIONS.map((status) => {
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

          {/* Search & Dropdown Filters */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1 min-w-0">
              <Search
                aria-hidden="true"
                className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Filter by function name, runtime, region, or status…"
                aria-label="Filter Lambda functions"
                className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#070D1B] border border-slate-800 text-[13px] text-slate-100 placeholder:text-slate-500 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 focus-visible:border-blue-500"
              />
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <select
                value={runtimeFilter}
                onChange={(e) => setRuntimeFilter(e.target.value)}
                aria-label="Filter by runtime"
                className="h-9 px-3 rounded-lg bg-[#070D1B] border border-slate-800 text-[13px] text-slate-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 focus-visible:border-blue-500"
              >
                {RUNTIME_OPTIONS.map((runtime) => (
                  <option key={runtime} value={runtime} className="bg-[#0B1426] text-slate-100">
                    {runtime}
                  </option>
                ))}
              </select>

              <select
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value)}
                aria-label="Filter by AWS region"
                className="h-9 px-3 rounded-lg bg-[#070D1B] border border-slate-800 text-[13px] text-slate-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 focus-visible:border-blue-500"
              >
                {REGION_OPTIONS.map((region) => (
                  <option key={region} value={region} className="bg-[#0B1426] text-slate-100">
                    {region}
                  </option>
                ))}
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="h-9 px-3 rounded-lg text-[12.5px] font-medium text-slate-400 hover:text-slate-100 hover:bg-slate-800/70 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>

        {filteredFunctions.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-[14px] font-medium text-slate-200">
              No Lambda functions match your filters
            </p>
            <p className="mt-1 text-[13px] text-slate-400">
              Try clearing your search term or selecting a different runtime, region, or status.
            </p>
            <button
              type="button"
              onClick={clearFilters}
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
                  <th scope="col" className="px-4 py-3 font-medium">
                    Runtime
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('invocations')}
                      className={`inline-flex items-center gap-1 hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap ${
                        sortField === 'invocations' ? 'text-blue-400' : ''
                      }`}
                    >
                      <span>Invocations</span>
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
                      onClick={() => handleSort('memoryPct')}
                      className={`inline-flex items-center gap-1 hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap ${
                        sortField === 'memoryPct' ? 'text-blue-400' : ''
                      }`}
                    >
                      <span>Memory Usage</span>
                      <ArrowUpDown aria-hidden="true" className="h-3 w-3" />
                    </button>
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('errorRatePct')}
                      className={`inline-flex items-center gap-1 hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap ${
                        sortField === 'errorRatePct' ? 'text-blue-400' : ''
                      }`}
                    >
                      <span>Error Rate</span>
                      <ArrowUpDown aria-hidden="true" className="h-3 w-3" />
                    </button>
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3 w-10">
                    <span className="sr-only">Inspect</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredFunctions.map((fn) => {
                  const isSelected = selectedFnId === fn.id;
                  const barColor =
                    fn.memoryPct >= 85
                      ? 'bg-rose-500'
                      : fn.memoryPct >= 70
                        ? 'bg-amber-400'
                        : 'bg-sky-400';

                  return (
                    <tr
                      key={fn.id}
                      onClick={() => setSelectedFnId(isSelected ? null : fn.id)}
                      className={`transition-colors duration-100 cursor-pointer ${
                        isSelected ? 'bg-blue-600/10' : 'hover:bg-slate-800/35'
                      }`}
                    >
                      <td className="px-5 sm:px-6 py-3.5">
                        <div className="font-mono text-[13px] font-medium text-slate-100">
                          {fn.name}
                        </div>
                        <div className="mt-0.5 text-[11.5px] text-slate-500">
                          {fn.region}
                          <span aria-hidden="true" className="mx-1.5 text-slate-700">
                            ·
                          </span>
                          Last invoked {fn.lastInvoked}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-[13px] text-slate-300 whitespace-nowrap">
                        {fn.runtime}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[13px] text-slate-200">
                        {formatCompact(fn.invocations)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[13px] text-slate-200">
                        {fn.avgDurationMs} ms
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex flex-col items-end gap-1.5 min-w-[128px]">
                          <span className="font-mono tabular-nums text-[12.5px] text-slate-200">
                            {fn.memoryUsedMb} / {fn.memoryAllocatedMb} MB
                          </span>
                          <div
                            className="w-28 h-1.5 rounded-full bg-slate-800 overflow-hidden"
                            aria-hidden="true"
                          >
                            <div
                              className={`h-full rounded-full ${barColor}`}
                              style={{ width: `${Math.min(100, fn.memoryPct)}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td
                        className={`px-4 py-3.5 text-right font-mono tabular-nums text-[13px] ${
                          fn.errorRatePct >= 1
                            ? 'text-rose-400 font-medium'
                            : fn.errorRatePct >= 0.45
                              ? 'text-amber-400'
                              : 'text-slate-300'
                        }`}
                      >
                        {fn.errorRatePct.toFixed(2)}%
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusLabel status={fn.status} />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <ChevronRight
                          aria-hidden="true"
                          className={`h-4 w-4 inline-block text-slate-500 transition-transform duration-150 ${
                            isSelected ? 'rotate-90 text-blue-400' : ''
                          }`}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Slide-Over Function Details Drawer */}
      {selectedFunction && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="fn-drawer-title"
        >
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
            onClick={() => setSelectedFnId(null)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-full max-w-[420px] h-full bg-[#091224] border-l border-slate-800 shadow-2xl shadow-black/70 flex flex-col">
            <header className="px-6 py-5 border-b border-slate-800 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h3
                  id="fn-drawer-title"
                  className="font-mono text-[15px] font-semibold text-slate-50 break-all"
                >
                  {selectedFunction.name}
                </h3>
                <div className="mt-2 flex items-center gap-3 text-[12px] text-slate-400">
                  <StatusLabel status={selectedFunction.status} />
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <span>{selectedFunction.runtime}</span>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <span>{selectedFunction.region}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFnId(null)}
                aria-label="Close function details"
                className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 transition-colors cursor-pointer shrink-0"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              <p className="text-[13.5px] leading-relaxed text-slate-300">
                {selectedFunction.description}
              </p>

              <dl className="divide-y divide-slate-800/80 border-y border-slate-800/80">
                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-[13px] text-slate-400">Invocations ({rangeData.label})</dt>
                  <dd className="font-mono tabular-nums text-[13.5px] font-medium text-slate-100">
                    {selectedFunction.invocations.toLocaleString()}
                  </dd>
                </div>
                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-[13px] text-slate-400">Average duration</dt>
                  <dd className="font-mono tabular-nums text-[13.5px] font-medium text-slate-100">
                    {selectedFunction.avgDurationMs} ms
                  </dd>
                </div>
                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-[13px] text-slate-400">p95 tail duration</dt>
                  <dd className="font-mono tabular-nums text-[13.5px] font-medium text-slate-100">
                    {selectedFunction.p95DurationMs} ms
                  </dd>
                </div>
                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-[13px] text-slate-400">Peak memory usage</dt>
                  <dd className="font-mono tabular-nums text-[13.5px] font-medium text-slate-100">
                    {selectedFunction.memoryUsedMb} / {selectedFunction.memoryAllocatedMb} MB (
                    {selectedFunction.memoryPct}%)
                  </dd>
                </div>
                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-[13px] text-slate-400">Peak concurrency / limit</dt>
                  <dd className="font-mono tabular-nums text-[13.5px] font-medium text-slate-100">
                    {selectedFunction.concurrencyPeak} / {selectedFunction.concurrencyLimit}
                  </dd>
                </div>
                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-[13px] text-slate-400">Cold start rate</dt>
                  <dd className="font-mono tabular-nums text-[13.5px] font-medium text-slate-100">
                    {selectedFunction.coldStartPct.toFixed(2)}%
                  </dd>
                </div>
                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-[13px] text-slate-400">Error rate</dt>
                  <dd
                    className={`font-mono tabular-nums text-[13.5px] font-medium ${
                      selectedFunction.errorRatePct >= 1
                        ? 'text-rose-400'
                        : selectedFunction.errorRatePct >= 0.45
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                    }`}
                  >
                    {selectedFunction.errorRatePct.toFixed(2)}%
                  </dd>
                </div>
                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-[13px] text-slate-400">Deployment package</dt>
                  <dd className="font-mono tabular-nums text-[13.5px] font-medium text-slate-100">
                    {selectedFunction.packageSizeMb.toFixed(1)} MB
                  </dd>
                </div>
                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-[13px] text-slate-400">Last invoked</dt>
                  <dd className="font-mono tabular-nums text-[13.5px] text-slate-300">
                    {selectedFunction.lastInvoked}
                  </dd>
                </div>
              </dl>

              <p className="text-[12px] leading-relaxed text-slate-500">
                Sample telemetry displayed for preview. Live CloudWatch metrics will appear once
                an AWS account is connected.
              </p>
            </div>

            <footer className="px-6 py-4 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setSelectedFnId(null)}
                className="w-full h-10 rounded-lg bg-slate-800 hover:bg-slate-700 text-[13.5px] font-medium text-slate-100 border border-slate-700 transition-colors cursor-pointer"
              >
                Close details
              </button>
            </footer>
          </aside>
        </div>
      )}
    </div>
  );
}
