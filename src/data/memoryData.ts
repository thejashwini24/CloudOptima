export type MemoryTimeRange = '1h' | '24h' | '7d' | '30d';

export type MemoryOptStatus = 'Optimal' | 'Overallocated' | 'Underprovisioned';

export interface MemorySummaryCard {
  id: string;
  label: string;
  value: string;
  delta: string;
  deltaTone: 'positive' | 'negative' | 'neutral';
  sublabel: string;
}

export interface MemoryUtilizationTimePoint {
  time: string;
  avgPct: number;
  peakPct: number;
}

export interface MemoryByFunctionPoint {
  fn: string;
  allocatedMb: number;
  peakUsedMb: number;
  avgUsedMb: number;
}

export interface PowerTuningPoint {
  memoryLabel: string;
  memoryMb: number;
  durationMs: number;
  costPerMillion: number;
}

export interface MemoryComparisonProfile {
  id: string;
  label: string;
  currentMemoryMb: string;
  recommendedMemoryMb: string;
  currentDurationMs: string;
  expectedDurationMs: string;
  costDifference: string;
  costTone: 'savings' | 'increase';
  note: string;
  curve: PowerTuningPoint[];
}

export interface LambdaMemoryRow {
  id: string;
  name: string;
  runtime: string;
  region: string;
  allocatedMb: number;
  peakUsedMb: number;
  avgUsedMb: number;
  executionDurationMs: number;
  recommendedMb: number;
  monthlySavingsUsd: number;
  status: MemoryOptStatus;
}

export interface MemorySuggestionItem {
  id: string;
  fnName: string;
  changeLabel: string;
  reason: string;
  impactLabel: string;
}

export interface MemoryRangeDataset {
  label: string;
  comparisonLabel: string;
  usageFactor: number;
  durationFactor: number;
  summary: MemorySummaryCard[];
  utilizationOverTime: MemoryUtilizationTimePoint[];
  usageByFunction: MemoryByFunctionPoint[];
}

export const MEMORY_TIME_RANGES: ReadonlyArray<{ id: MemoryTimeRange; label: string }> = [
  { id: '1h', label: '1 Hour' },
  { id: '24h', label: '24 Hours' },
  { id: '7d', label: '7 Days' },
  { id: '30d', label: '30 Days' },
] as const;

