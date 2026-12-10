import { ArrowRight, ChevronDown, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import vMarcLogo from '@/assets/v-marc-logo-full.png';

type EntryPageProps = { isDark: boolean; onToggleTheme: () => void; onEnter: () => void };

export default function EntryPage({ isDark, onToggleTheme, onEnter }: EntryPageProps) {
  return (
    <div className="relative flex min-h-screen items-center justify-center bg-linear-to-br from-qm-blue-tint via-qm-page to-qm-amber-tint px-4 py-8">
      <Button variant="outline" size="icon" onClick={onToggleTheme} aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'} className="hidden absolute right-5 top-5 size-11 rounded-[20px] border-[#22C55E]/25 bg-background/80 backdrop-blur">{isDark ? <Sun /> : <Moon />}</Button>
      <main className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-qm-border bg-qm-card shadow-2xl min-[900px]:grid-cols-[1.1fr_1fr]">
        <section className="order-2 flex flex-col justify-center bg-linear-to-br from-[#7F1D24] via-[#C9202A] to-[#D9560F] p-8 text-white min-[900px]:order-1 min-[900px]:p-12">
          <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">A better way to<br />manage every query.</h1>
          <p className="mt-5 max-w-sm text-base leading-7">One place for your team to register, route, and follow up on every request.</p>
          <p className="mt-8 border-t border-white/30 pt-4 text-sm font-semibold">Customer Interaction and Service Management</p>
        </section>
        <section className="order-1 flex flex-col items-center justify-center p-7 min-[900px]:order-2 min-[900px]:p-12">
          <img src={vMarcLogo} alt="V-Marc logo" className="mb-8 w-56 max-w-full dark:rounded-2xl dark:bg-white dark:p-4" />
          <div className="w-full max-w-sm">
          <label htmlFor="department" className="mb-2 block text-left text-sm font-medium">Choose your department</label>
          <div className="relative">
            <select id="department" className="h-12 w-full appearance-none rounded-xl border border-input bg-background px-3 pr-10 text-sm outline-none focus-visible:border-qm-blue/60 focus-visible:ring-[3px] focus-visible:ring-qm-blue/20">
              <option>HR</option>
            </select>
            <ChevronDown aria-hidden className="pointer-events-none absolute right-3 top-4 size-4 text-muted-foreground" />
          </div>
          <Button onClick={onEnter} className="mt-4 h-12 w-full gap-2 rounded-xl text-base font-semibold shadow-md">Enter workspace <ArrowRight className="size-4" /></Button>
          </div>
          <p className="mt-6 text-xs text-muted-foreground">Secure workspace {'\u00B7'} Human Resources</p>
        </section>
      </main>
    </div>
  );
}

