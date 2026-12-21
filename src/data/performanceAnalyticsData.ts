export type PerfTimeRange = '1h' | '24h' | '7d' | '30d';

export type PerformanceStatus = 'Optimal' | 'Degraded' | 'Critical';

export interface PerfSummaryCard {
  id: string;
  label: string;
  value: string;
  delta: string;
  deltaTone: 'positive' | 'negative' | 'neutral';
  sublabel: string;
}

export interface ResponseTimePoint {
  time: string;
  avgMs: number;
  p95Ms: number;
}

export interface LatencyPercentilePoint {
  service: string;
  p50: number;
  p90: number;
  p95: number;
  p99: number;
}

export interface ThroughputPoint {
  time: string;
  rps: number;
  peakRps: number;
}

export interface ErrorTrendPoint {
  time: string;
  errorRate: number;
  timeoutRate: number;
}

export interface SlowFunctionItem {
  name: string;
  runtime: string;
  avgMs: number;
  maxMs: number;
}

export interface HighErrorFunctionItem {
  name: string;
  region: string;
  errorRatePct: number;
  failedCount: number;
}

export interface PerformanceIssueItem {
  id: string;
  severity: 'Critical' | 'Warning';
  fnName: string;
  issue: string;
  impact: string;
}

export interface DetectedBottleneckItem {
  id: string;
  category: string;
  summary: string;
  affectedFunctions: number;
  addedLatency: string;
}

export interface FunctionPerfComparisonRow {
  id: string;
  name: string;
  runtime: string;
  region: string;
  avgDurationMs: number;
  maxDurationMs: number;
  throughputRps: number;
  errorRatePct: number;
  status: PerformanceStatus;
}

export interface PerfRangeDataset {
  label: string;
  comparisonLabel: string;
  latencyMultiplier: number;
  throughputMultiplier: number;
  failedScale: number;
  summary: PerfSummaryCard[];
  responseTime: ResponseTimePoint[];
  percentiles: LatencyPercentilePoint[];
  throughput: ThroughputPoint[];
  errorTrend: ErrorTrendPoint[];
}

export const PERF_TIME_RANGES: ReadonlyArray<{ id: PerfTimeRange; label: string }> = [
  { id: '1h', label: '1 hour' },
  { id: '24h', label: '24 hours' },
  { id: '7d', label: '7 days' },
  { id: '30d', label: '30 days' },
] as const;

