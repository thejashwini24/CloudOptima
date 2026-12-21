export type CostTimeRange = '24h' | '7d' | '30d' | '90d';

export interface CostSummaryCard {
  id: string;
  label: string;
  value: string;
  delta: string;
  deltaTone: 'positive' | 'negative' | 'neutral';
  sublabel: string;
}

export interface DailyCostPoint {
  label: string;
  current: number;
  optimized: number;
}

export interface FunctionCostBarPoint {
  fn: string;
  cost: number;
}

export interface ResourceDistributionPoint {
  name: string;
  value: number;
  color: string;
}

export interface FunctionCostRow {
  id: string;
  name: string;
  runtime: string;
  region: string;
  invocations: number;
  memoryMb: number;
  avgDurationMs: number;
  currentCostUsd: number;
  optimizedCostUsd: number;
}

export interface CostRangeDataset {
  label: string;
  comparisonLabel: string;
  periodScale: number;
  comparison: {
    currentEstimated: string;
    optimizedEstimated: string;
    expectedMonthlySavings: string;
    savingsPct: string;
    optimizedSharePct: number;
  };
  summary: CostSummaryCard[];
  trend: DailyCostPoint[];
  byFunction: FunctionCostBarPoint[];
  byResource: ResourceDistributionPoint[];
  totalResourceValue: string;
}

export const COST_TIME_RANGES: ReadonlyArray<{ id: CostTimeRange; label: string }> = [
  { id: '24h', label: '24 Hours' },
  { id: '7d', label: '7 Days' },
  { id: '30d', label: '30 Days' },
  { id: '90d', label: '90 Days' },
] as const;

