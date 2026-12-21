export type RecommendationPriority = 'High' | 'Medium' | 'Low';

export type RecommendationCategory =
  | 'Concurrency Optimization'
  | 'Memory Optimization'
  | 'Cold Start Reduction'
  | 'Performance Improvement'
  | 'Cost Optimization';

export interface RecommendationItem {
  id: string;
  title: string;
  category: RecommendationCategory;
  priority: RecommendationPriority;
  affectedFunction: string;
  runtime: string;
  region: string;
  detectedProblem: string;
  currentConfig: string;
  recommendedConfig: string;
  expectedPerformanceImprovement: string;
  estimatedMonthlySavingsUsd: number;
  analysisRationale: string;
  evidenceSummary: string;
  implementationNote: string;
}

export interface HistoryItem {
  id: string;
  title: string;
  affectedFunction: string;
  category: RecommendationCategory;
  priority: RecommendationPriority;
  action: 'Reviewed' | 'Dismissed';
  reviewedAt: string;
  estimatedMonthlySavingsUsd: number;
  outcomeNote: string;
  originalItem?: RecommendationItem;
}

export const RECOMMENDATION_CATEGORIES: readonly RecommendationCategory[] = [
  'Concurrency Optimization',
  'Memory Optimization',
  'Cold Start Reduction',
  'Performance Improvement',
  'Cost Optimization',
] as const;

