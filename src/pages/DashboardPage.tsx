import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Moon, Brain, ArrowRight, Lightbulb, CalendarPlus, TrendingUp } from 'lucide-react';
import { useEntries } from '@/context/EntriesContext';
import { useAuth } from '@/context/AuthContext';
import { CircularScore } from '@/components/CircularScore';
import { EmptyState } from '@/components/ConfirmModal';
import { getVibeState } from '@/lib/vibeScore';
import { generateWeeklyReport, getWeeklyEntries } from '@/lib/insights';
import type { VibeEntry } from '@/types';

function avg(nums: number[]): number {
  if (nums.length === 0) return 0;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

function getRecommendation(entries: VibeEntry[]): string {
  if (entries.length === 0) return 'Start with your first check-in to get personalized recommendations.';
  const recent = getWeeklyEntries(entries);
  if (recent.length === 0) return 'No check-ins this week yet. Log one today to see your current vibe.';
  const avgSleep = avg(recent.map((e) => e.sleepHours));
  const avgMood = avg(recent.map((e) => e.mood));
  const avgStudy = avg(recent.map((e) => e.studyHours));
  if (avgSleep < 7) return 'Your sleep is below 7 hours this week. Prioritizing rest will lift your Vibe Score.';
  if (avgMood < 5) return 'Your mood has been lower recently. Make time for something you enjoy today.';
  if (avgStudy > 8) return 'You are studying a lot. Balance with breaks to keep your energy sustainable.';
  return 'You are in a good rhythm. Keep your daily check-ins going to stay on track.';
}

export function DashboardPage() {
  const { entries, getTodayEntry } = useEntries();
  const { user } = useAuth();
  const navigate = useNavigate();

  const latest = entries[entries.length - 1];
  const todayEntry = getTodayEntry();
  const weekly = useMemo(() => getWeeklyEntries(entries), [entries]);
  const report = useMemo(() => generateWeeklyReport(entries), [entries]);

  const avgStudy = avg(weekly.map((e) => e.studyHours));
  const avgSleep = avg(weekly.map((e) => e.sleepHours));
  const avgMood = avg(weekly.map((e) => e.mood));

  const displayScore = latest?.vibeScore ?? 0;
  const vibe = getVibeState(displayScore);
  const recommendation = getRecommendation(entries);

  return (
    <div>
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">
          {user?.name ? `Hey, ${user.name.split(' ')[0]}` : 'Welcome back'}
        </h1>
        <p className="text-slate-400 mt-1">Here's how you're doing right now.</p>
      </div>

      {entries.length === 0 ? (
        <EmptyState>
          <div className="w-16 h-16 rounded-2xl bg-primary-500/15 flex items-center justify-center mb-2">
            <CalendarPlus className="w-8 h-8 text-primary-400" />
          </div>
          <h3 className="text-lg font-semibold text-white">No check-ins yet</h3>
          <p className="text-sm text-slate-400 max-w-sm">
            Log your first daily check-in to start tracking your study, sleep, and mood balance.
          </p>
          <button onClick={() => navigate('/checkin')} className="btn-primary mt-2">
            Start First Check-In
          </button>
        </EmptyState>
      ) : (
        <div className="space-y-6">
          {/* Top row: score + recommendation */}
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Vibe Score Card */}
            <div className="glass p-6 lg:col-span-1 flex flex-col items-center justify-center animate-slide-up">
              <p className="stat-label mb-4">Current Vibe Score</p>
              <CircularScore
                score={displayScore}
                color={vibe.color}
                emoji={vibe.emoji}
                label={vibe.label}
              />
              <p className="text-xs text-slate-500 mt-4 text-center">
                {todayEntry ? 'Based on today\'s check-in' : `Last check-in: ${latest ? formatDate(latest.date) : ''}`}
              </p>
            </div>

            {/* Recommendation + quick actions */}
            <div className="lg:col-span-2 space-y-6">
              <div className="glass p-6 animate-slide-up" style={{ animationDelay: '0.05s' }}>
                <div className="flex items-start gap-3 mb-2">
                  <div className="w-10 h-10 rounded-xl bg-primary-500/15 flex items-center justify-center shrink-0">
                    <Lightbulb className="w-5 h-5 text-primary-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">Today's Recommendation</h3>
                    <p className="text-sm text-slate-400 mt-1 leading-relaxed">{recommendation}</p>
                  </div>
                </div>
              </div>

              {/* Quick action buttons */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <button
                  onClick={() => navigate('/checkin')}
                  className="glass-card p-4 text-left group"
                >
                  <CalendarPlus className="w-5 h-5 text-primary-400 mb-2" />
                  <p className="text-sm font-medium text-slate-200">Check In</p>
                  <p className="text-xs text-slate-500">{todayEntry ? 'Edit today' : 'Log today'}</p>
                </button>
                <button
                  onClick={() => navigate('/analytics')}
                  className="glass-card p-4 text-left group"
                >
                  <TrendingUp className="w-5 h-5 text-primary-400 mb-2" />
                  <p className="text-sm font-medium text-slate-200">Analytics</p>
                  <p className="text-xs text-slate-500">View trends</p>
                </button>
                <button
                  onClick={() => navigate('/history')}
                  className="glass-card p-4 text-left group"
                >
                  <ArrowRight className="w-5 h-5 text-primary-400 mb-2" />
                  <p className="text-sm font-medium text-slate-200">History</p>
                  <p className="text-xs text-slate-500">Past entries</p>
                </button>
                <button
                  onClick={() => navigate('/goals')}
                  className="glass-card p-4 text-left group"
                >
                  <TrendingUp className="w-5 h-5 text-primary-400 mb-2" />
                  <p className="text-sm font-medium text-slate-200">Goals</p>
                  <p className="text-xs text-slate-500">Track progress</p>
                </button>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="glass p-5 animate-slide-up">
              <div className="flex items-center justify-between mb-2">
                <span className="stat-label">Avg Study</span>
                <BookOpen className="w-5 h-5 text-primary-400" />
              </div>
              <p className="text-2xl font-bold text-white">{avgStudy.toFixed(1)}h</p>
              <p className="text-xs text-slate-500 mt-1">this week</p>
            </div>
            <div className="glass p-5 animate-slide-up" style={{ animationDelay: '0.05s' }}>
              <div className="flex items-center justify-between mb-2">
                <span className="stat-label">Avg Sleep</span>
                <Moon className="w-5 h-5 text-primary-400" />
              </div>
              <p className="text-2xl font-bold text-white">{avgSleep.toFixed(1)}h</p>
              <p className="text-xs text-slate-500 mt-1">this week</p>
            </div>
            <div className="glass p-5 animate-slide-up" style={{ animationDelay: '0.1s' }}>
              <div className="flex items-center justify-between mb-2">
                <span className="stat-label">Avg Mood</span>
                <Brain className="w-5 h-5 text-primary-400" />
              </div>
              <p className="text-2xl font-bold text-white">{avgMood.toFixed(1)}/10</p>
              <p className="text-xs text-slate-500 mt-1">this week</p>
            </div>
          </div>

          {/* Weekly Report + Recent */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Weekly Report */}
            {report.hasData && (
              <div className="glass p-6 animate-slide-up">
                <h3 className="font-semibold text-white mb-4">Weekly Report</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between py-2 border-b border-white/[0.06]">
                    <span className="text-sm text-slate-400">Overall Vibe Score</span>
                    <span className="text-lg font-bold" style={{ color: getVibeState(report.overallScore).color }}>
                      {report.overallScore}
                    </span>
                  </div>
                  <div className="flex items-start gap-2 py-1">
                    <span className="text-lg">🏆</span>
                    <div>
                      <p className="text-xs text-slate-500">Biggest Win</p>
                      <p className="text-sm text-slate-200">{report.biggestWin}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 py-1">
                    <span className="text-lg">⚠️</span>
                    <div>
                      <p className="text-xs text-slate-500">Area to Improve</p>
                      <p className="text-sm text-slate-200">{report.areaToImprove}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 py-1">
                    <span className="text-lg">🎯</span>
                    <div>
                      <p className="text-xs text-slate-500">Next Week</p>
                      <p className="text-sm text-slate-200">{report.nextWeekRecommendation}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Recent Check-ins */}
            <div className="glass p-6 animate-slide-up">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-white">Recent Check-Ins</h3>
                <button
                  onClick={() => navigate('/history')}
                  className="text-xs text-primary-400 hover:text-primary-300 transition-colors"
                >
                  View all
                </button>
              </div>
              <div className="space-y-2">
                {entries.slice(-3).reverse().map((e) => {
                  const v = getVibeState(e.vibeScore);
                  return (
                    <div key={e.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.05] transition-colors">
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold shrink-0"
                        style={{ backgroundColor: v.color + '20', color: v.color }}
                      >
                        {e.vibeScore}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-200">{formatDate(e.date)}</p>
                        <p className="text-xs text-slate-500">
                          {e.studyHours}h study · {e.sleepHours}h sleep · mood {e.mood}/10
                        </p>
                      </div>
                      <span className="text-lg">{v.emoji}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