export const COST_DATA_BY_RANGE: Record<CostTimeRange, CostRangeDataset> = {
  '24h': {
    label: 'Last 24 hours',
    comparisonLabel: 'vs. prior 24h estimate',
    periodScale: 1 / 30,
    comparison: {
      currentEstimated: '$284.60',
      optimizedEstimated: '$236.20',
      expectedMonthlySavings: '$1,452.00',
      savingsPct: '17.0%',
      optimizedSharePct: 83,
    },
    summary: [
      {
        id: 'total-cost',
        label: 'Total Estimated AWS Cost',
        value: '$284.60',
        delta: '-6.8%',
        deltaTone: 'positive',
        sublabel: 'Sample estimate (24h)',
      },
      {
        id: 'daily-avg',
        label: 'Daily Average Cost',
        value: '$284.60',
        delta: '-$20.70/day',
        deltaTone: 'positive',
        sublabel: 'Across 148 functions',
      },
      {
        id: 'projected-monthly',
        label: 'Projected Monthly Cost',
        value: '$8,538',
        delta: '+2.4%',
        deltaTone: 'negative',
        sublabel: 'At current run rate',
      },
      {
        id: 'potential-savings',
        label: 'Potential Cost Savings',
        value: '$1,452/mo',
        delta: '17.0% est.',
        deltaTone: 'positive',
        sublabel: 'Memory + concurrency tuning',
      },
    ],
    trend: [
      { label: '00:00', current: 8.4, optimized: 7.0 },
      { label: '04:00', current: 6.9, optimized: 5.8 },
      { label: '08:00', current: 13.8, optimized: 11.3 },
      { label: '12:00', current: 16.2, optimized: 13.2 },
      { label: '16:00', current: 15.6, optimized: 12.9 },
      { label: '20:00', current: 11.8, optimized: 9.9 },
      { label: '23:00', current: 9.2, optimized: 7.7 },
    ],
    byFunction: [
      { fn: 'payments-auth-v2', cost: 62.4 },
      { fn: 'order-events-proc', cost: 51.8 },
      { fn: 'invoice-pdf-gen', cost: 48.9 },
      { fn: 'fraud-risk-scorer', cost: 44.2 },
      { fn: 'inventory-sync', cost: 29.7 },
      { fn: 'search-idx-update', cost: 26.8 },
    ],
    byResource: [
      { name: 'Compute (GB-s)', value: 162.4, color: '#3B82F6' },
      { name: 'Provisioned Conc.', value: 48.2, color: '#38BDF8' },
      { name: 'Requests', value: 29.6, color: '#1D4ED8' },
      { name: 'CloudWatch Logs', value: 26.8, color: '#64748B' },
      { name: 'Data Transfer', value: 17.6, color: '#F59E0B' },
    ],
    totalResourceValue: '$284.60',
  },
  '7d': {
    label: 'Last 7 days',
    comparisonLabel: 'vs. prior 7d estimate',
    periodScale: 7 / 30,
    comparison: {
      currentEstimated: '$1,942',
      optimizedEstimated: '$1,608',
      expectedMonthlySavings: '$1,431.40',
      savingsPct: '17.2%',
      optimizedSharePct: 83,
    },
    summary: [
      {
        id: 'total-cost',
        label: 'Total Estimated AWS Cost',
        value: '$1,942',
        delta: '-5.2%',
        deltaTone: 'positive',
        sublabel: 'Sample estimate (7d)',
      },
      {
        id: 'daily-avg',
        label: 'Daily Average Cost',
        value: '$277.43',
        delta: '-$15.20/day',
        deltaTone: 'positive',
        sublabel: 'Across 148 functions',
      },
      {
        id: 'projected-monthly',
        label: 'Projected Monthly Cost',
        value: '$8,323',
        delta: '-3.1%',
        deltaTone: 'positive',
        sublabel: 'At 7d run rate',
      },
      {
        id: 'potential-savings',
        label: 'Potential Cost Savings',
        value: '$1,431/mo',
        delta: '17.2% est.',
        deltaTone: 'positive',
        sublabel: 'Memory + concurrency tuning',
      },
    ],
    trend: [
      { label: 'Mon', current: 274, optimized: 226 },
      { label: 'Tue', current: 286, optimized: 237 },
      { label: 'Wed', current: 304, optimized: 251 },
      { label: 'Thu', current: 294, optimized: 243 },
      { label: 'Fri', current: 312, optimized: 256 },
      { label: 'Sat', current: 238, optimized: 199 },
      { label: 'Sun', current: 234, optimized: 196 },
    ],
    byFunction: [
      { fn: 'payments-auth-v2', cost: 426 },
      { fn: 'order-events-proc', cost: 354 },
      { fn: 'invoice-pdf-gen', cost: 332 },
      { fn: 'fraud-risk-scorer', cost: 302 },
      { fn: 'inventory-sync', cost: 204 },
      { fn: 'search-idx-update', cost: 184 },
    ],
    byResource: [
      { name: 'Compute (GB-s)', value: 1106, color: '#3B82F6' },
      { name: 'Provisioned Conc.', value: 330, color: '#38BDF8' },
      { name: 'Requests', value: 204, color: '#1D4ED8' },
      { name: 'CloudWatch Logs', value: 182, color: '#64748B' },
      { name: 'Data Transfer', value: 120, color: '#F59E0B' },
    ],
    totalResourceValue: '$1,942',
  },
  '30d': {
    label: 'Last 30 days',
    comparisonLabel: 'vs. prior 30d estimate',
    periodScale: 1,
    comparison: {
      currentEstimated: '$8,164',
      optimizedEstimated: '$6,746',
      expectedMonthlySavings: '$1,418.00',
      savingsPct: '17.4%',
      optimizedSharePct: 83,
    },
    summary: [
      {
        id: 'total-cost',
        label: 'Total Estimated AWS Cost',
        value: '$8,164',
        delta: '-9.4%',
        deltaTone: 'positive',
        sublabel: 'Sample estimate (30d)',
      },
      {
        id: 'daily-avg',
        label: 'Daily Average Cost',
        value: '$272.13',
        delta: '-$28.10/day',
        deltaTone: 'positive',
        sublabel: 'Across 148 functions',
      },
      {
        id: 'projected-monthly',
        label: 'Projected Monthly Cost',
        value: '$8,164',
        delta: '-9.4%',
        deltaTone: 'positive',
        sublabel: 'Normalized 30-day cycle',
      },
      {
        id: 'potential-savings',
        label: 'Potential Cost Savings',
        value: '$1,418/mo',
        delta: '17.4% est.',
        deltaTone: 'positive',
        sublabel: 'Memory + concurrency tuning',
      },
    ],
    trend: [
      { label: 'Day 1', current: 292, optimized: 242 },
      { label: 'Day 5', current: 284, optimized: 236 },
      { label: 'Day 10', current: 278, optimized: 231 },
      { label: 'Day 15', current: 274, optimized: 226 },
      { label: 'Day 20', current: 266, optimized: 219 },
      { label: 'Day 25', current: 258, optimized: 213 },
      { label: 'Day 30', current: 252, optimized: 208 },
    ],
    byFunction: [
      { fn: 'payments-auth-v2', cost: 1784 },
      { fn: 'order-events-proc', cost: 1482 },
      { fn: 'invoice-pdf-gen', cost: 1396 },
      { fn: 'fraud-risk-scorer', cost: 1268 },
      { fn: 'inventory-sync', cost: 854 },
      { fn: 'search-idx-update', cost: 768 },
    ],
    byResource: [
      { name: 'Compute (GB-s)', value: 4652, color: '#3B82F6' },
      { name: 'Provisioned Conc.', value: 1388, color: '#38BDF8' },
      { name: 'Requests', value: 858, color: '#1D4ED8' },
      { name: 'CloudWatch Logs', value: 764, color: '#64748B' },
      { name: 'Data Transfer', value: 502, color: '#F59E0B' },
    ],
    totalResourceValue: '$8,164',
  },
  '90d': {
    label: 'Last 90 days',
    comparisonLabel: 'vs. prior 90d estimate',
    periodScale: 3,
    comparison: {
      currentEstimated: '$25,480',
      optimizedEstimated: '$21,046',
      expectedMonthlySavings: '$1,478.00',
      savingsPct: '17.4%',
      optimizedSharePct: 83,
    },
    summary: [
      {
        id: 'total-cost',
        label: 'Total Estimated AWS Cost',
        value: '$25,480',
        delta: '-6.2%',
        deltaTone: 'positive',
        sublabel: 'Sample estimate (90d)',
      },
      {
        id: 'daily-avg',
        label: 'Daily Average Cost',
        value: '$283.11',
        delta: '-$18.60/day',
        deltaTone: 'positive',
        sublabel: 'Across 148 functions',
      },
      {
        id: 'projected-monthly',
        label: 'Projected Monthly Cost',
        value: '$8,493',
        delta: '-6.2%',
        deltaTone: 'positive',
        sublabel: '90-day moving average',
      },
      {
        id: 'potential-savings',
        label: 'Potential Cost Savings',
        value: '$1,478/mo',
        delta: '17.4% est.',
        deltaTone: 'positive',
        sublabel: '$17.7K annualized savings',
      },
    ],
    trend: [
      { label: 'Wk 1', current: 2140, optimized: 1768 },
      { label: 'Wk 3', current: 2080, optimized: 1718 },
      { label: 'Wk 5', current: 1990, optimized: 1644 },
      { label: 'Wk 7', current: 1960, optimized: 1618 },
      { label: 'Wk 9', current: 1910, optimized: 1578 },
      { label: 'Wk 11', current: 1860, optimized: 1536 },
      { label: 'Wk 13', current: 1810, optimized: 1496 },
    ],
    byFunction: [
      { fn: 'payments-auth-v2', cost: 5560 },
      { fn: 'order-events-proc', cost: 4620 },
      { fn: 'invoice-pdf-gen', cost: 4350 },
      { fn: 'fraud-risk-scorer', cost: 3960 },
      { fn: 'inventory-sync', cost: 2680 },
      { fn: 'search-idx-update', cost: 2390 },
    ],
    byResource: [
      { name: 'Compute (GB-s)', value: 14520, color: '#3B82F6' },
      { name: 'Provisioned Conc.', value: 4330, color: '#38BDF8' },
      { name: 'Requests', value: 2680, color: '#1D4ED8' },
      { name: 'CloudWatch Logs', value: 2380, color: '#64748B' },
      { name: 'Data Transfer', value: 1570, color: '#F59E0B' },
    ],
    totalResourceValue: '$25,480',
  },
};

