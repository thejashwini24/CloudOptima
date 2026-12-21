export type ColdStartTimeRange = '1h' | '24h' | '7d' | '30d';

export type ColdStartStatus = 'Optimal' | 'Elevated' | 'Critical';

export interface ColdStartSummaryCard {
  id: string;
  label: string;
  value: string;
  delta: string;
  deltaTone: 'positive' | 'negative' | 'neutral';
  sublabel: string;
}

export interface ColdStartsOverTimePoint {
  time: string;
  coldStarts: number;
  avgInitMs: number;
}

export interface ColdStartDistributionBucket {
  range: string;
  count: number;
}

export interface ColdStartByFunctionPoint {
  fn: string;
  count: number;
  avgInitMs: number;
}

export interface ColdStartDetailRow {
  id: string;
  name: string;
  runtime: string;
  region: string;
  coldStartCount: number;
  avgDurationMs: number;
  maxDurationMs: number;
  coldStartPct: number;
  lastDetected: string;
  status: ColdStartStatus;
}

export interface ColdStartInsightItem {
  id: string;
  title: string;
  detail: string;
  metric: string;
}

export interface ColdStartCauseItem {
  id: string;
  cause: string;
  detail: string;
  affectedCount: number;
}

export interface ColdStartSuggestionItem {
  id: string;
  action: string;
  target: string;
  expectedImpact: string;
}

export interface ColdStartRangeDataset {
  label: string;
  comparisonLabel: string;
  countScale: number;
  durationScale: number;
  summary: ColdStartSummaryCard[];
  overTime: ColdStartsOverTimePoint[];
  distribution: ColdStartDistributionBucket[];
  byFunction: ColdStartByFunctionPoint[];
}

export const COLD_START_TIME_RANGES: ReadonlyArray<{ id: ColdStartTimeRange; label: string }> = [
  { id: '1h', label: '1 Hour' },
  { id: '24h', label: '24 Hours' },
  { id: '7d', label: '7 Days' },
  { id: '30d', label: '30 Days' },
] as const;

