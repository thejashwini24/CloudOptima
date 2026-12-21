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
  Check,
} from 'lucide-react';
import {
  CONCURRENCY_TIME_RANGES,
  CONCURRENCY_DATA_BY_RANGE,
  BASE_CONCURRENCY_ROWS,
  TRAFFIC_SPIKE_ALERTS,
  SUGGESTED_ADJUSTMENTS,
  type ConcurrencyTimeRange,
  type ConcurrencyStatus,
} from '../data/concurrencyData';

interface ConcurrencyOptimizationPageProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

type SortField =
  | 'name'
  | 'currentConcurrency'
  | 'recommendedConcurrency'
  | 'peakUsage'
  | 'throttledRequests';
type SortDir = 'asc' | 'desc';

const STATUS_FILTERS: ReadonlyArray<'All' | ConcurrencyStatus> = [
  'All',
  'Throttled',
  'At Risk',
  'Over-provisioned',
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

function ConcurrencyTooltip({
  active,
  payload,
  label,
  unit = '',
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string;
  unit?: string;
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
                {val.toLocaleString()}
                {unit}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ConcurrencyGauge({
  percentage,
  usedUnits,
  availableUnits,
  reservedTotal,
}: {
  percentage: number;
  usedUnits: number;
  availableUnits: number;
  reservedTotal: number;
}) {
  const clamped = Math.max(0, Math.min(100, percentage));
  const radius = 84;
  const strokeWidth = 14;
  const circumference = Math.PI * radius;
  const dashOffset = circumference * (1 - clamped / 100);
  const arcColor = clamped >= 85 ? '#F43F5E' : clamped >= 70 ? '#F59E0B' : '#3B82F6';
  const statusText = clamped >= 85 ? 'Near Limit' : clamped >= 70 ? 'Elevated' : 'Healthy';
  const statusColor =
    clamped >= 85 ? 'text-rose-400' : clamped >= 70 ? 'text-amber-400' : 'text-blue-400';

  return (
    <div className="flex flex-col items-center justify-between flex-1 pt-2">
      <div className="relative w-full max-w-[260px] flex items-center justify-center">
        <svg viewBox="0 0 220 132" className="w-full h-auto" role="img" aria-label={`Concurrency utilization ${clamped}%`}>
          <path
            d="M 26 112 A 84 84 0 0 1 194 112"
            fill="none"
            stroke="#1E293B"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <path
            d="M 26 112 A 84 84 0 0 1 194 112"
            fill="none"
            stroke={arcColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-all duration-500 ease-out"
          />
        </svg>
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 text-center">
          <p className="font-display font-semibold tabular-nums text-[34px] leading-none tracking-[-0.03em] text-slate-50">
            {clamped}%
          </p>
          <p className={`mt-1.5 text-[12px] font-medium ${statusColor}`}>{statusText}</p>
        </div>
      </div>

      <dl className="mt-4 pt-4 border-t border-slate-800/80 w-full grid grid-cols-3 gap-2 text-center">
        <div>
          <dt className="text-[11.5px] text-slate-500">Used peak</dt>
          <dd className="mt-1 font-mono tabular-nums text-[14px] font-semibold text-slate-100">
            {usedUnits.toLocaleString()}
          </dd>
        </div>
        <div>
          <dt className="text-[11.5px] text-slate-500">Available</dt>
          <dd className="mt-1 font-mono tabular-nums text-[14px] font-semibold text-emerald-400">
            {availableUnits.toLocaleString()}
          </dd>
        </div>
        <div>
          <dt className="text-[11.5px] text-slate-500">Account cap</dt>
          <dd className="mt-1 font-mono tabular-nums text-[14px] font-semibold text-slate-300">
            {reservedTotal.toLocaleString()}
          </dd>
        </div>
      </dl>
    </div>
  );
}

function StatusLabel({ status }: { status: ConcurrencyStatus }) {
  const cfg =
    status === 'Optimal'
      ? { icon: CheckCircle2, color: 'text-emerald-400' }
      : status === 'Over-provisioned'
        ? { icon: TrendingDown, color: 'text-sky-400' }
        : status === 'At Risk'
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

export function ConcurrencyOptimizationPage({
  searchQuery,
  onSearchChange,
}: ConcurrencyOptimizationPageProps) {
  const [timeRange, setTimeRange] = useState<ConcurrencyTimeRange>('24h');
  const [statusFilter, setStatusFilter] = useState<'All' | ConcurrencyStatus>('All');
  const [sortField, setSortField] = useState<SortField>('throttledRequests');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [appliedAdjustments, setAppliedAdjustments] = useState<Record<string, boolean>>({});

  const data = CONCURRENCY_DATA_BY_RANGE[timeRange];

  const scaledRows = useMemo(
    () =>
      BASE_CONCURRENCY_ROWS.map((row) => ({
        ...row,
        throttledRequests:
          row.throttledRequests > 0
            ? Math.max(1, Math.round(row.throttledRequests * data.throttleScale))
            : 0,
      })),
    [data.throttleScale]
  );

  const highConcurrencyFunctions = useMemo(
    () =>
      [...scaledRows]
        .sort((a, b) => b.peakUsage / b.currentConcurrency - a.peakUsage / a.currentConcurrency)
        .slice(0, 4),
    [scaledRows]
  );

  const underutilizedFunctions = useMemo(
    () => scaledRows.filter((row) => row.status === 'Over-provisioned'),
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

  const appliedCount = useMemo(
    () => Object.values(appliedAdjustments).filter(Boolean).length,
    [appliedAdjustments]
  );

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir(field === 'name' ? 'asc' : 'desc');
    }
  };

  const toggleAdjustment = (id: string) => {
    setAppliedAdjustments((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      {/* Header & Time Filters */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-[22px] sm:text-[24px] font-semibold tracking-[-0.02em] text-slate-50 leading-tight">
            Concurrency Optimization
          </h2>
          <p className="mt-1 text-[13.5px] text-slate-400">
            Reserved execution tuning, burst headroom, and throttle mitigation
            <span aria-hidden="true" className="mx-2 text-slate-600">
              ·
            </span>
            {data.label}
          </p>
        </div>

        <div
          role="group"
          aria-label="Select concurrency time range"
          className="inline-flex items-center self-start sm:self-auto p-1 rounded-lg bg-[#0B1426] border border-slate-800 shrink-0 overflow-x-auto max-w-full"
        >
          {CONCURRENCY_TIME_RANGES.map((opt) => {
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
        aria-label="Concurrency summary metrics"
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

      {/* Analytics Grid: Line Chart + Utilization Gauge */}
      <section
        aria-label="Concurrency analytics charts"
        className="grid grid-cols-1 xl:grid-cols-[1.55fr_1fr] gap-5"
      >
        <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6 flex flex-col min-w-0">
          <header className="flex flex-wrap items-start justify-between gap-3 mb-5">
            <div>
              <h3 className="font-display text-[15px] font-semibold text-slate-50 tracking-[-0.01em]">
                Concurrent Executions Over Time
              </h3>
              <p className="mt-1 text-[12.5px] text-slate-400">
                Active average and peak concurrent executions vs. account quota
              </p>
            </div>
            <div className="flex items-center gap-4 text-[12px] text-slate-400">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="h-2 w-2 rounded-xs bg-sky-400" aria-hidden="true" />
                <span>Peak burst</span>
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="h-2 w-2 rounded-xs bg-blue-500" aria-hidden="true" />
                <span>Active avg</span>
              </span>
            </div>
          </header>
          <div className="h-[255px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.overTime} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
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
                  content={<ConcurrencyTooltip unit=" exec" />}
                />
                <Line
                  type="monotone"
                  dataKey="peak"
                  name="Peak burst"
                  stroke="#38BDF8"
                  strokeWidth={1.75}
                  strokeDasharray="4 4"
                  dot={false}
                  activeDot={{ r: 3.5, fill: '#38BDF8', stroke: '#0B1426', strokeWidth: 2 }}
                />
                <Line
                  type="monotone"
                  dataKey="active"
                  name="Active avg"
                  stroke="#3B82F6"
                  strokeWidth={2.25}
                  dot={false}
                  activeDot={{ r: 4, fill: '#3B82F6', stroke: '#0B1426', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>

        {/* Concurrency Utilization Gauge */}
        <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6 flex flex-col min-w-0">
          <header className="mb-2">
            <h3 className="font-display text-[15px] font-semibold text-slate-50 tracking-[-0.01em]">
              Concurrency Utilization
            </h3>
            <p className="mt-1 text-[12.5px] text-slate-400">
              Peak share of regional account execution limit
            </p>
          </header>
          <ConcurrencyGauge
            percentage={data.utilizationPct}
            usedUnits={data.usedUnits}
            availableUnits={data.availableUnits}
            reservedTotal={data.reservedTotal}
          />
        </article>
      </section>

      {/* Traffic Spikes Analysis & Current vs Recommended Comparison */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* Traffic Spikes Analysis */}
        <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6 flex flex-col min-w-0">
          <header className="flex flex-wrap items-start justify-between gap-3 mb-5">
            <div>
              <h3 className="font-display text-[15px] font-semibold text-slate-50 tracking-[-0.01em]">
                Traffic Spikes Analysis
              </h3>
              <p className="mt-1 text-[12.5px] text-slate-400">
                Steady baseline load vs. sudden burst concurrency additions
              </p>
            </div>
            <div className="flex items-center gap-4 text-[12px] text-slate-400">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="h-2 w-2 rounded-xs bg-blue-700" aria-hidden="true" />
                <span>Baseline</span>
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="h-2 w-2 rounded-xs bg-amber-400" aria-hidden="true" />
                <span>Burst spike</span>
              </span>
            </div>
          </header>
          <div className="h-[250px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.spikes} margin={{ top: 6, right: 12, left: -10, bottom: 0 }}>
                <CartesianGrid stroke={GRID_COLOR} vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="time" tick={AXIS_TICK} axisLine={false} tickLine={false} dy={8} />
                <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} width={46} />
                <Tooltip
                  cursor={{ fill: 'rgba(148, 163, 184, 0.06)' }}
                  content={<ConcurrencyTooltip unit=" exec" />}
                />
                <Bar
                  dataKey="baseline"
                  name="Baseline"
                  stackId="a"
                  fill="#1D4ED8"
                  maxBarSize={36}
                />
                <Bar
                  dataKey="spike"
                  name="Burst spike"
                  stackId="a"
                  fill="#FBBF24"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={36}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        {/* Current vs Recommended Configuration */}
        <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6 flex flex-col min-w-0">
          <header className="flex flex-wrap items-start justify-between gap-3 mb-4">
            <div>
              <h3 className="font-display text-[15px] font-semibold text-slate-50 tracking-[-0.01em]">
                Current vs Recommended Configuration
              </h3>
              <p className="mt-1 text-[12.5px] text-slate-400">
                Reserved concurrency units compared across key workloads
              </p>
            </div>
            <div className="flex items-center gap-4 text-[12px] text-slate-400">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="h-2 w-2 rounded-xs bg-slate-500" aria-hidden="true" />
                <span>Current</span>
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="h-2 w-2 rounded-xs bg-sky-400" aria-hidden="true" />
                <span>Recommended</span>
              </span>
            </div>
          </header>
          <div className="h-[220px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.comparison}
                layout="vertical"
                margin={{ top: 2, right: 16, left: 4, bottom: 0 }}
                barGap={2}
              >
                <CartesianGrid stroke={GRID_COLOR} horizontal={false} strokeDasharray="3 3" />
                <XAxis type="number" tick={AXIS_TICK} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="fn"
                  tick={{ fill: '#CBD5E1', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                  axisLine={false}
                  tickLine={false}
                  width={110}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(148, 163, 184, 0.05)' }}
                  content={<ConcurrencyTooltip unit=" units" />}
                />
                <Bar dataKey="current" name="Current" fill="#475569" radius={[0, 3, 3, 0]} barSize={8} />
                <Bar
                  dataKey="recommended"
                  name="Recommended"
                  fill="#38BDF8"
                  radius={[0, 3, 3, 0]}
                  barSize={8}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[12px]">
            <span className="text-slate-400">
              Net shift: <span className="font-mono text-slate-100">{data.netAdjustmentLabel}</span>
            </span>
            <span className="text-slate-500">
              {data.freedUnitsLabel}
              <span aria-hidden="true" className="mx-1.5 text-slate-700">
                ·
              </span>
              <span className="text-emerald-400">{data.throttleReductionLabel}</span>
            </span>
          </div>
        </article>
      </section>

      {/* Lambda Function Concurrency Table */}
      <section
        aria-labelledby="concurrency-table-heading"
        className="rounded-xl bg-[#0B1426] border border-slate-800/90 overflow-hidden"
      >
        <div className="px-5 sm:px-6 py-4 border-b border-slate-800/80 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h3
                id="concurrency-table-heading"
                className="font-display text-[15px] font-semibold text-slate-50 tracking-[-0.01em]"
              >
                Lambda Function Concurrency
              </h3>
              <p className="mt-0.5 text-[12.5px] text-slate-400">
                Showing {filteredRows.length} of {scaledRows.length} functions (
                {data.label.toLowerCase()})
              </p>
            </div>

            <div
              role="group"
              aria-label="Filter concurrency status"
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
              aria-label="Filter Lambda concurrency table"
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#070D1B] border border-slate-800 text-[13px] text-slate-100 placeholder:text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 focus-visible:border-blue-500"
            />
          </div>
        </div>

        {filteredRows.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-[14px] font-medium text-slate-200">No matching functions found</p>
            <p className="mt-1 text-[13px] text-slate-400">
              Clear your search term or select a different status filter.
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
            <table className="w-full text-left border-collapse min-w-[820px]">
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
                      onClick={() => handleSort('currentConcurrency')}
                      className={`inline-flex items-center gap-1 hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap ${
                        sortField === 'currentConcurrency' ? 'text-blue-400' : ''
                      }`}
                    >
                      <span>Current Concurrency</span>
                      <ArrowUpDown aria-hidden="true" className="h-3 w-3" />
                    </button>
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('recommendedConcurrency')}
                      className={`inline-flex items-center gap-1 hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap ${
                        sortField === 'recommendedConcurrency' ? 'text-blue-400' : ''
                      }`}
                    >
                      <span>Recommended Concurrency</span>
                      <ArrowUpDown aria-hidden="true" className="h-3 w-3" />
                    </button>
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('peakUsage')}
                      className={`inline-flex items-center gap-1 hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap ${
                        sortField === 'peakUsage' ? 'text-blue-400' : ''
                      }`}
                    >
                      <span>Peak Usage</span>
                      <ArrowUpDown aria-hidden="true" className="h-3 w-3" />
                    </button>
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('throttledRequests')}
                      className={`inline-flex items-center gap-1 hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap ${
                        sortField === 'throttledRequests' ? 'text-blue-400' : ''
                      }`}
                    >
                      <span>Throttled Requests</span>
                      <ArrowUpDown aria-hidden="true" className="h-3 w-3" />
                    </button>
                  </th>
                  <th scope="col" className="px-5 sm:px-6 py-3 font-medium">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredRows.map((row) => {
                  const delta = row.recommendedConcurrency - row.currentConcurrency;
                  const utilPct = Math.round((row.peakUsage / row.currentConcurrency) * 100);
                  const barColor =
                    utilPct >= 90 ? 'bg-rose-500' : utilPct >= 75 ? 'bg-amber-400' : 'bg-blue-500';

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
                        {row.currentConcurrency}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[13px]">
                        <span className="text-slate-100 font-medium">
                          {row.recommendedConcurrency}
                        </span>
                        {delta !== 0 && (
                          <span
                            className={`ml-2 text-[11.5px] ${
                              delta > 0 ? 'text-amber-400' : 'text-sky-400'
                            }`}
                          >
                            {delta > 0 ? `+${delta}` : delta}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex flex-col items-end gap-1.5 min-w-[116px]">
                          <span className="font-mono tabular-nums text-[12.5px] text-slate-200">
                            {row.peakUsage} ({utilPct}%)
                          </span>
                          <div
                            className="w-24 h-1.5 rounded-full bg-slate-800 overflow-hidden"
                            aria-hidden="true"
                          >
                            <div
                              className={`h-full rounded-full ${barColor}`}
                              style={{ width: `${Math.min(100, utilPct)}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td
                        className={`px-4 py-3.5 text-right font-mono tabular-nums text-[13px] ${
                          row.throttledRequests > 0 ? 'text-rose-400 font-medium' : 'text-slate-400'
                        }`}
                      >
                        {row.throttledRequests.toLocaleString()}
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

      {/* Optimization Recommendations (2x2 Grid) */}
      <section aria-labelledby="concurrency-recs-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3
              id="concurrency-recs-heading"
              className="font-display text-[17px] font-semibold tracking-[-0.015em] text-slate-50"
            >
              Optimization Recommendations
            </h3>
            <p className="mt-1 text-[13px] text-slate-400">
              High-demand pools, over-provisioned allocations, burst alerts, and actionable
              adjustments
            </p>
          </div>
          {appliedCount > 0 && (
            <p className="text-[12.5px] font-medium text-emerald-400">
              {appliedCount} of {SUGGESTED_ADJUSTMENTS.length} preview adjustments queued
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {/* High Concurrency Functions */}
          <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6">
            <h4 className="font-display text-[14.5px] font-semibold text-slate-100 mb-4">
              High Concurrency Functions
            </h4>
            <div className="space-y-4">
              {highConcurrencyFunctions.map((fn) => {
                const pct = Math.round((fn.peakUsage / fn.currentConcurrency) * 100);
                return (
                  <div key={fn.id}>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-mono text-[13px] font-medium text-slate-100 truncate">
                        {fn.name}
                      </span>
                      <span className="font-mono tabular-nums text-[12.5px] text-slate-300 shrink-0">
                        {fn.peakUsage} / {fn.currentConcurrency}{' '}
                        <span className={pct >= 90 ? 'text-rose-400' : 'text-amber-400'}>
                          ({pct}%)
                        </span>
                      </span>
                    </div>
                    <div
                      className="mt-2 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden"
                      aria-hidden="true"
                    >
                      <div
                        className={`h-full rounded-full ${pct >= 90 ? 'bg-rose-500' : 'bg-amber-400'}`}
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
                const spare = fn.currentConcurrency - fn.recommendedConcurrency;
                const utilPct = Math.round((fn.peakUsage / fn.currentConcurrency) * 100);
                return (
                  <div
                    key={fn.id}
                    className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-[13px] font-medium text-slate-100 truncate">
                        {fn.name}
                      </p>
                      <p className="mt-0.5 text-[12px] text-slate-500">
                        Peak {fn.peakUsage} of {fn.currentConcurrency} reserved ({utilPct}% used)
                      </p>
                    </div>
                    <span className="font-mono tabular-nums text-[12.5px] font-medium text-sky-400 whitespace-nowrap shrink-0">
                      Reclaim {spare} units
                    </span>
                  </div>
                );
              })}
            </div>
          </article>

          {/* Traffic Spike Alerts */}
          <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6">
            <h4 className="font-display text-[14.5px] font-semibold text-slate-100 mb-4">
              Traffic Spike Alerts
            </h4>
            <div className="divide-y divide-slate-800/80">
              {TRAFFIC_SPIKE_ALERTS.map((alert) => (
                <div key={alert.id} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-mono text-[13px] font-medium text-slate-100 truncate">
                      {alert.fnName}
                    </span>
                    <span className="font-mono tabular-nums text-[12px] font-medium text-amber-400 whitespace-nowrap shrink-0">
                      {alert.peakMultiplier}
                    </span>
                  </div>
                  <p className="mt-1 text-[12.5px] text-slate-400 leading-relaxed">
                    {alert.detail}
                  </p>
                  <p className="mt-1 font-mono text-[11.5px] text-slate-500">{alert.timeWindow}</p>
                </div>
              ))}
            </div>
          </article>

          {/* Suggested Concurrency Adjustments */}
          <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6">
            <h4 className="font-display text-[14.5px] font-semibold text-slate-100 mb-4">
              Suggested Concurrency Adjustments
            </h4>
            <div className="divide-y divide-slate-800/80">
              {SUGGESTED_ADJUSTMENTS.map((adj) => {
                const isApplied = Boolean(appliedAdjustments[adj.id]);
                return (
                  <div
                    key={adj.id}
                    className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span className="font-mono text-[13px] font-medium text-slate-100">
                          {adj.fnName}
                        </span>
                        <span className="font-mono tabular-nums text-[12px] text-blue-400">
                          {adj.changeLabel}
                        </span>
                      </div>
                      <p className="mt-1 text-[12px] text-slate-400 leading-relaxed">
                        {adj.reason}
                        <span aria-hidden="true" className="mx-1.5 text-slate-700">
                          ·
                        </span>
                        <span className="text-emerald-400">{adj.projectedImpact}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleAdjustment(adj.id)}
                      aria-pressed={isApplied}
                      className={`h-8 px-3 rounded-md text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 ${
                        isApplied
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700'
                      }`}
                    >
                      {isApplied && <Check aria-hidden="true" className="h-3.5 w-3.5" />}
                      <span>{isApplied ? 'Queued' : 'Queue'}</span>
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
