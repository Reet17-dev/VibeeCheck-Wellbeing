import type { VibeEntry, User, Goals, Preferences } from '@/types';

const KEYS = {
  entries: 'vibecheck_entries',
  user: 'vibecheck_user',
  goals: 'vibecheck_goals',
  preferences: 'vibecheck_preferences',
} as const;

const VIBECHECK_KEYS = Object.values(KEYS);

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export const storage = {
  getEntries(): VibeEntry[] {
    return read<VibeEntry[]>(KEYS.entries, []);
  },
  saveEntries(entries: VibeEntry[]): void {
    write(KEYS.entries, entries);
  },

  getUser(): User | null {
    return read<User | null>(KEYS.user, null);
  },
  saveUser(user: User): void {
    write(KEYS.user, user);
  },
  clearUser(): void {
    localStorage.removeItem(KEYS.user);
  },

  getGoals(): Goals {
    return read<Goals>(KEYS.goals, {
      weeklyStudyHours: 35,
      dailySleepHours: 8,
      targetMood: 7,
    });
  },
  saveGoals(goals: Goals): void {
    write(KEYS.goals, goals);
  },

  getPreferences(): Preferences {
    return read<Preferences>(KEYS.preferences, {
      notifications: true,
      theme: 'dark',
    });
  },
  savePreferences(prefs: Preferences): void {
    write(KEYS.preferences, prefs);
  },

  resetAll(): void {
    VIBECHECK_KEYS.forEach((k) => localStorage.removeItem(k));
  },
};

export function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

export function dateStr(d: Date): string {
  return d.toISOString().slice(0, 10);
}
