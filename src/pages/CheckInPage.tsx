import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Moon, Brain, PenLine, Sparkles, CheckCircle2 } from 'lucide-react';
import { useEntries } from '@/context/EntriesContext';
import { useToast } from '@/context/ToastContext';
import { CircularScore } from '@/components/CircularScore';
import { analyzeVibe } from '@/lib/vibeScore';
import { todayStr } from '@/lib/storage';
import type { VibeAnalysis } from '@/types';

const moodLabels = ['😢', '😕', '😐', '🙂', '😊'];
const moodWords = ['Rough', 'Low', 'Okay', 'Good', 'Great'];

export function CheckInPage() {
  const { entries, addEntry, updateEntry, getTodayEntry } = useEntries();
  const { toast } = useToast();
  const navigate = useNavigate();

  const existing = getTodayEntry();
  const [studyHours, setStudyHours] = useState(existing?.studyHours ?? 4);
  const [sleepHours, setSleepHours] = useState(existing?.sleepHours ?? 7);
  const [mood, setMood] = useState(existing?.mood ?? 6);
  const [note, setNote] = useState(existing?.note ?? '');
  const [result, setResult] = useState<VibeAnalysis | null>(null);

  const moodIdx = Math.min(4, Math.floor((mood - 1) / 2));

  const handleSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const analysis = analyzeVibe(studyHours, sleepHours, mood, entries);
    if (existing) {
      updateEntry(existing.id, { studyHours, sleepHours, mood, note });
      toast('Today\'s check-in updated');
    } else {
      addEntry({ date: todayStr(), studyHours, sleepHours, mood, note });
      toast('Check-in saved');
    }
    setResult(analysis);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">Daily Check-In</h1>
        <p className="text-slate-400 mt-1">
          {existing ? 'Edit today\'s check-in' : 'A quick check on how you\'re doing today.'}
        </p>
      </div>

      {result ? (
        <div className="glass p-8 text-center animate-scale-in">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-positive/15 text-positive text-sm font-medium mb-6">
            <CheckCircle2 className="w-4 h-4" />
            Check-in saved
          </div>
          <h2 className="text-xl font-semibold text-white mb-1">Your Vibe Score</h2>
          <p className="text-sm text-slate-400 mb-6">{existing ? 'Updated for today' : 'For today'}</p>
          <CircularScore score={result.score} color={result.color} emoji={result.emoji} label={result.label} size={220} />
          <div className="mt-8 space-y-4 text-left">
            <div className="glass p-4">
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-primary-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs stat-label mb-1">Insight</p>
                  <p className="text-sm text-slate-200 leading-relaxed">{result.explanation}</p>
                </div>
              </div>
            </div>
            <div className="glass p-4">
              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-primary-500/20 flex items-center justify-center shrink-0 mt-0.5">
                  <div className="w-2 h-2 rounded-full bg-primary-400" />
                </div>
                <div>
                  <p className="text-xs stat-label mb-1">Recommended Action</p>
                  <p className="text-sm text-slate-200 leading-relaxed">{result.recommendation}</p>
                </div>
              </div>
            </div>
          </div>
          <div className="flex gap-3 mt-6">
            <button onClick={() => setResult(null)} className="btn-ghost flex-1">
              Edit Check-In
            </button>
            <button onClick={() => navigate('/dashboard')} className="btn-primary flex-1">
              View Dashboard
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Study */}
          <div className="glass p-6 animate-slide-up">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-primary-500/15 flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-primary-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white">How long did you study today?</h3>
                <p className="text-xs text-slate-500">Hours spent studying</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min={0}
                max={14}
                step={0.5}
                value={studyHours}
                onChange={(e) => setStudyHours(Number(e.target.value))}
                className="flex-1"
                style={{
                  background: `linear-gradient(to right, #6366F1 ${studyHours / 14 * 100}%, rgba(255,255,255,0.08) ${studyHours / 14 * 100}%)`,
                }}
              />
              <span className="text-2xl font-bold text-white w-20 text-right">{studyHours}h</span>
            </div>
          </div>

          {/* Sleep */}
          <div className="glass p-6 animate-slide-up" style={{ animationDelay: '0.05s' }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-primary-500/15 flex items-center justify-center">
                <Moon className="w-5 h-5 text-primary-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white">How much did you sleep last night?</h3>
                <p className="text-xs text-slate-500">Hours of sleep</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min={0}
                max={12}
                step={0.5}
                value={sleepHours}
                onChange={(e) => setSleepHours(Number(e.target.value))}
                className="flex-1"
                style={{
                  background: `linear-gradient(to right, #6366F1 ${sleepHours / 12 * 100}%, rgba(255,255,255,0.08) ${sleepHours / 12 * 100}%)`,
                }}
              />
              <span className="text-2xl font-bold text-white w-20 text-right">{sleepHours}h</span>
            </div>
          </div>

          {/* Mood */}
          <div className="glass p-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-primary-500/15 flex items-center justify-center">
                <Brain className="w-5 h-5 text-primary-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white">How are you feeling today?</h3>
                <p className="text-xs text-slate-500">Rate your mood from 1 to 10</p>
              </div>
            </div>
            <div className="flex items-center gap-4 mb-3">
              <input
                type="range"
                min={1}
                max={10}
                step={1}
                value={mood}
                onChange={(e) => setMood(Number(e.target.value))}
                className="flex-1"
                style={{
                  background: `linear-gradient(to right, #6366F1 ${(mood - 1) / 9 * 100}%, rgba(255,255,255,0.08) ${(mood - 1) / 9 * 100}%)`,
                }}
              />
              <span className="text-2xl font-bold text-white w-12 text-right">{mood}</span>
            </div>
            <div className="flex justify-between px-1">
              {moodLabels.map((emoji, i) => (
                <span
                  key={i}
                  className={`text-xl transition-all duration-200 ${i === moodIdx ? 'scale-125' : 'opacity-40'}`}
                >
                  {emoji}
                </span>
              ))}
            </div>
            <p className="text-center text-xs text-slate-500 mt-1">{moodWords[moodIdx]}</p>
          </div>

          {/* Note */}
          <div className="glass p-6 animate-slide-up" style={{ animationDelay: '0.15s' }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-primary-500/15 flex items-center justify-center">
                <PenLine className="w-5 h-5 text-primary-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white">What's affecting your vibe today?</h3>
                <p className="text-xs text-slate-500">Optional note</p>
              </div>
            </div>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Felt focused but stayed up late..."
              rows={3}
              className="input-field resize-none"
            />
          </div>

          <button type="submit" className="btn-primary w-full text-lg py-4">
            <span className="flex items-center justify-center gap-2">
              <Sparkles className="w-5 h-5" />
              Analyze My Vibe
            </span>
          </button>
        </form>
      )}
    </div>
  );
}