export const PERF_DATA_BY_RANGE: Record<PerfTimeRange, PerfRangeDataset> = {
  '1h': {
    label: 'Last 1 hour',
    comparisonLabel: 'vs. prior hour',
    latencyMultiplier: 0.96,
    throughputMultiplier: 1.18,
    failedScale: 0.08,
    summary: [
      {
        id: 'avg-latency',
        label: 'Average Latency',
        value: '172 ms',
        delta: '-4.8%',
        deltaTone: 'positive',
        sublabel: 'P50 at 124 ms',
      },
      {
        id: 'max-latency',
        label: 'Maximum Latency',
        value: '2,840 ms',
        delta: '-112 ms',
        deltaTone: 'positive',
        sublabel: 'invoice-pdf-generator',
      },
      {
        id: 'throughput',
        label: 'Throughput',
        value: '178.4 req/s',
        delta: '+6.2%',
        deltaTone: 'positive',
        sublabel: '246 req/s peak burst',
      },
      {
        id: 'error-rate',
        label: 'Error Rate',
        value: '0.34%',
        delta: '+0.04%',
        deltaTone: 'negative',
        sublabel: '1.0% SLO threshold',
      },
    ],
    responseTime: [
      { time: '10:00', avgMs: 164, p95Ms: 368 },
      { time: '10:05', avgMs: 169, p95Ms: 382 },
      { time: '10:10', avgMs: 174, p95Ms: 394 },
      { time: '10:15', avgMs: 186, p95Ms: 428 },
      { time: '10:20', avgMs: 178, p95Ms: 404 },
      { time: '10:25', avgMs: 192, p95Ms: 446 },
      { time: '10:30', avgMs: 198, p95Ms: 462 },
      { time: '10:35', avgMs: 182, p95Ms: 416 },
      { time: '10:40', avgMs: 168, p95Ms: 384 },
      { time: '10:45', avgMs: 162, p95Ms: 372 },
      { time: '10:50', avgMs: 158, p95Ms: 364 },
      { time: '10:55', avgMs: 166, p95Ms: 378 },
    ],
    percentiles: [
      { service: 'payments-auth', p50: 84, p90: 168, p95: 232, p99: 412 },
      { service: 'order-events', p50: 128, p90: 274, p95: 364, p99: 690 },
      { service: 'invoice-pdf', p50: 410, p90: 780, p95: 924, p99: 1580 },
      { service: 'fraud-scorer', p50: 242, p90: 512, p95: 658, p99: 1240 },
      { service: 'search-index', p50: 196, p90: 420, p95: 556, p99: 980 },
    ],
    throughput: [
      { time: '10:00', rps: 154, peakRps: 198 },
      { time: '10:05', rps: 162, peakRps: 204 },
      { time: '10:10', rps: 174, peakRps: 218 },
      { time: '10:15', rps: 186, peakRps: 236 },
      { time: '10:20', rps: 179, peakRps: 224 },
      { time: '10:25', rps: 194, peakRps: 242 },
      { time: '10:30', rps: 202, peakRps: 246 },
      { time: '10:35', rps: 188, peakRps: 230 },
      { time: '10:40', rps: 172, peakRps: 212 },
      { time: '10:45', rps: 166, peakRps: 205 },
      { time: '10:50', rps: 161, peakRps: 196 },
      { time: '10:55', rps: 175, peakRps: 214 },
    ],
    errorTrend: [
      { time: '10:00', errorRate: 0.24, timeoutRate: 0.05 },
      { time: '10:05', errorRate: 0.27, timeoutRate: 0.06 },
      { time: '10:10', errorRate: 0.29, timeoutRate: 0.07 },
      { time: '10:15', errorRate: 0.37, timeoutRate: 0.11 },
      { time: '10:20', errorRate: 0.32, timeoutRate: 0.09 },
      { time: '10:25', errorRate: 0.47, timeoutRate: 0.15 },
      { time: '10:30', errorRate: 0.56, timeoutRate: 0.19 },
      { time: '10:35', errorRate: 0.41, timeoutRate: 0.12 },
      { time: '10:40', errorRate: 0.30, timeoutRate: 0.08 },
      { time: '10:45', errorRate: 0.28, timeoutRate: 0.06 },
      { time: '10:50', errorRate: 0.25, timeoutRate: 0.05 },
      { time: '10:55', errorRate: 0.28, timeoutRate: 0.07 },
    ],
  },
  '24h': {
    label: 'Last 24 hours',
    comparisonLabel: 'vs. previous 24 hours',
    latencyMultiplier: 1,
    throughputMultiplier: 1,
    failedScale: 1,
    summary: [
      {
        id: 'avg-latency',
        label: 'Average Latency',
        value: '184 ms',
        delta: '-11.4%',
        deltaTone: 'positive',
        sublabel: 'P50 at 136 ms',
      },
      {
        id: 'max-latency',
        label: 'Maximum Latency',
        value: '3,412 ms',
        delta: '+218 ms',
        deltaTone: 'negative',
        sublabel: 'invoice-pdf-generator',
      },
      {
        id: 'throughput',
        label: 'Throughput',
        value: '143.5 req/s',
        delta: '+8.2%',
        deltaTone: 'positive',
        sublabel: '218 req/s peak burst',
      },
      {
        id: 'error-rate',
        label: 'Error Rate',
        value: '0.38%',
        delta: '-0.07%',
        deltaTone: 'positive',
        sublabel: '1.0% SLO threshold',
      },
    ],
    responseTime: [
      { time: '00:00', avgMs: 158, p95Ms: 356 },
      { time: '02:00', avgMs: 149, p95Ms: 342 },
      { time: '04:00', avgMs: 146, p95Ms: 334 },
      { time: '06:00', avgMs: 172, p95Ms: 398 },
      { time: '08:00', avgMs: 194, p95Ms: 448 },
      { time: '10:00', avgMs: 212, p95Ms: 492 },
      { time: '12:00', avgMs: 196, p95Ms: 454 },
      { time: '14:00', avgMs: 218, p95Ms: 508 },
      { time: '16:00', avgMs: 204, p95Ms: 472 },
      { time: '18:00', avgMs: 188, p95Ms: 426 },
      { time: '20:00', avgMs: 174, p95Ms: 392 },
      { time: '22:00', avgMs: 166, p95Ms: 374 },
    ],
    percentiles: [
      { service: 'payments-auth', p50: 88, p90: 176, p95: 248, p99: 446 },
      { service: 'order-events', p50: 136, p90: 292, p95: 386, p99: 742 },
      { service: 'invoice-pdf', p50: 428, p90: 814, p95: 940, p99: 1640 },
      { service: 'fraud-scorer', p50: 256, p90: 540, p95: 690, p99: 1310 },
      { service: 'search-index', p50: 208, p90: 446, p95: 584, p99: 1020 },
    ],
    throughput: [
      { time: '00:00', rps: 101, peakRps: 134 },
      { time: '02:00', rps: 83, peakRps: 112 },
      { time: '04:00', rps: 77, peakRps: 104 },
      { time: '06:00', rps: 115, peakRps: 158 },
      { time: '08:00', rps: 162, peakRps: 206 },
      { time: '10:00', rps: 199, peakRps: 218 },
      { time: '12:00', rps: 190, peakRps: 212 },
      { time: '14:00', rps: 206, peakRps: 218 },
      { time: '16:00', rps: 193, peakRps: 210 },
      { time: '18:00', rps: 172, peakRps: 196 },
      { time: '20:00', rps: 142, peakRps: 168 },
      { time: '22:00', rps: 119, peakRps: 146 },
    ],
    errorTrend: [
      { time: '00:00', errorRate: 0.27, timeoutRate: 0.06 },
      { time: '02:00', errorRate: 0.24, timeoutRate: 0.04 },
      { time: '04:00', errorRate: 0.22, timeoutRate: 0.04 },
      { time: '06:00', errorRate: 0.32, timeoutRate: 0.08 },
      { time: '08:00', errorRate: 0.42, timeoutRate: 0.14 },
      { time: '10:00', errorRate: 0.51, timeoutRate: 0.18 },
      { time: '12:00', errorRate: 0.42, timeoutRate: 0.13 },
      { time: '14:00', errorRate: 0.56, timeoutRate: 0.21 },
      { time: '16:00', errorRate: 0.46, timeoutRate: 0.15 },
      { time: '18:00', errorRate: 0.36, timeoutRate: 0.10 },
      { time: '20:00', errorRate: 0.32, timeoutRate: 0.08 },
      { time: '22:00', errorRate: 0.28, timeoutRate: 0.06 },
    ],
  },
  '7d': {
    label: 'Last 7 days',
    comparisonLabel: 'vs. previous 7 days',
    latencyMultiplier: 1.05,
    throughputMultiplier: 0.98,
    failedScale: 6.7,
    summary: [
      {
        id: 'avg-latency',
        label: 'Average Latency',
        value: '196 ms',
        delta: '-7.6%',
        deltaTone: 'positive',
        sublabel: 'P50 at 144 ms',
      },
      {
        id: 'max-latency',
        label: 'Maximum Latency',
        value: '3,980 ms',
        delta: '-340 ms',
        deltaTone: 'positive',
        sublabel: 'invoice-pdf-generator',
      },
      {
        id: 'throughput',
        label: 'Throughput',
        value: '140.4 req/s',
        delta: '+12.4%',
        deltaTone: 'positive',
        sublabel: '234 req/s peak burst',
      },
      {
        id: 'error-rate',
        label: 'Error Rate',
        value: '0.37%',
        delta: '-0.09%',
        deltaTone: 'positive',
        sublabel: '1.0% SLO threshold',
      },
    ],
    responseTime: [
      { time: 'Mon', avgMs: 192, p95Ms: 432 },
      { time: 'Tue', avgMs: 198, p95Ms: 446 },
      { time: 'Wed', avgMs: 214, p95Ms: 486 },
      { time: 'Thu', avgMs: 204, p95Ms: 462 },
      { time: 'Fri', avgMs: 220, p95Ms: 504 },
      { time: 'Sat', avgMs: 174, p95Ms: 392 },
      { time: 'Sun', avgMs: 168, p95Ms: 376 },
    ],
    percentiles: [
      { service: 'payments-auth', p50: 94, p90: 188, p95: 262, p99: 472 },
      { service: 'order-events', p50: 144, p90: 308, p95: 412, p99: 790 },
      { service: 'invoice-pdf', p50: 446, p90: 848, p95: 985, p99: 1740 },
      { service: 'fraud-scorer', p50: 274, p90: 568, p95: 724, p99: 1390 },
      { service: 'search-index', p50: 222, p90: 468, p95: 614, p99: 1090 },
    ],
    throughput: [
      { time: 'Mon', rps: 137, peakRps: 214 },
      { time: 'Tue', rps: 146, peakRps: 222 },
      { time: 'Wed', rps: 152, peakRps: 228 },
      { time: 'Thu', rps: 149, peakRps: 224 },
      { time: 'Fri', rps: 157, peakRps: 234 },
      { time: 'Sat', rps: 121, peakRps: 178 },
      { time: 'Sun', rps: 119, peakRps: 172 },
    ],
    errorTrend: [
      { time: 'Mon', errorRate: 0.32, timeoutRate: 0.08 },
      { time: 'Tue', errorRate: 0.35, timeoutRate: 0.11 },
      { time: 'Wed', errorRate: 0.43, timeoutRate: 0.16 },
      { time: 'Thu', errorRate: 0.38, timeoutRate: 0.13 },
      { time: 'Fri', errorRate: 0.46, timeoutRate: 0.18 },
      { time: 'Sat', errorRate: 0.30, timeoutRate: 0.07 },
      { time: 'Sun', errorRate: 0.28, timeoutRate: 0.06 },
    ],
  },
  '30d': {
    label: 'Last 30 days',
    comparisonLabel: 'vs. previous 30 days',
    latencyMultiplier: 1.09,
    throughputMultiplier: 0.94,
    failedScale: 27.6,
    summary: [
      {
        id: 'avg-latency',
        label: 'Average Latency',
        value: '204 ms',
        delta: '-14.2%',
        deltaTone: 'positive',
        sublabel: 'P50 at 152 ms',
      },
      {
        id: 'max-latency',
        label: 'Maximum Latency',
        value: '4,620 ms',
        delta: '-810 ms',
        deltaTone: 'positive',
        sublabel: 'invoice-pdf-generator',
      },
      {
        id: 'throughput',
        label: 'Throughput',
        value: '136.0 req/s',
        delta: '+16.8%',
        deltaTone: 'positive',
        sublabel: '248 req/s peak burst',
      },
      {
        id: 'error-rate',
        label: 'Error Rate',
        value: '0.41%',
        delta: '-0.12%',
        deltaTone: 'positive',
        sublabel: '1.0% SLO threshold',
      },
    ],
    responseTime: [
      { time: 'Wk 1', avgMs: 218, p95Ms: 496 },
      { time: 'Wk 2', avgMs: 208, p95Ms: 472 },
      { time: 'Wk 3', avgMs: 199, p95Ms: 454 },
      { time: 'Wk 4', avgMs: 191, p95Ms: 432 },
    ],
    percentiles: [
      { service: 'payments-auth', p50: 98, p90: 198, p95: 274, p99: 498 },
      { service: 'order-events', p50: 152, p90: 322, p95: 428, p99: 834 },
      { service: 'invoice-pdf', p50: 468, p90: 884, p95: 1020, p99: 1860 },
      { service: 'fraud-scorer', p50: 288, p90: 592, p95: 760, p99: 1460 },
      { service: 'search-index', p50: 234, p90: 488, p95: 636, p99: 1140 },
    ],
    throughput: [
      { time: 'Wk 1', rps: 127, peakRps: 212 },
      { time: 'Wk 2', rps: 134, peakRps: 224 },
      { time: 'Wk 3', rps: 139, peakRps: 236 },
      { time: 'Wk 4', rps: 146, peakRps: 248 },
    ],
    errorTrend: [
      { time: 'Wk 1', errorRate: 0.46, timeoutRate: 0.16 },
      { time: 'Wk 2', errorRate: 0.42, timeoutRate: 0.14 },
      { time: 'Wk 3', errorRate: 0.39, timeoutRate: 0.12 },
      { time: 'Wk 4', errorRate: 0.35, timeoutRate: 0.10 },
    ],
  },
};

