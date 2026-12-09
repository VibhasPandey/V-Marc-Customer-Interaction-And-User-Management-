export const cx = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(' ');
export const enter = 'animate-in fade-in slide-in-from-bottom-2 duration-500 motion-reduce:animate-none';
export const pageGutter = 'px-4 min-[720px]:px-8 min-[1200px]:px-9';
export const controlBase = 'h-10 w-full rounded-lg border border-qm-input bg-qm-card px-3 text-sm text-qm-text shadow-none placeholder:text-qm-placeholder focus-visible:border-qm-blue/60 focus-visible:ring-[3px] focus-visible:ring-qm-blue/20 aria-invalid:border-qm-error aria-invalid:ring-qm-error/20 read-only:cursor-default read-only:bg-qm-page read-only:text-qm-muted disabled:cursor-not-allowed disabled:opacity-60';
export const areaBase = 'min-h-[85px] w-full resize-y rounded-lg border border-qm-input bg-qm-card px-3 py-2.5 text-sm text-qm-text shadow-none placeholder:text-qm-placeholder focus-visible:border-qm-blue/60 focus-visible:ring-[3px] focus-visible:ring-qm-blue/20 aria-invalid:border-qm-error aria-invalid:ring-qm-error/20';
export const selectBase = `${controlBase} justify-between data-[size=default]:h-10 data-[placeholder]:text-qm-placeholder`;
export const reveal = 'animate-in fade-in slide-in-from-top-1 duration-300 motion-reduce:animate-none';
export const span2 = 'min-[720px]:col-span-2';
export const spanAll = 'col-span-full';
export const a11y = (id: string, error?: string, required?: boolean) => ({
  'aria-invalid': error ? true : undefined,
  'aria-describedby': error ? `${id}-error` : undefined,
  'aria-required': required ? true : undefined,
});