export const MEMORY_DATA_BY_RANGE: Record<MemoryTimeRange, MemoryRangeDataset> = {
  '1h': {
    label: 'Last 1 hour',
    comparisonLabel: 'vs. prior hour',
    usageFactor: 0.97,
    durationFactor: 0.96,
    summary: [
      {
        id: 'avg-mem-util',
        label: 'Average Memory Utilization',
        value: '56.4%',
        delta: '+1.8%',
        deltaTone: 'positive',
        sublabel: 'Peak utilization at 89%',
      },
      {
        id: 'total-allocated',
        label: 'Total Allocated Memory',
        value: '148.5 GB',
        delta: '148 functions',
        deltaTone: 'neutral',
        sublabel: '1,024 MB median tier',
      },
      {
        id: 'underutilized-fns',
        label: 'Underutilized Functions',
        value: '26',
        delta: '17.6% of fleet',
        deltaTone: 'negative',
        sublabel: 'Using under 45% allocated',
      },
      {
        id: 'recommended-savings',
        label: 'Recommended Memory Savings',
        value: '$1,140/mo',
        delta: '-13.8% cost',
        deltaTone: 'positive',
        sublabel: 'Projected from 1h profile',
      },
    ],
    utilizationOverTime: [
      { time: '10:00', avgPct: 51, peakPct: 78 },
      { time: '10:05', avgPct: 53, peakPct: 81 },
      { time: '10:10', avgPct: 55, peakPct: 83 },
      { time: '10:15', avgPct: 58, peakPct: 86 },
      { time: '10:20', avgPct: 56, peakPct: 84 },
      { time: '10:25', avgPct: 60, peakPct: 88 },
      { time: '10:30', avgPct: 62, peakPct: 89 },
      { time: '10:35', avgPct: 59, peakPct: 86 },
      { time: '10:40', avgPct: 55, peakPct: 82 },
      { time: '10:45', avgPct: 54, peakPct: 80 },
      { time: '10:50', avgPct: 52, peakPct: 79 },
      { time: '10:55', avgPct: 55, peakPct: 81 },
    ],
    usageByFunction: [
      { fn: 'fraud-risk-scorer', allocatedMb: 2048, peakUsedMb: 1842, avgUsedMb: 1520 },
      { fn: 'invoice-pdf-gen', allocatedMb: 2048, peakUsedMb: 1698, avgUsedMb: 1384 },
      { fn: 'media-thumb-resize', allocatedMb: 1536, peakUsedMb: 1284, avgUsedMb: 1010 },
      { fn: 'order-events-proc', allocatedMb: 1024, peakUsedMb: 774, avgUsedMb: 618 },
      { fn: 'analytics-ingest', allocatedMb: 1536, peakUsedMb: 886, avgUsedMb: 642 },
      { fn: 'search-idx-update', allocatedMb: 2048, peakUsedMb: 672, avgUsedMb: 448 },
    ],
  },
  '24h': {
    label: 'Last 24 hours',
    comparisonLabel: 'vs. previous 24 hours',
    usageFactor: 1,
    durationFactor: 1,
    summary: [
      {
        id: 'avg-mem-util',
        label: 'Average Memory Utilization',
        value: '58.2%',
        delta: '+2.4%',
        deltaTone: 'positive',
        sublabel: 'Peak utilization at 92%',
      },
      {
        id: 'total-allocated',
        label: 'Total Allocated Memory',
        value: '148.5 GB',
        delta: '148 functions',
        deltaTone: 'neutral',
        sublabel: '1,024 MB median tier',
      },
      {
        id: 'underutilized-fns',
        label: 'Underutilized Functions',
        value: '24',
        delta: '-3 resolved',
        deltaTone: 'positive',
        sublabel: 'Using under 45% allocated',
      },
      {
        id: 'recommended-savings',
        label: 'Recommended Memory Savings',
        value: '$1,284/mo',
        delta: '-15.4% cost',
        deltaTone: 'positive',
        sublabel: 'Across 14 rightsized functions',
      },
    ],
    utilizationOverTime: [
      { time: '00:00', avgPct: 48, peakPct: 72 },
      { time: '02:00', avgPct: 45, peakPct: 68 },
      { time: '04:00', avgPct: 44, peakPct: 66 },
      { time: '06:00', avgPct: 52, peakPct: 79 },
      { time: '08:00', avgPct: 60, peakPct: 86 },
      { time: '10:00', avgPct: 64, peakPct: 90 },
      { time: '12:00', avgPct: 61, peakPct: 87 },
      { time: '14:00', avgPct: 66, peakPct: 92 },
      { time: '16:00', avgPct: 62, peakPct: 88 },
      { time: '18:00', avgPct: 57, peakPct: 82 },
      { time: '20:00', avgPct: 53, peakPct: 77 },
      { time: '22:00', avgPct: 50, peakPct: 74 },
    ],
    usageByFunction: [
      { fn: 'fraud-risk-scorer', allocatedMb: 2048, peakUsedMb: 1890, avgUsedMb: 1584 },
      { fn: 'invoice-pdf-gen', allocatedMb: 2048, peakUsedMb: 1742, avgUsedMb: 1418 },
      { fn: 'media-thumb-resize', allocatedMb: 1536, peakUsedMb: 1320, avgUsedMb: 1046 },
      { fn: 'order-events-proc', allocatedMb: 1024, peakUsedMb: 798, avgUsedMb: 642 },
      { fn: 'analytics-ingest', allocatedMb: 1536, peakUsedMb: 912, avgUsedMb: 678 },
      { fn: 'search-idx-update', allocatedMb: 2048, peakUsedMb: 696, avgUsedMb: 468 },
    ],
  },
  '7d': {
    label: 'Last 7 days',
    comparisonLabel: 'vs. previous 7 days',
    usageFactor: 1.02,
    durationFactor: 1.04,
    summary: [
      {
        id: 'avg-mem-util',
        label: 'Average Memory Utilization',
        value: '59.6%',
        delta: '+3.1%',
        deltaTone: 'positive',
        sublabel: 'Peak utilization at 94%',
      },
      {
        id: 'total-allocated',
        label: 'Total Allocated Memory',
        value: '148.5 GB',
        delta: '148 functions',
        deltaTone: 'neutral',
        sublabel: '1,024 MB median tier',
      },
      {
        id: 'underutilized-fns',
        label: 'Underutilized Functions',
        value: '22',
        delta: '-5 resolved',
        deltaTone: 'positive',
        sublabel: 'Using under 45% allocated',
      },
      {
        id: 'recommended-savings',
        label: 'Recommended Memory Savings',
        value: '$1,342/mo',
        delta: '-16.1% cost',
        deltaTone: 'positive',
        sublabel: 'Across 15 rightsized functions',
      },
    ],
    utilizationOverTime: [
      { time: 'Mon', avgPct: 57, peakPct: 88 },
      { time: 'Tue', avgPct: 60, peakPct: 90 },
      { time: 'Wed', avgPct: 62, peakPct: 92 },
      { time: 'Thu', avgPct: 61, peakPct: 91 },
      { time: 'Fri', avgPct: 64, peakPct: 94 },
      { time: 'Sat', avgPct: 51, peakPct: 79 },
      { time: 'Sun', avgPct: 49, peakPct: 76 },
    ],
    usageByFunction: [
      { fn: 'fraud-risk-scorer', allocatedMb: 2048, peakUsedMb: 1924, avgUsedMb: 1618 },
      { fn: 'invoice-pdf-gen', allocatedMb: 2048, peakUsedMb: 1796, avgUsedMb: 1456 },
      { fn: 'media-thumb-resize', allocatedMb: 1536, peakUsedMb: 1358, avgUsedMb: 1084 },
      { fn: 'order-events-proc', allocatedMb: 1024, peakUsedMb: 824, avgUsedMb: 668 },
      { fn: 'analytics-ingest', allocatedMb: 1536, peakUsedMb: 948, avgUsedMb: 704 },
      { fn: 'search-idx-update', allocatedMb: 2048, peakUsedMb: 738, avgUsedMb: 492 },
    ],
  },
  '30d': {
    label: 'Last 30 days',
    comparisonLabel: 'vs. previous 30 days',
    usageFactor: 1.04,
    durationFactor: 1.07,
    summary: [
      {
        id: 'avg-mem-util',
        label: 'Average Memory Utilization',
        value: '60.8%',
        delta: '+4.6%',
        deltaTone: 'positive',
        sublabel: 'Peak utilization at 95%',
      },
      {
        id: 'total-allocated',
        label: 'Total Allocated Memory',
        value: '148.5 GB',
        delta: '148 functions',
        deltaTone: 'neutral',
        sublabel: '1,024 MB median tier',
      },
      {
        id: 'underutilized-fns',
        label: 'Underutilized Functions',
        value: '21',
        delta: '-7 resolved',
        deltaTone: 'positive',
        sublabel: 'Using under 45% allocated',
      },
      {
        id: 'recommended-savings',
        label: 'Recommended Memory Savings',
        value: '$1,418/mo',
        delta: '-17.2% cost',
        deltaTone: 'positive',
        sublabel: 'Across 16 rightsized functions',
      },
    ],
    utilizationOverTime: [
      { time: 'Wk 1', avgPct: 56, peakPct: 89 },
      { time: 'Wk 2', avgPct: 59, peakPct: 91 },
      { time: 'Wk 3', avgPct: 62, peakPct: 93 },
      { time: 'Wk 4', avgPct: 64, peakPct: 95 },
    ],
    usageByFunction: [
      { fn: 'fraud-risk-scorer', allocatedMb: 2048, peakUsedMb: 1948, avgUsedMb: 1644 },
      { fn: 'invoice-pdf-gen', allocatedMb: 2048, peakUsedMb: 1844, avgUsedMb: 1492 },
      { fn: 'media-thumb-resize', allocatedMb: 1536, peakUsedMb: 1384, avgUsedMb: 1112 },
      { fn: 'order-events-proc', allocatedMb: 1024, peakUsedMb: 842, avgUsedMb: 688 },
      { fn: 'analytics-ingest', allocatedMb: 1536, peakUsedMb: 988, avgUsedMb: 726 },
      { fn: 'search-idx-update', allocatedMb: 2048, peakUsedMb: 758, avgUsedMb: 514 },
    ],
  },
};

