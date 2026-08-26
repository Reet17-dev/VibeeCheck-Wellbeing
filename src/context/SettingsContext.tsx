import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { Goals, Preferences } from '@/types';
import { storage } from '@/lib/storage';

interface SettingsContextValue {
  goals: Goals;
  setGoals: (g: Goals) => void;
  preferences: Preferences;
  setPreferences: (p: Preferences) => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [goals, setGoalsState] = useState<Goals>(() => storage.getGoals());
  const [preferences, setPrefsState] = useState<Preferences>(() => storage.getPreferences());

  useEffect(() => {
    storage.saveGoals(goals);
  }, [goals]);
  useEffect(() => {
    storage.savePreferences(preferences);
  }, [preferences]);

  return (
    <SettingsContext.Provider
      value={{
        goals,
        setGoals: setGoalsState,
        preferences,
        setPreferences: setPrefsState,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}
