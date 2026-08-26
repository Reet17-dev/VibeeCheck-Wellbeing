import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { VibeEntry } from '@/types';
import { storage, todayStr } from '@/lib/storage';
import { calculateVibeScore } from '@/lib/vibeScore';

interface EntriesContextValue {
  entries: VibeEntry[];
  addEntry: (data: Omit<VibeEntry, 'id' | 'vibeScore' | 'createdAt'>) => VibeEntry;
  updateEntry: (id: string, data: Partial<Omit<VibeEntry, 'id' | 'createdAt'>>) => void;
  deleteEntry: (id: string) => void;
  getTodayEntry: () => VibeEntry | undefined;
}

const EntriesContext = createContext<EntriesContextValue | null>(null);

export function EntriesProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<VibeEntry[]>(() => storage.getEntries());

  useEffect(() => {
    storage.saveEntries(entries);
  }, [entries]);

  const addEntry: EntriesContextValue['addEntry'] = (data) => {
    const score = calculateVibeScore(data.studyHours, data.sleepHours, data.mood, entries);
    const entry: VibeEntry = {
      ...data,
      id: crypto.randomUUID(),
      vibeScore: score,
      createdAt: Date.now(),
    };
    setEntries((prev) => [...prev, entry].sort((a, b) => a.date.localeCompare(b.date)));
    return entry;
  };

  const updateEntry: EntriesContextValue['updateEntry'] = (id, data) => {
    setEntries((prev) => {
      const existing = prev.find((e) => e.id === id);
      if (!existing) return prev;
      const merged = { ...existing, ...data };
      const others = prev.filter((e) => e.id !== id);
      const score = calculateVibeScore(merged.studyHours, merged.sleepHours, merged.mood, others);
      const updated = { ...merged, vibeScore: score };
      return [...others, updated].sort((a, b) => a.date.localeCompare(b.date));
    });
  };

  const deleteEntry: EntriesContextValue['deleteEntry'] = (id) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const getTodayEntry = () => entries.find((e) => e.date === todayStr());

  return (
    <EntriesContext.Provider value={{ entries, addEntry, updateEntry, deleteEntry, getTodayEntry }}>
      {children}
    </EntriesContext.Provider>
  );
}

export function useEntries() {
  const ctx = useContext(EntriesContext);
  if (!ctx) throw new Error('useEntries must be used within EntriesProvider');
  return ctx;
}
