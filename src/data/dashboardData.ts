export type NavSectionId =
  | 'dashboard'
  | 'workload-monitoring'
  | 'performance-analytics'
  | 'cold-start-analysis'
  | 'concurrency-optimization'
  | 'memory-optimization'
  | 'cost-analysis'
  | 'recommendations';

export type TimeRange = '24H' | '7D' | '30D';

export type WorkloadStatus = 'Optimal' | 'Attention' | 'Throttled';

export interface NavItemConfig {
  id: NavSectionId;
  label: string;
  description: string;
}

export const NAV_ITEMS: readonly NavItemConfig[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    description: 'Overview of Lambda invocations, execution performance, and estimated AWS cost.',
  },
  {
    id: 'workload-monitoring',
    label: 'Workload Monitoring',
    description: 'Inspect live invocation streams, runtime health, and regional Lambda inventory.',
  },
  {
    id: 'performance-analytics',
    label: 'Performance Analytics',
    description: 'Compare latency percentiles, execution bottlenecks, and throughput trends.',
  },
  {
    id: 'cold-start-analysis',
    label: 'Cold Start Analysis',
    description: 'Analyze init duration, package sizes, and SnapStart or Provisioned Concurrency gains.',
  },
  {
    id: 'concurrency-optimization',
    label: 'Concurrency Optimization',
    description: 'Balance reserved concurrency limits, burst scaling, and throttle prevention.',
  },
  {
    id: 'memory-optimization',
    label: 'Memory Optimization',
    description: 'Match allocated memory tiers to actual peak usage for better cost-performance.',
  },
  {
    id: 'cost-analysis',
    label: 'Cost Analysis',
    description: 'Break down GB-second compute spend, request charges, and data transfer costs.',
  },
  {
    id: 'recommendations',
    label: 'Recommendations',
    description: 'Review prioritized rightsizing actions with projected monthly AWS savings.',
  },
] as const;

export interface MetricCardData {
  id: string;
  label: string;
  value: string;
  delta: string;
  deltaTone: 'positive' | 'negative' | 'neutral';
  sublabel: string;
}

export interface TrafficPoint {
  time: string;
  total: number;
  warm: number;
  cold: number;
}

export interface DurationPoint {
  service: string;
  p50: number;
  p95: number;
}

export interface MemoryPoint {
  fn: string;
  allocatedMb: number;
  peakUsedMb: number;
  utilizationPct: number;
}

export interface ErrorRatePoint {
  time: string;
  errorRate: number;
  throttleRate: number;
}

export interface WorkloadActivity {
  id: string;
  name: string;
  runtime: string;
  region: string;
  invocations: number;
  avgDurationMs: number;
  memoryUsedMb: number;
  memoryAllocatedMb: number;
  coldStartPct: number;
  errorRatePct: number;
  estimatedCostUsd: number;
  status: WorkloadStatus;
  lastInvoked: string;
}

export interface DashboardNotification {
  id: string;
  title: string;
  detail: string;
  timeAgo: string;
  severity: 'warning' | 'info' | 'critical';
  read: boolean;
}

export interface TimeRangeDataset {
  comparisonLabel: string;
  metrics: MetricCardData[];
  traffic: TrafficPoint[];
  duration: DurationPoint[];
  memory: MemoryPoint[];
  errors: ErrorRatePoint[];
  activityScale: number;
}

export const INITIAL_NOTIFICATIONS: DashboardNotification[] = [
  {
    id: 'n1',
    title: 'Concurrency throttling detected',
    detail: 'order-events-processor hit reserved limit (250) in us-east-1.',
    timeAgo: '8m ago',
    severity: 'critical',
    read: false,
  },
  {
    id: 'n2',
    title: 'Elevated cold start duration',
    detail: 'invoice-pdf-generator init time averaged 1,420 ms over the last hour.',
    timeAgo: '34m ago',
    severity: 'warning',
    read: false,
  },
  {
    id: 'n3',
    title: 'Memory rightsizing opportunity',
    detail: 'search-index-updater uses 34% of 2,048 MB allocated. Estimated savings: $218/mo.',
    timeAgo: '2h ago',
    severity: 'info',
    read: false,
  },
  {
    id: 'n4',
    title: 'Weekly cost digest ready',
    detail: 'Estimated Lambda compute spend decreased 6.4% compared to the prior period.',
    timeAgo: '1d ago',
    severity: 'info',
    read: true,
  },
];

