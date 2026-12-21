export type MonitoringTimeRange = '1h' | '24h' | '7d';

export type FunctionHealthStatus = 'Healthy' | 'Warning' | 'Critical';

export interface MonitoringSummaryCard {
  id: string;
  label: string;
  value: string;
  delta: string;
  deltaTone: 'positive' | 'negative' | 'neutral';
  sublabel: string;
}

export interface MonitoringTrafficPoint {
  time: string;
  invocations: number;
  failed: number;
}

export interface ConcurrentExecutionPoint {
  time: string;
  active: number;
  peak: number;
  limit: number;
}

export interface LambdaFunctionRow {
  id: string;
  name: string;
  runtime: string;
  region: string;
  invocations: number;
  avgDurationMs: number;
  p95DurationMs: number;
  memoryUsedMb: number;
  memoryAllocatedMb: number;
  errorRatePct: number;
  concurrencyPeak: number;
  concurrencyLimit: number;
  coldStartPct: number;
  packageSizeMb: number;
  status: FunctionHealthStatus;
  lastInvoked: string;
  description: string;
}

export interface MonitoringRangeData {
  label: string;
  comparisonLabel: string;
  invocationScale: number;
  summary: MonitoringSummaryCard[];
  traffic: MonitoringTrafficPoint[];
  concurrency: ConcurrentExecutionPoint[];
}

export const MONITORING_TIME_RANGES: ReadonlyArray<{ id: MonitoringTimeRange; label: string }> = [
  { id: '1h', label: '1 hour' },
  { id: '24h', label: '24 hours' },
  { id: '7d', label: '7 days' },
] as const;

