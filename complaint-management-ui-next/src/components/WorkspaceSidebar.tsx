import { useRef } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { ChevronLeft, ChevronRight, Grid2X2, List, LogOut, Menu, Plus, Settings2, Ticket, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import vMarcLogo from '@/assets/v-marc-logo-full.png';
import vMarcMark from '@/assets/v-marc-mark.png';

export type WorkspacePage = 'dashboard' | 'requests' | 'request' | 'helpDesk' | 'masters';

type WorkspaceSidebarProps = {
  wide: boolean;
  expanded: boolean;
  drawerOpen: boolean;
  setExpanded: Dispatch<SetStateAction<boolean>>;
  setDrawerOpen: Dispatch<SetStateAction<boolean>>;
  menuWidth: number;
  requestCount: number;
  countFlash: boolean;
  activePage: WorkspacePage;
  onNavigate: (page: WorkspacePage) => void;
  onLogout: () => void;
};

const navItems = [
  { page: 'dashboard', label: 'Dashboard', icon: Grid2X2, tile: 'bg-qm-blue-tint text-qm-blue' },
  { page: 'masters', label: 'Masters', icon: Settings2, tile: 'bg-qm-amber-tint text-qm-amber' },
  { page: 'requests', label: 'Requests', icon: List, tile: 'bg-qm-violet-tint text-qm-violet' },
  { page: 'request', label: 'New request', icon: Plus, tile: 'bg-qm-green-tint text-qm-green' },
  { page: 'helpDesk', label: 'Help Desk', icon: Ticket, tile: 'bg-qm-blue-tint text-qm-blue' },
] as const;

export default function WorkspaceSidebar({ wide, expanded, drawerOpen, setExpanded, setDrawerOpen, menuWidth, requestCount, countFlash, activePage, onNavigate, onLogout }: WorkspaceSidebarProps) {
  const tabRef = useRef<HTMLButtonElement>(null);
  const closeDrawer = () => { setDrawerOpen(false); tabRef.current?.focus(); };

  return <>
    {!wide && drawerOpen && <button aria-label="Close navigation" onClick={closeDrawer} className="fixed inset-0 z-40 bg-black/30" />}
    <aside aria-label="Main navigation" aria-hidden={!wide && !drawerOpen} inert={!wide && !drawerOpen} className={`fixed bottom-0 top-16 z-40 flex flex-col border-r border-qm-border bg-qm-card transition-[width,transform] duration-300 motion-reduce:transition-none ${wide ? 'left-0' : 'left-0 shadow-xl'} ${wide || drawerOpen ? 'translate-x-0' : '-translate-x-full'}`} style={{ width: menuWidth, maxWidth: wide ? undefined : 'calc(100vw - 48px)' }}>
      <div className={`relative flex shrink-0 items-center justify-center border-b border-qm-border ${expanded || !wide ? 'h-24 px-12' : 'flex-col gap-2 py-3'}`}>
        {expanded || !wide
          ? <img src={vMarcLogo} alt="V-Marc logo" className="h-[72px] w-auto max-w-full object-contain dark:rounded-lg dark:bg-white dark:p-1.5" />
          : <img src={vMarcMark} alt="V-Marc logo" className="size-9 object-contain" />}
        <Button variant="outline" size="icon" aria-label={wide ? (expanded ? 'Collapse sidebar' : 'Expand sidebar') : 'Close sidebar'} aria-expanded={wide ? expanded : drawerOpen} onClick={() => wide ? setExpanded((value) => !value) : closeDrawer()} className={`${expanded || !wide ? 'absolute right-2 top-2 size-8' : 'size-9'} rounded-lg border-qm-border bg-qm-card text-qm-text hover:bg-qm-blue-tint`}>
          {wide ? (expanded ? <ChevronLeft /> : <ChevronRight />) : <X />}
        </Button>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-2">
        {navItems.map(({ page, label, icon: Icon, tile }) => {
          const active = page === activePage;
          return <button key={page} type="button" aria-current={active ? 'page' : undefined} aria-label={label} title={wide && !expanded ? label : undefined}
            onClick={() => { if (!active) onNavigate(page); if (!wide) closeDrawer(); }}
            className={`group relative flex h-11 w-full items-center rounded-[10px] text-sm font-semibold transition-colors ${expanded || !wide ? 'gap-3 px-3' : 'justify-center px-0'} ${active ? 'bg-qm-blue-tint text-qm-blue' : 'text-qm-muted hover:bg-qm-blue-tint hover:text-qm-text'}`}>
            {active && <span aria-hidden className="absolute inset-y-2 left-0 w-[3px] rounded-r-full bg-qm-blue" />}
            <span className={`relative flex size-7 shrink-0 items-center justify-center rounded-lg ${tile}`}><Icon aria-hidden className="size-[18px]" />{page === 'requests' && !expanded && wide && <span className={`absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full border border-qm-card px-1 text-[9px] font-bold ${countFlash ? 'animate-pulse bg-qm-blue text-white motion-reduce:animate-none' : 'bg-qm-page text-qm-muted'}`}>{requestCount}</span>}</span>
            {(expanded || !wide) && <span className="flex-1 text-left">{label}</span>}
            {page === 'requests' && (expanded || !wide) && <span className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${countFlash ? 'animate-pulse border-qm-blue bg-qm-blue text-white motion-reduce:animate-none' : 'border-qm-border bg-qm-page text-qm-muted'}`}>{requestCount}</span>}
          </button>;
        })}
      </nav>
      <div className="mt-auto border-t border-qm-border p-2">
        <button type="button" aria-label="Logout" title={wide && !expanded ? 'Logout' : undefined} onClick={onLogout}
          className={`flex h-10 w-full items-center rounded-[9px] text-[13px] font-semibold text-qm-muted transition-colors hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/40 dark:hover:text-rose-300 ${expanded || !wide ? 'gap-3 px-3' : 'justify-center px-0'}`}>
          <LogOut aria-hidden className="size-[18px] shrink-0" />
          {(expanded || !wide) && <span className="text-left">Logout</span>}
        </button>
      </div>
    </aside>
    {!wide && <button ref={tabRef} type="button" onClick={() => setDrawerOpen((value) => !value)} aria-expanded={drawerOpen} aria-label={drawerOpen ? 'Close menu' : 'Open menu'} className={`fixed top-1/2 z-50 flex -translate-y-1/2 items-center gap-1 rounded-r-lg bg-qm-blue px-2 py-3 text-xs font-semibold text-white shadow-lg transition-[left] duration-300 motion-reduce:transition-none ${drawerOpen ? 'left-[min(300px,calc(100vw-48px))]' : 'left-0'} [writing-mode:vertical-rl]`}><Menu className="size-4" />Menu</button>}
  </>;
}