export const COLD_START_DATA_BY_RANGE: Record<ColdStartTimeRange, ColdStartRangeDataset> = {
  '1h': {
    label: 'Last 1 hour',
    comparisonLabel: 'vs. prior hour',
    countScale: 0.055,
    durationScale: 0.96,
    summary: [
      {
        id: 'total-cold-starts',
        label: 'Total Cold Starts',
        value: '2,284',
        delta: '+6.4%',
        deltaTone: 'negative',
        sublabel: '38 avg per minute',
      },
      {
        id: 'cold-start-pct',
        label: 'Cold Start Percentage',
        value: '0.36%',
        delta: '+0.04%',
        deltaTone: 'negative',
        sublabel: 'Across 642.8K invocations',
      },
      {
        id: 'avg-cold-duration',
        label: 'Average Cold Start Duration',
        value: '654 ms',
        delta: '-4.2%',
        deltaTone: 'positive',
        sublabel: 'Median init at 518 ms',
      },
      {
        id: 'max-cold-duration',
        label: 'Maximum Cold Start Duration',
        value: '2,420 ms',
        delta: '-140 ms',
        deltaTone: 'positive',
        sublabel: 'invoice-pdf-generator',
      },
    ],
    overTime: [
      { time: '10:00', coldStarts: 148, avgInitMs: 612 },
      { time: '10:05', coldStarts: 162, avgInitMs: 628 },
      { time: '10:10', coldStarts: 184, avgInitMs: 642 },
      { time: '10:15', coldStarts: 218, avgInitMs: 678 },
      { time: '10:20', coldStarts: 196, avgInitMs: 654 },
      { time: '10:25', coldStarts: 234, avgInitMs: 692 },
      { time: '10:30', coldStarts: 256, avgInitMs: 714 },
      { time: '10:35', coldStarts: 212, avgInitMs: 668 },
      { time: '10:40', coldStarts: 182, avgInitMs: 640 },
      { time: '10:45', coldStarts: 168, avgInitMs: 624 },
      { time: '10:50', coldStarts: 158, avgInitMs: 618 },
      { time: '10:55', coldStarts: 166, avgInitMs: 626 },
    ],
    distribution: [
      { range: '< 250ms', count: 384 },
      { range: '250–500ms', count: 692 },
      { range: '500–1000ms', count: 728 },
      { range: '1000–1500ms', count: 294 },
      { range: '1500–2000ms', count: 128 },
      { range: '> 2000ms', count: 58 },
    ],
    byFunction: [
      { fn: 'invoice-pdf-gen', count: 446, avgInitMs: 1380 },
      { fn: 'fraud-risk-scorer', count: 412, avgInitMs: 1140 },
      { fn: 'order-events-proc', count: 368, avgInitMs: 684 },
      { fn: 'search-idx-update', count: 284, avgInitMs: 562 },
      { fn: 'media-thumb-resize', count: 214, avgInitMs: 742 },
      { fn: 'inventory-sync', count: 168, avgInitMs: 428 },
    ],
  },
  '24h': {
    label: 'Last 24 hours',
    comparisonLabel: 'vs. previous 24 hours',
    countScale: 1,
    durationScale: 1,
    summary: [
      {
        id: 'total-cold-starts',
        label: 'Total Cold Starts',
        value: '41,280',
        delta: '-8.4%',
        deltaTone: 'positive',
        sublabel: '1,720 avg per hour',
      },
      {
        id: 'cold-start-pct',
        label: 'Cold Start Percentage',
        value: '0.33%',
        delta: '-0.05%',
        deltaTone: 'positive',
        sublabel: 'Across 12.4M invocations',
      },
      {
        id: 'avg-cold-duration',
        label: 'Average Cold Start Duration',
        value: '682 ms',
        delta: '-6.8%',
        deltaTone: 'positive',
        sublabel: 'Median init at 544 ms',
      },
      {
        id: 'max-cold-duration',
        label: 'Maximum Cold Start Duration',
        value: '2,890 ms',
        delta: '+164 ms',
        deltaTone: 'negative',
        sublabel: 'invoice-pdf-generator',
      },
    ],
    overTime: [
      { time: '00:00', coldStarts: 1820, avgInitMs: 642 },
      { time: '02:00', coldStarts: 1490, avgInitMs: 618 },
      { time: '04:00', coldStarts: 1380, avgInitMs: 612 },
      { time: '06:00', coldStarts: 3240, avgInitMs: 698 },
      { time: '08:00', coldStarts: 5420, avgInitMs: 734 },
      { time: '10:00', coldStarts: 5180, avgInitMs: 722 },
      { time: '12:00', coldStarts: 4120, avgInitMs: 688 },
      { time: '14:00', coldStarts: 5260, avgInitMs: 728 },
      { time: '16:00', coldStarts: 4480, avgInitMs: 696 },
      { time: '18:00', coldStarts: 3640, avgInitMs: 668 },
      { time: '20:00', coldStarts: 2890, avgInitMs: 652 },
      { time: '22:00', coldStarts: 2360, avgInitMs: 638 },
    ],
    distribution: [
      { range: '< 250ms', count: 6940 },
      { range: '250–500ms', count: 12480 },
      { range: '500–1000ms', count: 13260 },
      { range: '1000–1500ms', count: 5120 },
      { range: '1500–2000ms', count: 2380 },
      { range: '> 2000ms', count: 1100 },
    ],
    byFunction: [
      { fn: 'invoice-pdf-gen', count: 8240, avgInitMs: 1420 },
      { fn: 'fraud-risk-scorer', count: 7610, avgInitMs: 1184 },
      { fn: 'order-events-proc', count: 6840, avgInitMs: 712 },
      { fn: 'search-idx-update', count: 5190, avgInitMs: 586 },
      { fn: 'media-thumb-resize', count: 3820, avgInitMs: 774 },
      { fn: 'inventory-sync', count: 3180, avgInitMs: 446 },
    ],
  },
  '7d': {
    label: 'Last 7 days',
    comparisonLabel: 'vs. previous 7 days',
    countScale: 6.5,
    durationScale: 1.03,
    summary: [
      {
        id: 'total-cold-starts',
        label: 'Total Cold Starts',
        value: '268.4K',
        delta: '-11.2%',
        deltaTone: 'positive',
        sublabel: '38.3K avg per day',
      },
      {
        id: 'cold-start-pct',
        label: 'Cold Start Percentage',
        value: '0.32%',
        delta: '-0.06%',
        deltaTone: 'positive',
        sublabel: 'Across 84.9M invocations',
      },
      {
        id: 'avg-cold-duration',
        label: 'Average Cold Start Duration',
        value: '698 ms',
        delta: '-9.4%',
        deltaTone: 'positive',
        sublabel: 'Median init at 558 ms',
      },
      {
        id: 'max-cold-duration',
        label: 'Maximum Cold Start Duration',
        value: '3,240 ms',
        delta: '-280 ms',
        deltaTone: 'positive',
        sublabel: 'invoice-pdf-generator',
      },
    ],
    overTime: [
      { time: 'Mon', coldStarts: 38400, avgInitMs: 694 },
      { time: 'Tue', coldStarts: 41200, avgInitMs: 708 },
      { time: 'Wed', coldStarts: 44800, avgInitMs: 724 },
      { time: 'Thu', coldStarts: 42100, avgInitMs: 704 },
      { time: 'Fri', coldStarts: 46900, avgInitMs: 736 },
      { time: 'Sat', coldStarts: 28200, avgInitMs: 642 },
      { time: 'Sun', coldStarts: 26800, avgInitMs: 634 },
    ],
    distribution: [
      { range: '< 250ms', count: 44800 },
      { range: '250–500ms', count: 80400 },
      { range: '500–1000ms', count: 86200 },
      { range: '1000–1500ms', count: 34200 },
      { range: '1500–2000ms', count: 15400 },
      { range: '> 2000ms', count: 7400 },
    ],
    byFunction: [
      { fn: 'invoice-pdf-gen', count: 53400, avgInitMs: 1460 },
      { fn: 'fraud-risk-scorer', count: 49200, avgInitMs: 1218 },
      { fn: 'order-events-proc', count: 44100, avgInitMs: 734 },
      { fn: 'search-idx-update', count: 33600, avgInitMs: 604 },
      { fn: 'media-thumb-resize', count: 24800, avgInitMs: 796 },
      { fn: 'inventory-sync', count: 20400, avgInitMs: 462 },
    ],
  },
  '30d': {
    label: 'Last 30 days',
    comparisonLabel: 'vs. previous 30 days',
    countScale: 27.6,
    durationScale: 1.07,
    summary: [
      {
        id: 'total-cold-starts',
        label: 'Total Cold Starts',
        value: '1.14M',
        delta: '-14.6%',
        deltaTone: 'positive',
        sublabel: '38.0K avg per day',
      },
      {
        id: 'cold-start-pct',
        label: 'Cold Start Percentage',
        value: '0.32%',
        delta: '-0.08%',
        deltaTone: 'positive',
        sublabel: 'Across 352.6M invocations',
      },
      {
        id: 'avg-cold-duration',
        label: 'Average Cold Start Duration',
        value: '724 ms',
        delta: '-12.1%',
        deltaTone: 'positive',
        sublabel: 'Median init at 582 ms',
      },
      {
        id: 'max-cold-duration',
        label: 'Maximum Cold Start Duration',
        value: '3,680 ms',
        delta: '-540 ms',
        deltaTone: 'positive',
        sublabel: 'invoice-pdf-generator',
      },
    ],
    overTime: [
      { time: 'Wk 1', coldStarts: 312000, avgInitMs: 758 },
      { time: 'Wk 2', coldStarts: 294000, avgInitMs: 734 },
      { time: 'Wk 3', coldStarts: 278000, avgInitMs: 712 },
      { time: 'Wk 4', coldStarts: 256000, avgInitMs: 688 },
    ],
    distribution: [
      { range: '< 250ms', count: 186000 },
      { range: '250–500ms', count: 338000 },
      { range: '500–1000ms', count: 368000 },
      { range: '1000–1500ms', count: 148000 },
      { range: '1500–2000ms', count: 68000 },
      { range: '> 2000ms', count: 32000 },
    ],
    byFunction: [
      { fn: 'invoice-pdf-gen', count: 224800, avgInitMs: 1510 },
      { fn: 'fraud-risk-scorer', count: 208400, avgInitMs: 1264 },
      { fn: 'order-events-proc', count: 186200, avgInitMs: 762 },
      { fn: 'search-idx-update', count: 142100, avgInitMs: 628 },
      { fn: 'media-thumb-resize', count: 104600, avgInitMs: 826 },
      { fn: 'inventory-sync', count: 86400, avgInitMs: 484 },
    ],
  },
};