export const INITIAL_RECOMMENDATIONS: RecommendationItem[] = [
  {
    id: 'rec-1',
    title: 'Increase reserved concurrency cap',
    category: 'Concurrency Optimization',
    priority: 'High',
    affectedFunction: 'order-events-processor',
    runtime: 'Python 3.12',
    region: 'us-east-1',
    detectedProblem:
      'Reserved limit (250) saturated during peak traffic, triggering 784 throttled requests in 24 hours.',
    currentConfig: 'Reserved concurrency: 250 units',
    recommendedConfig: 'Reserved concurrency: 360 units',
    expectedPerformanceImprovement: '~93% fewer throttles (est.)',
    estimatedMonthlySavingsUsd: 164,
    analysisRationale:
      'Queue-backed SQS bursts repeatedly hit 99.2% of the configured limit between 10:00 and 14:30 UTC. Expanding the reserved ceiling removes retry cascades and duplicate execution charges while flattening consumer lag.',
    evidenceSummary: 'Peak concurrency reached 248 / 250 with 1.48% invocation error rate.',
    implementationNote: 'Update ReservedConcurrentExecutions after confirming downstream RDS max connections.',
  },
  {
    id: 'rec-2',
    title: 'Enable Lambda SnapStart on Java 21',
    category: 'Cold Start Reduction',
    priority: 'High',
    affectedFunction: 'invoice-pdf-generator',
    runtime: 'Java 21',
    region: 'us-east-1',
    detectedProblem:
      '86.5 MB JVM deployment package causes 1,420 ms average cold start initialization delays.',
    currentConfig: 'SnapStart: Disabled · Java 21',
    recommendedConfig: 'SnapStart: Enabled (PublishedVersions)',
    expectedPerformanceImprovement: 'Up to 72% faster init (est.)',
    estimatedMonthlySavingsUsd: 128,
    analysisRationale:
      'Cold start events account for 1.82% of invocations on this billing service, with p99 initialization reaching 2,890 ms. SnapStart snapshots the initialized JVM microVM state so new execution environments resume in sub-second time.',
    evidenceSummary: '8,240 cold starts in 24h; 58% of all >1s initializations stem from two services.',
    implementationNote: 'Verify uniqueness of PRNG seeds and refresh cached network handles using CRaC hooks.',
  },
  {
    id: 'rec-3',
    title: 'Rightsize oversized memory allocation',
    category: 'Memory Optimization',
    priority: 'High',
    affectedFunction: 'search-index-updater',
    runtime: 'Node.js 20.x',
    region: 'eu-west-1',
    detectedProblem:
      'Allocated 2,048 MB tier only reaches 34% peak utilization (696 MB), inflating GB-second spend.',
    currentConfig: 'Memory: 2,048 MB',
    recommendedConfig: 'Memory: 1,024 MB',
    expectedPerformanceImprovement: '+18 ms p50 trade-off (est.)',
    estimatedMonthlySavingsUsd: 218,
    analysisRationale:
      'Power-tuning simulation shows flat execution latency above 1,024 MB because index transformation is primarily network-bound waiting on OpenSearch bulk ingestion. Cutting allocated memory in half eliminates idle RAM billing.',
    evidenceSummary: 'Average memory used: 468 MB · Peak memory used: 696 MB (34%).',
    implementationNote: 'Roll out via alias traffic shifting (10% canary for 24h) while monitoring p95 duration.',
  },
  {
    id: 'rec-4',
    title: 'Increase memory to clear CPU bottleneck',
    category: 'Performance Improvement',
    priority: 'High',
    affectedFunction: 'fraud-risk-scorer',
    runtime: 'Python 3.12',
    region: 'us-east-1',
    detectedProblem:
      'Peak memory hits 92% (1,890 / 2,048 MB) while CPU-bound scoring spikes past 2,780 ms.',
    currentConfig: 'Memory: 2,048 MB · Timeout: 10s',
    recommendedConfig: 'Memory: 3,008 MB · Timeout: 8s',
    expectedPerformanceImprovement: '~36% faster execution (est.)',
    estimatedMonthlySavingsUsd: 43,
    analysisRationale:
      'AWS Lambda scales vCPU linearly with allocated memory. Raising the tier to 3,008 MB unlocks additional compute cores for model inference, reducing runtime enough to slightly lower estimated GB-second cost while eliminating memory pressure.',
    evidenceSummary: 'Error rate at 1.24% with frequent garbage collection pauses during peak checkout.',
    implementationNote: 'Externalize static model weights to EFS/Layers alongside memory upgrade for faster inits.',
  },
  {
    id: 'rec-5',
    title: 'Schedule overnight Provisioned Concurrency',
    category: 'Cost Optimization',
    priority: 'Medium',
    affectedFunction: 'payments-authorize-v2',
    runtime: 'Node.js 20.x',
    region: 'us-east-1',
    detectedProblem:
      '60 warm Provisioned Concurrency units stay idle overnight between 23:00 and 06:00 UTC.',
    currentConfig: 'Static warm pool: 100 units (24×7)',
    recommendedConfig: 'Scheduled: 100 peak / 40 off-peak',
    expectedPerformanceImprovement: 'Unchanged checkout latency (est.)',
    estimatedMonthlySavingsUsd: 348,
    analysisRationale:
      'Invocation volume drops 58% overnight while reserved warm units continue billing continuously. Application Auto Scaling schedules keep peak capacity warm during daytime traffic and trim idle hours safely.',
    evidenceSummary: 'Overnight utilization averages 26% of provisioned pool across 30 days.',
    implementationNote: 'Trigger scale-up 15 minutes before 06:00 UTC morning traffic ramp.',
  },
  {
    id: 'rec-6',
    title: 'Reclaim excess reserved concurrency',
    category: 'Concurrency Optimization',
    priority: 'Medium',
    affectedFunction: 'auth-token-refresher',
    runtime: 'Node.js 20.x',
    region: 'eu-west-1',
    detectedProblem:
      'Reserved cap (300) exceeds peak observed usage (82) by more than 3.6×, locking regional quota.',
    currentConfig: 'Reserved concurrency: 300 units',
    recommendedConfig: 'Reserved concurrency: 190 units',
    expectedPerformanceImprovement: 'Frees 110 account units (est.)',
    estimatedMonthlySavingsUsd: 0,
    analysisRationale:
      'Over-reserving concurrency on steady token handlers leaves less unreserved burst pool for critical ingestion workloads. Lowering the cap preserves 2.3× headroom above peak traffic.',
    evidenceSummary: '30-day peak concurrency: 82 units (27.3% of reserved limit).',
    implementationNote: 'No downtime or code change required; safe configuration adjustment.',
  },
  {
    id: 'rec-7',
    title: 'Trim memory tier on high-volume auth handler',
    category: 'Memory Optimization',
    priority: 'Medium',
    affectedFunction: 'auth-token-refresher',
    runtime: 'Node.js 20.x',
    region: 'eu-west-1',
    detectedProblem:
      'Runs 57.6M monthly invocations at 512 MB despite peak memory usage staying at 214 MB.',
    currentConfig: 'Memory: 512 MB',
    recommendedConfig: 'Memory: 256 MB',
    expectedPerformanceImprovement: '+6 ms avg duration (est.)',
    estimatedMonthlySavingsUsd: 192,
    analysisRationale:
      'High invocation count magnifies even small per-invocation memory reductions. JWT signing and cache lookups fit comfortably within 256 MB without affecting availability.',
    evidenceSummary: 'Average memory used: 146 MB · Peak: 214 MB (42% of 512 MB).',
    implementationNote: 'Validate CPU-bound cryptographic signing latency in staging before rollout.',
  },
  {
    id: 'rec-8',
    title: 'Migrate handler to Arm64 (Graviton2)',
    category: 'Cost Optimization',
    priority: 'Medium',
    affectedFunction: 'inventory-sync-worker',
    runtime: 'Python 3.12',
    region: 'us-west-2',
    detectedProblem:
      'Currently runs on x86_64 architecture despite using pure-Python, architecture-agnostic dependencies.',
    currentConfig: 'Architecture: x86_64 · 1,024 MB',
    recommendedConfig: 'Architecture: arm64 · 768 MB',
    expectedPerformanceImprovement: '~12% better price-perf (est.)',
    estimatedMonthlySavingsUsd: 216,
    analysisRationale:
      'AWS Graviton2 (arm64) Lambda pricing offers up to 20% lower GB-second cost with stronger single-threaded throughput on modern Python 3.12 runtimes.',
    evidenceSummary: 'No native x86 C-extensions detected in deployment bundle.',
    implementationNote: 'Rebuild layer artifacts targeting linux/arm64 during CI deployment.',
  },
  {
    id: 'rec-9',
    title: 'Lazy-load SDK clients outside hot path',
    category: 'Cold Start Reduction',
    priority: 'Low',
    affectedFunction: 'media-thumbnail-resizer',
    runtime: 'Node.js 20.x',
    region: 'eu-west-1',
    detectedProblem:
      'Eagerly imports full AWS SDK v2 and image codecs before checking S3 object metadata.',
    currentConfig: 'Eager module initialization',
    recommendedConfig: 'Modular AWS SDK v3 + lazy import',
    expectedPerformanceImprovement: '-145 ms avg init (est.)',
    estimatedMonthlySavingsUsd: 46,
    analysisRationale:
      'Switching to tree-shaken AWS SDK v3 clients reduces deployment size and eliminates unused service initialization during cold starts.',
    evidenceSummary: '51.6 MB package · 774 ms average cold start duration.',
    implementationNote: 'Replace global aws-sdk import with @aws-sdk/client-s3.',
  },
  {
    id: 'rec-10',
    title: 'Sample verbose INFO logs in production',
    category: 'Cost Optimization',
    priority: 'Low',
    affectedFunction: 'webhook-dispatcher',
    runtime: 'Go 1.x',
    region: 'us-east-1',
    detectedProblem:
      'Full HTTP payloads logged on 100% of successful webhook deliveries inflate CloudWatch costs.',
    currentConfig: 'Log level: INFO (100% sampled)',
    recommendedConfig: 'Log level: WARN · 5% INFO sample',
    expectedPerformanceImprovement: '-14% logging overhead (est.)',
    estimatedMonthlySavingsUsd: 63,
    analysisRationale:
      'Writing large JSON strings synchronously adds minor execution overhead and generates unnecessary CloudWatch ingestion charges for healthy 2xx deliveries.',
    evidenceSummary: '49.5M monthly invocations writing ~4.2 KB avg log payload.',
    implementationNote: 'Preserve full payload logging on all 4xx/5xx error paths for debugging.',
  },
];

