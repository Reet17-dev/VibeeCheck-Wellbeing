import type { VibeEntry, WeeklyReport } from '@/types';
import { getVibeState } from './vibeScore';

function avg(nums: number[]): number {
  if (nums.length === 0) return 0;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

export function getWeeklyEntries(entries: VibeEntry[]): VibeEntry[] {
  const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  return entries.filter((e) => new Date(e.date).getTime() >= sevenDaysAgo);
}

export function generateWeeklyReport(entries: VibeEntry[]): WeeklyReport {
  const weekly = getWeeklyEntries(entries);
  if (weekly.length === 0) {
    return {
      overallScore: 0,
      biggestWin: '',
      areaToImprove: '',
      nextWeekRecommendation: '',
      hasData: false,
    };
  }

  const overallScore = Math.round(avg(weekly.map((e) => e.vibeScore)));
  const avgStudy = avg(weekly.map((e) => e.studyHours));
  const avgSleep = avg(weekly.map((e) => e.sleepHours));
  const avgMood = avg(weekly.map((e) => e.mood));

  // Biggest win: find the best-performing metric
  const metrics = [
    { name: 'sleep', value: avgSleep, target: 8, label: 'sleep consistency' },
    { name: 'mood', value: avgMood, target: 8, label: 'mood stability' },
    { name: 'study', value: avgStudy, target: 5, label: 'study balance' },
  ];
  const best = metrics.reduce((a, b) =>
    a.value / a.target > b.value / b.target ? a : b
  );
  const worst = metrics.reduce((a, b) =>
    a.value / a.target < b.value / b.target ? a : b
  );

  let biggestWin = '';
  if (best.name === 'sleep') biggestWin = `Great sleep — averaging ${avgSleep.toFixed(1)} hours.`;
  else if (best.name === 'mood') biggestWin = `Strong mood — averaging ${avgMood.toFixed(1)}/10.`;
  else biggestWin = `Balanced study — averaging ${avgStudy.toFixed(1)} hours.`;

  let areaToImprove = '';
  if (worst.name === 'sleep') areaToImprove = `Sleep — aim for 7–9 hours consistently.`;
  else if (worst.name === 'mood') areaToImprove = `Mood — make time for activities you enjoy.`;
  else areaToImprove = `Study balance — find a sustainable daily rhythm.`;

  let nextWeekRecommendation = '';
  const state = getVibeState(overallScore);
  if (state.state === 'balanced') {
    nextWeekRecommendation = `Keep your current rhythm — you're in a great balance.`;
  } else if (state.state === 'attention') {
    nextWeekRecommendation = `Small adjustments to ${worst.label} could lift your Vibe Score notably.`;
  } else {
    nextWeekRecommendation = `Focus on recovery this week — prioritize ${worst.label} above productivity goals.`;
  }

  return { overallScore, biggestWin, areaToImprove, nextWeekRecommendation, hasData: true };
}

export interface SmartInsight {
  text: string;
  action: string;
}

export function generateSmartInsights(entries: VibeEntry[]): SmartInsight[] {
  if (entries.length < 3) return [];

  const recent = entries.slice(-7);
  const insights: SmartInsight[] = [];

  // Trend: study up while sleep/mood down
  if (recent.length >= 4) {
    const firstHalf = recent.slice(0, Math.floor(recent.length / 2));
    const secondHalf = recent.slice(Math.floor(recent.length / 2));
    const studyChange = avg(secondHalf.map((e) => e.studyHours)) - avg(firstHalf.map((e) => e.studyHours));
    const sleepChange = avg(secondHalf.map((e) => e.sleepHours)) - avg(firstHalf.map((e) => e.sleepHours));
    const moodChange = avg(secondHalf.map((e) => e.mood)) - avg(firstHalf.map((e) => e.mood));

    if (studyChange > 1.5 && sleepChange < -0.5) {
      insights.push({
        text: 'Your study hours are increasing while your sleep is decreasing. This pattern often leads to burnout over time.',
        action: 'Consider reducing your workload slightly and prioritizing recovery.',
      });
    }
    if (studyChange > 1.5 && moodChange < -1) {
      insights.push({
        text: 'Your study hours are increasing while your mood is declining. Pushing harder may not be helping right now.',
        action: 'Take a short break and revisit your routine with balance in mind.',
      });
    }
    if (sleepChange < -1) {
      insights.push({
        text: `Your sleep has dropped by ${Math.abs(sleepChange).toFixed(1)} hours recently. Sleep is one of the strongest drivers of your Vibe Score.`,
        action: 'Aim for a consistent bedtime tonight to recover your rhythm.',
      });
    }
    if (moodChange > 1.5) {
      insights.push({
        text: 'Your mood has been improving recently — a sign your routine is working.',
        action: 'Keep doing what is working and check in to stay on track.',
      });
    }
  }

  // Low sleep overall
  const avgSleep = avg(recent.map((e) => e.sleepHours));
  if (avgSleep < 6 && recent.length >= 3) {
    insights.push({
      text: `You are averaging ${avgSleep.toFixed(1)} hours of sleep, which is below the recommended minimum.`,
      action: 'Try setting a consistent bedtime and limiting late-night study sessions.',
    });
  }

  // High study with low mood
  const avgStudy = avg(recent.map((e) => e.studyHours));
  const avgMood = avg(recent.map((e) => e.mood));
  if (avgStudy > 8 && avgMood < 5) {
    insights.push({
      text: 'You are studying a lot but your mood is low. High effort with low wellbeing is hard to sustain.',
      action: 'Scale back slightly and make space for rest and activities you enjoy.',
    });
  }

  if (insights.length === 0) {
    insights.push({
      text: 'Your recent data looks stable and balanced. No major concerns detected.',
      action: 'Maintain your current routine and keep checking in daily.',
    });
  }

  return insights;
}

export interface AskResponse {
  question: string;
  answer: string;
}

export function answerAskVibeCheck(question: string, entries: VibeEntry[]): AskResponse {
  const recent = getWeeklyEntries(entries);
  const allTimeAvg = avg(entries.map((e) => e.vibeScore));
  const weekAvg = avg(recent.map((e) => e.vibeScore));

  if (question === 'How am I doing this week?') {
    if (recent.length === 0) {
      return { question, answer: 'No check-ins this week yet. Start with a daily check-in to see how your week is shaping up.' };
    }
    const state = getVibeState(Math.round(weekAvg));
    return {
      question,
      answer: `This week your average Vibe Score is ${Math.round(weekAvg)} — ${state.emoji} ${state.label}. You have ${recent.length} check-in${recent.length === 1 ? '' : 's'} logged.`,
    };
  }

  if (question === 'Why is my Vibe Score changing?') {
    if (entries.length < 2) {
      return { question, answer: 'Check in for a few more days and VibeCheck will be able to explain what is driving changes in your score.' };
    }
    const last = entries[entries.length - 1];
    const prev = entries[entries.length - 2];
    const diff = last.vibeScore - prev.vibeScore;
    const factors: string[] = [];
    if (last.sleepHours !== prev.sleepHours) {
      factors.push(`sleep went from ${prev.sleepHours}h to ${last.sleepHours}h`);
    }
    if (last.mood !== prev.mood) {
      factors.push(`mood went from ${prev.mood}/10 to ${last.mood}/10`);
    }
    if (last.studyHours !== prev.studyHours) {
      factors.push(`study went from ${prev.studyHours}h to ${last.studyHours}h`);
    }
    const dir = diff > 0 ? 'up' : diff < 0 ? 'down' : 'steady';
    return {
      question,
      answer: `Your score went ${dir} by ${Math.abs(diff)} points${factors.length ? ` because ${factors.join(', ')}` : ''}.`,
    };
  }

  if (question === 'What should I focus on next?') {
    if (recent.length === 0) {
      return { question, answer: 'Log a check-in today so VibeCheck can recommend what to focus on.' };
    }
    const avgSleep = avg(recent.map((e) => e.sleepHours));
    const avgMood = avg(recent.map((e) => e.mood));
    const avgStudy = avg(recent.map((e) => e.studyHours));
    if (avgSleep < 7) {
      return { question, answer: 'Focus on sleep first. You are averaging below 7 hours, and sleep has the biggest impact on your Vibe Score.' };
    }
    if (avgMood < 5) {
      return { question, answer: 'Focus on your mood. Make time for something restorative today, even briefly.' };
    }
    if (avgStudy > 8) {
      return { question, answer: 'You are studying a lot. Focus on balance — short breaks and recovery will help sustain your effort.' };
    }
    return { question, answer: 'You are in a good rhythm. Focus on consistency — keep your daily check-ins going.' };
  }

  return { question, answer: 'I am not sure how to answer that yet. Try one of the suggested questions.' };
}