export const BASE_COMPARISON_ROWS: FunctionPerfComparisonRow[] = [
  {
    id: 'pc-1',
    name: 'payments-authorize-v2',
    runtime: 'Node.js 20.x',
    region: 'us-east-1',
    avgDurationMs: 112,
    maxDurationMs: 684,
    throughputRps: 32.9,
    errorRatePct: 0.08,
    status: 'Optimal',
  },
  {
    id: 'pc-2',
    name: 'order-events-processor',
    runtime: 'Python 3.12',
    region: 'us-east-1',
    avgDurationMs: 164,
    maxDurationMs: 1840,
    throughputRps: 25.4,
    errorRatePct: 1.48,
    status: 'Critical',
  },
  {
    id: 'pc-3',
    name: 'auth-token-refresher',
    runtime: 'Node.js 20.x',
    region: 'eu-west-1',
    avgDurationMs: 48,
    maxDurationMs: 268,
    throughputRps: 22.2,
    errorRatePct: 0.04,
    status: 'Optimal',
  },
  {
    id: 'pc-4',
    name: 'invoice-pdf-generator',
    runtime: 'Java 21',
    region: 'us-east-1',
    avgDurationMs: 492,
    maxDurationMs: 3412,
    throughputRps: 4.8,
    errorRatePct: 0.68,
    status: 'Degraded',
  },
  {
    id: 'pc-5',
    name: 'inventory-sync-worker',
    runtime: 'Python 3.12',
    region: 'us-west-2',
    avgDurationMs: 218,
    maxDurationMs: 924,
    throughputRps: 13.7,
    errorRatePct: 0.19,
    status: 'Optimal',
  },
  {
    id: 'pc-6',
    name: 'webhook-dispatcher',
    runtime: 'Go 1.x',
    region: 'us-east-1',
    avgDurationMs: 94,
    maxDurationMs: 512,
    throughputRps: 19.1,
    errorRatePct: 0.22,
    status: 'Optimal',
  },
  {
    id: 'pc-7',
    name: 'search-index-updater',
    runtime: 'Node.js 20.x',
    region: 'eu-west-1',
    avgDurationMs: 268,
    maxDurationMs: 1620,
    throughputRps: 7.9,
    errorRatePct: 0.54,
    status: 'Degraded',
  },
  {
    id: 'pc-8',
    name: 'analytics-stream-ingest',
    runtime: 'Rust (AL2023)',
    region: 'us-west-2',
    avgDurationMs: 62,
    maxDurationMs: 318,
    throughputRps: 17.5,
    errorRatePct: 0.11,
    status: 'Optimal',
  },
  {
    id: 'pc-9',
    name: 'fraud-risk-scorer',
    runtime: 'Python 3.12',
    region: 'us-east-1',
    avgDurationMs: 312,
    maxDurationMs: 2780,
    throughputRps: 10.7,
    errorRatePct: 1.24,
    status: 'Critical',
  },
  {
    id: 'pc-10',
    name: 'media-thumbnail-resizer',
    runtime: 'Node.js 20.x',
    region: 'eu-west-1',
    avgDurationMs: 418,
    maxDurationMs: 2140,
    throughputRps: 4.5,
    errorRatePct: 0.49,
    status: 'Degraded',
  },
];

