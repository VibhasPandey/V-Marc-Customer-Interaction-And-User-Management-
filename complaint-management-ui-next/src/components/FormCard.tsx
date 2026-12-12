import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cx } from '@/config/requestFormStyles';

export type FormCardAccent = 'blue' | 'green' | 'violet' | 'amber' | 'slate' | 'pink';

const accents: Record<FormCardAccent, { strip: string; header: string; icon: string; number: string }> = {
  blue: { strip: 'bg-qm-blue', header: 'from-qm-blue-tint', icon: 'bg-qm-blue text-white ring-qm-blue dark:text-qm-page', number: 'border-qm-blue/30 text-qm-blue' },
  green: { strip: 'bg-qm-green', header: 'from-qm-green-tint', icon: 'bg-qm-green text-white ring-qm-green dark:text-qm-page', number: 'border-qm-green/30 text-qm-green' },
  violet: { strip: 'bg-qm-violet', header: 'from-qm-violet-tint', icon: 'bg-qm-violet text-white ring-qm-violet dark:text-qm-page', number: 'border-qm-violet/30 text-qm-violet' },
  amber: { strip: 'bg-qm-amber', header: 'from-qm-amber-tint', icon: 'bg-qm-amber text-white ring-qm-amber dark:text-qm-page', number: 'border-qm-amber/30 text-qm-amber' },
  slate: { strip: 'bg-qm-slate', header: 'from-qm-slate-tint', icon: 'bg-qm-slate text-white ring-qm-slate dark:text-qm-page', number: 'border-qm-slate/30 text-qm-slate' },
  pink: { strip: 'bg-pink-300 dark:bg-pink-700', header: 'from-pink-50 dark:from-pink-950/40', icon: 'bg-pink-600 text-white ring-pink-600 dark:bg-pink-300 dark:text-qm-page', number: 'border-pink-300/50 text-pink-600 dark:border-pink-300/30 dark:text-pink-300' },
};

export type FormCardProps = {
  n: number;
  accent: FormCardAccent;
  icon: LucideIcon;
  title: string;
  description: string;
  children: ReactNode;
  className?: string;
};

/** Shared two-part card used by request and help desk forms. */
export function FormCard({ n, accent, icon: Icon, title, description, children, className }: FormCardProps) {
  const colors = accents[accent];
  const titleId = `section-${n}-title`;

  return (
    <section aria-labelledby={titleId} data-form-card style={{ containerType: 'inline-size' }} className={cx('scroll-mt-24 overflow-hidden rounded-xl border border-qm-border bg-qm-card shadow-[0_1px_2px_rgba(23,36,59,0.05)] dark:shadow-none', className)}>
      <header className={cx('relative flex items-center gap-3 border-b border-qm-border bg-linear-to-r to-qm-card py-3.5 pl-5 pr-4', colors.header)}>
        <span aria-hidden className={cx('absolute inset-y-0 left-0 w-1', colors.strip)} />
        <span className={cx('flex size-9 shrink-0 items-center justify-center rounded-[10px] shadow-sm ring-1', colors.icon)}>
          <Icon className="size-[18px]" aria-hidden />
        </span>
        <div className="min-w-0">
          <h2 id={titleId} className="text-[15px] font-bold leading-5 text-qm-text">{title}</h2>
          <p className="text-xs leading-4 text-qm-muted">{description}</p>
        </div>
        <span aria-hidden className={cx('ml-auto flex size-7 shrink-0 items-center justify-center rounded-full border bg-qm-card text-[11px] font-bold', colors.number)}>
          {String(n).padStart(2, '0')}
        </span>
      </header>
      <div className="request-fields-grid grid grid-cols-1 gap-x-4 gap-y-4 p-5">{children}</div>
    </section>
  );
}
