export interface VibeEntry {
  id: string;
  date: string; // YYYY-MM-DD
  studyHours: number;
  sleepHours: number;
  mood: number; // 1-10
  note: string;
  vibeScore: number;
  createdAt: number;
}

export interface User {
  name: string;
  email: string;
}

export interface Goals {
  weeklyStudyHours: number;
  dailySleepHours: number;
  targetMood: number;
}

export interface Preferences {
  notifications: boolean;
  theme: 'dark';
}

export type VibeState = 'balanced' | 'attention' | 'recovery';

export interface VibeAnalysis {
  score: number;
  state: VibeState;
  label: string;
  emoji: string;
  color: string;
  explanation: string;
  recommendation: string;
}

export interface WeeklyReport {
  overallScore: number;
  biggestWin: string;
  areaToImprove: string;
  nextWeekRecommendation: string;
  hasData: boolean;
}