export const MONITORING_DATA_BY_RANGE: Record<MonitoringTimeRange, MonitoringRangeData> = {
  '1h': {
    label: 'Last 1 hour',
    comparisonLabel: 'vs. prior hour',
    invocationScale: 1 / 20,
    summary: [
      {
        id: 'total-invocations',
        label: 'Total Invocations',
        value: '642.8K',
        delta: '+5.4%',
        deltaTone: 'positive',
        sublabel: '10.7K req / min avg',
      },
      {
        id: 'active-functions',
        label: 'Active Lambda Functions',
        value: '134 / 148',
        delta: '90.5% active',
        deltaTone: 'neutral',
        sublabel: '14 idle in last hour',
      },
      {
        id: 'avg-duration',
        label: 'Average Execution Duration',
        value: '176 ms',
        delta: '-6.2%',
        deltaTone: 'positive',
        sublabel: 'p95 at 398 ms',
      },
      {
        id: 'failed-requests',
        label: 'Failed Requests',
        value: '2,184',
        delta: '0.34% error rate',
        deltaTone: 'negative',
        sublabel: '482 timeout errors',
      },
    ],
    traffic: [
      { time: '10:00', invocations: 9840, failed: 24 },
      { time: '10:05', invocations: 10220, failed: 28 },
      { time: '10:10', invocations: 10860, failed: 31 },
      { time: '10:15', invocations: 11240, failed: 42 },
      { time: '10:20', invocations: 10910, failed: 35 },
      { time: '10:25', invocations: 11480, failed: 54 },
      { time: '10:30', invocations: 11890, failed: 68 },
      { time: '10:35', invocations: 11340, failed: 46 },
      { time: '10:40', invocations: 10680, failed: 32 },
      { time: '10:45', invocations: 10410, failed: 29 },
      { time: '10:50', invocations: 10190, failed: 26 },
      { time: '10:55', invocations: 10720, failed: 30 },
    ],
    concurrency: [
      { time: '10:00', active: 412, peak: 520, limit: 1000 },
      { time: '10:05', active: 448, peak: 564, limit: 1000 },
      { time: '10:10', active: 492, peak: 618, limit: 1000 },
      { time: '10:15', active: 536, peak: 688, limit: 1000 },
      { time: '10:20', active: 514, peak: 642, limit: 1000 },
      { time: '10:25', active: 618, peak: 794, limit: 1000 },
      { time: '10:30', active: 694, peak: 882, limit: 1000 },
      { time: '10:35', active: 628, peak: 760, limit: 1000 },
      { time: '10:40', active: 522, peak: 634, limit: 1000 },
      { time: '10:45', active: 486, peak: 590, limit: 1000 },
      { time: '10:50', active: 454, peak: 548, limit: 1000 },
      { time: '10:55', active: 478, peak: 576, limit: 1000 },
    ],
  },
  '24h': {
    label: 'Last 24 hours',
    comparisonLabel: 'vs. previous 24 hours',
    invocationScale: 1,
    summary: [
      {
        id: 'total-invocations',
        label: 'Total Invocations',
        value: '12.4M',
        delta: '+8.2%',
        deltaTone: 'positive',
        sublabel: '517K req / hour avg',
      },
      {
        id: 'active-functions',
        label: 'Active Lambda Functions',
        value: '142 / 148',
        delta: '95.9% active',
        deltaTone: 'neutral',
        sublabel: '6 idle in last 24h',
      },
      {
        id: 'avg-duration',
        label: 'Average Execution Duration',
        value: '184 ms',
        delta: '-11.4%',
        deltaTone: 'positive',
        sublabel: 'p95 at 412 ms',
      },
      {
        id: 'failed-requests',
        label: 'Failed Requests',
        value: '46,892',
        delta: '0.38% error rate',
        deltaTone: 'negative',
        sublabel: '9,410 timeout errors',
      },
    ],
    traffic: [
      { time: '00:00', invocations: 362000, failed: 980 },
      { time: '02:00', invocations: 298000, failed: 740 },
      { time: '04:00', invocations: 276000, failed: 690 },
      { time: '06:00', invocations: 412000, failed: 1320 },
      { time: '08:00', invocations: 584000, failed: 2480 },
      { time: '10:00', invocations: 718000, failed: 3640 },
      { time: '12:00', invocations: 684000, failed: 2890 },
      { time: '14:00', invocations: 742000, failed: 4120 },
      { time: '16:00', invocations: 696000, failed: 3180 },
      { time: '18:00', invocations: 618000, failed: 2240 },
      { time: '20:00', invocations: 512000, failed: 1680 },
      { time: '22:00', invocations: 428000, failed: 1210 },
    ],
    concurrency: [
      { time: '00:00', active: 264, peak: 348, limit: 1000 },
      { time: '02:00', active: 218, peak: 292, limit: 1000 },
      { time: '04:00', active: 196, peak: 270, limit: 1000 },
      { time: '06:00', active: 342, peak: 468, limit: 1000 },
      { time: '08:00', active: 528, peak: 694, limit: 1000 },
      { time: '10:00', active: 642, peak: 836, limit: 1000 },
      { time: '12:00', active: 594, peak: 762, limit: 1000 },
      { time: '14:00', active: 688, peak: 912, limit: 1000 },
      { time: '16:00', active: 612, peak: 794, limit: 1000 },
      { time: '18:00', active: 504, peak: 658, limit: 1000 },
      { time: '20:00', active: 392, peak: 512, limit: 1000 },
      { time: '22:00', active: 318, peak: 416, limit: 1000 },
    ],
  },
  '7d': {
    label: 'Last 7 days',
    comparisonLabel: 'vs. previous 7 days',
    invocationScale: 6.8,
    summary: [
      {
        id: 'total-invocations',
        label: 'Total Invocations',
        value: '84.9M',
        delta: '+12.4%',
        deltaTone: 'positive',
        sublabel: '12.1M req / day avg',
      },
      {
        id: 'active-functions',
        label: 'Active Lambda Functions',
        value: '148 / 148',
        delta: '100% active',
        deltaTone: 'positive',
        sublabel: 'All functions invoked',
      },
      {
        id: 'avg-duration',
        label: 'Average Execution Duration',
        value: '196 ms',
        delta: '-7.6%',
        deltaTone: 'positive',
        sublabel: 'p95 at 438 ms',
      },
      {
        id: 'failed-requests',
        label: 'Failed Requests',
        value: '312.4K',
        delta: '0.37% error rate',
        deltaTone: 'negative',
        sublabel: '61.2K timeout errors',
      },
    ],
    traffic: [
      { time: 'Mon', invocations: 11840000, failed: 38200 },
      { time: 'Tue', invocations: 12620000, failed: 44600 },
      { time: 'Wed', invocations: 13180000, failed: 56100 },
      { time: 'Thu', invocations: 12940000, failed: 49400 },
      { time: 'Fri', invocations: 13560000, failed: 62800 },
      { time: 'Sat', invocations: 10420000, failed: 31900 },
      { time: 'Sun', invocations: 10340000, failed: 29400 },
    ],
    concurrency: [
      { time: 'Mon', active: 492, peak: 794, limit: 1000 },
      { time: 'Tue', active: 536, peak: 842, limit: 1000 },
      { time: 'Wed', active: 584, peak: 928, limit: 1000 },
      { time: 'Thu', active: 548, peak: 876, limit: 1000 },
      { time: 'Fri', active: 612, peak: 954, limit: 1000 },
      { time: 'Sat', active: 378, peak: 612, limit: 1000 },
      { time: 'Sun', active: 364, peak: 588, limit: 1000 },
    ],
  },
};