// Monthly (30d) baseline rows, scaled by periodScale for 24h / 7d / 90d
export const BASE_FUNCTION_COST_ROWS: FunctionCostRow[] = [
  {
    id: 'fc-1',
    name: 'payments-authorize-v2',
    runtime: 'Node.js 20.x',
    region: 'us-east-1',
    invocations: 85200000,
    memoryMb: 1024,
    avgDurationMs: 112,
    currentCostUsd: 1784,
    optimizedCostUsd: 1516,
  },
  {
    id: 'fc-2',
    name: 'order-events-processor',
    runtime: 'Python 3.12',
    region: 'us-east-1',
    invocations: 65835000,
    memoryMb: 1024,
    avgDurationMs: 164,
    currentCostUsd: 1482,
    optimizedCostUsd: 1214,
  },
  {
    id: 'fc-3',
    name: 'invoice-pdf-generator',
    runtime: 'Java 21',
    region: 'us-east-1',
    invocations: 12558600,
    memoryMb: 2048,
    avgDurationMs: 492,
    currentCostUsd: 1396,
    optimizedCostUsd: 1138,
  },
  {
    id: 'fc-4',
    name: 'fraud-risk-scorer',
    runtime: 'Python 3.12',
    region: 'us-east-1',
    invocations: 27723000,
    memoryMb: 2048,
    avgDurationMs: 312,
    currentCostUsd: 1268,
    optimizedCostUsd: 1044,
  },
  {
    id: 'fc-5',
    name: 'inventory-sync-worker',
    runtime: 'Python 3.12',
    region: 'us-west-2',
    invocations: 35529000,
    memoryMb: 1024,
    avgDurationMs: 218,
    currentCostUsd: 854,
    optimizedCostUsd: 690,
  },
  {
    id: 'fc-6',
    name: 'search-index-updater',
    runtime: 'Node.js 20.x',
    region: 'eu-west-1',
    invocations: 20472000,
    memoryMb: 2048,
    avgDurationMs: 268,
    currentCostUsd: 768,
    optimizedCostUsd: 550,
  },
  {
    id: 'fc-7',
    name: 'auth-token-refresher',
    runtime: 'Node.js 20.x',
    region: 'eu-west-1',
    invocations: 57624000,
    memoryMb: 512,
    avgDurationMs: 48,
    currentCostUsd: 692,
    optimizedCostUsd: 500,
  },
  {
    id: 'fc-8',
    name: 'analytics-stream-ingest',
    runtime: 'Rust (AL2023)',
    region: 'us-west-2',
    invocations: 45312000,
    memoryMb: 1536,
    avgDurationMs: 62,
    currentCostUsd: 618,
    optimizedCostUsd: 564,
  },
  {
    id: 'fc-9',
    name: 'webhook-dispatcher',
    runtime: 'Go 1.x',
    region: 'us-east-1',
    invocations: 49467000,
    memoryMb: 256,
    avgDurationMs: 94,
    currentCostUsd: 522,
    optimizedCostUsd: 468,
  },
  {
    id: 'fc-10',
    name: 'media-thumbnail-resizer',
    runtime: 'Node.js 20.x',
    region: 'eu-west-1',
    invocations: 11595000,
    memoryMb: 1536,
    avgDurationMs: 418,
    currentCostUsd: 484,
    optimizedCostUsd: 412,
  },
];

