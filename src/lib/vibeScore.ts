import type { VibeEntry, VibeAnalysis, VibeState } from '@/types';

function clamp(n: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, n));
}

function sleepScore(hours: number): number {
  // Optimal 7-9 hours; penalize for too little or too much
  if (hours >= 7 && hours <= 9) return 100;
  if (hours >= 6 && hours < 7) return 80;
  if (hours > 9 && hours <= 10) return 85;
  if (hours >= 5 && hours < 6) return 55;
  if (hours > 10) return 70;
  if (hours >= 4 && hours < 5) return 35;
  return 20;
}

function moodScore(mood: number): number {
  // mood is 1-10
  return clamp(((mood - 1) / 9) * 100);
}

function studyBalanceScore(hours: number): number {
  // Optimal 2-6 hours; reward balance, not excess
  if (hours >= 2 && hours <= 6) return 100;
  if (hours >= 1 && hours < 2) return 75;
  if (hours > 6 && hours <= 8) return 80;
  if (hours > 8 && hours <= 10) return 55;
  if (hours > 10) return 35;
  if (hours >= 0.5 && hours < 1) return 60;
  return 45;
}

function consistencyScore(entries: VibeEntry[]): number {
  // Look at last 7 entries; reward regular check-ins and stable sleep
  const recent = entries.slice(-7);
  if (recent.length < 2) return 60;
  const sleeps = recent.map((e) => e.sleepHours);
  const avgSleep = sleeps.reduce((a, b) => a + b, 0) / sleeps.length;
  const variance =
    sleeps.reduce((acc, s) => acc + Math.pow(s - avgSleep, 2), 0) / sleeps.length;
  const stdDev = Math.sqrt(variance);
  // Lower variance = higher consistency; also reward having more entries
  const regularity = clamp(100 - stdDev * 20);
  const completeness = clamp((recent.length / 7) * 100);
  return clamp(regularity * 0.6 + completeness * 0.4);
}

export function calculateVibeScore(
  studyHours: number,
  sleepHours: number,
  mood: number,
  history: VibeEntry[]
): number {
  const s = sleepScore(sleepHours);
  const m = moodScore(mood);
  const b = studyBalanceScore(studyHours);
  const c = consistencyScore(history);
  // Weighted: sleep and mood matter most, then balance, then consistency
  return Math.round(clamp(s * 0.3 + m * 0.3 + b * 0.25 + c * 0.15));
}

export function getVibeState(score: number): { state: VibeState; label: string; emoji: string; color: string } {
  if (score >= 80) {
    return { state: 'balanced', label: 'Balanced', emoji: '🟢', color: '#22C55E' };
  }
  if (score >= 50) {
    return { state: 'attention', label: 'Needs Attention', emoji: '🟡', color: '#F59E0B' };
  }
  return { state: 'recovery', label: 'Recovery Recommended', emoji: '🔴', color: '#EF4444' };
}

export function analyzeVibe(
  studyHours: number,
  sleepHours: number,
  mood: number,
  history: VibeEntry[]
): VibeAnalysis {
  const score = calculateVibeScore(studyHours, sleepHours, mood, history);
  const { state, label, emoji, color } = getVibeState(score);

  const issues: string[] = [];
  const recs: string[] = [];

  if (sleepHours < 7) {
    issues.push('your sleep has been below the recommended 7 hours');
    recs.push('prioritize at least 7 hours of rest tonight');
  }
  if (sleepHours > 9) {
    issues.push('you are sleeping more than typical, which can affect energy');
    recs.push('aim for a consistent 7–9 hour sleep window');
  }
  if (studyHours > 8) {
    issues.push('your study hours are quite high');
    recs.push('consider taking short breaks to maintain focus and avoid burnout');
  }
  if (studyHours < 1) {
    issues.push('your study time has been low recently');
    recs.push('try a short focused session to build momentum');
  }
  if (mood <= 4) {
    issues.push('your mood is on the lower side today');
    recs.push('take time for something you enjoy, and be kind to yourself');
  }
  if (issues.length === 0) {
    issues.push('your study, sleep, and mood are well balanced');
    recs.push('keep up your current routine and check in again tomorrow');
  }

  const explanation = `Based on today's check-in, ${issues[0]}.`;
  const recommendation = recs[0].charAt(0).toUpperCase() + recs[0].slice(1) + '.';

  return { score, state, label, emoji, color, explanation, recommendation };
}
