import { ArrowRight, ChevronDown, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import vMarcLogo from '@/assets/v-marc-india-ltd--600.png';

type EntryPageProps = { isDark: boolean; onToggleTheme: () => void; onEnter: () => void };

export default function EntryPage({ isDark, onToggleTheme, onEnter }: EntryPageProps) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-5">
      <div aria-hidden className="pointer-events-none fixed inset-0 opacity-70" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, color-mix(in oklab, var(--primary) 12%, transparent) 1px, transparent 0)', backgroundSize: '22px 22px', maskImage: 'radial-gradient(ellipse 75% 65% at 50% 30%, black 25%, transparent 100%)' }} />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-96" style={{ background: 'radial-gradient(ellipse 45% 100% at 50% 0%, color-mix(in oklab, var(--primary) 10%, transparent), transparent)' }} />
      <Button variant="outline" size="icon" onClick={onToggleTheme} aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'} className="hidden absolute right-5 top-5 size-11 rounded-[20px] border-[#22C55E]/25 bg-background/80 backdrop-blur">{isDark ? <Sun /> : <Moon />}</Button>
      <main className="relative z-10 flex w-full max-w-lg flex-col items-center text-center">
        <img src={vMarcLogo} alt="V-Marc logo" className="mb-7 size-14 rounded-[20px] object-cover" />
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Customer Interaction and Service Management</p>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">A better way to<br />manage every query.</h1>
        <p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground">One place for your team to register, route, and follow up on every request.</p>
        <Card className="mt-9 w-full gap-0 rounded-[20px] border border-[#22C55E]/15 bg-card/90 p-5 backdrop-blur-sm sm:p-6">
          <label htmlFor="department" className="mb-2 block text-left text-sm font-medium">Choose your department</label>
          <div className="relative">
            <select id="department" className="h-11 w-full appearance-none rounded-2xl border border-input bg-background px-3 pr-10 text-sm outline-none focus-visible:border-qm-blue/60 focus-visible:ring-[3px] focus-visible:ring-qm-blue/20">
              <option>HR</option>
            </select>
            <ChevronDown aria-hidden className="pointer-events-none absolute right-3 top-3 size-4 text-muted-foreground" />
          </div>
          <Button onClick={onEnter} className="mt-3 h-11 w-full gap-2 rounded-2xl">Enter workspace <ArrowRight className="size-4" /></Button>
        </Card>
        <p className="mt-6 text-xs text-muted-foreground">Secure workspace {'\u00B7'} Human Resources</p>
      </main>
    </div>
  );
}
