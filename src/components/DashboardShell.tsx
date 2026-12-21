import { useState, useMemo, useRef, useEffect } from 'react';
import {
  LayoutDashboard,
  Activity,
  BarChart3,
  Snowflake,
  Layers,
  Cpu,
  DollarSign,
  Lightbulb,
  Search,
  Bell,
  Menu,
  X,
  LogOut,
  ChevronDown,
  ArrowUpDown,
  CheckCircle2,
  AlertTriangle,
  OctagonAlert,
  TrendingDown,
  TrendingUp,
  Minus,
} from 'lucide-react';
import { CloudOptimaLogo } from './CloudOptimaLogo';
import {
  RequestTrafficChart,
  ExecutionDurationChart,
  MemoryUtilizationChart,
  ErrorRateChart,
} from './DashboardCharts';
import { WorkloadMonitoringPage } from './WorkloadMonitoringPage';
import { PerformanceAnalyticsPage } from './PerformanceAnalyticsPage';
import { ColdStartAnalysisPage } from './ColdStartAnalysisPage';
import { ConcurrencyOptimizationPage } from './ConcurrencyOptimizationPage';
import { MemoryOptimizationPage } from './MemoryOptimizationPage';
import { CostAnalysisPage } from './CostAnalysisPage';
import { RecommendationsPage } from './RecommendationsPage';
import {
  NAV_ITEMS,
  DASHBOARD_DATA,
  BASE_WORKLOAD_ACTIVITY,
  INITIAL_NOTIFICATIONS,
  type NavSectionId,
  type TimeRange,
  type WorkloadStatus,
  type DashboardNotification,
} from '../data/dashboardData';

interface DashboardShellProps {
  userEmail: string;
  onSignOut: () => void;
}

const NAV_ICON_MAP = {
  dashboard: LayoutDashboard,
  'workload-monitoring': Activity,
  'performance-analytics': BarChart3,
  'cold-start-analysis': Snowflake,
  'concurrency-optimization': Layers,
  'memory-optimization': Cpu,
  'cost-analysis': DollarSign,
  recommendations: Lightbulb,
} as const;

type SortField = 'invocations' | 'avgDurationMs' | 'coldStartPct' | 'estimatedCostUsd';
type SortDir = 'asc' | 'desc';

const TIME_RANGES: readonly TimeRange[] = ['24H', '7D', '30D'];
const STATUS_FILTERS: readonly ('All' | WorkloadStatus)[] = [
  'All',
  'Optimal',
  'Attention',
  'Throttled',
];

function formatNumberCompact(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return value.toLocaleString();
}

