import type { ReactNode } from 'react';
import { Bell, Moon, Search, Sun, UsersCollaboration } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import vMarcLogo from '@/assets/v-marc-mark.png';

type WorkspaceHeaderProps = {
  isDark: boolean;
  onToggleTheme: () => void;
  backButton: ReactNode;
  centerContent?: ReactNode;
};

export default function WorkspaceHeader({ isDark, onToggleTheme, backButton, centerContent }: WorkspaceHeaderProps) {
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 h-16 border-b border-qm-border bg-qm-card">
        <div className="relative flex h-full items-center gap-3 px-4 min-[720px]:px-6">
          {/* {backButton} */}
          <div className="flex min-w-0 shrink-0 items-center gap-3">
            <img src={vMarcLogo} alt="V-Marc" className="size-10 shrink-0 object-contain min-[1200px]:hidden" />
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-[13px] bg-qm-blue text-white shadow-[0_4px_12px_rgba(40,100,232,0.24)]">
                <UsersCollaboration aria-hidden className="size-[22px]" />
              </span>
              <div className="min-w-0">
                <p className="text-[23px] font-black leading-none tracking-[0.06em] text-qm-text">CISM</p>
                <p className="mt-1.5 hidden truncate text-[10px] font-semibold leading-none tracking-[0.035em] text-qm-muted min-[900px]:block">Customer Interaction &amp; Service Management</p>
              </div>
            </div>
          </div>
          {centerContent ?? <form className="mx-auto w-full min-w-0 max-w-105 min-[720px]:absolute min-[720px]:left-1/2 min-[720px]:w-[min(420px,38vw)] min-[720px]:-translate-x-1/2" onSubmit={(event) => event.preventDefault()}>
            <div className="relative"><Search aria-hidden className="absolute left-4 top-3 size-4 text-qm-placeholder" /><Input aria-label="Search" placeholder="Search" className="h-10 rounded-full border-qm-input bg-qm-page pl-10 focus-visible:border-qm-blue/60 focus-visible:ring-[3px] focus-visible:ring-qm-blue/20 focus-visible:bg-qm-card" /></div>
          </form>}
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <Button variant="ghost" size="icon" aria-label="Notifications" className="size-9 rounded-lg text-qm-muted hover:bg-qm-blue-tint hover:text-qm-blue"><Bell className="size-4" /></Button>
            <span className="inline-flex h-8 items-center gap-2 rounded-full border border-qm-border bg-qm-page px-3 text-xs font-semibold max-[599px]:px-2"><span className="size-1.5 rounded-full bg-qm-green" /><span className="max-[599px]:sr-only">HR Team</span></span>
            <Button variant="outline" size="icon" onClick={onToggleTheme} aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'} className="hidden size-9 rounded-lg border-qm-border bg-qm-card text-qm-text hover:bg-qm-blue-tint">{isDark ? <Sun /> : <Moon />}</Button>
          </div>
        </div>
      </header>
      <div aria-hidden className="h-16" />
    </>
  );
}