export const DASHBOARD_DATA: Record<TimeRange, TimeRangeDataset> = {
  '24H': {
    comparisonLabel: 'vs. previous 24 hours',
    activityScale: 1,
    metrics: [
      {
        id: 'total-functions',
        label: 'Total Lambda Functions',
        value: '148',
        delta: '+4 deployed',
        deltaTone: 'neutral',
        sublabel: 'Across 3 AWS regions',
      },
      {
        id: 'total-invocations',
        label: 'Total Invocations',
        value: '12.4M',
        delta: '+8.2%',
        deltaTone: 'positive',
        sublabel: '517K avg per hour',
      },
      {
        id: 'avg-execution-time',
        label: 'Average Execution Time',
        value: '184 ms',
        delta: '-11.4%',
        deltaTone: 'positive',
        sublabel: 'p95 at 412 ms',
      },
      {
        id: 'cold-starts',
        label: 'Cold Starts',
        value: '41,280',
        delta: '0.33% rate',
        deltaTone: 'negative',
        sublabel: '682 ms avg init time',
      },
      {
        id: 'throttles',
        label: 'Throttles',
        value: '1,246',
        delta: '+18.5%',
        deltaTone: 'negative',
        sublabel: '3 functions affected',
      },
      {
        id: 'estimated-cost',
        label: 'Estimated AWS Cost',
        value: '$284.60',
        delta: '-6.8%',
        deltaTone: 'positive',
        sublabel: 'Projected $8,538 / mo',
      },
    ],
    traffic: [
      { time: '00:00', total: 362, warm: 356, cold: 6 },
      { time: '02:00', total: 298, warm: 293, cold: 5 },
      { time: '04:00', total: 276, warm: 271, cold: 5 },
      { time: '06:00', total: 412, warm: 400, cold: 12 },
      { time: '08:00', total: 584, warm: 562, cold: 22 },
      { time: '10:00', total: 718, warm: 697, cold: 21 },
      { time: '12:00', total: 684, warm: 668, cold: 16 },
      { time: '14:00', total: 742, warm: 721, cold: 21 },
      { time: '16:00', total: 696, warm: 678, cold: 18 },
      { time: '18:00', total: 618, warm: 604, cold: 14 },
      { time: '20:00', total: 512, warm: 502, cold: 10 },
      { time: '22:00', total: 428, warm: 420, cold: 8 },
    ],
    duration: [
      { service: 'payments-auth', p50: 112, p95: 248 },
      { service: 'order-events', p50: 164, p95: 386 },
      { service: 'auth-refresh', p50: 48, p95: 118 },
      { service: 'invoice-pdf', p50: 492, p95: 940 },
      { service: 'inventory-sync', p50: 218, p95: 462 },
      { service: 'webhook-push', p50: 94, p95: 224 },
    ],
    memory: [
      { fn: 'invoice-pdf-gen', allocatedMb: 2048, peakUsedMb: 1742, utilizationPct: 85 },
      { fn: 'order-events-proc', allocatedMb: 1024, peakUsedMb: 798, utilizationPct: 78 },
      { fn: 'payments-auth-v2', allocatedMb: 1024, peakUsedMb: 684, utilizationPct: 67 },
      { fn: 'analytics-ingest', allocatedMb: 1536, peakUsedMb: 912, utilizationPct: 59 },
      { fn: 'inventory-sync', allocatedMb: 1024, peakUsedMb: 446, utilizationPct: 44 },
      { fn: 'search-idx-update', allocatedMb: 2048, peakUsedMb: 696, utilizationPct: 34 },
    ],
    errors: [
      { time: '00:00', errorRate: 0.21, throttleRate: 0.04 },
      { time: '02:00', errorRate: 0.18, throttleRate: 0.02 },
      { time: '04:00', errorRate: 0.16, throttleRate: 0.02 },
      { time: '06:00', errorRate: 0.28, throttleRate: 0.08 },
      { time: '08:00', errorRate: 0.44, throttleRate: 0.19 },
      { time: '10:00', errorRate: 0.56, throttleRate: 0.24 },
      { time: '12:00', errorRate: 0.39, throttleRate: 0.14 },
      { time: '14:00', errorRate: 0.72, throttleRate: 0.31 },
      { time: '16:00', errorRate: 0.48, throttleRate: 0.18 },
      { time: '18:00', errorRate: 0.34, throttleRate: 0.11 },
      { time: '20:00', errorRate: 0.29, throttleRate: 0.06 },
      { time: '22:00', errorRate: 0.23, throttleRate: 0.05 },
    ],
  },
  '7D': {
    comparisonLabel: 'vs. previous 7 days',
    activityScale: 6.8,
    metrics: [
      {
        id: 'total-functions',
        label: 'Total Lambda Functions',
        value: '148',
        delta: '+9 deployed',
        deltaTone: 'neutral',
        sublabel: 'Across 3 AWS regions',
      },
      {
        id: 'total-invocations',
        label: 'Total Invocations',
        value: '84.9M',
        delta: '+12.4%',
        deltaTone: 'positive',
        sublabel: '12.1M avg per day',
      },
      {
        id: 'avg-execution-time',
        label: 'Average Execution Time',
        value: '196 ms',
        delta: '-7.6%',
        deltaTone: 'positive',
        sublabel: 'p95 at 438 ms',
      },
      {
        id: 'cold-starts',
        label: 'Cold Starts',
        value: '268K',
        delta: '0.32% rate',
        deltaTone: 'positive',
        sublabel: '664 ms avg init time',
      },
      {
        id: 'throttles',
        label: 'Throttles',
        value: '6,842',
        delta: '+9.1%',
        deltaTone: 'negative',
        sublabel: '5 functions affected',
      },
      {
        id: 'estimated-cost',
        label: 'Estimated AWS Cost',
        value: '$1,942',
        delta: '-5.2%',
        deltaTone: 'positive',
        sublabel: 'Projected $8,322 / mo',
      },
    ],
    traffic: [
      { time: 'Mon', total: 11840, warm: 11610, cold: 230 },
      { time: 'Tue', total: 12620, warm: 12360, cold: 260 },
      { time: 'Wed', total: 13180, warm: 12890, cold: 290 },
      { time: 'Thu', total: 12940, warm: 12660, cold: 280 },
      { time: 'Fri', total: 13560, warm: 13260, cold: 300 },
      { time: 'Sat', total: 10420, warm: 10240, cold: 180 },
      { time: 'Sun', total: 10340, warm: 10170, cold: 170 },
    ],
    duration: [
      { service: 'payments-auth', p50: 118, p95: 262 },
      { service: 'order-events', p50: 178, p95: 412 },
      { service: 'auth-refresh', p50: 52, p95: 126 },
      { service: 'invoice-pdf', p50: 518, p95: 985 },
      { service: 'inventory-sync', p50: 226, p95: 494 },
      { service: 'webhook-push', p50: 99, p95: 242 },
    ],
    memory: [
      { fn: 'invoice-pdf-gen', allocatedMb: 2048, peakUsedMb: 1810, utilizationPct: 88 },
      { fn: 'order-events-proc', allocatedMb: 1024, peakUsedMb: 824, utilizationPct: 80 },
      { fn: 'payments-auth-v2', allocatedMb: 1024, peakUsedMb: 712, utilizationPct: 70 },
      { fn: 'analytics-ingest', allocatedMb: 1536, peakUsedMb: 948, utilizationPct: 62 },
      { fn: 'inventory-sync', allocatedMb: 1024, peakUsedMb: 472, utilizationPct: 46 },
      { fn: 'search-idx-update', allocatedMb: 2048, peakUsedMb: 738, utilizationPct: 36 },
    ],
    errors: [
      { time: 'Mon', errorRate: 0.31, throttleRate: 0.08 },
      { time: 'Tue', errorRate: 0.36, throttleRate: 0.11 },
      { time: 'Wed', errorRate: 0.52, throttleRate: 0.19 },
      { time: 'Thu', errorRate: 0.44, throttleRate: 0.14 },
      { time: 'Fri', errorRate: 0.61, throttleRate: 0.22 },
      { time: 'Sat', errorRate: 0.24, throttleRate: 0.05 },
      { time: 'Sun', errorRate: 0.22, throttleRate: 0.04 },
    ],
  },
  '30D': {
    comparisonLabel: 'vs. previous 30 days',
    activityScale: 28.4,
    metrics: [
      {
        id: 'total-functions',
        label: 'Total Lambda Functions',
        value: '148',
        delta: '+18 deployed',
        deltaTone: 'neutral',
        sublabel: 'Across 3 AWS regions',
      },
      {
        id: 'total-invocations',
        label: 'Total Invocations',
        value: '352.6M',
        delta: '+16.8%',
        deltaTone: 'positive',
        sublabel: '11.8M avg per day',
      },
      {
        id: 'avg-execution-time',
        label: 'Average Execution Time',
        value: '204 ms',
        delta: '-14.2%',
        deltaTone: 'positive',
        sublabel: 'p95 at 456 ms',
      },
      {
        id: 'cold-starts',
        label: 'Cold Starts',
        value: '1.14M',
        delta: '0.32% rate',
        deltaTone: 'positive',
        sublabel: '651 ms avg init time',
      },
      {
        id: 'throttles',
        label: 'Throttles',
        value: '24,180',
        delta: '-4.3%',
        deltaTone: 'positive',
        sublabel: '8 functions affected',
      },
      {
        id: 'estimated-cost',
        label: 'Estimated AWS Cost',
        value: '$8,164',
        delta: '-9.4%',
        deltaTone: 'positive',
        sublabel: 'Saved $846 vs. last month',
      },
    ],
    traffic: [
      { time: 'Wk 1', total: 82400, warm: 80700, cold: 1700 },
      { time: 'Wk 2', total: 86900, warm: 85100, cold: 1800 },
      { time: 'Wk 3', total: 89200, warm: 87400, cold: 1800 },
      { time: 'Wk 4', total: 94100, warm: 92200, cold: 1900 },
    ],
    duration: [
      { service: 'payments-auth', p50: 124, p95: 274 },
      { service: 'order-events', p50: 186, p95: 428 },
      { service: 'auth-refresh', p50: 55, p95: 132 },
      { service: 'invoice-pdf', p50: 534, p95: 1020 },
      { service: 'inventory-sync', p50: 238, p95: 512 },
      { service: 'webhook-push', p50: 104, p95: 256 },
    ],
    memory: [
      { fn: 'invoice-pdf-gen', allocatedMb: 2048, peakUsedMb: 1844, utilizationPct: 90 },
      { fn: 'order-events-proc', allocatedMb: 1024, peakUsedMb: 842, utilizationPct: 82 },
      { fn: 'payments-auth-v2', allocatedMb: 1024, peakUsedMb: 736, utilizationPct: 72 },
      { fn: 'analytics-ingest', allocatedMb: 1536, peakUsedMb: 988, utilizationPct: 64 },
      { fn: 'inventory-sync', allocatedMb: 1024, peakUsedMb: 496, utilizationPct: 48 },
      { fn: 'search-idx-update', allocatedMb: 2048, peakUsedMb: 758, utilizationPct: 37 },
    ],
    errors: [
      { time: 'Wk 1', errorRate: 0.42, throttleRate: 0.14 },
      { time: 'Wk 2', errorRate: 0.39, throttleRate: 0.12 },
      { time: 'Wk 3', errorRate: 0.48, throttleRate: 0.17 },
      { time: 'Wk 4', errorRate: 0.35, throttleRate: 0.10 },
    ],
  },
};

