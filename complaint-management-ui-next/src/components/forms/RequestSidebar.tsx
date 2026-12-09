import { Circle, CircleCheck, Lightbulb } from 'lucide-react';
import { cx } from '@/config/requestFormStyles';

export type ChecklistItem = { label: string; done: boolean };

type RequestSidebarProps = {
  completed: number;
  total: number;
  items: ChecklistItem[];
  tip: string;
};

function SidebarCard({ children }: { children: React.ReactNode }) {
  return <div className="rounded-xl border border-qm-border bg-qm-card p-4 shadow-[0_1px_2px_rgba(23,36,59,0.05)] dark:shadow-none">{children}</div>;
}

export default function RequestSidebar({ completed, total, items, tip }: RequestSidebarProps) {
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <aside aria-label="Request summary" className="grid gap-4 min-[720px]:grid-cols-3 min-[1200px]:sticky min-[1200px]:top-20 min-[1200px]:grid-cols-1">
      <SidebarCard>
        <h3 className="text-sm font-bold text-qm-text">Request overview</h3>
        <div className="mt-3 flex items-baseline justify-between text-xs">
          <span className="font-semibold text-qm-muted">Required fields completed</span>
          <span className="font-bold text-qm-text">{percent}%</span>
        </div>
        <div
          role="progressbar"
          aria-label="Required fields completed"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={completed}
          aria-valuetext={`${completed} of ${total} required fields completed`}
          className="mt-2 h-2 overflow-hidden rounded-full bg-qm-blue-tint"
        >
          <div className="h-full rounded-full bg-qm-blue transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${percent}%` }} />
        </div>
        <p className="mt-2 text-[11px] text-qm-muted">{completed} of {total} required fields completed</p>
      </SidebarCard>

      <SidebarCard>
        <h3 className="text-sm font-bold text-qm-text">Before you submit</h3>
        <ul className="mt-3 space-y-2.5">
          {items.map((item) => (
            <li key={item.label} className="flex items-start gap-2.5 text-xs leading-4 text-qm-text">
              {item.done ? <CircleCheck aria-hidden className="mt-px size-4 shrink-0 text-qm-success" /> : <Circle aria-hidden className="mt-px size-4 shrink-0 text-qm-placeholder" />}
              <span>
                {item.label}
                <span className="sr-only">{item.done ? ' — done' : ' — pending'}</span>
              </span>
            </li>
          ))}
        </ul>
      </SidebarCard>

      <div className="rounded-xl border border-qm-blue/20 bg-qm-blue-tint p-4">
        <h3 className="flex items-center gap-1.5 text-sm font-bold text-qm-blue">
          <Lightbulb aria-hidden className="size-4" />
          Helpful tip
        </h3>
        <p className="mt-1.5 text-xs leading-5 text-qm-text">{tip}</p>
      </div>
    </aside>
  );
}

/** Compact progress bar used in the request information strip. */
export function RequestProgress({ completed, total, className }: { completed: number; total: number; className?: string }) {
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  return (
    <div className={cx('min-w-0', className)}>
      <div className="flex items-baseline justify-between text-[11px]">
        <span className="font-semibold text-qm-muted">Required fields completed</span>
        <span className="font-bold text-qm-text">{percent}%</span>
      </div>
      <div
        role="progressbar"
        aria-label="Required fields completed"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={completed}
        aria-valuetext={`${completed} of ${total} required fields completed`}
        className="mt-1.5 h-2 overflow-hidden rounded-full bg-qm-blue-tint"
      >
        <div className="h-full rounded-full bg-qm-blue transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

/** Inline "Before you submit" checklist used in the sticky action bar. */
export function RequestChecklist({ items, className }: { items: ChecklistItem[]; className?: string }) {
  return (
    <ul aria-label="Before you submit" className={cx('flex flex-wrap items-center gap-x-4 gap-y-1', className)}>
      {items.map((item) => (
        <li key={item.label} className={cx('flex items-center gap-1.5 text-xs', item.done ? 'text-qm-text' : 'text-qm-muted')}>
          {item.done ? <CircleCheck aria-hidden className="size-4 shrink-0 text-qm-success" /> : <Circle aria-hidden className="size-4 shrink-0 text-qm-placeholder" />}
          <span>
            {item.label}
            <span className="sr-only">{item.done ? ' — done' : ' — pending'}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}