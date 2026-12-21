import { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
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
} from 'lucide-react';
import {
  PERF_TIME_RANGES,
  PERF_DATA_BY_RANGE,
  BASE_COMPARISON_ROWS,
  BASE_SLOWEST_FUNCTIONS,
  BASE_HIGH_ERROR_FUNCTIONS,
  PERFORMANCE_ISSUES,
  DETECTED_BOTTLENECKS,
  type PerfTimeRange,
  type PerformanceStatus,
} from '../data/performanceAnalyticsData';

interface PerformanceAnalyticsPageProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

type SortField = 'name' | 'avgDurationMs' | 'maxDurationMs' | 'throughputRps' | 'errorRatePct';
type SortDir = 'asc' | 'desc';

const STATUS_FILTERS: ReadonlyArray<'All' | PerformanceStatus> = [
  'All',
  'Optimal',
  'Degraded',
  'Critical',
];

const AXIS_TICK = { fill: '#64748B', fontSize: 11, fontFamily: 'var(--font-mono)' };
const GRID_COLOR = 'rgba(148, 163, 184, 0.1)';

interface TooltipEntry {
  name?: string;
  value?: number | string;
  color?: string;
  dataKey?: string;
}

function PerfTooltip({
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
  formatFn?: (val: number) => string;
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
                {formatFn ? formatFn(val) : `${val.toLocaleString()}${unit}`}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ChartLegend({ items }: { items: ReadonlyArray<{ label: string; color: string }> }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-slate-400">
      {items.map((item) => (
        <span key={item.label} className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <span
            className="inline-block h-2 w-2 rounded-xs shrink-0"
            style={{ backgroundColor: item.color }}
            aria-hidden="true"
          />
          <span>{item.label}</span>
        </span>
      ))}
    </div>
  );
}

function StatusIndicator({ status }: { status: PerformanceStatus }) {
  const cfg =
    status === 'Optimal'
      ? { icon: CheckCircle2, color: 'text-emerald-400' }
      : status === 'Degraded'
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

export function PerformanceAnalyticsPage({
  searchQuery,
  onSearchChange,
}: PerformanceAnalyticsPageProps) {
  const [timeRange, setTimeRange] = useState<PerfTimeRange>('24h');
  const [statusFilter, setStatusFilter] = useState<'All' | PerformanceStatus>('All');
  const [sortField, setSortField] = useState<SortField>('avgDurationMs');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  const data = PERF_DATA_BY_RANGE[timeRange];

  const slowestFunctions = useMemo(
    () =>
      BASE_SLOWEST_FUNCTIONS.map((item) => ({
        ...item,
        avgMs: Math.round(item.avgMs * data.latencyMultiplier),
        maxMs: Math.round(item.maxMs * data.latencyMultiplier),
      })),
    [data.latencyMultiplier]
  );

  const highErrorFunctions = useMemo(
    () =>
      BASE_HIGH_ERROR_FUNCTIONS.map((item) => ({
        ...item,
        failedCount: Math.max(12, Math.round(item.failedCount * data.failedScale)),
      })),
    [data.failedScale]
  );

  const maxSlowAvg = slowestFunctions[0]?.avgMs || 1;

  const comparisonRows = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return BASE_COMPARISON_ROWS.map((row) => ({
      ...row,
      avgDurationMs: Math.round(row.avgDurationMs * data.latencyMultiplier),
      maxDurationMs: Math.round(row.maxDurationMs * data.latencyMultiplier),
      throughputRps: Number((row.throughputRps * data.throughputMultiplier).toFixed(1)),
    }))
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
  }, [searchQuery, statusFilter, sortField, sortDir, data.latencyMultiplier, data.throughputMultiplier]);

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
      {/* Header & Time Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-[22px] sm:text-[24px] font-semibold tracking-[-0.02em] text-slate-50 leading-tight">
            Performance Analytics
          </h2>
          <p className="mt-1 text-[13.5px] text-slate-400">
            Latency percentiles, throughput capacity, and execution bottleneck diagnostics
            <span aria-hidden="true" className="mx-2 text-slate-600">
              ·
            </span>
            {data.label}
          </p>
        </div>

        <div
          role="group"
          aria-label="Select analytics time range"
          className="inline-flex items-center self-start sm:self-auto p-1 rounded-lg bg-[#0B1426] border border-slate-800 shrink-0 overflow-x-auto max-w-full"
        >
          {PERF_TIME_RANGES.map((opt) => {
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
        aria-label="Performance summary metrics"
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

      {/* 4 Performance Charts (2x2 Grid) */}
      <section
        aria-label="Performance analytics charts"
        className="grid grid-cols-1 xl:grid-cols-2 gap-5"
      >
        {/* 1. Average Response Time Over Time */}
        <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6 flex flex-col min-w-0">
          <header className="flex flex-wrap items-start justify-between gap-3 mb-5">
            <div>
              <h3 className="font-display text-[15px] font-semibold text-slate-50 tracking-[-0.01em]">
                Average Response Time Over Time
              </h3>
              <p className="mt-1 text-[12.5px] text-slate-400">
                Mean execution time vs. P95 response time (ms)
              </p>
            </div>
            <ChartLegend
              items={[
                { label: 'Average', color: '#3B82F6' },
                { label: 'P95', color: '#38BDF8' },
              ]}
            />
          </header>
          <div className="h-[250px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.responseTime} margin={{ top: 6, right: 12, left: -10, bottom: 0 }}>
                <CartesianGrid stroke={GRID_COLOR} vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="time" tick={AXIS_TICK} axisLine={false} tickLine={false} dy={8} />
                <YAxis
                  tick={AXIS_TICK}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => `${v}ms`}
                  width={54}
                />
                <Tooltip
                  cursor={{ stroke: 'rgba(148,163,184,0.22)', strokeWidth: 1 }}
                  content={<PerfTooltip unit=" ms" />}
                />
                <Line
                  type="monotone"
                  dataKey="avgMs"
                  name="Average"
                  stroke="#3B82F6"
                  strokeWidth={2.25}
                  dot={false}
                  activeDot={{ r: 4, fill: '#3B82F6', stroke: '#0B1426', strokeWidth: 2 }}
                />
                <Line
                  type="monotone"
                  dataKey="p95Ms"
                  name="P95"
                  stroke="#38BDF8"
                  strokeWidth={1.75}
                  strokeDasharray="4 4"
                  dot={false}
                  activeDot={{ r: 3.5, fill: '#38BDF8', stroke: '#0B1426', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>

        {/* 2. Latency Distribution (P50, P90, P95, P99) */}
        <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6 flex flex-col min-w-0">
          <header className="flex flex-wrap items-start justify-between gap-3 mb-5">
            <div>
              <h3 className="font-display text-[15px] font-semibold text-slate-50 tracking-[-0.01em]">
                Latency Distribution (P50, P90, P95, P99)
              </h3>
              <p className="mt-1 text-[12.5px] text-slate-400">
                Percentile latency spread across highest-impact services
              </p>
            </div>
            <ChartLegend
              items={[
                { label: 'P50', color: '#60A5FA' },
                { label: 'P90', color: '#3B82F6' },
                { label: 'P95', color: '#1D4ED8' },
                { label: 'P99', color: '#F59E0B' },
              ]}
            />
          </header>
          <div className="h-[250px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.percentiles} margin={{ top: 6, right: 12, left: -10, bottom: 0 }} barGap={2}>
                <CartesianGrid stroke={GRID_COLOR} vertical={false} strokeDasharray="3 3" />
                <XAxis
                  dataKey="service"
                  tick={{ ...AXIS_TICK, fontSize: 10.5 }}
                  axisLine={false}
                  tickLine={false}
                  dy={8}
                />
                <YAxis
                  tick={AXIS_TICK}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => `${v}ms`}
                  width={56}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(148, 163, 184, 0.06)' }}
                  content={<PerfTooltip unit=" ms" />}
                />
                <Bar dataKey="p50" name="P50" fill="#60A5FA" radius={[3, 3, 0, 0]} maxBarSize={14} />
                <Bar dataKey="p90" name="P90" fill="#3B82F6" radius={[3, 3, 0, 0]} maxBarSize={14} />
                <Bar dataKey="p95" name="P95" fill="#1D4ED8" radius={[3, 3, 0, 0]} maxBarSize={14} />
                <Bar dataKey="p99" name="P99" fill="#F59E0B" radius={[3, 3, 0, 0]} maxBarSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        {/* 3. Throughput Trends */}
        <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6 flex flex-col min-w-0">
          <header className="flex flex-wrap items-start justify-between gap-3 mb-5">
            <div>
              <h3 className="font-display text-[15px] font-semibold text-slate-50 tracking-[-0.01em]">
                Throughput Trends
              </h3>
              <p className="mt-1 text-[12.5px] text-slate-400">
                Sustained average and peak burst requests per second
              </p>
            </div>
            <ChartLegend
              items={[
                { label: 'Sustained req/s', color: '#38BDF8' },
                { label: 'Peak req/s', color: '#2563EB' },
              ]}
            />
          </header>
          <div className="h-[250px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.throughput} margin={{ top: 6, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="pa-peak-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563EB" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="#2563EB" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="pa-rps-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38BDF8" stopOpacity={0.32} />
                    <stop offset="100%" stopColor="#38BDF8" stopOpacity={0.03} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={GRID_COLOR} vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="time" tick={AXIS_TICK} axisLine={false} tickLine={false} dy={8} />
                <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} width={44} />
                <Tooltip
                  cursor={{ stroke: 'rgba(148,163,184,0.22)', strokeWidth: 1 }}
                  content={<PerfTooltip unit=" req/s" />}
                />
                <Area
                  type="monotone"
                  dataKey="peakRps"
                  name="Peak burst"
                  stroke="#2563EB"
                  strokeWidth={1.75}
                  fill="url(#pa-peak-fill)"
                  activeDot={{ r: 3.5, fill: '#2563EB', stroke: '#0B1426', strokeWidth: 2 }}
                />
                <Area
                  type="monotone"
                  dataKey="rps"
                  name="Sustained"
                  stroke="#38BDF8"
                  strokeWidth={2.25}
                  fill="url(#pa-rps-fill)"
                  activeDot={{ r: 4, fill: '#38BDF8', stroke: '#0B1426', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>

        {/* 4. Error Rate Trends */}
        <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6 flex flex-col min-w-0">
          <header className="flex flex-wrap items-start justify-between gap-3 mb-5">
            <div>
              <h3 className="font-display text-[15px] font-semibold text-slate-50 tracking-[-0.01em]">
                Error Rate Trends
              </h3>
              <p className="mt-1 text-[12.5px] text-slate-400">
                Total invocation errors and timeout share vs. 1.0% SLO
              </p>
            </div>
            <ChartLegend
              items={[
                { label: 'Error %', color: '#F43F5E' },
                { label: 'Timeout %', color: '#F59E0B' },
              ]}
            />
          </header>
          <div className="h-[250px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.errorTrend} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="pa-err-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F43F5E" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#F43F5E" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="pa-to-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F59E0B" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="#F59E0B" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={GRID_COLOR} vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="time" tick={AXIS_TICK} axisLine={false} tickLine={false} dy={8} />
                <YAxis
                  tick={AXIS_TICK}
                  axisLine={false}
                  tickLine={false}
                  domain={[0, 1.1]}
                  tickFormatter={(v: number) => `${v.toFixed(1)}%`}
                  width={48}
                />
                <ReferenceLine
                  y={1.0}
                  stroke="rgba(244, 63, 94, 0.45)"
                  strokeDasharray="4 4"
                  label={{
                    value: '1.0% SLO',
                    position: 'insideTopRight',
                    fill: '#FB7185',
                    fontSize: 10,
                    fontFamily: 'var(--font-mono)',
                  }}
                />
                <Tooltip
                  cursor={{ stroke: 'rgba(148,163,184,0.22)', strokeWidth: 1 }}
                  content={<PerfTooltip formatFn={(v) => `${v.toFixed(2)}%`} />}
                />
                <Area
                  type="monotone"
                  dataKey="errorRate"
                  name="Error rate"
                  stroke="#F43F5E"
                  strokeWidth={2}
                  fill="url(#pa-err-fill)"
                  activeDot={{ r: 4, fill: '#F43F5E', stroke: '#0B1426', strokeWidth: 2 }}
                />
                <Area
                  type="monotone"
                  dataKey="timeoutRate"
                  name="Timeout rate"
                  stroke="#F59E0B"
                  strokeWidth={1.75}
                  fill="url(#pa-to-fill)"
                  activeDot={{ r: 3.5, fill: '#F59E0B', stroke: '#0B1426', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>

      {/* Bottleneck Analysis Section */}
      <section aria-labelledby="bottleneck-heading" className="space-y-4">
        <div>
          <h3
            id="bottleneck-heading"
            className="font-display text-[17px] font-semibold tracking-[-0.015em] text-slate-50"
          >
            Bottleneck Analysis
          </h3>
          <p className="mt-1 text-[13px] text-slate-400">
            Highest-latency workloads, elevated error sources, and root causes contributing to tail
            latency
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {/* Slowest Lambda Functions */}
          <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6">
            <h4 className="font-display text-[14.5px] font-semibold text-slate-100 mb-4">
              Slowest Lambda Functions
            </h4>
            <div className="space-y-4">
              {slowestFunctions.map((fn) => {
                const widthPct = Math.max(12, Math.round((fn.avgMs / maxSlowAvg) * 100));
                return (
                  <div key={fn.name}>
                    <div className="flex items-baseline justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-mono text-[13px] font-medium text-slate-100 truncate">
                          {fn.name}
                        </p>
                        <p className="text-[11.5px] text-slate-500">{fn.runtime}</p>
                      </div>
                      <div className="text-right shrink-0 font-mono tabular-nums">
                        <span className="text-[13px] font-medium text-slate-100">
                          {fn.avgMs} ms avg
                        </span>
                        <span className="mx-1.5 text-slate-700" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-[12px] text-amber-400">
                          {fn.maxMs.toLocaleString()} ms max
                        </span>
                      </div>
                    </div>
                    <div
                      className="mt-2 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden"
                      aria-hidden="true"
                    >
                      <div
                        className="h-full rounded-full bg-blue-500"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </article>

          {/* Functions with High Error Rates */}
          <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6">
            <h4 className="font-display text-[14.5px] font-semibold text-slate-100 mb-4">
              Functions with High Error Rates
            </h4>
            <div className="divide-y divide-slate-800/80">
              {highErrorFunctions.map((fn) => {
                const severe = fn.errorRatePct >= 1;
                return (
                  <div
                    key={fn.name}
                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-[13px] font-medium text-slate-100 truncate">
                        {fn.name}
                      </p>
                      <p className="mt-0.5 text-[11.5px] text-slate-500">
                        {fn.region}
                        <span className="mx-1.5 text-slate-700" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-mono tabular-nums">
                          {fn.failedCount.toLocaleString()} failed
                        </span>
                      </p>
                    </div>
                    <span
                      className={`font-mono tabular-nums text-[13.5px] font-semibold whitespace-nowrap shrink-0 ${
                        severe ? 'text-rose-400' : 'text-amber-400'
                      }`}
                    >
                      {fn.errorRatePct.toFixed(2)}%
                    </span>
                  </div>
                );
              })}
            </div>
          </article>

          {/* Performance Issues */}
          <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6">
            <h4 className="font-display text-[14.5px] font-semibold text-slate-100 mb-4">
              Performance Issues
            </h4>
            <div className="divide-y divide-slate-800/80">
              {PERFORMANCE_ISSUES.map((item) => {
                const isCrit = item.severity === 'Critical';
                const Icon = isCrit ? OctagonAlert : AlertTriangle;
                return (
                  <div key={item.id} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`inline-flex items-center gap-1.5 text-[12px] font-medium whitespace-nowrap ${
                          isCrit ? 'text-rose-400' : 'text-amber-400'
                        }`}
                      >
                        <Icon aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                        <span>{item.severity}</span>
                      </span>
                      <span className="font-mono text-[11.5px] text-slate-400 truncate">
                        {item.fnName}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[13px] text-slate-200 leading-snug">{item.issue}</p>
                    <p className="mt-1 text-[12px] text-slate-500">{item.impact}</p>
                  </div>
                );
              })}
            </div>
          </article>

          {/* Detected Bottlenecks */}
          <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6">
            <h4 className="font-display text-[14.5px] font-semibold text-slate-100 mb-4">
              Detected Bottlenecks
            </h4>
            <div className="divide-y divide-slate-800/80">
              {DETECTED_BOTTLENECKS.map((item) => (
                <div key={item.id} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-[13px] font-semibold text-slate-100">
                      {item.category}
                    </span>
                    <span className="font-mono tabular-nums text-[12px] font-medium text-sky-400 whitespace-nowrap shrink-0">
                      {item.addedLatency}
                    </span>
                  </div>
                  <p className="mt-1 text-[12.5px] text-slate-400 leading-relaxed">
                    {item.summary}
                  </p>
                  <p className="mt-1 text-[11.5px] text-slate-500">
                    {item.affectedFunctions} functions affected
                  </p>
                </div>
              ))}
            </div>
          </article>
        </div>
      </section>

      {/* Function Performance Comparison Table */}
      <section
        aria-labelledby="perf-comparison-heading"
        className="rounded-xl bg-[#0B1426] border border-slate-800/90 overflow-hidden"
      >
        <div className="px-5 sm:px-6 py-4 border-b border-slate-800/80 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h3
                id="perf-comparison-heading"
                className="font-display text-[15px] font-semibold text-slate-50 tracking-[-0.01em]"
              >
                Function Performance Comparison
              </h3>
              <p className="mt-0.5 text-[12.5px] text-slate-400">
                Showing {comparisonRows.length} of {BASE_COMPARISON_ROWS.length} functions (
                {data.label.toLowerCase()})
              </p>
            </div>

            <div
              role="group"
              aria-label="Filter by performance status"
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

          <div className="relative max-w-md">
            <Search
              aria-hidden="true"
              className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Filter comparison table by function, runtime, or region…"
              aria-label="Filter performance comparison table"
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#070D1B] border border-slate-800 text-[13px] text-slate-100 placeholder:text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 focus-visible:border-blue-500"
            />
          </div>
        </div>

        {comparisonRows.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-[14px] font-medium text-slate-200">No matching functions found</p>
            <p className="mt-1 text-[13px] text-slate-400">
              Clear your search term or choose a different performance status filter.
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
            <table className="w-full text-left border-collapse min-w-[780px]">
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
                    <button
                      type="button"
                      onClick={() => handleSort('throughputRps')}
                      className={`inline-flex items-center gap-1 hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap ${
                        sortField === 'throughputRps' ? 'text-blue-400' : ''
                      }`}
                    >
                      <span>Throughput</span>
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
                  <th scope="col" className="px-5 sm:px-6 py-3 font-medium">
                    Performance Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {comparisonRows.map((row) => (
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
                      {row.avgDurationMs} ms
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[13px] text-slate-300">
                      {row.maxDurationMs.toLocaleString()} ms
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[13px] text-slate-200">
                      {row.throughputRps.toFixed(1)} req/s
                    </td>
                    <td
                      className={`px-4 py-3.5 text-right font-mono tabular-nums text-[13px] ${
                        row.errorRatePct >= 1
                          ? 'text-rose-400 font-medium'
                          : row.errorRatePct >= 0.45
                            ? 'text-amber-400'
                            : 'text-slate-300'
                      }`}
                    >
                      {row.errorRatePct.toFixed(2)}%
                    </td>
                    <td className="px-5 sm:px-6 py-3.5">
                      <StatusIndicator status={row.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
