import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { masterOptionSeeds } from '@/data/masterOptionSeeds';
import { fetchMasterOptions, saveMasterOptions, type MasterOptionMap } from '@/lib/apiClient';

type OptionOverrides = MasterOptionMap;

type MasterOptionsApi = {
  getOptions: (key: string, parent?: string, fallback?: string[]) => string[];
  setOptions: (key: string, options: string[], parent?: string) => Promise<void>;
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

  useEffect(() => {
    let active = true;
    const savedLocalOptions = parseOverrides(window.localStorage.getItem('cism.master-options.v1'));
    fetchMasterOptions().then(async (savedDatabaseOptions) => {
      const merged = { ...savedDatabaseOptions };
      for (const [key, scopes] of Object.entries(savedLocalOptions)) {
        for (const [scope, options] of Object.entries(scopes)) {
          if (merged[key]?.[scope] !== undefined) continue;
          await saveMasterOptions(key, options, scope === '*' ? undefined : scope);
          merged[key] = { ...merged[key], [scope]: options };
        }
      }
      if (active) {
        setOverrides(merged);
        window.localStorage.removeItem('cism.master-options.v1');
      }
    }).catch((error) => {
      console.error('Could not load master options from the API.', error);
      if (active) {
        setOverrides(savedLocalOptions);
      }
    });
    return () => { active = false; };
  }, []);

  const value = useMemo<MasterOptionsApi>(() => ({
    getOptions: (key, parent, fallback = []) => {
      const scopes = overrides[key];
      const seededScopes = masterOptionSeeds[key];
      const scope = parent || '*';
      return scopes?.[scope] ?? (parent ? scopes?.['*'] : undefined) ?? seededScopes?.[scope] ?? (parent ? seededScopes?.['*'] : undefined) ?? fallback;
    },
    setOptions: async (key, options, parent) => {
      const scope = parent || '*';
      await saveMasterOptions(key, options, parent);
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
