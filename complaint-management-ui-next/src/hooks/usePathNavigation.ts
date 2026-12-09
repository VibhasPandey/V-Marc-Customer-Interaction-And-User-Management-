import { useEffect, useState } from 'react';

export function usePathNavigation() {
  const [route, setRoute] = useState(() => window.location.pathname);

  useEffect(() => {
    const syncRoute = () => setRoute(window.location.pathname);
    window.addEventListener('popstate', syncRoute);
    return () => window.removeEventListener('popstate', syncRoute);
  }, []);

  const navigate = (nextRoute: string) => {
    if (window.location.pathname !== nextRoute) window.history.pushState({}, '', nextRoute);
    setRoute(nextRoute);
  };

  return { route, navigate };
}