export const MEMORY_COMPARISON_PROFILES: MemoryComparisonProfile[] = [
  {
    id: 'search-index-updater',
    label: 'search-index-updater',
    currentMemoryMb: '2,048 MB',
    recommendedMemoryMb: '1,024 MB',
    currentDurationMs: '268 ms',
    expectedDurationMs: '286 ms',
    costDifference: '-$218.40 / mo (-46.6%)',
    costTone: 'savings',
    note: 'Peak usage stays below 36% of 2,048 MB. Lowering tier reduces GB-second billing with minimal latency change.',
    curve: [
      { memoryLabel: '256 MB', memoryMb: 256, durationMs: 812, costPerMillion: 3.46 },
      { memoryLabel: '512 MB', memoryMb: 512, durationMs: 468, costPerMillion: 3.98 },
      { memoryLabel: '1024 MB', memoryMb: 1024, durationMs: 286, costPerMillion: 4.86 },
      { memoryLabel: '1536 MB', memoryMb: 1536, durationMs: 274, costPerMillion: 6.98 },
      { memoryLabel: '2048 MB', memoryMb: 2048, durationMs: 268, costPerMillion: 9.10 },
      { memoryLabel: '3008 MB', memoryMb: 3008, durationMs: 262, costPerMillion: 13.08 },
    ],
  },
  {
    id: 'fraud-risk-scorer',
    label: 'fraud-risk-scorer',
    currentMemoryMb: '2,048 MB',
    recommendedMemoryMb: '3,008 MB',
    currentDurationMs: '312 ms',
    expectedDurationMs: '198 ms',
    costDifference: '-$42.60 / mo (-6.9%)',
    costTone: 'savings',
    note: 'Additional vCPU share cuts ML inference duration by 36%, offsetting higher per-ms rate while removing memory pressure.',
    curve: [
      { memoryLabel: '512 MB', memoryMb: 512, durationMs: 1180, costPerMillion: 10.04 },
      { memoryLabel: '1024 MB', memoryMb: 1024, durationMs: 624, costPerMillion: 10.62 },
      { memoryLabel: '1536 MB', memoryMb: 1536, durationMs: 418, costPerMillion: 10.66 },
      { memoryLabel: '2048 MB', memoryMb: 2048, durationMs: 312, costPerMillion: 10.60 },
      { memoryLabel: '3008 MB', memoryMb: 3008, durationMs: 198, costPerMillion: 9.88 },
    ],
  },
  {
    id: 'inventory-sync-worker',
    label: 'inventory-sync-worker',
    currentMemoryMb: '1,024 MB',
    recommendedMemoryMb: '768 MB',
    currentDurationMs: '218 ms',
    expectedDurationMs: '226 ms',
    costDifference: '-$164.20 / mo (-22.3%)',
    costTone: 'savings',
    note: 'I/O-bound database sync gains little from extra CPU beyond 768 MB; trimming cuts idle memory charges.',
    curve: [
      { memoryLabel: '256 MB', memoryMb: 256, durationMs: 584, costPerMillion: 2.48 },
      { memoryLabel: '512 MB', memoryMb: 512, durationMs: 312, costPerMillion: 2.66 },
      { memoryLabel: '768 MB', memoryMb: 768, durationMs: 226, costPerMillion: 2.88 },
      { memoryLabel: '1024 MB', memoryMb: 1024, durationMs: 218, costPerMillion: 3.70 },
      { memoryLabel: '1536 MB', memoryMb: 1536, durationMs: 214, costPerMillion: 5.46 },
    ],
  },
  {
    id: 'invoice-pdf-generator',
    label: 'invoice-pdf-generator',
    currentMemoryMb: '2,048 MB',
    recommendedMemoryMb: '3,008 MB',
    currentDurationMs: '492 ms',
    expectedDurationMs: '344 ms',
    costDifference: '+$28.50 / mo (+3.1%)',
    costTone: 'increase',
    note: 'Slightly higher monthly cost eliminates 85% peak memory risk and improves PDF rendering speed by 30%.',
    curve: [
      { memoryLabel: '1024 MB', memoryMb: 1024, durationMs: 980, costPerMillion: 16.68 },
      { memoryLabel: '1536 MB', memoryMb: 1536, durationMs: 682, costPerMillion: 17.40 },
      { memoryLabel: '2048 MB', memoryMb: 2048, durationMs: 492, costPerMillion: 16.72 },
      { memoryLabel: '3008 MB', memoryMb: 3008, durationMs: 344, costPerMillion: 17.24 },
    ],
  },
];

