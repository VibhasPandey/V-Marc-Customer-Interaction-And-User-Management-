import { useEffect, useState } from 'react';

export function useWorkspaceSidebar() {
  const [wide, setWide] = useState(() => window.innerWidth >= 1200);
  const [expanded, setExpanded] = useState(() => window.innerWidth >= 1500);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const updateLayout = () => {
      const isWide = window.innerWidth >= 1200;
      setWide(isWide);
      if (!isWide) setDrawerOpen(false);
    };
    window.addEventListener('resize', updateLayout);
    return () => window.removeEventListener('resize', updateLayout);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [drawerOpen]);

  return { wide, expanded, drawerOpen, setExpanded, setDrawerOpen, menuWidth: wide ? (expanded ? 300 : 56) : 300 };
}
