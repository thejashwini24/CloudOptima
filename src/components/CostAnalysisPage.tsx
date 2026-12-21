import { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  Search,
  ArrowUpDown,
  TrendingDown,
  TrendingUp,
  Minus,
  Info,
  SlidersHorizontal,
} from 'lucide-react';
import {
  COST_TIME_RANGES,
  COST_DATA_BY_RANGE,
  BASE_FUNCTION_COST_ROWS,
  UNNECESSARY_USAGE_ITEMS,
  EXPENSIVE_PATTERNS,
  COST_REDUCTION_OPPORTUNITIES,
  type CostTimeRange,
} from '../data/costAnalysisData';

interface CostAnalysisPageProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

type SortField =
  | 'name'
  | 'invocations'
  | 'memoryMb'
  | 'avgDurationMs'
  | 'currentCostUsd'
  | 'optimizedCostUsd'
  | 'savingsUsd';
type SortDir = 'asc' | 'desc';

const AXIS_TICK = { fill: '#64748B', fontSize: 11, fontFamily: 'var(--font-mono)' };
const GRID_COLOR = 'rgba(148, 163, 184, 0.1)';

function formatCurrency(val: number): string {
  return `$${val.toLocaleString(undefined, {
    minimumFractionDigits: val < 100 ? 2 : 0,
    maximumFractionDigits: val < 100 ? 2 : 0,
  })}`;
}

