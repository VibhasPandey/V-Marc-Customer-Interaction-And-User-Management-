import { useMemo, useState, type ReactNode } from 'react';
import {
  ArrowDownUp,
  ArrowRight,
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
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All requests');
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const handleSidebarNavigate = (page: WorkspacePage) => {
    if (page === 'request') onNewRequest();
    else if (page === 'helpDesk') onNewHelpDeskRequest();
    else if (page === 'masters') onOpenMasters();
  };

  const filtered = useMemo(
    () =>
      requests.filter((request) => {
        const matchesQuery = matchesRequestSearch(request, query);
        const matchesFilter = activeFilter === 'All requests' || request.status === activeFilter;
        return matchesQuery && matchesFilter;
      }),
    [requests, query, activeFilter]
  );

  const overdue = requests.filter((request) => request.status !== 'Closed' && request.ageHours >= 48).length;
  const counts = {
    open: requests.filter((r) => r.status === 'Open').length,
    pending: requests.filter((r) => r.status === 'Pending at').length,
    closed: requests.filter((r) => r.status === 'Closed').length,
  };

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

          {/* Hero */}
          <div className="flex flex-col justify-between gap-3 rounded-[18px] border border-qm-blue/20 bg-linear-to-r from-qm-blue-tint via-qm-card to-qm-violet-tint p-3 shadow-md dark:shadow-none sm:flex-row sm:items-center sm:px-5 sm:py-3.5">
            <div className="min-w-0">
              <h1 className="truncate text-xl font-bold tracking-tight sm:text-2xl">
                {greeting}, Support
              </h1>
              <p className="mt-0.5 text-[13px] text-qm-muted">Here is what's happening with your requests today.</p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <Button
                onClick={onNewRequest}
                className="h-9 gap-2 rounded-xl bg-qm-blue px-4 text-[13px] font-semibold text-white shadow-md hover:bg-qm-blue/90 dark:text-qm-page"
              >
                <Plus className="size-4" /> Log a new request
              </Button>
            </div>
          </div>

          {/* Stats: the four metrics and the 48-hour follow-up share one row */}
          <section aria-label="Request overview" className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-[repeat(4,minmax(0,1fr))_1.8fr]">
            <Metric
              label="Total requests"
              value={requests.length}
              note="Across all statuses"
              icon={<Users />}
              accent="green"
            />
            <Metric
              label="Open requests"
              value={counts.open}
              note="Waiting for action"
              icon={<Clock3 />}
              accent="amber"
            />
            <Metric
              label="Pending at"
              value={counts.pending}
              note="With another team"
              icon={<ArrowDownUp />}
              accent="blue"
            />
            <Metric
              label="Closed requests"
              value={counts.closed}
              note="Resolved successfully"
              icon={<Check />}
              accent="purple"
            />

            <Card className="col-span-2 flex flex-row items-center gap-3 rounded-[18px] border border-t-4 border-qm-amber/20 bg-qm-amber-tint px-3.5 py-3 ring-qm-border shadow-md dark:shadow-none sm:col-span-4 xl:col-span-1">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-qm-amber/10 text-qm-amber">
                <Clock3 className="size-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold">48-hour follow-up</p>
                <p className="truncate text-[12.5px] text-qm-muted">
                  <span className="mr-1 text-xl font-bold text-qm-text">{overdue}</span> requests crossed 48 hours
                </p>
              </div>
              <Button
                variant="outline"
                className="h-8 shrink-0 gap-1.5 rounded-xl border-qm-amber/30 bg-qm-card px-3 text-xs font-semibold text-qm-text hover:bg-qm-amber-tint"
                onClick={() => setActiveFilter(activeFilter === 'Pending at' ? 'All requests' : 'Pending at')}
              >
                Review pending <ArrowRight className="size-3.5" />
              </Button>
            </Card>
          </section>

          {/* Request board: heading and controls on one row */}
          <section aria-label="Requests by status" className="flex min-h-0 flex-1 flex-col gap-2">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <h2 className="text-lg font-bold">Request board</h2>
              <p className="text-[13px] text-qm-muted max-[599px]:hidden">Track requests through each stage.</p>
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
                const totalInColumn = requests.filter((request) => request.status === column.status).length;
                return (
                  <div
                    key={column.status}
                    className={`flex min-h-0 min-w-0 flex-col overflow-hidden rounded-[18px] border p-3 ${columnTheme[column.status].container}`}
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
                        className="flex size-8 shrink-0 items-center justify-center rounded-xl text-qm-muted transition-colors hover:bg-qm-blue-tint hover:text-qm-blue"
                        aria-label={`Options for ${column.status}`}
                      >
                        <ChevronDown className="size-4" />
                      </button>
                    </div>

                    <div className="max-h-[60vh] space-y-2 overflow-y-auto pr-0.5 [scrollbar-width:none] lg:max-h-none lg:min-h-0 lg:flex-1 [&::-webkit-scrollbar]:hidden">
                      {items.map((request) => (
                        <RequestCard key={request.id} request={request} onClick={() => onSelectRequest(request.id)} />
                      ))}
                      {items.length === 0 && (
                        <div className="rounded-[14px] border border-dashed border-qm-blue/20 bg-qm-card/60 px-4 py-6 text-center text-[13px] text-qm-muted">
                          No requests here
                        </div>
                      )}
                    </div>

                    {column.status === 'Open' && (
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
            Showing {filtered.length} of {requests.length} requests <span className="mx-1">{'\u00B7'}</span> Demo data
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
}: {
  label: string;
  value: number;
  note: string;
  icon: ReactNode;
  accent: 'green' | 'amber' | 'blue' | 'purple';
}) {
  const accents = {
    green: 'border-qm-green/20 bg-qm-green-tint text-qm-green',
    amber: 'border-qm-amber/20 bg-qm-amber-tint text-qm-amber',
    blue: 'border-qm-blue/20 bg-qm-blue-tint text-qm-blue',
    purple: 'border-qm-violet/20 bg-qm-violet-tint text-qm-violet',
  }[accent];
  return (
    <Card
      className={`flex-row items-center gap-3 rounded-[18px] border border-t-4 bg-qm-card px-3.5 py-3 shadow-md dark:shadow-none ring-qm-border transition-colors hover:border-qm-blue/30 ${accents}`}
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-current/15 [&_svg]:size-5">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-qm-muted">{label}</p>
        <p className="truncate text-[12.5px] text-qm-muted">{note}</p>
      </div>
      <p className="shrink-0 text-[32px] font-bold leading-none tracking-tight text-qm-text">{value}</p>
    </Card>
  );
}

function RequestCard({ request, onClick }: { request: Request; onClick: () => void }) {
  const overdue = request.status !== 'Closed' && request.ageHours >= 48;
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
        <span className="truncate font-mono text-xs font-semibold text-qm-muted">{request.id}</span>
        <span aria-hidden className="flex size-5 shrink-0 items-center justify-center rounded-lg text-qm-muted">
          <ChevronRight className="size-4" />
        </span>
      </div>
      <div className="min-w-0">
        <p className="truncate text-base font-bold">{request.callerName}</p>
        <p className="mt-0.5 truncate text-[13px] text-qm-muted">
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