export const BASE_COLD_START_ROWS: ColdStartDetailRow[] = [
  {
    id: 'cs-1',
    name: 'invoice-pdf-generator',
    runtime: 'Java 21',
    region: 'us-east-1',
    coldStartCount: 8240,
    avgDurationMs: 1420,
    maxDurationMs: 2890,
    coldStartPct: 1.82,
    lastDetected: '2m ago',
    status: 'Critical',
  },
  {
    id: 'cs-2',
    name: 'fraud-risk-scorer',
    runtime: 'Python 3.12',
    region: 'us-east-1',
    coldStartCount: 7610,
    avgDurationMs: 1184,
    maxDurationMs: 2540,
    coldStartPct: 1.15,
    lastDetected: '4m ago',
    status: 'Critical',
  },
  {
    id: 'cs-3',
    name: 'order-events-processor',
    runtime: 'Python 3.12',
    region: 'us-east-1',
    coldStartCount: 6840,
    avgDurationMs: 712,
    maxDurationMs: 1640,
    coldStartPct: 0.38,
    lastDetected: '6m ago',
    status: 'Elevated',
  },
  {
    id: 'cs-4',
    name: 'search-index-updater',
    runtime: 'Node.js 20.x',
    region: 'eu-west-1',
    coldStartCount: 5190,
    avgDurationMs: 586,
    maxDurationMs: 1380,
    coldStartPct: 0.74,
    lastDetected: '9m ago',
    status: 'Elevated',
  },
  {
    id: 'cs-5',
    name: 'media-thumbnail-resizer',
    runtime: 'Node.js 20.x',
    region: 'eu-west-1',
    coldStartCount: 3820,
    avgDurationMs: 774,
    maxDurationMs: 1790,
    coldStartPct: 0.63,
    lastDetected: '14m ago',
    status: 'Elevated',
  },
  {
    id: 'cs-6',
    name: 'inventory-sync-worker',
    runtime: 'Python 3.12',
    region: 'us-west-2',
    coldStartCount: 3180,
    avgDurationMs: 446,
    maxDurationMs: 920,
    coldStartPct: 0.27,
    lastDetected: '22m ago',
    status: 'Optimal',
  },
  {
    id: 'cs-7',
    name: 'payments-authorize-v2',
    runtime: 'Node.js 20.x',
    region: 'us-east-1',
    coldStartCount: 2840,
    avgDurationMs: 318,
    maxDurationMs: 680,
    coldStartPct: 0.14,
    lastDetected: '31m ago',
    status: 'Optimal',
  },
  {
    id: 'cs-8',
    name: 'auth-token-refresher',
    runtime: 'Node.js 20.x',
    region: 'eu-west-1',
    coldStartCount: 1620,
    avgDurationMs: 242,
    maxDurationMs: 510,
    coldStartPct: 0.09,
    lastDetected: '44m ago',
    status: 'Optimal',
  },
  {
    id: 'cs-9',
    name: 'webhook-dispatcher',
    runtime: 'Go 1.x',
    region: 'us-east-1',
    coldStartCount: 980,
    avgDurationMs: 164,
    maxDurationMs: 340,
    coldStartPct: 0.06,
    lastDetected: '1h ago',
    status: 'Optimal',
  },
  {
    id: 'cs-10',
    name: 'analytics-stream-ingest',
    runtime: 'Rust (AL2023)',
    region: 'us-west-2',
    coldStartCount: 740,
    avgDurationMs: 112,
    maxDurationMs: 245,
    coldStartPct: 0.05,
    lastDetected: '1h ago',
    status: 'Optimal',
  },
];

