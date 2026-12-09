import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { cx, pageGutter } from '@/config/requestFormStyles';

type FormActionBarProps = {
  onCancel: () => void;
  onReset: () => void;
  submitLabel: string;
  /** The form's page width, e.g. `max-w-[1500px]`. */
  maxWidthClass: string;
  /** Optional left-aligned content, such as the complaint checklist. */
  leading?: ReactNode;
  showReset?: boolean;
};

export default function FormActionBar({ onCancel, onReset, submitLabel, maxWidthClass, leading, showReset = true }: FormActionBarProps) {
  return (
    <div className="sticky bottom-0 z-20 border-t border-qm-border bg-qm-card/90 backdrop-blur-md">
      <div className={cx('mx-auto flex w-full', maxWidthClass, 'flex-col gap-3 py-3', pageGutter)}>
        <div className="flex items-center justify-end gap-2.5 max-[719px]:[&>button]:flex-1">
          {leading}
          <Button type="button" variant="ghost" className="h-10 rounded-[9px] px-4 text-[13px] font-semibold text-qm-muted hover:bg-qm-page hover:text-qm-text" onClick={onCancel}>
            Cancel
          </Button>
          {showReset && <Button type="button" variant="outline" className="h-10 rounded-[9px] border-qm-input bg-qm-card px-4 text-[13px] font-semibold text-qm-text hover:bg-qm-page" onClick={onReset}>
            Reset form
          </Button>}
          <Button type="submit" className="h-10 rounded-[9px] bg-qm-blue px-5 text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(40,100,232,0.28)] transition-all hover:bg-qm-blue/90 focus-visible:ring-qm-blue/40 active:scale-[0.99]">
            {submitLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