export const MONITORED_LAMBDA_FUNCTIONS: LambdaFunctionRow[] = [
  {
    id: 'fn-1',
    name: 'payments-authorize-v2',
    runtime: 'Node.js 20.x',
    region: 'us-east-1',
    invocations: 2840120,
    avgDurationMs: 112,
    p95DurationMs: 248,
    memoryUsedMb: 684,
    memoryAllocatedMb: 1024,
    errorRatePct: 0.08,
    concurrencyPeak: 146,
    concurrencyLimit: 400,
    coldStartPct: 0.14,
    packageSizeMb: 18.4,
    status: 'Healthy',
    lastInvoked: '9s ago',
    description: 'Authorizes card and ACH checkout transactions via payment gateway webhooks.',
  },
  {
    id: 'fn-2',
    name: 'order-events-processor',
    runtime: 'Python 3.12',
    region: 'us-east-1',
    invocations: 2194500,
    avgDurationMs: 164,
    p95DurationMs: 386,
    memoryUsedMb: 798,
    memoryAllocatedMb: 1024,
    errorRatePct: 1.48,
    concurrencyPeak: 248,
    concurrencyLimit: 250,
    coldStartPct: 0.38,
    packageSizeMb: 42.1,
    status: 'Critical',
    lastInvoked: '14s ago',
    description: 'Consumes SQS order lifecycle events and updates fulfillment state in DynamoDB.',
  },
  {
    id: 'fn-3',
    name: 'auth-token-refresher',
    runtime: 'Node.js 20.x',
    region: 'eu-west-1',
    invocations: 1920800,
    avgDurationMs: 48,
    p95DurationMs: 118,
    memoryUsedMb: 214,
    memoryAllocatedMb: 512,
    errorRatePct: 0.04,
    concurrencyPeak: 82,
    concurrencyLimit: 300,
    coldStartPct: 0.09,
    packageSizeMb: 11.2,
    status: 'Healthy',
    lastInvoked: '18s ago',
    description: 'Rotates short-lived JWT access tokens and validates session revocation lists.',
  },
  {
    id: 'fn-4',
    name: 'invoice-pdf-generator',
    runtime: 'Java 21',
    region: 'us-east-1',
    invocations: 418620,
    avgDurationMs: 492,
    p95DurationMs: 940,
    memoryUsedMb: 1742,
    memoryAllocatedMb: 2048,
    errorRatePct: 0.68,
    concurrencyPeak: 94,
    concurrencyLimit: 120,
    coldStartPct: 1.82,
    packageSizeMb: 86.5,
    status: 'Warning',
    lastInvoked: '42s ago',
    description: 'Renders branded monthly billing statements to PDF and stores them in S3.',
  },
  {
    id: 'fn-5',
    name: 'inventory-sync-worker',
    runtime: 'Python 3.12',
    region: 'us-west-2',
    invocations: 1184300,
    avgDurationMs: 218,
    p95DurationMs: 462,
    memoryUsedMb: 446,
    memoryAllocatedMb: 1024,
    errorRatePct: 0.19,
    concurrencyPeak: 68,
    concurrencyLimit: 200,
    coldStartPct: 0.27,
    packageSizeMb: 34.8,
    status: 'Healthy',
    lastInvoked: '1m ago',
    description: 'Reconciles warehouse stock deltas across regional RDS read replicas.',
  },
  {
    id: 'fn-6',
    name: 'webhook-dispatcher',
    runtime: 'Go 1.x',
    region: 'us-east-1',
    invocations: 1648900,
    avgDurationMs: 94,
    p95DurationMs: 224,
    memoryUsedMb: 186,
    memoryAllocatedMb: 256,
    errorRatePct: 0.22,
    concurrencyPeak: 112,
    concurrencyLimit: 300,
    coldStartPct: 0.06,
    packageSizeMb: 8.7,
    status: 'Healthy',
    lastInvoked: '1m ago',
    description: 'Delivers signed outbound event payloads with exponential retry backoff.',
  },
  {
    id: 'fn-7',
    name: 'search-index-updater',
    runtime: 'Node.js 20.x',
    region: 'eu-west-1',
    invocations: 682400,
    avgDurationMs: 268,
    p95DurationMs: 584,
    memoryUsedMb: 696,
    memoryAllocatedMb: 2048,
    errorRatePct: 0.54,
    concurrencyPeak: 76,
    concurrencyLimit: 100,
    coldStartPct: 0.74,
    packageSizeMb: 29.3,
    status: 'Warning',
    lastInvoked: '2m ago',
    description: 'Transforms catalog changes into bulk index batches for OpenSearch clusters.',
  },
  {
    id: 'fn-8',
    name: 'analytics-stream-ingest',
    runtime: 'Rust (AL2023)',
    region: 'us-west-2',
    invocations: 1510400,
    avgDurationMs: 62,
    p95DurationMs: 138,
    memoryUsedMb: 912,
    memoryAllocatedMb: 1536,
    errorRatePct: 0.11,
    concurrencyPeak: 134,
    concurrencyLimit: 350,
    coldStartPct: 0.05,
    packageSizeMb: 6.4,
    status: 'Healthy',
    lastInvoked: '2m ago',
    description: 'Parses Kinesis clickstream shards and partitions Parquet files in S3.',
  },
  {
    id: 'fn-9',
    name: 'fraud-risk-scorer',
    runtime: 'Python 3.12',
    region: 'us-east-1',
    invocations: 924100,
    avgDurationMs: 312,
    p95DurationMs: 690,
    memoryUsedMb: 1890,
    memoryAllocatedMb: 2048,
    errorRatePct: 1.24,
    concurrencyPeak: 184,
    concurrencyLimit: 200,
    coldStartPct: 1.15,
    packageSizeMb: 112.0,
    status: 'Critical',
    lastInvoked: '3m ago',
    description: 'Scores high-value checkout requests using gradient-boosted model artifacts.',
  },
  {
    id: 'fn-10',
    name: 'email-notification-sender',
    runtime: 'Go 1.x',
    region: 'us-west-2',
    invocations: 548200,
    avgDurationMs: 74,
    p95DurationMs: 162,
    memoryUsedMb: 142,
    memoryAllocatedMb: 256,
    errorRatePct: 0.07,
    concurrencyPeak: 44,
    concurrencyLimit: 180,
    coldStartPct: 0.04,
    packageSizeMb: 9.1,
    status: 'Healthy',
    lastInvoked: '3m ago',
    description: 'Sends transactional receipts and alert digests through Amazon SES.',
  },
  {
    id: 'fn-11',
    name: 'media-thumbnail-resizer',
    runtime: 'Node.js 20.x',
    region: 'eu-west-1',
    invocations: 386500,
    avgDurationMs: 418,
    p95DurationMs: 842,
    memoryUsedMb: 1320,
    memoryAllocatedMb: 1536,
    errorRatePct: 0.49,
    concurrencyPeak: 62,
    concurrencyLimit: 90,
    coldStartPct: 0.63,
    packageSizeMb: 51.6,
    status: 'Warning',
    lastInvoked: '4m ago',
    description: 'Generates responsive WebP image variants triggered by S3 upload events.',
  },
  {
    id: 'fn-12',
    name: 'audit-log-archiver',
    runtime: 'Rust (AL2023)',
    region: 'us-east-1',
    invocations: 294800,
    avgDurationMs: 54,
    p95DurationMs: 112,
    memoryUsedMb: 196,
    memoryAllocatedMb: 512,
    errorRatePct: 0.03,
    concurrencyPeak: 28,
    concurrencyLimit: 100,
    coldStartPct: 0.08,
    packageSizeMb: 5.8,
    status: 'Healthy',
    lastInvoked: '5m ago',
    description: 'Compresses compliance audit logs and rotates archives into S3 Glacier.',
  },
];

export const RUNTIME_OPTIONS = [
  'All Runtimes',
  'Node.js 20.x',
  'Python 3.12',
  'Java 21',
  'Go 1.x',
  'Rust (AL2023)',
] as const;

export const REGION_OPTIONS = ['All Regions', 'us-east-1', 'us-west-2', 'eu-west-1'] as const;