export const INITIAL_HISTORY: HistoryItem[] = [
  {
    id: 'hist-1',
    title: 'Reduce deployment bundle via Lambda Layers',
    affectedFunction: 'analytics-stream-ingest',
    category: 'Cold Start Reduction',
    priority: 'Medium',
    action: 'Reviewed',
    reviewedAt: '2 days ago',
    estimatedMonthlySavingsUsd: 72,
    outcomeNote: 'Migrated to Rust (AL2023) custom runtime; init time dropped to 112 ms.',
  },
  {
    id: 'hist-2',
    title: 'Rightsize memory from 1,024 MB to 512 MB',
    affectedFunction: 'email-notification-sender',
    category: 'Memory Optimization',
    priority: 'Low',
    action: 'Reviewed',
    reviewedAt: '5 days ago',
    estimatedMonthlySavingsUsd: 94,
    outcomeNote: 'Validated peak memory stays below 160 MB with stable 74 ms avg duration.',
  },
  {
    id: 'hist-3',
    title: 'Add Amazon RDS Proxy connection pooling',
    affectedFunction: 'inventory-sync-worker',
    category: 'Performance Improvement',
    priority: 'High',
    action: 'Reviewed',
    reviewedAt: '1 week ago',
    estimatedMonthlySavingsUsd: 110,
    outcomeNote: 'Queued for next infrastructure maintenance window.',
  },
  {
    id: 'hist-4',
    title: 'Convert batch archiver to Step Functions Express',
    affectedFunction: 'audit-log-archiver',
    category: 'Cost Optimization',
    priority: 'Low',
    action: 'Dismissed',
    reviewedAt: '2 weeks ago',
    estimatedMonthlySavingsUsd: 24,
    outcomeNote: 'Dismissed — compliance retention requires current direct S3 Glacier flow.',
  },
];

export const BEFORE_AFTER_COMPARISON = [
  {
    id: 'exec-duration',
    metric: 'Execution Duration',
    before: '184 ms avg',
    after: '142 ms avg',
    changeLabel: '-22.8% faster (est.)',
    beforePct: 100,
    afterPct: 77,
    accentClass: 'bg-sky-400',
  },
  {
    id: 'concurrency',
    metric: 'Peak Concurrency Pressure',
    before: '912 / 1,000 (91%)',
    after: '688 / 1,050 (66%)',
    changeLabel: '~93% fewer throttles (est.)',
    beforePct: 91,
    afterPct: 66,
    accentClass: 'bg-blue-500',
  },
  {
    id: 'memory-util',
    metric: 'Memory Utilization Efficiency',
    before: '58.2% utilized',
    after: '74.6% utilized',
    changeLabel: '+16.4 pts efficiency (est.)',
    beforePct: 58,
    afterPct: 75,
    accentClass: 'bg-indigo-400',
  },
  {
    id: 'aws-cost',
    metric: 'Estimated AWS Cost',
    before: '$8,164 / mo',
    after: '$6,746 / mo',
    changeLabel: '-$1,418 / mo (-17.4% est.)',
    beforePct: 100,
    afterPct: 83,
    accentClass: 'bg-emerald-400',
  },
] as const;
