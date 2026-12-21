export type ConcurrencyTimeRange = '1h' | '24h' | '7d' | '30d';

export type ConcurrencyStatus = 'Optimal' | 'Over-provisioned' | 'At Risk' | 'Throttled';

export interface ConcurrencySummaryCard {
  id: string;
  label: string;
  value: string;
  delta: string;
  deltaTone: 'positive' | 'negative' | 'neutral';
  sublabel: string;
}

export interface ConcurrencyOverTimePoint {
  time: string;
  active: number;
  peak: number;
  limit: number;
}

export interface TrafficSpikePoint {
  time: string;
  baseline: number;
  spike: number;
}

export interface ConfigComparisonPoint {
  fn: string;
  current: number;
  recommended: number;
}

export interface ConcurrencyFunctionRow {
  id: string;
  name: string;
  runtime: string;
  region: string;
  currentConcurrency: number;
  recommendedConcurrency: number;
  peakUsage: number;
  throttledRequests: number;
  status: ConcurrencyStatus;
}

export interface TrafficSpikeAlertItem {
  id: string;
  fnName: string;
  timeWindow: string;
  detail: string;
  peakMultiplier: string;
}

export interface ConcurrencyAdjustmentItem {
  id: string;
  fnName: string;
  changeLabel: string;
  reason: string;
  projectedImpact: string;
}

export interface ConcurrencyRangeDataset {
  label: string;
  comparisonLabel: string;
  utilizationPct: number;
  usedUnits: number;
  availableUnits: number;
  reservedTotal: number;
  throttleScale: number;
  netAdjustmentLabel: string;
  throttleReductionLabel: string;
  freedUnitsLabel: string;
  summary: ConcurrencySummaryCard[];
  overTime: ConcurrencyOverTimePoint[];
  spikes: TrafficSpikePoint[];
  comparison: ConfigComparisonPoint[];
}

export const CONCURRENCY_TIME_RANGES: ReadonlyArray<{ id: ConcurrencyTimeRange; label: string }> = [
  { id: '1h', label: '1 Hour' },
  { id: '24h', label: '24 Hours' },
  { id: '7d', label: '7 Days' },
  { id: '30d', label: '30 Days' },
] as const;