export const BASE_WORKLOAD_ACTIVITY: WorkloadActivity[] = [
  {
    id: 'wl-1',
    name: 'payments-authorize-v2',
    runtime: 'Node.js 20.x',
    region: 'us-east-1',
    invocations: 2840120,
    avgDurationMs: 112,
    memoryUsedMb: 684,
    memoryAllocatedMb: 1024,
    coldStartPct: 0.14,
    errorRatePct: 0.08,
    estimatedCostUsd: 62.4,
    status: 'Optimal',
    lastInvoked: '12s ago',
  },
  {
    id: 'wl-2',
    name: 'order-events-processor',
    runtime: 'Python 3.12',
    region: 'us-east-1',
    invocations: 2194500,
    avgDurationMs: 164,
    memoryUsedMb: 798,
    memoryAllocatedMb: 1024,
    coldStartPct: 0.38,
    errorRatePct: 0.64,
    estimatedCostUsd: 51.8,
    status: 'Throttled',
    lastInvoked: '19s ago',
  },
  {
    id: 'wl-3',
    name: 'auth-token-refresher',
    runtime: 'Node.js 20.x',
    region: 'eu-west-1',
    invocations: 1920800,
    avgDurationMs: 48,
    memoryUsedMb: 214,
    memoryAllocatedMb: 512,
    coldStartPct: 0.09,
    errorRatePct: 0.04,
    estimatedCostUsd: 24.15,
    status: 'Optimal',
    lastInvoked: '24s ago',
  },
  {
    id: 'wl-4',
    name: 'invoice-pdf-generator',
    runtime: 'Java 21',
    region: 'us-east-1',
    invocations: 418620,
    avgDurationMs: 492,
    memoryUsedMb: 1742,
    memoryAllocatedMb: 2048,
    coldStartPct: 1.82,
    errorRatePct: 0.52,
    estimatedCostUsd: 48.9,
    status: 'Attention',
    lastInvoked: '1m ago',
  },
  {
    id: 'wl-5',
    name: 'inventory-sync-worker',
    runtime: 'Python 3.12',
    region: 'us-west-2',
    invocations: 1184300,
    avgDurationMs: 218,
    memoryUsedMb: 446,
    memoryAllocatedMb: 1024,
    coldStartPct: 0.27,
    errorRatePct: 0.19,
    estimatedCostUsd: 29.75,
    status: 'Optimal',
    lastInvoked: '1m ago',
  },
  {
    id: 'wl-6',
    name: 'webhook-dispatcher',
    runtime: 'Go 1.x',
    region: 'us-east-1',
    invocations: 1648900,
    avgDurationMs: 94,
    memoryUsedMb: 186,
    memoryAllocatedMb: 256,
    coldStartPct: 0.06,
    errorRatePct: 0.22,
    estimatedCostUsd: 18.4,
    status: 'Optimal',
    lastInvoked: '2m ago',
  },
  {
    id: 'wl-7',
    name: 'search-index-updater',
    runtime: 'Node.js 20.x',
    region: 'eu-west-1',
    invocations: 682400,
    avgDurationMs: 268,
    memoryUsedMb: 696,
    memoryAllocatedMb: 2048,
    coldStartPct: 0.74,
    errorRatePct: 0.41,
    estimatedCostUsd: 26.8,
    status: 'Attention',
    lastInvoked: '3m ago',
  },
  {
    id: 'wl-8',
    name: 'analytics-stream-ingest',
    runtime: 'Rust (AL2023)',
    region: 'us-west-2',
    invocations: 1510400,
    avgDurationMs: 62,
    memoryUsedMb: 912,
    memoryAllocatedMb: 1536,
    coldStartPct: 0.05,
    errorRatePct: 0.11,
    estimatedCostUsd: 22.4,
    status: 'Optimal',
    lastInvoked: '4m ago',
  },
];
