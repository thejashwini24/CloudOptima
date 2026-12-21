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
import type {
  TrafficPoint,
  DurationPoint,
  MemoryPoint,
  ErrorRatePoint,
  TimeRange,
} from '../data/dashboardData';

interface TooltipPayloadItem {
  name?: string;
  value?: number | string;
  color?: string;
  dataKey?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
  unit?: string;
  formatValue?: (val: number, name: string) => string;
}

function DarkTooltip({ active, payload, label, unit = '', formatValue }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-lg bg-[#081020]/95 border border-slate-700/80 px-3.5 py-2.5 shadow-xl shadow-black/50 backdrop-blur-sm">
      {label && <p className="text-[12px] font-medium text-slate-300 mb-1.5">{label}</p>}
      <div className="space-y-1">
        {payload.map((entry, idx) => {
          const numericVal = typeof entry.value === 'number' ? entry.value : Number(entry.value ?? 0);
          const name = String(entry.name ?? entry.dataKey ?? '');
          const formatted = formatValue
            ? formatValue(numericVal, name)
            : `${numericVal.toLocaleString()}${unit}`;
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
              <span className="font-mono tabular-nums font-medium text-slate-100">{formatted}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const AXIS_TICK = { fill: '#64748B', fontSize: 11, fontFamily: 'var(--font-mono)' };
const GRID_COLOR = 'rgba(148, 163, 184, 0.1)';

function ChartLegend({ items }: { items: Array<{ label: string; color: string }> }) {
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

export function RequestTrafficChart({
  data,
  timeRange,
}: {
  data: TrafficPoint[];
  timeRange: TimeRange;
}) {
  const unitLabel = timeRange === '24H' ? 'K req' : 'K req';
  const formatCompact = (v: number) =>
    v >= 1000 ? `${(v / 1000).toFixed(v >= 10000 ? 0 : 1)}M` : `${v}K`;

  return (
    <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6 flex flex-col">
      <header className="flex flex-wrap items-start justify-between gap-3 mb-5">
        <div>
          <h3 className="font-display text-[15px] font-semibold text-slate-50 tracking-[-0.01em]">
            Request Traffic Over Time
          </h3>
          <p className="mt-1 text-[12.5px] text-slate-400">
            Total vs. warm invocations ({timeRange.toLowerCase()} window, {unitLabel})
          </p>
        </div>
        <ChartLegend
          items={[
            { label: 'Total', color: '#3B82F6' },
            { label: 'Warm', color: '#60A5FA' },
            { label: 'Cold starts', color: '#F59E0B' },
          ]}
        />
      </header>
      <div className="h-[250px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 6, right: 12, left: -10, bottom: 0 }}>
            <CartesianGrid stroke={GRID_COLOR} vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="time" tick={AXIS_TICK} axisLine={false} tickLine={false} dy={8} />
            <YAxis
              tick={AXIS_TICK}
              axisLine={false}
              tickLine={false}
              tickFormatter={formatCompact}
              width={48}
            />
            <Tooltip
              cursor={{ stroke: 'rgba(148,163,184,0.22)', strokeWidth: 1 }}
              content={
                <DarkTooltip
                  formatValue={(val) =>
                    val >= 1000 ? `${(val / 1000).toFixed(2)}M req` : `${val.toLocaleString()}K req`
                  }
                />
              }
            />
            <Line
              type="monotone"
              dataKey="total"
              name="Total"
              stroke="#3B82F6"
              strokeWidth={2.25}
              dot={false}
              activeDot={{ r: 4, fill: '#3B82F6', stroke: '#0B1426', strokeWidth: 2 }}
            />
            <Line
              type="monotone"
              dataKey="warm"
              name="Warm"
              stroke="#60A5FA"
              strokeWidth={1.75}
              strokeDasharray="4 4"
              dot={false}
              activeDot={{ r: 3.5, fill: '#60A5FA', stroke: '#0B1426', strokeWidth: 2 }}
            />
            <Line
              type="monotone"
              dataKey="cold"
              name="Cold starts"
              stroke="#F59E0B"
              strokeWidth={1.75}
              dot={false}
              activeDot={{ r: 3.5, fill: '#F59E0B', stroke: '#0B1426', strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </article>
  );
}

export function ExecutionDurationChart({ data }: { data: DurationPoint[] }) {
  return (
    <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6 flex flex-col">
      <header className="flex flex-wrap items-start justify-between gap-3 mb-5">
        <div>
          <h3 className="font-display text-[15px] font-semibold text-slate-50 tracking-[-0.01em]">
            Execution Duration
          </h3>
          <p className="mt-1 text-[12.5px] text-slate-400">
            Median (p50) and tail (p95) latency in milliseconds
          </p>
        </div>
        <ChartLegend
          items={[
            { label: 'p50', color: '#3B82F6' },
            { label: 'p95', color: '#1E40AF' },
          ]}
        />
      </header>
      <div className="h-[250px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 6, right: 12, left: -10, bottom: 0 }} barGap={4}>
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
              width={54}
            />
            <Tooltip
              cursor={{ fill: 'rgba(148, 163, 184, 0.06)' }}
              content={<DarkTooltip unit=" ms" />}
            />
            <Bar dataKey="p50" name="p50 duration" fill="#3B82F6" radius={[4, 4, 0, 0]} maxBarSize={22} />
            <Bar dataKey="p95" name="p95 duration" fill="#1E40AF" radius={[4, 4, 0, 0]} maxBarSize={22} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </article>
  );
}

export function MemoryUtilizationChart({ data }: { data: MemoryPoint[] }) {
  return (
    <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6 flex flex-col">
      <header className="flex flex-wrap items-start justify-between gap-3 mb-5">
        <div>
          <h3 className="font-display text-[15px] font-semibold text-slate-50 tracking-[-0.01em]">
            Memory Utilization
          </h3>
          <p className="mt-1 text-[12.5px] text-slate-400">
            Peak used memory vs. allocated MB across top functions
          </p>
        </div>
        <ChartLegend
          items={[
            { label: 'Peak used', color: '#38BDF8' },
            { label: 'Allocated', color: '#1E293B' },
          ]}
        />
      </header>
      <div className="h-[250px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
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
              unit=" MB"
            />
            <YAxis
              type="category"
              dataKey="fn"
              tick={{ fill: '#CBD5E1', fontSize: 11, fontFamily: 'var(--font-mono)' }}
              axisLine={false}
              tickLine={false}
              width={122}
            />
            <Tooltip
              cursor={{ fill: 'rgba(148, 163, 184, 0.05)' }}
              content={<DarkTooltip unit=" MB" />}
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
  );
}

export function ErrorRateChart({ data }: { data: ErrorRatePoint[] }) {
  return (
    <article className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 sm:p-6 flex flex-col">
      <header className="flex flex-wrap items-start justify-between gap-3 mb-5">
        <div>
          <h3 className="font-display text-[15px] font-semibold text-slate-50 tracking-[-0.01em]">
            Error Rate
          </h3>
          <p className="mt-1 text-[12.5px] text-slate-400">
            Invocation error and throttle percentages vs. 1.0% threshold
          </p>
        </div>
        <ChartLegend
          items={[
            { label: 'Error %', color: '#F43F5E' },
            { label: 'Throttle %', color: '#F59E0B' },
          ]}
        />
      </header>
      <div className="h-[250px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="co-err-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F43F5E" stopOpacity={0.28} />
                <stop offset="100%" stopColor="#F43F5E" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="co-thr-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity={0.22} />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity={0.01} />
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
              content={<DarkTooltip formatValue={(v) => `${v.toFixed(2)}%`} />}
            />
            <Area
              type="monotone"
              dataKey="errorRate"
              name="Error rate"
              stroke="#F43F5E"
              strokeWidth={2}
              fill="url(#co-err-fill)"
              activeDot={{ r: 4, fill: '#F43F5E', stroke: '#0B1426', strokeWidth: 2 }}
            />
            <Area
              type="monotone"
              dataKey="throttleRate"
              name="Throttle rate"
              stroke="#F59E0B"
              strokeWidth={1.75}
              fill="url(#co-thr-fill)"
              activeDot={{ r: 3.5, fill: '#F59E0B', stroke: '#0B1426', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </article>
  );
}