export const BASE_SLOWEST_FUNCTIONS: SlowFunctionItem[] = [
  { name: 'invoice-pdf-generator', runtime: 'Java 21', avgMs: 492, maxMs: 3412 },
  { name: 'media-thumbnail-resizer', runtime: 'Node.js 20.x', avgMs: 418, maxMs: 2140 },
  { name: 'fraud-risk-scorer', runtime: 'Python 3.12', avgMs: 312, maxMs: 2780 },
  { name: 'search-index-updater', runtime: 'Node.js 20.x', avgMs: 268, maxMs: 1620 },
];

export const BASE_HIGH_ERROR_FUNCTIONS: HighErrorFunctionItem[] = [
  { name: 'order-events-processor', region: 'us-east-1', errorRatePct: 1.48, failedCount: 32480 },
  { name: 'fraud-risk-scorer', region: 'us-east-1', errorRatePct: 1.24, failedCount: 11458 },
  { name: 'invoice-pdf-generator', region: 'us-east-1', errorRatePct: 0.68, failedCount: 2846 },
  { name: 'search-index-updater', region: 'eu-west-1', errorRatePct: 0.54, failedCount: 3685 },
];

export const PERFORMANCE_ISSUES: PerformanceIssueItem[] = [
  {
    id: 'iss-1',
    severity: 'Critical',
    fnName: 'order-events-processor',
    issue: 'Reserved concurrency cap (250) saturated during peak traffic',
    impact: '1.48% errors · queue backlog rising',
  },
  {
    id: 'iss-2',
    severity: 'Critical',
    fnName: 'fraud-risk-scorer',
    issue: 'Peak memory usage hitting 92% of 2,048 MB tier',
    impact: 'Frequent GC pauses & 2.7s spikes',
  },
  {
    id: 'iss-3',
    severity: 'Warning',
    fnName: 'invoice-pdf-generator',
    issue: '86.5 MB Java package driving slow cold starts',
    impact: '1,420 ms average init latency',
  },
  {
    id: 'iss-4',
    severity: 'Warning',
    fnName: 'media-thumbnail-resizer',
    issue: 'Synchronous S3 download and resize blocks event loop',
    impact: 'p95 latency reached 842 ms',
  },
];

export const DETECTED_BOTTLENECKS: DetectedBottleneckItem[] = [
  {
    id: 'bn-1',
    category: 'Downstream RDS latency',
    summary: 'Unpooled database connections cause handshake delays during burst scaling.',
    affectedFunctions: 4,
    addedLatency: '+148 ms avg',
  },
  {
    id: 'bn-2',
    category: 'Large runtime package init',
    summary: 'Bundled ML weights and JVM dependencies exceed recommended cold-start budget.',
    affectedFunctions: 3,
    addedLatency: '+680 ms init',
  },
  {
    id: 'bn-3',
    category: 'Synchronous SDK retries',
    summary: 'Blocking HTTP retries inside payment and webhook handlers inflate tail latency.',
    affectedFunctions: 2,
    addedLatency: '+215 ms p99',
  },
  {
    id: 'bn-4',
    category: 'VPC cold-start overhead',
    summary: 'Legacy private subnet routing adds ENI attachment wait time on new containers.',
    affectedFunctions: 5,
    addedLatency: '+112 ms init',
  },
];