export const CONCURRENCY_DATA_BY_RANGE: Record<ConcurrencyTimeRange, ConcurrencyRangeDataset> = {
  '1h': {
    label: 'Last 1 hour',
    comparisonLabel: 'vs. prior hour',
    utilizationPct: 68,
    usedUnits: 680,
    availableUnits: 320,
    reservedTotal: 1000,
    throttleScale: 0.08,
    netAdjustmentLabel: '+35 units',
    throttleReductionLabel: '~91% fewer throttles',
    freedUnitsLabel: '215 idle units reclaimed',
    summary: [
      {
        id: 'current-concurrent',
        label: 'Current Concurrent Executions',
        value: '478',
        delta: '+4.2%',
        deltaTone: 'neutral',
        sublabel: '47.8% of account limit',
      },
      {
        id: 'max-concurrency',
        label: 'Maximum Concurrency',
        value: '882',
        delta: '+64 peak',
        deltaTone: 'negative',
        sublabel: '1,000 account quota',
      },
      {
        id: 'throttled-requests',
        label: 'Throttled Requests',
        value: '96',
        delta: '+14.3%',
        deltaTone: 'negative',
        sublabel: '2 functions affected',
      },
      {
        id: 'recommended-concurrency',
        label: 'Recommended Concurrency',
        value: '1,035',
        delta: '+3.5% net',
        deltaTone: 'positive',
        sublabel: 'Rebalances 6 functions',
      },
    ],
    overTime: [
      { time: '10:00', active: 412, peak: 520, limit: 1000 },
      { time: '10:05', active: 448, peak: 564, limit: 1000 },
      { time: '10:10', active: 492, peak: 618, limit: 1000 },
      { time: '10:15', active: 536, peak: 688, limit: 1000 },
      { time: '10:20', active: 514, peak: 642, limit: 1000 },
      { time: '10:25', active: 618, peak: 794, limit: 1000 },
      { time: '10:30', active: 680, peak: 882, limit: 1000 },
      { time: '10:35', active: 628, peak: 760, limit: 1000 },
      { time: '10:40', active: 522, peak: 634, limit: 1000 },
      { time: '10:45', active: 486, peak: 590, limit: 1000 },
      { time: '10:50', active: 454, peak: 548, limit: 1000 },
      { time: '10:55', active: 478, peak: 576, limit: 1000 },
    ],
    spikes: [
      { time: '10:00', baseline: 412, spike: 108 },
      { time: '10:10', baseline: 492, spike: 126 },
      { time: '10:20', baseline: 514, spike: 128 },
      { time: '10:30', baseline: 618, spike: 264 },
      { time: '10:40', baseline: 522, spike: 112 },
      { time: '10:50', baseline: 454, spike: 94 },
    ],
    comparison: [
      { fn: 'order-events', current: 250, recommended: 350 },
      { fn: 'fraud-scorer', current: 200, recommended: 280 },
      { fn: 'payments-auth', current: 400, recommended: 320 },
      { fn: 'auth-refresh', current: 300, recommended: 200 },
      { fn: 'webhook-push', current: 300, recommended: 220 },
      { fn: 'invoice-pdf', current: 120, recommended: 160 },
    ],
  },
  '24h': {
    label: 'Last 24 hours',
    comparisonLabel: 'vs. previous 24 hours',
    utilizationPct: 72,
    usedUnits: 720,
    availableUnits: 280,
    reservedTotal: 1000,
    throttleScale: 1,
    netAdjustmentLabel: '+50 units',
    throttleReductionLabel: '~93% fewer throttles',
    freedUnitsLabel: '260 idle units reclaimed',
    summary: [
      {
        id: 'current-concurrent',
        label: 'Current Concurrent Executions',
        value: '518',
        delta: '+8.2%',
        deltaTone: 'neutral',
        sublabel: '51.8% of account limit',
      },
      {
        id: 'max-concurrency',
        label: 'Maximum Concurrency',
        value: '912',
        delta: '+48 peak',
        deltaTone: 'negative',
        sublabel: '1,000 account quota',
      },
      {
        id: 'throttled-requests',
        label: 'Throttled Requests',
        value: '1,246',
        delta: '+18.5%',
        deltaTone: 'negative',
        sublabel: '3 functions affected',
      },
      {
        id: 'recommended-concurrency',
        label: 'Recommended Concurrency',
        value: '1,050',
        delta: '+5.0% net',
        deltaTone: 'positive',
        sublabel: 'Rebalances 7 functions',
      },
    ],
    overTime: [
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
    spikes: [
      { time: '00:00', baseline: 264, spike: 84 },
      { time: '04:00', baseline: 196, spike: 74 },
      { time: '08:00', baseline: 528, spike: 166 },
      { time: '10:00', baseline: 642, spike: 194 },
      { time: '14:00', baseline: 648, spike: 264 },
      { time: '18:00', baseline: 504, spike: 154 },
      { time: '22:00', baseline: 318, spike: 98 },
    ],
    comparison: [
      { fn: 'order-events', current: 250, recommended: 360 },
      { fn: 'fraud-scorer', current: 200, recommended: 290 },
      { fn: 'payments-auth', current: 400, recommended: 300 },
      { fn: 'auth-refresh', current: 300, recommended: 190 },
      { fn: 'webhook-push', current: 300, recommended: 210 },
      { fn: 'invoice-pdf', current: 120, recommended: 170 },
    ],
  },
  '7d': {
    label: 'Last 7 days',
    comparisonLabel: 'vs. previous 7 days',
    utilizationPct: 76,
    usedUnits: 760,
    availableUnits: 240,
    reservedTotal: 1000,
    throttleScale: 5.5,
    netAdjustmentLabel: '+80 units',
    throttleReductionLabel: '~94% fewer throttles',
    freedUnitsLabel: '285 idle units reclaimed',
    summary: [
      {
        id: 'current-concurrent',
        label: 'Current Concurrent Executions',
        value: '532',
        delta: '+6.1%',
        deltaTone: 'neutral',
        sublabel: '53.2% of account limit',
      },
      {
        id: 'max-concurrency',
        label: 'Maximum Concurrency',
        value: '954',
        delta: '+72 peak',
        deltaTone: 'negative',
        sublabel: '1,000 account quota',
      },
      {
        id: 'throttled-requests',
        label: 'Throttled Requests',
        value: '6,842',
        delta: '+9.1%',
        deltaTone: 'negative',
        sublabel: '5 functions affected',
      },
      {
        id: 'recommended-concurrency',
        label: 'Recommended Concurrency',
        value: '1,080',
        delta: '+8.0% net',
        deltaTone: 'positive',
        sublabel: 'Rebalances 7 functions',
      },
    ],
    overTime: [
      { time: 'Mon', active: 492, peak: 794, limit: 1000 },
      { time: 'Tue', active: 536, peak: 842, limit: 1000 },
      { time: 'Wed', active: 584, peak: 928, limit: 1000 },
      { time: 'Thu', active: 548, peak: 876, limit: 1000 },
      { time: 'Fri', active: 612, peak: 954, limit: 1000 },
      { time: 'Sat', active: 378, peak: 612, limit: 1000 },
      { time: 'Sun', active: 364, peak: 588, limit: 1000 },
    ],
    spikes: [
      { time: 'Mon', baseline: 492, spike: 302 },
      { time: 'Tue', baseline: 536, spike: 306 },
      { time: 'Wed', baseline: 584, spike: 344 },
      { time: 'Thu', baseline: 548, spike: 328 },
      { time: 'Fri', baseline: 612, spike: 342 },
      { time: 'Sat', baseline: 378, spike: 234 },
      { time: 'Sun', baseline: 364, spike: 224 },
    ],
    comparison: [
      { fn: 'order-events', current: 250, recommended: 380 },
      { fn: 'fraud-scorer', current: 200, recommended: 310 },
      { fn: 'payments-auth', current: 400, recommended: 310 },
      { fn: 'auth-refresh', current: 300, recommended: 185 },
      { fn: 'webhook-push', current: 300, recommended: 205 },
      { fn: 'invoice-pdf', current: 120, recommended: 180 },
    ],
  },
  '30d': {
    label: 'Last 30 days',
    comparisonLabel: 'vs. previous 30 days',
    utilizationPct: 79,
    usedUnits: 790,
    availableUnits: 210,
    reservedTotal: 1000,
    throttleScale: 19.4,
    netAdjustmentLabel: '+110 units',
    throttleReductionLabel: '~95% fewer throttles',
    freedUnitsLabel: '310 idle units reclaimed',
    summary: [
      {
        id: 'current-concurrent',
        label: 'Current Concurrent Executions',
        value: '546',
        delta: '+9.4%',
        deltaTone: 'neutral',
        sublabel: '54.6% of account limit',
      },
      {
        id: 'max-concurrency',
        label: 'Maximum Concurrency',
        value: '982',
        delta: '+118 peak',
        deltaTone: 'negative',
        sublabel: '1,000 account quota',
      },
      {
        id: 'throttled-requests',
        label: 'Throttled Requests',
        value: '24,180',
        delta: '-4.3%',
        deltaTone: 'positive',
        sublabel: '8 functions affected',
      },
      {
        id: 'recommended-concurrency',
        label: 'Recommended Concurrency',
        value: '1,110',
        delta: '+11.0% net',
        deltaTone: 'positive',
        sublabel: 'Rebalances 8 functions',
      },
    ],
    overTime: [
      { time: 'Wk 1', active: 498, peak: 868, limit: 1000 },
      { time: 'Wk 2', active: 524, peak: 912, limit: 1000 },
      { time: 'Wk 3', active: 556, peak: 954, limit: 1000 },
      { time: 'Wk 4', active: 572, peak: 982, limit: 1000 },
    ],
    spikes: [
      { time: 'Wk 1', baseline: 498, spike: 370 },
      { time: 'Wk 2', baseline: 524, spike: 388 },
      { time: 'Wk 3', baseline: 556, spike: 398 },
      { time: 'Wk 4', baseline: 572, spike: 410 },
    ],
    comparison: [
      { fn: 'order-events', current: 250, recommended: 400 },
      { fn: 'fraud-scorer', current: 200, recommended: 325 },
      { fn: 'payments-auth', current: 400, recommended: 320 },
      { fn: 'auth-refresh', current: 300, recommended: 180 },
      { fn: 'webhook-push', current: 300, recommended: 200 },
      { fn: 'invoice-pdf', current: 120, recommended: 190 },
    ],
  },
};

export const BASE_CONCURRENCY_ROWS: ConcurrencyFunctionRow[] = [
  {
    id: 'co-1',
    name: 'order-events-processor',
    runtime: 'Python 3.12',
    region: 'us-east-1',
    currentConcurrency: 250,
    recommendedConcurrency: 360,
    peakUsage: 248,
    throttledRequests: 784,
    status: 'Throttled',
  },
  {
    id: 'co-2',
    name: 'fraud-risk-scorer',
    runtime: 'Python 3.12',
    region: 'us-east-1',
    currentConcurrency: 200,
    recommendedConcurrency: 290,
    peakUsage: 194,
    throttledRequests: 312,
    status: 'Throttled',
  },
  {
    id: 'co-3',
    name: 'invoice-pdf-generator',
    runtime: 'Java 21',
    region: 'us-east-1',
    currentConcurrency: 120,
    recommendedConcurrency: 170,
    peakUsage: 112,
    throttledRequests: 118,
    status: 'At Risk',
  },
  {
    id: 'co-4',
    name: 'search-index-updater',
    runtime: 'Node.js 20.x',
    region: 'eu-west-1',
    currentConcurrency: 100,
    recommendedConcurrency: 135,
    peakUsage: 88,
    throttledRequests: 32,
    status: 'At Risk',
  },
  {
    id: 'co-5',
    name: 'media-thumbnail-resizer',
    runtime: 'Node.js 20.x',
    region: 'eu-west-1',
    currentConcurrency: 90,
    recommendedConcurrency: 110,
    peakUsage: 74,
    throttledRequests: 0,
    status: 'At Risk',
  },
  {
    id: 'co-6',
    name: 'payments-authorize-v2',
    runtime: 'Node.js 20.x',
    region: 'us-east-1',
    currentConcurrency: 400,
    recommendedConcurrency: 300,
    peakUsage: 146,
    throttledRequests: 0,
    status: 'Over-provisioned',
  },
  {
    id: 'co-7',
    name: 'auth-token-refresher',
    runtime: 'Node.js 20.x',
    region: 'eu-west-1',
    currentConcurrency: 300,
    recommendedConcurrency: 190,
    peakUsage: 82,
    throttledRequests: 0,
    status: 'Over-provisioned',
  },
  {
    id: 'co-8',
    name: 'webhook-dispatcher',
    runtime: 'Go 1.x',
    region: 'us-east-1',
    currentConcurrency: 300,
    recommendedConcurrency: 210,
    peakUsage: 112,
    throttledRequests: 0,
    status: 'Over-provisioned',
  },
  {
    id: 'co-9',
    name: 'analytics-stream-ingest',
    runtime: 'Rust (AL2023)',
    region: 'us-west-2',
    currentConcurrency: 200,
    recommendedConcurrency: 200,
    peakUsage: 134,
    throttledRequests: 0,
    status: 'Optimal',
  },
  {
    id: 'co-10',
    name: 'inventory-sync-worker',
    runtime: 'Python 3.12',
    region: 'us-west-2',
    currentConcurrency: 120,
    recommendedConcurrency: 120,
    peakUsage: 68,
    throttledRequests: 0,
    status: 'Optimal',
  },
];

export const TRAFFIC_SPIKE_ALERTS: TrafficSpikeAlertItem[] = [
  {
    id: 'sp-1',
    fnName: 'order-events-processor',
    timeWindow: '14:12–14:28 UTC',
    detail: 'SQS backlog surge pushed concurrency to 99.2% of reserved cap (248 / 250).',
    peakMultiplier: '2.8× baseline',
  },
  {
    id: 'sp-2',
    fnName: 'fraud-risk-scorer',
    timeWindow: '10:18–10:32 UTC',
    detail: 'Flash-sale checkout burst triggered 312 throttled invocations in us-east-1.',
    peakMultiplier: '2.4× baseline',
  },
  {
    id: 'sp-3',
    fnName: 'invoice-pdf-generator',
    timeWindow: '08:05–08:20 UTC',
    detail: 'Scheduled billing cycle created simultaneous cold-start spikes.',
    peakMultiplier: '2.1× baseline',
  },
];

export const SUGGESTED_ADJUSTMENTS: ConcurrencyAdjustmentItem[] = [
  {
    id: 'adj-1',
    fnName: 'order-events-processor',
    changeLabel: '250 → 360',
    reason: 'Eliminates peak-hour throttling on order lifecycle queue.',
    projectedImpact: '-784 throttles',
  },
  {
    id: 'adj-2',
    fnName: 'fraud-risk-scorer',
    changeLabel: '200 → 290',
    reason: 'Provides headroom for checkout traffic bursts.',
    projectedImpact: '-312 throttles',
  },
  {
    id: 'adj-3',
    fnName: 'payments-authorize-v2',
    changeLabel: '400 → 300',
    reason: 'Peak usage stays below 37% of reserved limit.',
    projectedImpact: 'Frees 100 units',
  },
  {
    id: 'adj-4',
    fnName: 'auth-token-refresher',
    changeLabel: '300 → 190',
    reason: 'Consistently uses under 85 concurrent executions.',
    projectedImpact: 'Frees 110 units',
  },
];
