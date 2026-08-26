import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { History as HistoryIcon, Pencil, Trash2, CalendarPlus } from 'lucide-react';
import { useEntries } from '@/context/EntriesContext';
import { useToast } from '@/context/ToastContext';
import { ConfirmModal, EmptyState } from '@/components/ConfirmModal';
import { getVibeState } from '@/lib/vibeScore';
import type { VibeEntry } from '@/types';

type Filter = '7' | '30' | 'all';

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

export function HistoryPage() {
  const { entries, deleteEntry } = useEntries();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<Filter>('30');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (filter === 'all') return [...entries].reverse();
    const days = filter === '7' ? 7 : 30;
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return entries.filter((e) => new Date(e.date).getTime() >= cutoff).reverse();
  }, [entries, filter]);

  const confirmDelete = () => {
    if (deleteId) {
      deleteEntry(deleteId);
      toast('Entry deleted');
      setDeleteId(null);
    }
  };

  const filters: { value: Filter; label: string }[] = [
    { value: '7', label: 'Last 7 Days' },
    { value: '30', label: 'Last 30 Days' },
    { value: 'all', label: 'All Time' },
  ];

  return (
    <div>
      <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">History</h1>
          <p className="text-slate-400 mt-1">Review and manage your past check-ins.</p>
        </div>
        <button onClick={() => navigate('/checkin')} className="btn-primary self-start sm:self-auto">
          <span className="flex items-center gap-2">
            <CalendarPlus className="w-4 h-4" />
            New Check-In
          </span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6">
        {filters.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
              filter === f.value
                ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/20'
                : 'glass text-slate-400 hover:text-slate-200'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState>
          <div className="w-16 h-16 rounded-2xl bg-primary-500/15 flex items-center justify-center mb-2">
            <HistoryIcon className="w-8 h-8 text-primary-400" />
          </div>
          <h3 className="text-lg font-semibold text-white">No entries in this range</h3>
          <p className="text-sm text-slate-400 max-w-sm">
            {entries.length === 0
              ? 'Log your first check-in to start building history.'
              : 'Try a different filter or log a new check-in.'}
          </p>
        </EmptyState>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {filtered.map((entry: VibeEntry) => {
            const v = getVibeState(entry.vibeScore);
            return (
              <div key={entry.id} className="glass glass-card p-5 animate-slide-up">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="text-sm font-medium text-slate-200">{formatDate(entry.date)}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-lg">{v.emoji}</span>
                      <span className="text-xs font-medium" style={{ color: v.color }}>
                        {v.label}
                      </span>
                    </div>
                  </div>
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold"
                    style={{ backgroundColor: v.color + '20', color: v.color }}
                  >
                    {entry.vibeScore}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 my-3">
                  <div className="text-center p-2 rounded-lg bg-white/[0.03]">
                    <p className="text-[10px] stat-label">Study</p>
                    <p className="text-sm font-semibold text-white mt-0.5">{entry.studyHours}h</p>
                  </div>
                  <div className="text-center p-2 rounded-lg bg-white/[0.03]">
                    <p className="text-[10px] stat-label">Sleep</p>
                    <p className="text-sm font-semibold text-white mt-0.5">{entry.sleepHours}h</p>
                  </div>
                  <div className="text-center p-2 rounded-lg bg-white/[0.03]">
                    <p className="text-[10px] stat-label">Mood</p>
                    <p className="text-sm font-semibold text-white mt-0.5">{entry.mood}/10</p>
                  </div>
                </div>

                {entry.note && (
                  <p className="text-xs text-slate-400 italic mt-2 line-clamp-2">"{entry.note}"</p>
                )}

                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => navigate('/checkin')}
                    className="flex-1 btn-ghost py-2 text-sm flex items-center justify-center gap-1.5"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    onClick={() => setDeleteId(entry.id)}
                    className="px-3 py-2 rounded-xl bg-concern/10 hover:bg-concern/20 text-concern transition-all duration-200"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={deleteId !== null}
        title="Delete this entry?"
        message="This check-in will be permanently removed. This action cannot be undone."
        confirmLabel="Delete"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