function getUserInitials(email: string): string {
  const local = email.split('@')[0] || 'CO';
  const parts = local.split(/[._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return local.slice(0, 2).toUpperCase();
}

function getDisplayName(email: string): string {
  const local = email.split('@')[0] || 'Cloud Engineer';
  const formatted = local
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
  return formatted || 'Cloud Engineer';
}

export function DashboardShell({ userEmail, onSignOut }: DashboardShellProps) {
  const [activeSection, setActiveSection] = useState<NavSectionId>('dashboard');
  const [timeRange, setTimeRange] = useState<TimeRange>('24H');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | WorkloadStatus>('All');
  const [sortField, setSortField] = useState<SortField>('invocations');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] =
    useState<DashboardNotification[]>(INITIAL_NOTIFICATIONS);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const activeNavConfig = useMemo(
    () => NAV_ITEMS.find((item) => item.id === activeSection) ?? NAV_ITEMS[0],
    [activeSection]
  );

  const dataset = DASHBOARD_DATA[timeRange];

  const userInitials = useMemo(() => getUserInitials(userEmail), [userEmail]);
  const userName = useMemo(() => getDisplayName(userEmail), [userEmail]);

  useEffect(() => {
    document.title = `${activeNavConfig.label} · CloudOptima`;
  }, [activeNavConfig.label]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setNotificationsOpen(false);
        setProfileOpen(false);
        setMobileNavOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const filteredActivity = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const scaled = BASE_WORKLOAD_ACTIVITY.map((row) => ({
      ...row,
      invocations: Math.round(row.invocations * dataset.activityScale),
      estimatedCostUsd: Number((row.estimatedCostUsd * dataset.activityScale).toFixed(2)),
    }));

    return scaled
      .filter((row) => {
        if (statusFilter !== 'All' && row.status !== statusFilter) return false;
        if (!query) return true;
        return (
          row.name.toLowerCase().includes(query) ||
          row.runtime.toLowerCase().includes(query) ||
          row.region.toLowerCase().includes(query) ||
          row.status.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        const diff = a[sortField] - b[sortField];
        return sortDir === 'asc' ? diff : -diff;
      });
  }, [searchQuery, statusFilter, sortField, sortDir, dataset.activityScale]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const handleNavClick = (id: NavSectionId) => {
    setActiveSection(id);
    setMobileNavOpen(false);
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-[#060C18] border-r border-slate-800/80">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800/70 shrink-0">
        <CloudOptimaLogo size="sm" />
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden h-9 w-9 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800/70 transition-colors cursor-pointer"
        >
          <X aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = NAV_ICON_MAP[item.id];
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13.5px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 ${
                isActive
                  ? 'bg-blue-600/15 text-blue-300 border border-blue-500/25'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/55 border border-transparent'
              }`}
            >
              <Icon
                aria-hidden="true"
                className={`h-[17px] w-[17px] shrink-0 ${
                  isActive ? 'text-blue-400' : 'text-slate-500'
                }`}
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="px-4 py-4 border-t border-slate-800/70 shrink-0">
        <p className="text-[12px] font-medium text-slate-300">AWS Connection</p>
        <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500">
          Preview dataset active · AWS services not connected yet
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-[#070D1B] text-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[260px] shrink-0 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-[2px]"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[272px] max-w-[82vw] h-full shadow-2xl shadow-black/60">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 lg:px-8 bg-[#070D1B]/90 backdrop-blur-md border-b border-slate-800/80 flex items-center justify-between gap-4">
          {/* Left: Mobile Menu + Page Title */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden h-9 w-9 inline-flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/70 transition-colors cursor-pointer shrink-0"
            >
              <Menu aria-hidden="true" className="h-5 w-5" />
            </button>
            <h1 className="font-display text-[17px] sm:text-[18px] font-semibold tracking-[-0.02em] text-slate-50 truncate whitespace-nowrap">
              {activeNavConfig.label}
            </h1>
          </div>

          {/* Right: Search, Notifications, User Profile */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Search Input */}
            <div className="relative hidden md:block w-[220px] xl:w-[270px]">
              <Search
                aria-hidden="true"
                className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search functions or regions…"
                aria-label="Search Lambda functions or regions"
                className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#0B1426] border border-slate-800 text-[13px] text-slate-100 placeholder:text-slate-500 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 focus-visible:border-blue-500"
              />
            </div>

            {/* Notifications Menu */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen((prev) => !prev);
                  setProfileOpen(false);
                }}
                aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
                aria-expanded={notificationsOpen}
                className="relative h-9 w-9 inline-flex items-center justify-center rounded-lg text-slate-300 hover:text-slate-50 hover:bg-slate-800/70 border border-transparent hover:border-slate-700/80 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60"
              >
                <Bell aria-hidden="true" className="h-[18px] w-[18px]" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-blue-600 text-[10px] font-semibold font-mono tabular-nums text-white flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div
                  role="region"
                  aria-label="Notifications"
                  className="absolute right-0 mt-2 w-[320px] sm:w-[350px] max-w-[calc(100vw-2rem)] rounded-xl bg-[#0B1426] border border-slate-700/80 shadow-2xl shadow-black/60 overflow-hidden"
                >
                  <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-2">
                    <span className="text-[13px] font-semibold text-slate-100">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="text-[12px] font-medium text-blue-400 hover:text-blue-300 cursor-pointer whitespace-nowrap"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="divide-y divide-slate-800/80 max-h-[340px] overflow-y-auto">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => markNotificationRead(n.id)}
                        className={`w-full text-left px-4 py-3 hover:bg-slate-800/50 transition-colors cursor-pointer ${
                          n.read ? 'opacity-65' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[13px] font-medium text-slate-100 leading-snug">
                            {n.title}
                          </span>
                          <span className="text-[11px] font-mono tabular-nums text-slate-500 shrink-0">
                            {n.timeAgo}
                          </span>
                        </div>
                        <p className="mt-1 text-[12px] text-slate-400 leading-relaxed">{n.detail}</p>
                        {!n.read && (
                          <span className="mt-1.5 inline-block text-[11px] text-blue-400 font-medium">
                            Unread
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Menu */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((prev) => !prev);
                  setNotificationsOpen(false);
                }}
                aria-expanded={profileOpen}
                className="h-9 pl-1.5 pr-2.5 inline-flex items-center gap-2 rounded-lg hover:bg-slate-800/70 border border-transparent hover:border-slate-700/80 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60"
              >
                <span className="h-7 w-7 rounded-md bg-blue-600/20 border border-blue-500/35 text-blue-300 text-[11.5px] font-semibold font-display flex items-center justify-center shrink-0">
                  {userInitials}
                </span>
                <span className="hidden sm:block text-[13px] font-medium text-slate-200 max-w-[130px] truncate">
                  {userName}
                </span>
                <ChevronDown aria-hidden="true" className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-[236px] rounded-xl bg-[#0B1426] border border-slate-700/80 shadow-2xl shadow-black/60 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-800">
                    <p className="text-[13px] font-semibold text-slate-100 truncate">{userName}</p>
                    <p className="mt-0.5 text-[12px] text-slate-400 truncate">{userEmail}</p>
                    <p className="mt-1.5 text-[11px] text-slate-500">Cloud Architect · Read-Only</p>
                  </div>
                  <div className="p-1.5">
                    <button
                      type="button"
                      onClick={onSignOut}
                      className="w-full px-3 py-2 rounded-lg text-[13px] font-medium text-rose-300 hover:bg-rose-500/10 inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <LogOut aria-hidden="true" className="h-4 w-4" />
                      <span>Sign out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Scrollable Viewport */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-7 max-w-[1440px] w-full mx-auto">
          {activeSection === 'dashboard' ? (
            <div className="space-y-6">
              {/* Overview Toolbar */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className="text-[13.5px] text-slate-400">
                    Serverless performance and AWS spend overview · us-east-1, us-west-2, eu-west-1
                  </p>
                </div>

                {/* Mobile Search */}
                <div className="relative md:hidden w-full">
                  <Search
                    aria-hidden="true"
                    className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search functions or regions…"
                    aria-label="Search Lambda functions or regions"
                    className="w-full h-10 pl-9 pr-3 rounded-lg bg-[#0B1426] border border-slate-800 text-[13.5px] text-slate-100 placeholder:text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60"
                  />
                </div>

                {/* Interactive Time Range Control */}
                <div
                  role="group"
                  aria-label="Select dashboard time range"
                  className="inline-flex items-center self-start sm:self-auto p-1 rounded-lg bg-[#0B1426] border border-slate-800 shrink-0"
                >
                  {TIME_RANGES.map((range) => {
                    const active = timeRange === range;
                    return (
                      <button
                        key={range}
                        type="button"
                        onClick={() => setTimeRange(range)}
                        aria-pressed={active}
                        className={`px-3.5 py-1.5 rounded-md text-[12.5px] font-mono tabular-nums font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 ${
                          active
                            ? 'bg-blue-600 text-white shadow-sm'
                            : 'text-slate-400 hover:text-slate-100'
                        }`}
                      >
                        {range}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 6 Metric KPI Cards */}
              <section
                aria-label="Key metrics"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5"
              >
                {dataset.metrics.map((metric) => {
                  const DeltaIcon =
                    metric.deltaTone === 'positive'
                      ? TrendingDown
                      : metric.deltaTone === 'negative'
                        ? TrendingUp
                        : Minus;

                  const deltaColor =
                    metric.deltaTone === 'positive'
                      ? 'text-emerald-400'
                      : metric.deltaTone === 'negative'
                        ? 'text-amber-400'
                        : 'text-slate-400';

                  return (
                    <article
                      key={metric.id}
                      className="rounded-xl bg-[#0B1426] border border-slate-800/90 p-5 flex flex-col justify-between transition-colors hover:border-slate-700/90"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h2 className="text-[13px] font-medium text-slate-400 leading-snug">
                          {metric.label}
                        </h2>
                        <span
                          className={`inline-flex items-center gap-1 text-[12px] font-mono tabular-nums font-medium whitespace-nowrap shrink-0 ${deltaColor}`}
                        >
                          <DeltaIcon aria-hidden="true" className="h-3.5 w-3.5" />
                          <span>{metric.delta}</span>
                        </span>
                      </div>

                      <div className="mt-3">
                        <p className="font-display font-semibold tabular-nums text-[28px] leading-none tracking-[-0.025em] text-slate-50">
                          {metric.value}
                        </p>
                        <p className="mt-2.5 text-[12px] text-slate-500">
                          {metric.sublabel}
                          <span aria-hidden="true" className="mx-1.5 text-slate-700">
                            ·
                          </span>
                          {dataset.comparisonLabel}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </section>

              {/* 4 Analytics Charts (2x2 Grid) */}
              <section
                aria-label="Analytics charts"
                className="grid grid-cols-1 xl:grid-cols-2 gap-5"
              >
                <RequestTrafficChart data={dataset.traffic} timeRange={timeRange} />
                <ExecutionDurationChart data={dataset.duration} />
                <MemoryUtilizationChart data={dataset.memory} />
                <ErrorRateChart data={dataset.errors} />
              </section>

              {/* Recent Workload Activity Table */}
              <section
                aria-labelledby="recent-activity-heading"
                className="rounded-xl bg-[#0B1426] border border-slate-800/90 overflow-hidden"
              >
                <div className="px-5 sm:px-6 py-4 border-b border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2
                      id="recent-activity-heading"
                      className="font-display text-[15px] font-semibold text-slate-50 tracking-[-0.01em]"
                    >
                      Recent Workload Activity
                    </h2>
                    <p className="mt-0.5 text-[12.5px] text-slate-400">
                      Showing {filteredActivity.length} of {BASE_WORKLOAD_ACTIVITY.length} Lambda
                      functions ({timeRange} aggregate)
                    </p>
                  </div>

                  {/* Segmented Status Filter */}
                  <div
                    role="group"
                    aria-label="Filter workload status"
                    className="inline-flex items-center p-1 rounded-lg bg-[#070D1B] border border-slate-800 self-start sm:self-auto"
                  >
                    {STATUS_FILTERS.map((status) => {
                      const active = statusFilter === status;
                      return (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setStatusFilter(status)}
                          aria-pressed={active}
                          className={`px-3 py-1 rounded-md text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 ${
                            active
                              ? 'bg-slate-800 text-slate-50'
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {status}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {filteredActivity.length === 0 ? (
                  <div className="px-6 py-12 text-center">
                    <p className="text-[14px] font-medium text-slate-200">
                      No matching workloads found
                    </p>
                    <p className="mt-1 text-[13px] text-slate-400">
                      Adjust your search query or status filter to view Lambda activity.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setStatusFilter('All');
                      }}
                      className="mt-4 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-[13px] font-medium text-slate-100 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Clear filters
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[820px]">
                      <thead>
                        <tr className="border-b border-slate-800/80 text-[12px] font-medium text-slate-400 bg-[#081020]/50">
                          <th scope="col" className="px-5 sm:px-6 py-3 font-medium">
                            Function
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
                              onClick={() => handleSort('avgDurationMs')}
                              className={`inline-flex items-center gap-1 hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap ${
                                sortField === 'avgDurationMs' ? 'text-blue-400' : ''
                              }`}
                            >
                              <span>Avg Duration</span>
                              <ArrowUpDown aria-hidden="true" className="h-3 w-3" />
                            </button>
                          </th>
                          <th scope="col" className="px-4 py-3 font-medium text-right">
                            Memory (Used / Alloc)
                          </th>
                          <th scope="col" className="px-4 py-3 font-medium text-right">
                            <button
                              type="button"
                              onClick={() => handleSort('coldStartPct')}
                              className={`inline-flex items-center gap-1 hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap ${
                                sortField === 'coldStartPct' ? 'text-blue-400' : ''
                              }`}
                            >
                              <span>Cold Start</span>
                              <ArrowUpDown aria-hidden="true" className="h-3 w-3" />
                            </button>
                          </th>
                          <th scope="col" className="px-4 py-3 font-medium text-right">
                            <button
                              type="button"
                              onClick={() => handleSort('estimatedCostUsd')}
                              className={`inline-flex items-center gap-1 hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap ${
                                sortField === 'estimatedCostUsd' ? 'text-blue-400' : ''
                              }`}
                            >
                              <span>Est. Cost</span>
                              <ArrowUpDown aria-hidden="true" className="h-3 w-3" />
                            </button>
                          </th>
                          <th scope="col" className="px-4 py-3 font-medium">
                            Status
                          </th>
                          <th scope="col" className="px-5 sm:px-6 py-3 font-medium text-right">
                            Last Invoked
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
                        {filteredActivity.map((row) => {
                          const StatusIcon =
                            row.status === 'Optimal'
                              ? CheckCircle2
                              : row.status === 'Attention'
                                ? AlertTriangle
                                : OctagonAlert;

                          const statusColor =
                            row.status === 'Optimal'
                              ? 'text-emerald-400'
                              : row.status === 'Attention'
                                ? 'text-amber-400'
                                : 'text-rose-400';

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
                                {formatNumberCompact(row.invocations)}
                              </td>
                              <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[13px] text-slate-200">
                                {row.avgDurationMs} ms
                              </td>
                              <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[13px] text-slate-300">
                                {row.memoryUsedMb}
                                <span className="text-slate-600"> / </span>
                                <span className="text-slate-400">{row.memoryAllocatedMb} MB</span>
                              </td>
                              <td
                                className={`px-4 py-3.5 text-right font-mono tabular-nums text-[13px] ${
                                  row.coldStartPct >= 1 ? 'text-amber-400' : 'text-slate-300'
                                }`}
                              >
                                {row.coldStartPct.toFixed(2)}%
                              </td>
                              <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[13px] text-slate-200">
                                ${row.estimatedCostUsd.toLocaleString(undefined, {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                })}
                              </td>
                              <td className="px-4 py-3.5">
                                <span
                                  className={`inline-flex items-center gap-1.5 text-[12.5px] font-medium whitespace-nowrap ${statusColor}`}
                                >
                                  <StatusIcon aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                                  <span>{row.status}</span>
                                </span>
                              </td>
                              <td className="px-5 sm:px-6 py-3.5 text-right font-mono tabular-nums text-[12px] text-slate-400 whitespace-nowrap">
                                {row.lastInvoked}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </div>
          ) : activeSection === 'workload-monitoring' ? (
            <WorkloadMonitoringPage
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />
          ) : activeSection === 'performance-analytics' ? (
            <PerformanceAnalyticsPage
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />
          ) : activeSection === 'cold-start-analysis' ? (
            <ColdStartAnalysisPage
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />
          ) : activeSection === 'concurrency-optimization' ? (
            <ConcurrencyOptimizationPage
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />
          ) : activeSection === 'memory-optimization' ? (
            <MemoryOptimizationPage
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />
          ) : activeSection === 'cost-analysis' ? (
            <CostAnalysisPage
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />
          ) : (
            <RecommendationsPage
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />
          )}
        </main>
      </div>
    </div>
  );
}
