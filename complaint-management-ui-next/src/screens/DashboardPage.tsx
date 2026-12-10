import { useMemo, useState, type ReactNode } from 'react';
import { ArrowDownUp, ArrowRight, Check, ChevronDown, Clock3, Filter, Headset, Plus, Search, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import WorkspaceHeader from '@/components/WorkspaceHeader';
import WorkspaceSidebar, { type WorkspacePage } from '@/components/WorkspaceSidebar';
import { useWorkspaceSidebar } from '@/hooks/useWorkspaceSidebar';
import BackButton from '@/components/BackButton';
import { columns } from '@/data/demoRequests';
import type { Request } from '@/types/requests';

type DashboardPageProps = {
  requests: Request[];
  requestCount: number;
  countFlash: boolean;
  isDark: boolean;
  onToggleTheme: () => void;
  onExitWorkspace: () => void;
  onNewRequest: () => void;
  onNewHelpDeskRequest: () => void;
  onOpenMasters: () => void;
  onSelectRequest: (requestId: string) => void;
};

export default function DashboardPage({ requests, requestCount, countFlash, isDark, onToggleTheme, onExitWorkspace, onNewRequest, onNewHelpDeskRequest, onOpenMasters, onSelectRequest }: DashboardPageProps) {
  const { wide, expanded, drawerOpen, setExpanded, setDrawerOpen, menuWidth } = useWorkspaceSidebar();
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All requests');

  const handleSidebarNavigate = (page: WorkspacePage) => {
    if (page === 'request') onNewRequest();
    else if (page === 'helpDesk') onNewHelpDeskRequest();
    else if (page === 'masters') onOpenMasters();
  };

  const filtered = useMemo(() => requests.filter((request) => {
    const matchesQuery = `${request.id} ${request.callerName} ${request.category} ${request.description} ${request.city}`.toLowerCase().includes(query.toLowerCase());
    const matchesFilter = activeFilter === 'All requests' || request.status === activeFilter;
    return matchesQuery && matchesFilter;
  }), [requests, query, activeFilter]);

  const overdue = requests.filter((request) => request.status !== 'Closed' && request.ageHours >= 48).length;
  const counts = { open: requests.filter((r) => r.status === 'Open').length, pending: requests.filter((r) => r.status === 'Pending at').length, closed: requests.filter((r) => r.status === 'Closed').length };

  return (
    <div className="min-h-screen bg-qm-page text-qm-text">
      <WorkspaceHeader
        isDark={isDark}
        onToggleTheme={onToggleTheme}
        backButton={<BackButton onClick={onExitWorkspace} label="Back to workspace entry" />}
      />

      <WorkspaceSidebar wide={wide} expanded={expanded} drawerOpen={drawerOpen} setExpanded={setExpanded} setDrawerOpen={setDrawerOpen} menuWidth={menuWidth} requestCount={requestCount} countFlash={countFlash} activePage="dashboard" onNavigate={handleSidebarNavigate} onLogout={onExitWorkspace} />

      <main className="min-h-screen transition-[margin] duration-300 motion-reduce:transition-none" style={{ marginLeft: wide ? menuWidth : 0 }}>
        <div className="mx-auto max-w-[1600px] px-4 pb-12 pt-8 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col justify-between gap-5 rounded-[20px] border border-qm-blue/20 bg-linear-to-r from-qm-blue-tint via-qm-card to-qm-violet-tint p-5 shadow-md dark:shadow-none sm:flex-row sm:items-end sm:p-6">
          <div><p className="mb-2 text-xs font-medium text-qm-muted">Workspace <span className="mx-1">/</span> Requests</p><h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Good morning, HR team <span aria-hidden></span></h1><p className="mt-1.5 text-sm text-qm-muted">Here is what's happening with your requests today.</p></div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={onNewRequest} className="h-11 gap-2 rounded-2xl bg-qm-blue px-5 font-semibold text-white shadow-md hover:bg-qm-blue/90 dark:text-qm-page"><Plus className="size-4" /> Log a new request</Button>
            <Button onClick={onNewHelpDeskRequest} variant="outline" className="h-11 gap-2 rounded-2xl border-qm-border bg-qm-card px-4 text-qm-text hover:bg-qm-blue-tint"><Headset className="size-4" /> Help Desk request</Button>
          </div>
        </div>

        <section aria-label="Request overview" className="mb-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Metric label="Total requests" value={requests.length} note="Across all statuses" icon={<Users />} accent="green" />
          <Metric label="Open requests" value={counts.open} note="Waiting for action" icon={<Clock3 />} accent="amber" />
          <Metric label="Pending at" value={counts.pending} note="With another team" icon={<ArrowDownUp />} accent="blue" />
          <Metric label="Closed requests" value={counts.closed} note="Resolved successfully" icon={<Check />} accent="purple" />
        </section>

        <Card className="mb-7 flex flex-col gap-4 rounded-[20px] border-qm-amber/20 bg-qm-amber-tint p-4 ring-qm-border sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex items-center gap-3"><div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-qm-amber/10 text-qm-amber"><Clock3 className="size-5" /></div><div><p className="text-sm font-semibold">48-hour follow-up</p><p className="text-xs text-qm-muted">Requests that may need an update from the assigned team.</p></div></div>
          <div className="flex flex-wrap items-center gap-3 sm:justify-end"><p className="text-sm text-qm-muted"><span className="text-xl font-semibold text-qm-text">{overdue}</span> requests crossed 48 hours</p><Button variant="outline" className="h-11 rounded-2xl border-qm-amber/30 bg-qm-card text-qm-text hover:bg-qm-amber-tint" onClick={() => setActiveFilter(activeFilter === 'Pending at' ? 'All requests' : 'Pending at')}>Review pending <ArrowRight className="size-3.5" /></Button></div>
        </Card>

        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div><h2 className="text-base font-semibold">Request board</h2><p className="mt-0.5 text-xs text-qm-muted">Track requests through each stage.</p></div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-48 flex-1 sm:flex-none"><Search className="absolute left-3 top-3 size-4 text-qm-blue" /><Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search requests" className="h-11 rounded-2xl border-qm-input bg-qm-card pl-9 text-qm-text placeholder:text-qm-placeholder sm:w-56" /></div>
            <label className="relative"><span className="sr-only">Filter requests</span><Filter className="absolute left-3 top-3.5 size-3.5 text-qm-blue" /><select aria-label="Filter requests" value={activeFilter} onChange={(e) => setActiveFilter(e.target.value)} className="h-11 appearance-none rounded-2xl border border-qm-input bg-qm-card py-1 pl-8 pr-8 text-xs font-medium text-qm-text outline-none focus-visible:border-qm-blue/60 focus-visible:ring-2 focus-visible:ring-qm-blue/20"><option>All requests</option><option>Open</option><option>Pending at</option><option>Closed</option></select><ChevronDown className="pointer-events-none absolute right-2.5 top-4 size-3 text-qm-muted" /></label>
            <Button variant="outline" size="icon" aria-label="Sort requests" className="size-11 rounded-2xl border-qm-input bg-qm-card text-qm-text hover:bg-qm-blue-tint"><ArrowDownUp className="size-4" /></Button>
          </div>
        </div>

        <section aria-label="Requests by status" className="grid items-start gap-4 lg:grid-cols-3">
          {columns.map((column) => {
            const items = filtered.filter((request) => request.status === column.status);
            const totalInColumn = requests.filter((request) => request.status === column.status).length;
            return <div key={column.status} className="min-w-0 rounded-[20px] border border-qm-border bg-qm-blue-tint/40 p-3 sm:p-4">
              <div className="mb-3 flex items-center justify-between px-1"><div className="flex items-center gap-2"><span className={`size-2.5 rounded-full ${column.color}`} /><h3 className="text-sm font-semibold">{column.status}</h3><span className="rounded-full bg-qm-card px-2 py-1 text-[11px] font-semibold text-qm-muted">{totalInColumn}</span></div><button className="flex size-11 items-center justify-center rounded-2xl text-qm-muted transition-colors hover:bg-qm-blue-tint hover:text-qm-blue" aria-label={`Options for ${column.status}`}><ChevronDown className="size-4" /></button></div>
              <p className="mb-3 px-1 text-xs text-qm-muted">{column.hint}</p>
              <div className="space-y-3">
                {items.map((request) => <RequestCard key={request.id} request={request} onClick={() => onSelectRequest(request.id)} />)}
                {items.length === 0 && <div className="rounded-[20px] border border-dashed border-qm-blue/20 bg-qm-card/60 px-4 py-8 text-center text-xs text-qm-muted">No requests here</div>}
              </div>
              {column.status === 'Open' && <button onClick={onNewRequest} className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-qm-blue/30 py-2 text-xs font-medium text-qm-blue transition-colors hover:border-qm-blue hover:bg-qm-blue-tint"><Plus className="size-3.5" /> Add request</button>}
            </div>;
          })}
        </section>
        <p className="mt-5 text-center text-xs text-qm-muted">Showing {filtered.length} of {requests.length} requests <span className="mx-1">{'\u00B7'}</span> Demo data for frontend preview</p>
        </div>
      </main>
    </div>
  );
}

function Metric({ label, value, note, icon, accent }: { label: string; value: number; note: string; icon: ReactNode; accent: 'green' | 'amber' | 'blue' | 'purple' }) {
  const accents = {
    green: 'border-qm-green/20 bg-qm-green-tint text-qm-green',
    amber: 'border-qm-amber/20 bg-qm-amber-tint text-qm-amber',
    blue: 'border-qm-blue/20 bg-qm-blue-tint text-qm-blue',
    purple: 'border-qm-violet/20 bg-qm-violet-tint text-qm-violet',
  }[accent];
  return <Card className={`gap-3 rounded-[20px] border border-t-4 bg-qm-card p-4 shadow-md dark:shadow-none ring-qm-border transition-colors hover:border-qm-blue/30 sm:p-5 ${accents}`}><div className="flex items-center justify-between"><p className="text-xs font-semibold text-qm-muted">{label}</p><span className="flex size-11 items-center justify-center rounded-2xl bg-current/15 [&_svg]:size-5">{icon}</span></div><div className="flex items-end justify-between"><p className="text-3xl font-semibold tracking-tight text-qm-text">{value}</p><p className="pb-1 text-[11px] text-qm-muted">{note}</p></div></Card>;
}

function RequestCard({ request, onClick }: { request: Request; onClick: () => void }) {
  const overdue = request.status !== 'Closed' && request.ageHours >= 48;
  return <Card role="button" tabIndex={0} onClick={onClick} onKeyDown={(event) => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onClick(); }
  }} aria-label={`Open request ${request.id}`} className="cursor-pointer gap-3 rounded-[20px] border border-qm-border bg-qm-card p-3.5 text-qm-text ring-qm-border transition-colors hover:border-qm-blue/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-qm-blue sm:p-4">
    <div className="flex items-start justify-between gap-2"><span className="font-mono text-[11px] font-medium text-qm-muted">{request.id}</span><span aria-hidden className="flex size-11 items-center justify-center rounded-2xl text-qm-muted"><ChevronDown className="size-4" /></span></div>
    <div><p className="text-sm font-semibold">{request.callerName}</p><p className="mt-0.5 text-[11px] text-qm-muted">{request.callerType} <span className="mx-1">{'\u00B7'}</span> {request.city || request.contactNumber}</p></div>
    <p className="line-clamp-2 text-xs leading-5 text-qm-muted">{request.description}</p>
    <div className="flex flex-wrap items-center gap-1.5"><span className="rounded-full bg-qm-violet-tint px-2.5 py-1 text-[10px] font-semibold text-qm-violet">{request.category}</span>{request.status === 'Open' && request.reopened && <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-semibold text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">Reopened</span>}{overdue && <span className="inline-flex items-center gap-1 rounded-full bg-qm-amber-tint px-2.5 py-1 text-[10px] font-semibold text-qm-amber"><Clock3 className="size-3" /> 48h+ follow-up</span>}</div>
    {request.status === 'Pending at' && <p className="text-[11px] font-medium text-qm-blue">Pending at: {request.pendingAssignee || request.formData?.pendingAssignee || 'Not Found'}</p>}
    <div className="flex items-center justify-between border-t border-qm-border pt-2.5"><span className="truncate pr-2 text-[10px] text-qm-muted">To: {request.redirectTo}</span><span className="shrink-0 text-[10px] text-qm-muted">{request.createdLabel}</span></div>
  </Card>;
}