function formatCompact(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(0)}K`;
  return Math.round(value).toLocaleString();
}

interface TooltipEntry {
  name?: string;
  value?: number | string;
  color?: string;
  dataKey?: string;
}

function CostTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string;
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
                {formatCurrency(val)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function CostAnalysisPage({ searchQuery, onSearchChange }: CostAnalysisPageProps) {
  const [timeRange, setTimeRange] = useState<CostTimeRange>('30d');
  const [sortField, setSortField] = useState<SortField>('currentCostUsd');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  // Interactive Cost Estimator controls
  const [estInvocationsM, setEstInvocationsM] = useState<number>(350);
  const [estAvgDurationMs, setEstAvgDurationMs] = useState<number>(185);
  const [estMemoryReductionPct, setEstMemoryReductionPct] = useState<number>(22);
  const [estConcurrencyReductionPct, setEstConcurrencyReductionPct] = useState<number>(30);

  const data = COST_DATA_BY_RANGE[timeRange];

  const scaledRows = useMemo(
    () =>
      BASE_FUNCTION_COST_ROWS.map((row) => {
        const currentCostUsd = Number((row.currentCostUsd * data.periodScale).toFixed(2));
        const optimizedCostUsd = Number((row.optimizedCostUsd * data.periodScale).toFixed(2));
        const invocations = Math.max(1000, Math.round(row.invocations * data.periodScale));
        return {
          ...row,
          invocations,
          currentCostUsd,
          optimizedCostUsd,
          savingsUsd: Number((currentCostUsd - optimizedCostUsd).toFixed(2)),
        };
      }),
    [data.periodScale]
  );

  const highCostFunctions = useMemo(
    () => [...scaledRows].sort((a, b) => b.currentCostUsd - a.currentCostUsd).slice(0, 4),
    [scaledRows]
  );
  const maxHighCost = highCostFunctions[0]?.currentCostUsd || 1;

  const filteredRows = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return scaledRows
      .filter((row) => {
        if (!query) return true;
        return (
          row.name.toLowerCase().includes(query) ||
          row.runtime.toLowerCase().includes(query) ||
          row.region.toLowerCase().includes(query)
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
  }, [scaledRows, searchQuery, sortField, sortDir]);

  // AWS Lambda pricing estimation model (sample estimates)
  const estimate = useMemo(() => {
    const requests = estInvocationsM * 1_000_000;
    const baseMemoryGb = 1.0; // baseline fleet avg 1,024 MB
    const durationSec = estAvgDurationMs / 1000;
    const gbSecondPrice = 0.0000166667;
    const requestPricePerMillion = 0.2;
    const baseProvisionedCost = 1388; // sample monthly provisioned concurrency spend

    const requestCost = (requests / 1_000_000) * requestPricePerMillion;
    const baseComputeCost = requests * durationSec * baseMemoryGb * gbSecondPrice;
    const baseTotal = baseComputeCost + requestCost + baseProvisionedCost;

    // Memory rightsizing cuts GB-seconds with mild duration trade-off factor
    const effectiveMemoryGb = baseMemoryGb * (1 - estMemoryReductionPct / 100);
    const optComputeCost =
      requests * (durationSec * (1 + estMemoryReductionPct * 0.0018)) * effectiveMemoryGb * gbSecondPrice;
    const optProvisionedCost = baseProvisionedCost * (1 - estConcurrencyReductionPct / 100);
    const optTotal = optComputeCost + requestCost + optProvisionedCost;

    const savings = Math.max(0, baseTotal - optTotal);
    const savingsPct = baseTotal > 0 ? (savings / baseTotal) * 100 : 0;

    return {
      baseTotal,
      optTotal,
      savings,
      savingsPct,
      baseComputeCost,
      optComputeCost,
      requestCost,
      baseProvisionedCost,
      optProvisionedCost,
    };
  }, [estInvocationsM, estAvgDurationMs, estMemoryReductionPct, estConcurrencyReductionPct]);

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
            Cost Analysis
          </h2>
          <p className="mt-1 text-[13.5px] text-slate-400">
            Estimated serverless spend, resource attribution, and rightsizing savings
            <span aria-hidden="true" className="mx-2 text-slate-600">
              ·
            </span>
            {data.label}
          </p>
        </div>

        <div
          role="group"
          aria-label="Select cost analysis time range"
          className="inline-flex items-center self-start sm:self-auto p-1 rounded-lg bg-[#0B1426] border border-slate-800 shrink-0 overflow-x-auto max-w-full"
        >
          {COST_TIME_RANGES.map((opt) => {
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

      {/* Explicit Sample Estimate Disclaimer */}
      <p className="flex items-start gap-2 text-[12.5px] text-slate-400 leading-relaxed">
        <Info aria-hidden="true" className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
        <span>
          All monetary figures on this page are <strong className="font-medium text-slate-200">sample estimates</strong> modeled for preview purposes, not actual AWS billing data.
        </span>
      </p>

      {/* 4 Summary Cards */}
      <section
        aria-label="Cost summary metrics"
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

      {/* Current vs Optimized Cost Comparison Strip */}
      <section
        aria-label="Current vs optimized cost comparison"
        className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
          <div>
            <h3 className="font-display text-[15px] font-semibold text-slate-50 tracking-[-0.01em]">
              Current vs Optimized Cost Comparison
            </h3>
            <p className="mt-1 text-[12.5px] text-slate-400">
              Estimated cost impact after applying memory and concurrency recommendations ({data.label.toLowerCase()})
            </p>
          </div>
          <span className="text-[12px] text-slate-500">Sample estimate</span>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pb-5 border-b border-slate-800/80">
          <div>
            <dt className="text-[12.5px] text-slate-400">Current Estimated Cost</dt>
            <dd className="mt-1.5 font-display font-semibold tabular-nums text-[24px] text-slate-100 leading-none">
              {data.comparison.currentEstimated}
            </dd>
          </div>
          <div>
            <dt className="text-[12.5px] text-slate-400">Optimized Estimated Cost</dt>
            <dd className="mt-1.5 font-display font-semibold tabular-nums text-[24px] text-sky-400 leading-none">
              {data.comparison.optimizedEstimated}
            </dd>
          </div>
          <div>
            <dt className="text-[12.5px] text-slate-400">Expected Monthly Savings</dt>
            <dd className="mt-1.5 font-display font-semibold tabular-nums text-[24px] text-emerald-400 leading-none">
              {data.comparison.expectedMonthlySavings}
            </dd>
          </div>
          <div>
            <dt className="text-[12.5px] text-slate-400">Savings Percentage</dt>
            <dd className="mt-1.5 font-display font-semibold tabular-nums text-[24px] text-emerald-400 leading-none">
              {data.comparison.savingsPct}
            </dd>
          </div>
        </dl>

        <div className="mt-5 space-y-2.5">
          <div className="flex items-center justify-between text-[12px] text-slate-400">
            <span>Optimized share of baseline spend</span>
            <span className="font-mono tabular-nums text-slate-200">
              {data.comparison.optimizedSharePct}% retained · {data.comparison.savingsPct} saved
            </span>
          </div>
          <div
            className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden flex"
            aria-hidden="true"
          >
            <div
              className="h-full bg-blue-500 transition-all duration-500"
              style={{ width: `${data.comparison.optimizedSharePct}%` }}
            />
            <div
              className="h-full bg-emerald-400/80 transition-all duration-500"
              style={{ width: `${100 - data.comparison.optimizedSharePct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Cost Analytics Charts */}
      <section aria-label="Cost analytics charts" className="space-y-5">
        {/* Daily Cost Trend (Full Width) */}
        <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6 flex flex-col min-w-0">
          <header className="flex flex-wrap items-start justify-between gap-3 mb-5">
            <div>
              <h3 className="font-display text-[15px] font-semibold text-slate-50 tracking-[-0.01em]">
                Daily Cost Trend
              </h3>
              <p className="mt-1 text-[12.5px] text-slate-400">
                Current estimated spend vs. projected optimized trajectory (sample estimates)
              </p>
            </div>
            <div className="flex items-center gap-4 text-[12px] text-slate-400">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="h-2 w-2 rounded-xs bg-blue-500" aria-hidden="true" />
                <span>Current est.</span>
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="h-2 w-2 rounded-xs bg-emerald-400" aria-hidden="true" />
                <span>Optimized est.</span>
              </span>
            </div>
          </header>
          <div className="h-[255px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.trend} margin={{ top: 6, right: 12, left: -4, bottom: 0 }}>
                <CartesianGrid stroke={GRID_COLOR} vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="label" tick={AXIS_TICK} axisLine={false} tickLine={false} dy={8} />
                <YAxis
                  tick={AXIS_TICK}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => `$${v}`}
                  width={56}
                />
                <Tooltip
                  cursor={{ stroke: 'rgba(148,163,184,0.22)', strokeWidth: 1 }}
                  content={<CostTooltip />}
                />
                <Line
                  type="monotone"
                  dataKey="current"
                  name="Current est."
                  stroke="#3B82F6"
                  strokeWidth={2.25}
                  dot={false}
                  activeDot={{ r: 4, fill: '#3B82F6', stroke: '#0B1426', strokeWidth: 2 }}
                />
                <Line
                  type="monotone"
                  dataKey="optimized"
                  name="Optimized est."
                  stroke="#34D399"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={false}
                  activeDot={{ r: 3.5, fill: '#34D399', stroke: '#0B1426', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>

        {/* Cost Breakdown by Function + Cost Distribution Donut */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {/* Cost Breakdown by Lambda Function */}
          <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6 flex flex-col min-w-0">
            <header className="mb-5">
              <h3 className="font-display text-[15px] font-semibold text-slate-50 tracking-[-0.01em]">
                Cost Breakdown by Lambda Function
              </h3>
              <p className="mt-1 text-[12.5px] text-slate-400">
                Top estimated cost drivers ({data.label.toLowerCase()})
              </p>
            </header>
            <div className="h-[260px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.byFunction}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 6, bottom: 0 }}
                >
                  <CartesianGrid stroke={GRID_COLOR} horizontal={false} strokeDasharray="3 3" />
                  <XAxis
                    type="number"
                    tick={AXIS_TICK}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v: number) => `$${v}`}
                  />
                  <YAxis
                    type="category"
                    dataKey="fn"
                    tick={{ fill: '#CBD5E1', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                    axisLine={false}
                    tickLine={false}
                    width={126}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(148, 163, 184, 0.05)' }}
                    content={<CostTooltip />}
                  />
                  <Bar
                    dataKey="cost"
                    name="Estimated cost"
                    fill="#3B82F6"
                    radius={[0, 4, 4, 0]}
                    barSize={18}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </article>

          {/* Cost Distribution by Resource (Donut Chart) */}
          <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6 flex flex-col min-w-0">
            <header className="mb-4">
              <h3 className="font-display text-[15px] font-semibold text-slate-50 tracking-[-0.01em]">
                Cost Distribution by Resource
              </h3>
              <p className="mt-1 text-[12.5px] text-slate-400">
                Share of estimated spend across AWS serverless billing categories
              </p>
            </header>
            <div className="flex flex-col sm:flex-row items-center gap-6 flex-1">
              <div className="relative h-[220px] w-[220px] shrink-0 mx-auto">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.byResource}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={64}
                      outerRadius={92}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {data.byResource.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CostTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[11px] text-slate-500">Estimated</span>
                  <span className="mt-0.5 font-display font-semibold tabular-nums text-[20px] text-slate-50 leading-none">
                    {data.totalResourceValue}
                  </span>
                </div>
              </div>

              <dl className="flex-1 w-full space-y-2.5">
                {data.byResource.map((item) => {
                  const sum = data.byResource.reduce((acc, r) => acc + r.value, 0);
                  const pct = sum > 0 ? Math.round((item.value / sum) * 100) : 0;
                  return (
                    <div
                      key={item.name}
                      className="flex items-center justify-between gap-3 text-[13px]"
                    >
                      <dt className="inline-flex items-center gap-2.5 text-slate-300 min-w-0">
                        <span
                          className="h-2.5 w-2.5 rounded-xs shrink-0"
                          style={{ backgroundColor: item.color }}
                          aria-hidden="true"
                        />
                        <span className="truncate">{item.name}</span>
                      </dt>
                      <dd className="font-mono tabular-nums text-[12.5px] text-slate-200 whitespace-nowrap shrink-0">
                        {formatCurrency(item.value)}{' '}
                        <span className="text-slate-500">({pct}%)</span>
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>
          </article>
        </div>
      </section>

      {/* Interactive Cost Estimation Simulator */}
      <section
        aria-labelledby="cost-estimator-heading"
        className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6"
      >
        <header className="flex flex-wrap items-start justify-between gap-3 mb-6">
          <div>
            <h3
              id="cost-estimator-heading"
              className="font-display text-[15.5px] font-semibold text-slate-50 tracking-[-0.01em] inline-flex items-center gap-2"
            >
              <SlidersHorizontal aria-hidden="true" className="h-4 w-4 text-blue-400" />
              <span>Interactive Cost Estimator</span>
            </h3>
            <p className="mt-1 text-[12.5px] text-slate-400">
              Model how memory rightsizing and concurrency tuning affect estimated monthly AWS Lambda costs
            </p>
          </div>
          <span className="text-[12px] text-slate-500">Sample model · Not actual AWS billing</span>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-8">
          {/* Sliders */}
          <div className="space-y-5">
            <div>
              <div className="flex items-center justify-between text-[13px] mb-2">
                <label htmlFor="est-invocations" className="text-slate-300 font-medium">
                  Monthly invocations
                </label>
                <span className="font-mono tabular-nums text-slate-100">
                  {estInvocationsM}M req / mo
                </span>
              </div>
              <input
                id="est-invocations"
                type="range"
                min={50}
                max={600}
                step={10}
                value={estInvocationsM}
                onChange={(e) => setEstInvocationsM(Number(e.target.value))}
                className="w-full accent-blue-500 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-[13px] mb-2">
                <label htmlFor="est-duration" className="text-slate-300 font-medium">
                  Average execution duration
                </label>
                <span className="font-mono tabular-nums text-slate-100">
                  {estAvgDurationMs} ms
                </span>
              </div>
              <input
                id="est-duration"
                type="range"
                min={50}
                max={500}
                step={5}
                value={estAvgDurationMs}
                onChange={(e) => setEstAvgDurationMs(Number(e.target.value))}
                className="w-full accent-blue-500 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-[13px] mb-2">
                <label htmlFor="est-memory" className="text-slate-300 font-medium">
                  Memory allocation reduction
                </label>
                <span className="font-mono tabular-nums text-sky-400">
                  {estMemoryReductionPct}%
                </span>
              </div>
              <input
                id="est-memory"
                type="range"
                min={0}
                max={45}
                step={1}
                value={estMemoryReductionPct}
                onChange={(e) => setEstMemoryReductionPct(Number(e.target.value))}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-[13px] mb-2">
                <label htmlFor="est-concurrency" className="text-slate-300 font-medium">
                  Idle Provisioned Concurrency trimmed
                </label>
                <span className="font-mono tabular-nums text-emerald-400">
                  {estConcurrencyReductionPct}%
                </span>
              </div>
              <input
                id="est-concurrency"
                type="range"
                min={0}
                max={60}
                step={1}
                value={estConcurrencyReductionPct}
                onChange={(e) => setEstConcurrencyReductionPct(Number(e.target.value))}
                className="w-full accent-emerald-400 cursor-pointer"
              />
            </div>
          </div>

          {/* Live Estimation Output */}
          <div className="flex flex-col justify-between pt-5 lg:pt-0 lg:pl-8 border-t lg:border-t-0 lg:border-l border-slate-800/80">
            <dl className="space-y-3.5">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-[13px] text-slate-400">Baseline monthly estimate</dt>
                <dd className="font-mono tabular-nums text-[16px] font-semibold text-slate-200">
                  {formatCurrency(estimate.baseTotal)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-[13px] text-slate-400">Optimized monthly estimate</dt>
                <dd className="font-mono tabular-nums text-[22px] font-semibold text-sky-400">
                  {formatCurrency(estimate.optTotal)}
                </dd>
              </div>
              <div className="pt-3 border-t border-slate-800/80 flex items-baseline justify-between gap-4">
                <dt className="text-[13px] text-slate-300 font-medium">Estimated savings</dt>
                <dd className="font-mono tabular-nums text-[16px] font-semibold text-emerald-400">
                  {formatCurrency(estimate.savings)}/mo ({estimate.savingsPct.toFixed(1)}%)
                </dd>
              </div>
            </dl>

            <div className="mt-5 pt-4 border-t border-slate-800/80 space-y-2 text-[12px]">
              <div className="flex items-center justify-between text-slate-400">
                <span>Compute (GB-seconds)</span>
                <span className="font-mono tabular-nums text-slate-300">
                  {formatCurrency(estimate.baseComputeCost)} →{' '}
                  <span className="text-sky-400">{formatCurrency(estimate.optComputeCost)}</span>
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Provisioned Concurrency</span>
                <span className="font-mono tabular-nums text-slate-300">
                  {formatCurrency(estimate.baseProvisionedCost)} →{' '}
                  <span className="text-emerald-400">
                    {formatCurrency(estimate.optProvisionedCost)}
                  </span>
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Request charges</span>
                <span className="font-mono tabular-nums text-slate-300">
                  {formatCurrency(estimate.requestCost)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Function-wise Cost Details Table */}
      <section
        aria-labelledby="cost-table-heading"
        className="rounded-xl bg-[#0B1426] border border-slate-800/90 overflow-hidden"
      >
        <div className="px-5 sm:px-6 py-4 border-b border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3
              id="cost-table-heading"
              className="font-display text-[15px] font-semibold text-slate-50 tracking-[-0.01em]"
            >
              Function-wise Cost Details
            </h3>
            <p className="mt-0.5 text-[12.5px] text-slate-400">
              Showing {filteredRows.length} of {scaledRows.length} functions ({data.label.toLowerCase()}, sample estimates)
            </p>
          </div>

          <div className="relative w-full sm:w-[280px]">
            <Search
              aria-hidden="true"
              className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Filter functions, runtimes, regions…"
              aria-label="Filter function cost table"
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#070D1B] border border-slate-800 text-[13px] text-slate-100 placeholder:text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 focus-visible:border-blue-500"
            />
          </div>
        </div>

        {filteredRows.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-[14px] font-medium text-slate-200">No matching functions found</p>
            <p className="mt-1 text-[13px] text-slate-400">
              Clear your search term to display all estimated Lambda cost rows.
            </p>
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="mt-4 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-[13px] font-medium text-slate-100 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              Clear search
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
                      onClick={() => handleSort('memoryMb')}
                      className={`inline-flex items-center gap-1 hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap ${
                        sortField === 'memoryMb' ? 'text-blue-400' : ''
                      }`}
                    >
                      <span>Memory Allocation</span>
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
                      onClick={() => handleSort('currentCostUsd')}
                      className={`inline-flex items-center gap-1 hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap ${
                        sortField === 'currentCostUsd' ? 'text-blue-400' : ''
                      }`}
                    >
                      <span>Current Cost</span>
                      <ArrowUpDown aria-hidden="true" className="h-3 w-3" />
                    </button>
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('optimizedCostUsd')}
                      className={`inline-flex items-center gap-1 hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap ${
                        sortField === 'optimizedCostUsd' ? 'text-blue-400' : ''
                      }`}
                    >
                      <span>Optimized Cost</span>
                      <ArrowUpDown aria-hidden="true" className="h-3 w-3" />
                    </button>
                  </th>
                  <th scope="col" className="px-5 sm:px-6 py-3 font-medium text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('savingsUsd')}
                      className={`inline-flex items-center gap-1 hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap ${
                        sortField === 'savingsUsd' ? 'text-blue-400' : ''
                      }`}
                    >
                      <span>Potential Savings</span>
                      <ArrowUpDown aria-hidden="true" className="h-3 w-3" />
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredRows.map((row) => {
                  const pct =
                    row.currentCostUsd > 0 ? (row.savingsUsd / row.currentCostUsd) * 100 : 0;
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
                        {formatCompact(row.invocations)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[13px] text-slate-300">
                        {row.memoryMb.toLocaleString()} MB
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[13px] text-slate-200">
                        {row.avgDurationMs} ms
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[13px] text-slate-200">
                        {formatCurrency(row.currentCostUsd)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[13px] text-sky-400">
                        {formatCurrency(row.optimizedCostUsd)}
                      </td>
                      <td className="px-5 sm:px-6 py-3.5 text-right font-mono tabular-nums text-[13px] font-medium text-emerald-400 whitespace-nowrap">
                        {formatCurrency(row.savingsUsd)}{' '}
                        <span className="text-[11.5px] text-emerald-500/80">
                          ({pct.toFixed(0)}%)
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Cost Optimization Insights (2x2 Grid) */}
      <section aria-labelledby="cost-insights-heading" className="space-y-4">
        <div>
          <h3
            id="cost-insights-heading"
            className="font-display text-[17px] font-semibold tracking-[-0.015em] text-slate-50"
          >
            Cost Optimization Insights
          </h3>
          <p className="mt-1 text-[13px] text-slate-400">
            Highest-spend workloads, waste sources, expensive patterns, and prioritized savings opportunities
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {/* High Cost Functions */}
          <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6">
            <h4 className="font-display text-[14.5px] font-semibold text-slate-100 mb-4">
              High Cost Functions
            </h4>
            <div className="space-y-4">
              {highCostFunctions.map((fn) => {
                const widthPct = Math.max(12, Math.round((fn.currentCostUsd / maxHighCost) * 100));
                return (
                  <div key={fn.id}>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-mono text-[13px] font-medium text-slate-100 truncate">
                        {fn.name}
                      </span>
                      <span className="font-mono tabular-nums text-[13px] text-slate-200 shrink-0">
                        {formatCurrency(fn.currentCostUsd)}
                        <span className="ml-2 text-[11.5px] text-emerald-400">
                          -{formatCurrency(fn.savingsUsd)}
                        </span>
                      </span>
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

          {/* Unnecessary Resource Usage */}
          <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6">
            <h4 className="font-display text-[14.5px] font-semibold text-slate-100 mb-4">
              Unnecessary Resource Usage
            </h4>
            <div className="divide-y divide-slate-800/80">
              {UNNECESSARY_USAGE_ITEMS.map((item) => (
                <div key={item.id} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-[13px] font-semibold text-slate-100 leading-snug">
                      {item.title}
                    </p>
                    <span className="font-mono tabular-nums text-[12px] font-medium text-amber-400 whitespace-nowrap shrink-0">
                      {item.estWaste}
                    </span>
                  </div>
                  <p className="mt-1 text-[12.5px] text-slate-400 leading-relaxed">{item.detail}</p>
                </div>
              ))}
            </div>
          </article>

          {/* Expensive Workload Patterns */}
          <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6">
            <h4 className="font-display text-[14.5px] font-semibold text-slate-100 mb-4">
              Expensive Workload Patterns
            </h4>
            <div className="divide-y divide-slate-800/80">
              {EXPENSIVE_PATTERNS.map((item) => (
                <div key={item.id} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-[13px] font-semibold text-slate-100 leading-snug">
                      {item.title}
                    </p>
                    <span className="font-mono tabular-nums text-[12px] font-medium text-sky-400 whitespace-nowrap shrink-0">
                      {item.impact}
                    </span>
                  </div>
                  <p className="mt-1 text-[12.5px] text-slate-400 leading-relaxed">{item.detail}</p>
                </div>
              ))}
            </div>
          </article>

          {/* Cost Reduction Opportunities */}
          <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6">
            <h4 className="font-display text-[14.5px] font-semibold text-slate-100 mb-4">
              Cost Reduction Opportunities
            </h4>
            <div className="divide-y divide-slate-800/80">
              {COST_REDUCTION_OPPORTUNITIES.map((item) => (
                <div key={item.id} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-[13px] font-semibold text-slate-100 leading-snug">
                      {item.title}
                    </p>
                    <span className="font-mono tabular-nums text-[12px] font-medium text-emerald-400 whitespace-nowrap shrink-0">
                      {item.savings}
                    </span>
                  </div>
                  <p className="mt-1 text-[12.5px] text-slate-400 leading-relaxed">{item.detail}</p>
                </div>
              ))}
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