export const COLD_START_RUNTIMES = [
  'All Runtimes',
  'Java 21',
  'Python 3.12',
  'Node.js 20.x',
  'Go 1.x',
  'Rust (AL2023)',
] as const;

export const COLD_START_INSIGHTS: ColdStartInsightItem[] = [
  {
    id: 'ins-1',
    title: 'Morning traffic ramp triggers 34% of daily cold starts',
    detail: 'Scale-out events between 06:00 and 10:00 account for over a third of initialization overhead.',
    metric: '06:00–10:00 peak',
  },
  {
    id: 'ins-2',
    title: 'Java 21 and Python ML workloads dominate tail latency',
    detail: 'Two functions generate 58% of all cold starts lasting longer than 1,000 ms.',
    metric: '58% of >1s inits',
  },
  {
    id: 'ins-3',
    title: 'Compiled runtimes remain consistently fast',
    detail: 'Go and Rust functions initialize 8.6× faster on average than JVM-based workloads.',
    metric: '138 ms avg init',
  },
];

export const COLD_START_CAUSES: ColdStartCauseItem[] = [
  {
    id: 'c-1',
    cause: 'Oversized deployment packages',
    detail: 'Bundled ML weights (112 MB) and JVM libraries (86.5 MB) lengthen download and unzip phases.',
    affectedCount: 3,
  },
  {
    id: 'c-2',
    cause: 'Heavy runtime bootstrap work',
    detail: 'Synchronous SDK client setup and certificate loading run during every new container init.',
    affectedCount: 4,
  },
  {
    id: 'c-3',
    cause: 'Sharp traffic bursts on idle pools',
    detail: 'Rapid concurrency jumps force AWS Lambda to spin up fresh execution environments simultaneously.',
    affectedCount: 5,
  },
  {
    id: 'c-4',
    cause: 'VPC subnet attachment overhead',
    detail: 'Private VPC access adds network setup latency for database-backed worker functions.',
    affectedCount: 4,
  },
];

export const COLD_START_SUGGESTIONS: ColdStartSuggestionItem[] = [
  {
    id: 's-1',
    action: 'Enable Lambda SnapStart',
    target: 'invoice-pdf-generator (Java 21)',
    expectedImpact: 'Up to 72% faster init',
  },
  {
    id: 's-2',
    action: 'Configure Provisioned Concurrency (15 warm units)',
    target: 'fraud-risk-scorer & order-events-processor',
    expectedImpact: 'Removes ~64% of bursts',
  },
  {
    id: 's-3',
    action: 'Trim dependencies & move static models to EFS/Layers',
    target: 'fraud-risk-scorer & media-thumbnail-resizer',
    expectedImpact: '-380 ms avg init',
  },
  {
    id: 's-4',
    action: 'Lazy-load SDK clients outside hot paths',
    target: 'search-index-updater (Node.js 20.x)',
    expectedImpact: '-145 ms avg init',
  },
];