export const UNNECESSARY_USAGE_ITEMS = [
  {
    id: 'uu-1',
    title: 'Over-allocated Provisioned Concurrency overnight',
    detail: '60 warm execution units remain idle between 23:00 and 06:00 UTC.',
    estWaste: '$348/mo',
  },
  {
    id: 'uu-2',
    title: 'Excess 2,048 MB memory tier on search-index-updater',
    detail: 'Peak usage stays below 36%, wasting ~1.3 GB per invocation.',
    estWaste: '$218/mo',
  },
  {
    id: 'uu-3',
    title: 'Verbose debug logging in production functions',
    detail: 'INFO/DEBUG payload dumps drive excessive CloudWatch Logs ingestion.',
    estWaste: '$184/mo',
  },
] as const;

export const EXPENSIVE_PATTERNS = [
  {
    id: 'ep-1',
    title: 'High-memory polling loops waiting on RDS',
    detail: 'Functions billed for idle GB-seconds while awaiting unpooled SQL queries.',
    impact: '28% of compute bill',
  },
  {
    id: 'ep-2',
    title: 'Synchronous cross-region S3 reads',
    detail: 'eu-west-1 workloads reading assets from us-east-1 incur repeat transfer fees.',
    impact: '$210/mo transfer',
  },
  {
    id: 'ep-3',
    title: 'Oversized Java/Python cold-start retries',
    detail: 'Timeouts trigger duplicate executions on the most expensive 2,048 MB tier.',
    impact: '$162/mo retries',
  },
] as const;

export const COST_REDUCTION_OPPORTUNITIES = [
  {
    id: 'cr-1',
    title: 'Rightsize memory tiers across 14 functions',
    detail: 'Align allocated memory with actual peak CPU/RAM power-tuning curves.',
    savings: '$618/mo',
  },
  {
    id: 'cr-2',
    title: 'Schedule Provisioned Concurrency scaling',
    detail: 'Scale warm pools down automatically during off-peak overnight hours.',
    savings: '$348/mo',
  },
  {
    id: 'cr-3',
    title: 'Migrate compute-heavy handlers to Arm64 (Graviton2)',
    detail: 'Delivers up to 20% lower GB-second pricing with stronger performance.',
    savings: '$286/mo',
  },
  {
    id: 'cr-4',
    title: 'Apply structured sampling for CloudWatch Logs',
    detail: 'Reduce log verbosity on high-volume healthy invocations.',
    savings: '$166/mo',
  },
] as const;
