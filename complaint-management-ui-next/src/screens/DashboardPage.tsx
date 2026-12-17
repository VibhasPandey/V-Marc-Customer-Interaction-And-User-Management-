import { useMemo, useState, type ReactNode } from 'react';
import {
  ArrowDownRight,
  ArrowDownUp,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  Clock3,
  Filter,
  Headset,
  Plus,
  Search,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import WorkspaceHeader from '@/components/WorkspaceHeader';
import RequestCharts from '@/components/RequestCharts';
import WorkspaceSidebar, { type WorkspacePage } from '@/components/WorkspaceSidebar';
import { useWorkspaceSidebar } from '@/hooks/useWorkspaceSidebar';
import BackButton from '@/components/BackButton';
import { columns } from '@/data/demoRequests';
import type { Request } from '@/types/requests';
import { matchesRequestSearch } from '@/lib/requestSearch';

const columnTheme: Record<Request['status'], { container: string; pill: string }> = {
  Open: { container: 'border-qm-amber/25 bg-qm-amber-tint/60', pill: 'bg-qm-amber/15 text-qm-amber' },
  'Pending at': { container: 'border-qm-blue/25 bg-qm-blue-tint/60', pill: 'bg-qm-blue/15 text-qm-blue' },
  Closed: { container: 'border-qm-green/25 bg-qm-green-tint/60', pill: 'bg-qm-green/15 text-qm-green' },
};

type DatePreset = 'today' | '7d' | '30d' | 'quarter' | 'custom';
type NatureFilter = 'Enquiry' | 'Complaint' | 'Both';

const DAY_MS = 24 * 60 * 60 * 1000;

const datePresets: { value: DatePreset; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: '7d', label: '7 Days' },
  { value: '30d', label: '30 Days' },
  { value: 'quarter', label: 'Quarter' },
  { value: 'custom', label: 'Custom' },
];

const natureOptions: NatureFilter[] = ['Enquiry', 'Complaint', 'Both'];

