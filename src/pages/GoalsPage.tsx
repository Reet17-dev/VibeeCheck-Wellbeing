import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Target, BookOpen, Moon, Brain, CalendarPlus, Lightbulb } from 'lucide-react';
import { useEntries } from '@/context/EntriesContext';
import { useSettings } from '@/context/SettingsContext';
import { EmptyState } from '@/components/ConfirmModal';
import { getWeeklyEntries } from '@/lib/insights';

function ProgressBar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="h-3 rounded-full bg-white/[0.06] overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-700 ease-out"
        style={{ width: `${pct}%`, backgroundColor: color }}
      />
    </div>
  );
}

export function GoalsPage() {
  const { entries } = useEntries();
  const { goals } = useSettings();
  const navigate = useNavigate();

  const weekly = useMemo(() => getWeeklyEntries(entries), [entries]);

  const totalStudy = weekly.reduce((a, e) => a + e.studyHours, 0);
  const avgSleep = weekly.length ? weekly.reduce((a, e) => a + e.sleepHours, 0) / weekly.length : 0;
  const avgMood = weekly.length ? weekly.reduce((a, e) => a + e.mood, 0) / weekly.length : 0;

  const studyPct = Math.min(100, (totalStudy / goals.weeklyStudyHours) * 100);
  const sleepPct = Math.min(100, (avgSleep / goals.dailySleepHours) * 100);
  const moodPct = Math.min(100, (avgMood / goals.targetMood) * 100);

  let insight = 'Log check-ins this week to track progress toward your goals.';
  if (weekly.length > 0) {
    if (studyPct >= 100 && sleepPct >= 80 && moodPct >= 80) {
      insight = 'Excellent — you are hitting your study goal while keeping sleep and mood strong. This is sustainable balance.';
    } else if (studyPct >= 100 && sleepPct < 70) {
      insight = 'You are hitting your study goal, but sleep is lagging. Recovery should come first this week.';
    } else if (studyPct < 50) {
      insight = 'Study is below your weekly target. A few short focused sessions can help you catch up.';
    } else if (moodPct < 60) {
      insight = 'Your mood is below target. Make time for something restorative today.';
    } else {
      insight = 'You are on track. Keep your daily check-ins going to stay there.';
    }
  }

  const goalCards = [
    {
      icon: BookOpen,
      label: 'Weekly Study Goal',
      current: `${totalStudy.toFixed(1)} / ${goals.weeklyStudyHours} Hours`,
      value: totalStudy,
      max: goals.weeklyStudyHours,
      pct: studyPct,
      color: '#6366F1',
    },
    {
      icon: Moon,
      label: 'Daily Sleep Goal',
      current: `${avgSleep.toFixed(1)} / ${goals.dailySleepHours} Hours avg`,
      value: avgSleep,
      max: goals.dailySleepHours,
      pct: sleepPct,
      color: '#22C55E',
    },
    {
      icon: Brain,
      label: 'Target Mood',
      current: `${avgMood.toFixed(1)} / ${goals.targetMood} avg`,
      value: avgMood,
      max: goals.targetMood,
      pct: moodPct,
      color: '#F59E0B',
    },
  ];

  if (entries.length === 0) {
    return (
      <div>
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Goals</h1>
          <p className="text-slate-400 mt-1">Set targets and track your progress.</p>
        </div>
        <EmptyState>
          <div className="w-16 h-16 rounded-2xl bg-primary-500/15 flex items-center justify-center mb-2">
            <Target className="w-8 h-8 text-primary-400" />
          </div>
          <h3 className="text-lg font-semibold text-white">No data yet</h3>
          <p className="text-sm text-slate-400 max-w-sm">
            Log a few check-ins this week to see your progress toward your goals.
          </p>
          <button onClick={() => navigate('/checkin')} className="btn-primary mt-2">
            Start Check-In
          </button>
        </EmptyState>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Goals</h1>
          <p className="text-slate-400 mt-1">Track your progress this week.</p>
        </div>
        <button onClick={() => navigate('/settings')} className="btn-ghost self-start sm:self-auto text-sm">
          Adjust Goals
        </button>
      </div>

      <div className="space-y-4">
        {goalCards.map((g, i) => (
          <div key={i} className="glass p-6 animate-slide-up" style={{ animationDelay: `${i * 0.05}s` }}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: g.color + '20' }}>
                  <g.icon className="w-5 h-5" style={{ color: g.color }} />
                </div>
                <div>
                  <h3 className="font-semibold text-white">{g.label}</h3>
                  <p className="text-sm text-slate-400">{g.current}</p>
                </div>
              </div>
              <span className="text-2xl font-bold" style={{ color: g.color }}>
                {Math.round(g.pct)}%
              </span>
            </div>
            <ProgressBar value={g.value} max={g.max} color={g.color} />
          </div>
        ))}

        {/* Insight */}
        <div className="glass p-6 animate-slide-up">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-500/15 flex items-center justify-center shrink-0">
              <Lightbulb className="w-5 h-5 text-primary-400" />
            </div>
            <div>
              <h3 className="font-semibold text-white mb-1">Goal Insight</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{insight}</p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="glass p-6 text-center animate-slide-up">
          <CalendarPlus className="w-8 h-8 text-primary-400 mx-auto mb-2" />
          <p className="text-sm text-slate-400 mb-3">Keep your streak going — log today's check-in.</p>
          <button onClick={() => navigate('/checkin')} className="btn-primary">
            Check In Now
          </button>
        </div>
      </div>
    </div>
  );
}