export const BASE_MEMORY_ROWS: LambdaMemoryRow[] = [
  {
    id: 'mem-1',
    name: 'search-index-updater',
    runtime: 'Node.js 20.x',
    region: 'eu-west-1',
    allocatedMb: 2048,
    peakUsedMb: 696,
    avgUsedMb: 468,
    executionDurationMs: 268,
    recommendedMb: 1024,
    monthlySavingsUsd: 218.4,
    status: 'Overallocated',
  },
  {
    id: 'mem-2',
    name: 'fraud-risk-scorer',
    runtime: 'Python 3.12',
    region: 'us-east-1',
    allocatedMb: 2048,
    peakUsedMb: 1890,
    avgUsedMb: 1584,
    executionDurationMs: 312,
    recommendedMb: 3008,
    monthlySavingsUsd: 42.6,
    status: 'Underprovisioned',
  },
  {
    id: 'mem-3',
    name: 'invoice-pdf-generator',
    runtime: 'Java 21',
    region: 'us-east-1',
    allocatedMb: 2048,
    peakUsedMb: 1742,
    avgUsedMb: 1418,
    executionDurationMs: 492,
    recommendedMb: 3008,
    monthlySavingsUsd: -28.5,
    status: 'Underprovisioned',
  },
  {
    id: 'mem-4',
    name: 'inventory-sync-worker',
    runtime: 'Python 3.12',
    region: 'us-west-2',
    allocatedMb: 1024,
    peakUsedMb: 446,
    avgUsedMb: 318,
    executionDurationMs: 218,
    recommendedMb: 768,
    monthlySavingsUsd: 164.2,
    status: 'Overallocated',
  },
  {
    id: 'mem-5',
    name: 'auth-token-refresher',
    runtime: 'Node.js 20.x',
    region: 'eu-west-1',
    allocatedMb: 512,
    peakUsedMb: 214,
    avgUsedMb: 146,
    executionDurationMs: 48,
    recommendedMb: 256,
    monthlySavingsUsd: 192.0,
    status: 'Overallocated',
  },
  {
    id: 'mem-6',
    name: 'audit-log-archiver',
    runtime: 'Rust (AL2023)',
    region: 'us-east-1',
    allocatedMb: 512,
    peakUsedMb: 196,
    avgUsedMb: 128,
    executionDurationMs: 54,
    recommendedMb: 256,
    monthlySavingsUsd: 88.4,
    status: 'Overallocated',
  },
  {
    id: 'mem-7',
    name: 'media-thumbnail-resizer',
    runtime: 'Node.js 20.x',
    region: 'eu-west-1',
    allocatedMb: 1536,
    peakUsedMb: 1320,
    avgUsedMb: 1046,
    executionDurationMs: 418,
    recommendedMb: 2048,
    monthlySavingsUsd: 24.8,
    status: 'Underprovisioned',
  },
  {
    id: 'mem-8',
    name: 'payments-authorize-v2',
    runtime: 'Node.js 20.x',
    region: 'us-east-1',
    allocatedMb: 1024,
    peakUsedMb: 684,
    avgUsedMb: 512,
    executionDurationMs: 112,
    recommendedMb: 1024,
    monthlySavingsUsd: 0,
    status: 'Optimal',
  },
  {
    id: 'mem-9',
    name: 'order-events-processor',
    runtime: 'Python 3.12',
    region: 'us-east-1',
    allocatedMb: 1024,
    peakUsedMb: 798,
    avgUsedMb: 642,
    executionDurationMs: 164,
    recommendedMb: 1024,
    monthlySavingsUsd: 0,
    status: 'Optimal',
  },
  {
    id: 'mem-10',
    name: 'analytics-stream-ingest',
    runtime: 'Rust (AL2023)',
    region: 'us-west-2',
    allocatedMb: 1536,
    peakUsedMb: 912,
    avgUsedMb: 678,
    executionDurationMs: 62,
    recommendedMb: 1536,
    monthlySavingsUsd: 0,
    status: 'Optimal',
  },
];

export const MEMORY_SUGGESTIONS: MemorySuggestionItem[] = [
  {
    id: 'ms-1',
    fnName: 'search-index-updater',
    changeLabel: '2,048 → 1,024 MB',
    reason: 'Peak usage stays below 36% with flat duration across mid tiers.',
    impactLabel: 'Saves $218/mo',
  },
  {
    id: 'ms-2',
    fnName: 'auth-token-refresher',
    changeLabel: '512 → 256 MB',
    reason: 'High invocation volume makes trimming memory immediately impactful.',
    impactLabel: 'Saves $192/mo',
  },
  {
    id: 'ms-3',
    fnName: 'inventory-sync-worker',
    changeLabel: '1,024 → 768 MB',
    reason: 'I/O-bound RDS sync sees only +8 ms variance at lower memory.',
    impactLabel: 'Saves $164/mo',
  },
  {
    id: 'ms-4',
    fnName: 'fraud-risk-scorer',
    changeLabel: '2,048 → 3,008 MB',
    reason: 'Higher vCPU cuts inference runtime by 36% and clears 92% memory ceiling.',
    impactLabel: 'Saves $43/mo + faster',
  },
];
