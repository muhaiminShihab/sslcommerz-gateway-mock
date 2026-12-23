import { createContext, useMemo, useState, type ReactNode } from 'react';
import { DEFAULT_SANDBOX_SETTINGS } from '@/data/sandbox';
import type { SandboxSettings } from '@/types';

export interface SandboxContextValue {
  settings: SandboxSettings;
  updateSettings: (changes: Partial<SandboxSettings>) => void;
  isPanelOpen: boolean;
  setPanelOpen: (open: boolean) => void;
}

export const SandboxContext = createContext<SandboxContextValue | null>(null);

export function SandboxProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(DEFAULT_SANDBOX_SETTINGS);
  const [isPanelOpen, setPanelOpen] = useState(false);

  const value = useMemo<SandboxContextValue>(
    () => ({
      settings,
      updateSettings: (changes) => setSettings((current) => ({ ...current, ...changes })),
      isPanelOpen,
      setPanelOpen,
    }),
    [settings, isPanelOpen],
  );

  return <SandboxContext value={value}>{children}</SandboxContext>;
}
