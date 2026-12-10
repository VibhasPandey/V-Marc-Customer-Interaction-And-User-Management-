import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { masterOptionSeeds } from '@/data/masterOptionSeeds';

const STORAGE_KEY = 'cism.master-options.v1';
type OptionOverrides = Record<string, Record<string, string[]>>;

type MasterOptionsApi = {
  getOptions: (key: string, parent?: string, fallback?: string[]) => string[];
  setOptions: (key: string, options: string[], parent?: string) => void;
};

const MasterOptionsContext = createContext<MasterOptionsApi | null>(null);

function parseOverrides(value: string | null): OptionOverrides {
  if (!value) return {};
  try {
    const parsed: unknown = JSON.parse(value);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return Object.fromEntries(
      Object.entries(parsed).flatMap(([key, scopes]) => {
        if (!scopes || typeof scopes !== 'object' || Array.isArray(scopes)) return [];
        const validScopes = Object.fromEntries(
          Object.entries(scopes).filter((entry): entry is [string, string[]] =>
            Array.isArray(entry[1]) && entry[1].every((option) => typeof option === 'string'),
          ),
        );
        return [[key, validScopes]];
      }),
    );
  } catch {
    return {};
  }
}

export function MasterOptionsProvider({ children }: { children: ReactNode }) {
  const [overrides, setOverrides] = useState<OptionOverrides>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setOverrides(parseOverrides(window.localStorage.getItem(STORAGE_KEY)));
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
  }, [overrides, ready]);

  const value = useMemo<MasterOptionsApi>(() => ({
    getOptions: (key, parent, fallback = []) => {
      const scopes = overrides[key];
      const seededScopes = masterOptionSeeds[key];
      const scope = parent || '*';
      return scopes?.[scope] ?? (parent ? scopes?.['*'] : undefined) ?? seededScopes?.[scope] ?? (parent ? seededScopes?.['*'] : undefined) ?? fallback;
    },
    setOptions: (key, options, parent) => {
      const scope = parent || '*';
      setOverrides((current) => ({
        ...current,
        [key]: { ...current[key], [scope]: [...options] },
      }));
    },
  }), [overrides]);

  return <MasterOptionsContext.Provider value={value}>{children}</MasterOptionsContext.Provider>;
}

export function useMasterOptions() {
  const value = useContext(MasterOptionsContext);
  if (!value) throw new Error('useMasterOptions must be used inside MasterOptionsProvider');
  return value;
}