const isoDate = (time: number) => {
  const date = new Date(time);
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

const parseDay = (value: string, endOfDay: boolean) => {
  const [year, month, day] = value.split('-').map(Number);
  if (!year || !month || !day) return null;
  return endOfDay
    ? new Date(year, month - 1, day, 23, 59, 59, 999).getTime()
    : new Date(year, month - 1, day, 0, 0, 0, 0).getTime();
};

const createdTime = (request: Request, now: number) => Date.parse(request.createdAt ?? '') || now - request.ageHours * 60 * 60 * 1000;

const updatedTime = (request: Request, now: number) => {
  const created = createdTime(request, now);
  const updated = Date.parse(request.updatedAt ?? '');
  return Number.isFinite(updated) && updated > created ? updated : created;
};

const followUpStatuses: Request['status'][] = ['Open', 'Pending at'];
const isFollowUp = (request: Request) => followUpStatuses.includes(request.status) && request.ageHours >= 48;

const natureOf = (request: Request): 'Enquiry' | 'Complaint' =>
  request.formData?.nature === 'Enquiry' || (!request.formData?.nature && request.category === 'Enquiry') ? 'Enquiry' : 'Complaint';

type DashboardPageProps = {
  requests: Request[];
  dataError?: string;
  requestCount: number;
  countFlash: boolean;
  isDark: boolean;
  onToggleTheme: () => void;
  onExitWorkspace: () => void;
  onNewRequest: () => void;
  onNewHelpDeskRequest: () => void;
  onOpenMasters: () => void;
  onSelectRequest: (requestId: string) => void;
  onSearchRequest: (query: string) => boolean;
};

export default function DashboardPage({
  requests,
  dataError,
  requestCount,
  countFlash,
  isDark,
  onToggleTheme,
  onExitWorkspace,
  onNewRequest,
  onNewHelpDeskRequest,
  onOpenMasters,
  onSelectRequest,
  onSearchRequest,
}: DashboardPageProps) {
  const { wide, expanded, drawerOpen, setExpanded, setDrawerOpen, menuWidth } = useWorkspaceSidebar();
  const [now] = useState(() => Date.now());
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All requests');
  const [collapsedColumns, setCollapsedColumns] = useState<Set<Request['status']>>(new Set());
  const [datePreset, setDatePreset] = useState<DatePreset>('7d');
  const [customFrom, setCustomFrom] = useState(() => isoDate(now - 6 * DAY_MS));
  const [customTo, setCustomTo] = useState(() => isoDate(now));
  const [nature, setNature] = useState<NatureFilter>('Both');

  const dateRange = useMemo(() => {
    const todayStart = new Date(now);
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date(now);
    todayEnd.setHours(23, 59, 59, 999);

    const presetRange = (days: number, label: string, subtitle: string) => ({
      start: todayStart.getTime() - (days - 1) * DAY_MS,
      end: todayEnd.getTime(),
      days,
      label,
      subtitle,
    });

    if (datePreset === 'today') return presetRange(1, 'Today', 'today');
    if (datePreset === '7d') return presetRange(7, '7 Days', 'the last 7 days');
    if (datePreset === '30d') return presetRange(30, '30 Days', 'the last 30 days');
    if (datePreset === 'quarter') return presetRange(90, 'Quarter', 'the last quarter (90 days)');

    const start = parseDay(customFrom, false) ?? todayStart.getTime();
    const end = Math.max(start, parseDay(customTo, true) ?? todayEnd.getTime());
    const days = Math.min(366, Math.max(1, Math.floor((end - start) / DAY_MS) + 1));
    const format = (value: string) => {
      const parsed = parseDay(value, false);
      return parsed ? new Date(parsed).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) : value;
    };
    return { start, end, days, label: 'Custom', subtitle: `${format(customFrom)} to ${format(customTo)}` };
  }, [datePreset, customFrom, customTo, now]);

  const scoped = useMemo(
    () =>
      requests.filter((request) => {
        const created = createdTime(request, now);
        const updated = updatedTime(request, now);
        const inRange = (time: number) => time >= dateRange.start && time <= dateRange.end;
        if (!inRange(created) && !inRange(updated)) return false;
        return nature === 'Both' || natureOf(request) === nature;
      }),
    [requests, dateRange, nature, now]
  );

  const toggleColumn = (status: Request['status']) => {
    setCollapsedColumns((current) => {
      const next = new Set(current);
      if (next.has(status)) next.delete(status);
      else next.add(status);
      return next;
    });
  };

  const handleSidebarNavigate = (page: WorkspacePage) => {
    if (page === 'request') onNewRequest();
    else if (page === 'helpDesk') onNewHelpDeskRequest();
    else if (page === 'masters') onOpenMasters();
  };

  const filtered = useMemo(
    () =>
      scoped.filter((request) => {
        const matchesQuery = matchesRequestSearch(request, query);
        const matchesFilter =
          activeFilter === 'All requests' ||
          (activeFilter === 'Follow-up (48h+)' ? isFollowUp(request) : request.status === activeFilter);
        return matchesQuery && matchesFilter;
      }),
    [scoped, query, activeFilter]
  );

  const overdue = scoped.filter(isFollowUp).length;
  const counts = {
    open: scoped.filter((r) => r.status === 'Open').length,
    pending: scoped.filter((r) => r.status === 'Pending at').length,
    closed: scoped.filter((r) => r.status === 'Closed').length,
  };

  const trendFor = (list: Request[]) => {
    const hoursAgo = (request: Request) => (now - createdTime(request, now)) / 3600000;
    const bars = Array.from({ length: 7 }, (_, index) => {
      const daysAgo = 6 - index;
      return list.filter((request) => hoursAgo(request) >= daysAgo * 24 && hoursAgo(request) < (daysAgo + 1) * 24).length;
    });
    const recent = list.filter((request) => hoursAgo(request) < 24).length;
    const previous = list.filter((request) => hoursAgo(request) >= 24 && hoursAgo(request) < 48).length;
    const delta = previous === 0 ? (recent > 0 ? 100 : 0) : Math.round(((recent - previous) / previous) * 100);
    return { bars, delta };
  };
  const totalTrend = trendFor(scoped);
  const openTrend = trendFor(scoped.filter((r) => r.status === 'Open'));
  const pendingTrend = trendFor(scoped.filter((r) => r.status === 'Pending at'));
  const closedTrend = trendFor(scoped.filter((r) => r.status === 'Closed'));

  return (
    <div className="flex min-h-screen flex-col bg-qm-page text-qm-text lg:h-screen lg:overflow-hidden">
      <WorkspaceHeader
        isDark={isDark}
        onToggleTheme={onToggleTheme}
        backButton={<BackButton onClick={onExitWorkspace} label="Back to workspace entry" />}
        requests={requests}
        onSearchRequest={onSearchRequest}
      />

      <WorkspaceSidebar
        wide={wide}
        expanded={expanded}
        drawerOpen={drawerOpen}
        setExpanded={setExpanded}
        setDrawerOpen={setDrawerOpen}
        menuWidth={menuWidth}
        requestCount={requestCount}
        countFlash={countFlash}
        activePage="dashboard"
        onNavigate={handleSidebarNavigate}
        onLogout={onExitWorkspace}
      />

      <main
        className="flex min-h-0 min-w-0 flex-1 flex-col transition-[margin] duration-300 motion-reduce:transition-none"
        style={{ marginLeft: wide ? menuWidth : 0 }}
      >
        <div className="flex min-h-0 w-full flex-1 flex-col gap-3 p-4 sm:px-7 sm:py-5 lg:px-9">
          {dataError && <p role="alert" className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-2 text-sm font-medium text-rose-800">{dataError}</p>}

          {/* Universal filters: date range and request type apply to every dashboard section */}
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
            <label className="relative">
              <span className="sr-only">Date range</span>
              <Calendar className="absolute left-3 top-2.5 size-4 text-qm-blue" />
              <select
                aria-label="Date range"
                value={datePreset}
                onChange={(e) => setDatePreset(e.target.value as DatePreset)}
                className="h-9 appearance-none rounded-xl border border-qm-input bg-qm-card py-1 pl-9 pr-8 text-xs font-semibold text-qm-text outline-none focus-visible:border-qm-blue/60 focus-visible:ring-2 focus-visible:ring-qm-blue/20"
              >
                {datePresets.map((preset) => (
                  <option key={preset.value} value={preset.value}>
                    {preset.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-3 size-3.5 text-qm-muted" />
            </label>
            {datePreset === 'custom' && (
              <div className="flex items-center gap-1.5">
                <Input
                  type="date"
                  aria-label="From date"
                  value={customFrom}
                  max={customTo || undefined}
                  onChange={(e) => setCustomFrom(e.target.value)}
                  className="h-9 w-[136px] rounded-xl border-qm-input bg-qm-card px-2 text-xs text-qm-text"
                />
                <span className="text-xs text-qm-muted">to</span>
                <Input
                  type="date"
                  aria-label="To date"
                  value={customTo}
                  min={customFrom || undefined}
                  onChange={(e) => setCustomTo(e.target.value)}
                  className="h-9 w-[136px] rounded-xl border-qm-input bg-qm-card px-2 text-xs text-qm-text"
                />
              </div>
            )}
            <div
              role="group"
              aria-label="Request type"
              className="flex items-center gap-0.5 rounded-xl border border-qm-input bg-qm-card p-1"
            >
              {natureOptions.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setNature(option)}
                  aria-pressed={nature === option}
                  className={`h-7 rounded-lg px-3 text-xs font-semibold transition-colors ${nature === option ? 'bg-qm-blue text-white dark:text-qm-page' : 'text-qm-muted hover:bg-qm-blue-tint hover:text-qm-blue'}`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          {/* Stats: the four metrics and the 48-hour follow-up share one row */}
          <section aria-label="Request overview" className="grid shrink-0 grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-[repeat(4,minmax(0,1fr))_1.8fr]">
            <Metric
              label="Total requests"
              value={scoped.length}
              note="Across all statuses"
              icon={<Users />}
              accent="green"
              bars={totalTrend.bars}
              delta={totalTrend.delta}
            />
            <Metric
              label="Open requests"
              value={counts.open}
              note="Waiting for action"
              icon={<Clock3 />}
              accent="amber"
              bars={openTrend.bars}
              delta={openTrend.delta}
            />
            <Metric
              label="Pending at"
              value={counts.pending}
              note="With another team"
              icon={<ArrowDownUp />}
              accent="blue"
              bars={pendingTrend.bars}
              delta={pendingTrend.delta}
            />
            <Metric
              label="Closed requests"
              value={counts.closed}
              note="Resolved successfully"
              icon={<Check />}
              accent="purple"
              bars={closedTrend.bars}
              delta={closedTrend.delta}
            />

            <Card className="col-span-2 flex flex-row items-center gap-3 rounded-[18px] border border-t-4 border-qm-amber/20 bg-qm-amber-tint px-3.5 py-3 ring-qm-border shadow-md dark:shadow-none sm:col-span-4 xl:col-span-1">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-qm-amber/10 text-qm-amber">
                <Clock3 className="size-8" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xl font-bold">48-hour follow-up</p>
                <p className="truncate text-[15px] text-qm-muted">
                  <span className="mr-1 text-xl font-bold text-qm-text">{overdue}</span> requests crossed 48 hours
                </p>
              </div>
              <Button
                variant="outline"
                className="h-9 shrink-0 gap-1.5 rounded-xl border-qm-amber/30 bg-qm-card px-3 text-md font-semibold text-qm-text hover:bg-qm-amber-tint"
                onClick={() => setActiveFilter(activeFilter === 'Follow-up (48h+)' ? 'All requests' : 'Follow-up (48h+)')}
              >
                Review pending <ArrowRight className="size-3.5" />
              </Button>
            </Card>
          </section>

          <RequestCharts
            requests={scoped}
            rangeDays={dateRange.days}
            rangeLabel={dateRange.label}
            rangeSubtitle={dateRange.subtitle}
          />

          {/* Request board: heading and controls on one row */}
          <section aria-label="Requests by status" className="flex min-h-0 flex-col gap-2 lg:h-[42%] lg:flex-none">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <h2 className="pl-3 text-xl font-bold">Request board</h2>
              <p className="text-[14px] text-qm-muted max-[599px]:hidden">Track requests through each stage.</p>
              <div className="ml-auto flex flex-wrap items-center gap-2">
                <div className="relative w-40 shrink-0 sm:w-56">
                  <Search className="absolute left-3 top-2.5 size-4 text-qm-blue" />
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search requests"
                    className="h-9 rounded-xl border-qm-input bg-qm-card pl-9 text-[13px] text-qm-text placeholder:text-qm-placeholder"
                  />
                </div>
                <Button
                  onClick={onNewRequest}
                  className="h-9 gap-2 rounded-xl bg-qm-blue px-4 text-[13px] font-semibold text-white shadow-md hover:bg-qm-blue/90 dark:text-qm-page"
                >
                  <Plus className="size-4" /> Log a new request
                </Button>
                <label className="relative">
                  <span className="sr-only">Filter requests</span>
                  <Filter className="absolute left-3 top-2.5 size-4 text-qm-blue" />
                  <select
                    aria-label="Filter requests"
                    value={activeFilter}
                    onChange={(e) => setActiveFilter(e.target.value)}
                    className="h-9 appearance-none rounded-xl border border-qm-input bg-qm-card py-1 pl-9 pr-8 text-xs font-semibold text-qm-text outline-none focus-visible:border-qm-blue/60 focus-visible:ring-2 focus-visible:ring-qm-blue/20"
                  >
                    <option>All requests</option>
                    <option>Open</option>
                    <option>Pending at</option>
                    <option>Closed</option>
                    <option>Follow-up (48h+)</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-3 size-3.5 text-qm-muted" />
                </label>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Sort requests"
                  className="size-9 rounded-xl border-qm-input bg-qm-card text-qm-text hover:bg-qm-blue-tint"
                >
                  <ArrowDownUp className="size-4" />
                </Button>
              </div>
            </div>

            <div className="grid min-h-0 gap-3 lg:flex-1 lg:grid-cols-3 lg:items-stretch">
              {columns.map((column) => {
                const items = filtered
                  .filter((request) => request.status === column.status)
                  .sort((a, b) => {
                    const createdAtA = Date.parse(a.createdAt ?? '') || 0;
                    const createdAtB = Date.parse(b.createdAt ?? '') || 0;
                    return createdAtB - createdAtA;
                  });
                const totalInColumn = scoped.filter((request) => request.status === column.status).length;
                const isCollapsed = collapsedColumns.has(column.status);
                return (
                  <div
                    key={column.status}
                    className={`flex min-h-0 min-w-0 flex-col overflow-hidden rounded-[18px] border p-3 ${columnTheme[column.status].container} ${isCollapsed ? 'lg:self-start' : ''}`}
                  >
                    <div className="mb-2 flex shrink-0 items-center justify-between gap-2 px-1">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className={`size-2.5 shrink-0 rounded-full ${column.color}`} />
                        <h3 className="truncate text-base font-bold">{column.status}</h3>
                        <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${columnTheme[column.status].pill}`}>
                          {totalInColumn}
                        </span>
                        <p className="truncate text-[13px] text-qm-muted max-[599px]:hidden">{column.hint}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleColumn(column.status)}
                        className="flex size-8 shrink-0 items-center justify-center rounded-xl text-qm-muted transition-colors hover:bg-qm-blue-tint hover:text-qm-blue"
                        aria-expanded={!isCollapsed}
                        aria-label={isCollapsed ? `Expand ${column.status}` : `Collapse ${column.status}`}
                      >
                        <ChevronDown className={`size-4 transition-transform ${isCollapsed ? '-rotate-90' : ''}`} />
                      </button>
                    </div>

                    <div className="max-h-[60vh] space-y-2 overflow-y-auto pr-0.5 [scrollbar-width:none] lg:max-h-none lg:min-h-0 lg:flex-1 [&::-webkit-scrollbar]:hidden">
                      {(isCollapsed ? items.slice(0, 1) : items).map((request) => (
                        <RequestCard key={request.id} request={request} onClick={() => onSelectRequest(request.id)} />
                      ))}
                      {items.length === 0 && !isCollapsed && (
                        <div className="rounded-[14px] border border-dashed border-qm-blue/20 bg-qm-card/60 px-4 py-6 text-center text-[13px] text-qm-muted">
                          No requests here
                        </div>
                      )}
                    </div>

                    {column.status === 'Open' && !isCollapsed && (
                      <button
                        onClick={onNewRequest}
                        className="mt-2 flex min-h-9 w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-dashed border-qm-blue/30 text-xs font-semibold text-qm-blue transition-colors hover:border-qm-blue hover:bg-qm-blue-tint"
                      >
                        <Plus className="size-4" /> Add request
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <p className="shrink-0 text-center text-[11px] text-qm-muted">
            Showing {filtered.length} of {scoped.length} requests <span className="mx-1">{'\u00B7'}</span> Demo data
            for frontend preview
          </p>
        </div>
      </main>
    </div>
  );
}

function Metric({
  label,
  value,
  note,
  icon,
  accent,
  bars,
  delta,
}: {
  label: string;
  value: number;
  note: string;
  icon: ReactNode;
  accent: 'green' | 'amber' | 'blue' | 'purple';
  bars: number[];
  delta: number;
}) {
  const accents = {
    green: 'border-qm-green/20 bg-qm-green-tint text-qm-green',
    amber: 'border-qm-amber/20 bg-qm-amber-tint text-qm-amber',
    blue: 'border-qm-blue/20 bg-qm-blue-tint text-qm-blue',
    purple: 'border-qm-violet/20 bg-qm-violet-tint text-qm-violet',
  }[accent];
  const maxBar = Math.max(...bars, 1);
  return (
    <Card
      className={`flex-row items-center gap-3.5 rounded-[18px] border border-t-4 bg-qm-card px-4 py-5 shadow-md dark:shadow-none ring-qm-border transition-colors hover:border-qm-blue/30 ${accents}`}
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-current/15 [&_svg]:size-[22px]">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[20px] font-bold text-qm-muted">{label}</p>
        <p className="truncate text-[15px] text-qm-muted">{note}</p>
        <p className={`mt-1 flex items-center gap-1 text-xs font-semibold ${delta < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-qm-green'}`}>
          {delta < 0 ? <ArrowDownRight className="size-4" /> : <ArrowUpRight className="size-4" />}
          {Math.abs(delta)}% vs yesterday
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1.5">
        <p className="text-[35px] font-bold leading-none tracking-tight text-qm-text">{value}</p>
        <div aria-hidden className="flex h-7 items-end gap-1">
          {bars.map((count, index) => (
            <span
              key={index}
              className={`w-2 rounded-t-[3px] ${index === bars.length - 1 ? 'bg-current' : 'bg-current/40'}`}
              style={{ height: `${Math.max(15, Math.round((count / maxBar) * 100))}%` }}
            />
          ))}
        </div>
      </div>
    </Card>
  );
}

function RequestCard({ request, onClick }: { request: Request; onClick: () => void }) {
  const overdue = isFollowUp(request);
  return (
    <Card
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onClick();
        }
      }}
      aria-label={`Open request ${request.id}`}
      className="cursor-pointer gap-2 rounded-[14px] border border-qm-border bg-qm-card p-3 text-qm-text ring-qm-border transition-colors hover:border-qm-blue/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-qm-blue"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="truncate font-mono text-[17px] font-semibold text-qm-muted">{request.id}</span>
        <span aria-hidden className="flex size-5 shrink-0 items-center justify-center rounded-lg text-qm-muted">
          <ChevronRight className="size-4" />
        </span>
      </div>
      <div className="min-w-0">
        <p className="truncate text-xl font-bold">{request.callerName}</p>
        <p className="mt-0.5 truncate text-[15px] text-qm-muted">
          {request.callerType} <span className="mx-1">{'\u00B7'}</span> {request.city || request.contactNumber}
        </p>
      </div>
      <p className="line-clamp-2 text-sm leading-5 text-qm-muted">{request.description}</p>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="rounded-full bg-qm-violet-tint px-2 py-0.5 text-xs font-semibold text-qm-violet">
          {request.category}
        </span>
        {request.status === 'Open' && request.reopened && (
          <span className="rounded-full bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
            Reopened
          </span>
        )}
        {overdue && (
          <span className="inline-flex items-center gap-1 rounded-full bg-qm-amber-tint px-2 py-0.5 text-xs font-semibold text-qm-amber">
            <Clock3 className="size-3.5" /> 48h+ follow-up
          </span>
        )}
      </div>
      {request.status === 'Pending at' && (
        <p className="truncate text-[13px] font-semibold text-qm-blue">
          Pending at: {request.pendingAssignee || request.formData?.pendingAssignee || 'Not Found'}
        </p>
      )}
      <div className="flex items-center justify-between gap-2 border-t border-qm-border pt-2">
        <span className="truncate text-xs font-medium text-qm-muted">To: {request.redirectTo}</span>
        <span className="shrink-0 text-xs text-qm-muted">{request.createdLabel}</span>
      </div>
      {request.updatedAt && (
        <p className="truncate border-t border-qm-border pt-2 text-xs text-qm-muted">
          <span className="font-semibold text-qm-text">{request.reopened && request.status === 'Open' ? 'Reopened at' : 'Updated at'}:</span>{' '}
          {new Date(request.updatedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
        </p>
      )}
    </Card>
  );
}
