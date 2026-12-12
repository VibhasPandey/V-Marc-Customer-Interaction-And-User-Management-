import { useCallback, useRef, type FocusEvent } from 'react';

/** Keep focused fields visible and bring a newly focused form card into view. */
export function useAutoScrollFormFocus() {
  const previousCard = useRef<HTMLElement | null>(null);

  return useCallback((event: FocusEvent<HTMLFormElement>) => {
    const field = event.target;
    if (!(field instanceof HTMLElement)) return;
    const card = field.closest<HTMLElement>('[data-form-card]');
    if (!card) return;

    const cardChanged = previousCard.current !== card;
    previousCard.current = card;

    window.requestAnimationFrame(() => {
      const behavior: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
      if (cardChanged) {
        card.scrollIntoView({ behavior, block: 'start' });
        return;
      }

      const bounds = field.getBoundingClientRect();
      const isVisible = bounds.top >= 96 && bounds.bottom <= window.innerHeight - 24;
      if (!isVisible) {
        field.style.scrollMarginTop = '6rem';
        field.scrollIntoView({ behavior, block: 'nearest' });
      }
    });
  }, []);
}
