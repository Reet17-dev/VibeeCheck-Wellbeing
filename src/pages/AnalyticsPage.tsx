import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  RadialLinearScale,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Radar } from 'react-chartjs-2';
import { TrendingUp, Lightbulb, MessageCircle, Send, CalendarPlus } from 'lucide-react';
import { useEntries } from '@/context/EntriesContext';
import { EmptyState } from '@/components/ConfirmModal';
import { generateSmartInsights, answerAskVibeCheck, type AskResponse } from '@/lib/insights';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  RadialLinearScale,
  Filler,
  Tooltip,
  Legend
);

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function AnalyticsPage() {
  const { entries } = useEntries();
  const navigate = useNavigate();
  const [askResponse, setAskResponse] = useState<AskResponse | null>(null);

  const insights = useMemo(() => generateSmartInsights(entries), [entries]);

  const chartData = useMemo(() => {
    const recent = entries.slice(-14);
    const labels = recent.map((e) => formatDate(e.date));

    const vibeTrend = {
      labels,
      datasets: [
        {
          label: 'Vibe Score',
          data: recent.map((e) => e.vibeScore),
          borderColor: '#6366F1',
          backgroundColor: 'rgba(99,102,241,0.15)',
          fill: true,
          tension: 0.35,
          pointRadius: 4,
          pointBackgroundColor: '#6366F1',
          pointBorderColor: '#fff',
          pointBorderWidth: 1,
        },
      ],
    };

    const studySleep = {
      labels,
      datasets: [
        {
          label: 'Study Hours',
          data: recent.map((e) => e.studyHours),
          borderColor: '#6366F1',
          backgroundColor: 'rgba(99,102,241,0.1)',
          tension: 0.35,
          pointRadius: 3,
        },
        {
          label: 'Sleep Hours',
          data: recent.map((e) => e.sleepHours),
          borderColor: '#22C55E',
          backgroundColor: 'rgba(34,197,94,0.1)',
          tension: 0.35,
          pointRadius: 3,
        },
      ],
    };

    const moodTrend = {
      labels,
      datasets: [
        {
          label: 'Mood',
          data: recent.map((e) => e.mood),
          borderColor: '#F59E0B',
          backgroundColor: 'rgba(245,158,11,0.15)',
          fill: true,
          tension: 0.35,
          pointRadius: 4,
          pointBackgroundColor: '#F59E0B',
        },
      ],
    };

    // Radar: averages
    const recent7 = entries.slice(-7);
    const avg = (nums: number[]) => (nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0);
    const avgStudy = avg(recent7.map((e) => e.studyHours));
    const avgSleep = avg(recent7.map((e) => e.sleepHours));
    const avgMood = avg(recent7.map((e) => e.mood));
    const consistency = recent7.length > 1
      ? 100 - Math.sqrt(recent7.reduce((acc, e) => acc + Math.pow(e.sleepHours - avgSleep, 2), 0) / recent7.length) * 20
      : 50;

    const radar = {
      labels: ['Study Balance', 'Sleep', 'Mood', 'Consistency'],
      datasets: [
        {
          label: 'Last 7 days',
          data: [
            Math.min(100, (avgStudy / 6) * 100),
            Math.min(100, (avgSleep / 9) * 100),
            (avgMood / 10) * 100,
            Math.max(0, Math.min(100, consistency)),
          ],
          backgroundColor: 'rgba(99,102,241,0.2)',
          borderColor: '#6366F1',
          pointBackgroundColor: '#6366F1',
          pointBorderColor: '#fff',
          borderWidth: 2,
        },
      ],
    };

    return { vibeTrend, studySleep, moodTrend, radar };
  }, [entries]);

  const baseChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: '#94A3B8', font: { size: 11 }, usePointStyle: true, pointStyle: 'circle' as const },
      },
      tooltip: {
        backgroundColor: '#1E293B',
        titleColor: '#fff',
        bodyColor: '#CBD5E1',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        padding: 10,
        cornerRadius: 8,
      },
    },
    scales: {
      x: { ticks: { color: '#64748B', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,0.04)' } },
      y: { ticks: { color: '#64748B', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,0.04)' } },
    },
  };

  const radarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#94A3B8', font: { size: 11 } } },
      tooltip: {
        backgroundColor: '#1E293B',
        titleColor: '#fff',
        bodyColor: '#CBD5E1',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        cornerRadius: 8,
      },
    },
    scales: {
      r: {
        min: 0,
        max: 100,
        ticks: { color: '#475569', backdropColor: 'transparent', font: { size: 9 }, stepSize: 25 },
        grid: { color: 'rgba(255,255,255,0.06)' },
        angleLines: { color: 'rgba(255,255,255,0.06)' },
        pointLabels: { color: '#94A3B8', font: { size: 11 } },
      },
    },
  };

  const askQuestions = ['How am I doing this week?', 'Why is my Vibe Score changing?', 'What should I focus on next?'];

  if (entries.length === 0) {
    return (
      <div>
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Analytics</h1>
          <p className="text-slate-400 mt-1">Track your trends over time.</p>
        </div>
        <EmptyState>
          <div className="w-16 h-16 rounded-2xl bg-primary-500/15 flex items-center justify-center mb-2">
            <TrendingUp className="w-8 h-8 text-primary-400" />
          </div>
          <h3 className="text-lg font-semibold text-white">No data to analyze yet</h3>
          <p className="text-sm text-slate-400 max-w-sm">
            Log a few check-ins and your charts, insights, and trends will appear here.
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
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">Analytics</h1>
        <p className="text-slate-400 mt-1">Track your trends over time.</p>
      </div>

      <div className="space-y-6">
        {/* Vibe Score Trend */}
        <div className="glass p-6 animate-slide-up">
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary-400" />
            Vibe Score Trend
          </h3>
          <div className="h-56">
            <Line data={chartData.vibeTrend} options={baseChartOptions} />
          </div>
        </div>

        {/* Study vs Sleep */}
        <div className="glass p-6 animate-slide-up">
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
            <span>📚</span> Study vs <span>😴</span> Sleep
          </h3>
          <div className="h-56">
            <Line data={chartData.studySleep} options={baseChartOptions} />
          </div>
        </div>

        {/* Mood + Radar */}
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="glass p-6 animate-slide-up">
            <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
              <span>🧠</span> Mood Trend
            </h3>
            <div className="h-56">
              <Line data={chartData.moodTrend} options={baseChartOptions} />
            </div>
          </div>
          <div className="glass p-6 animate-slide-up">
            <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
              <span>🕸️</span> Balance Radar
            </h3>
            <div className="h-56">
              <Radar data={chartData.radar} options={radarOptions} />
            </div>
          </div>
        </div>

        {/* Smart Insights */}
        <div className="glass p-6 animate-slide-up">
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-primary-400" />
            What VibeCheck Noticed
          </h3>
          <div className="space-y-3">
            {insights.map((insight, i) => (
              <div key={i} className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <p className="text-sm text-slate-200 leading-relaxed">{insight.text}</p>
                <div className="mt-3 flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary-400 mt-1.5 shrink-0" />
                  <p className="text-sm text-primary-300">{insight.action}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Ask VibeCheck */}
        <div className="glass p-6 animate-slide-up">
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-primary-400" />
            Ask VibeCheck
          </h3>
          <div className="flex flex-wrap gap-2 mb-4">
            {askQuestions.map((q) => (
              <button
                key={q}
                onClick={() => setAskResponse(answerAskVibeCheck(q, entries))}
                className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-primary-600/20 text-sm text-slate-300 hover:text-primary-300 border border-white/[0.08] hover:border-primary-500/30 transition-all duration-200"
              >
                {q}
              </button>
            ))}
          </div>
          {askResponse && (
            <div className="p-4 rounded-xl bg-primary-600/10 border border-primary-500/20 animate-fade-in">
              <div className="flex items-start gap-3">
                <Send className="w-4 h-4 text-primary-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs stat-label mb-1">{askResponse.question}</p>
                  <p className="text-sm text-slate-200 leading-relaxed">{askResponse.answer}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
