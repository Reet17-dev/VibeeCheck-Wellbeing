import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Bell, Palette, LogOut, Trash2, Save, Target } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import { useToast } from '@/context/ToastContext';
import { ConfirmModal } from '@/components/ConfirmModal';
import { storage } from '@/lib/storage';
import type { Goals } from '@/types';

export function SettingsPage() {
  const { user, logout, updateProfile } = useAuth();
  const { goals, setGoals, preferences, setPreferences } = useSettings();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [goalDraft, setGoalDraft] = useState<Goals>(goals);
  const [showReset, setShowReset] = useState(false);

  const handleSaveProfile = () => {
    if (!name.trim() || !email.trim()) {
      toast('Name and email are required', 'error');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast('Enter a valid email', 'error');
      return;
    }
    updateProfile(name.trim(), email.trim());
    toast('Profile updated');
  };

  const handleSaveGoals = () => {
    setGoals(goalDraft);
    toast('Goals updated');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleReset = () => {
    storage.resetAll();
    logout();
    toast('All VibeCheck data has been reset');
    navigate('/login');
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">Settings</h1>
        <p className="text-slate-400 mt-1">Manage your account and preferences.</p>
      </div>

      <div className="space-y-6">
        {/* Profile */}
        <div className="glass p-6 animate-slide-up">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-primary-500/15 flex items-center justify-center">
              <User className="w-5 h-5 text-primary-400" />
            </div>
            <h3 className="font-semibold text-white">Profile</h3>
          </div>
          <div className="space-y-4">
            <div>
              <label className="stat-label block mb-1.5">Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="stat-label block mb-1.5">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" />
            </div>
            <button onClick={handleSaveProfile} className="btn-primary">
              <span className="flex items-center gap-2">
                <Save className="w-4 h-4" />
                Save Profile
              </span>
            </button>
          </div>
        </div>

        {/* Goals */}
        <div className="glass p-6 animate-slide-up">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-primary-500/15 flex items-center justify-center">
              <Target className="w-5 h-5 text-primary-400" />
            </div>
            <h3 className="font-semibold text-white">Goals</h3>
          </div>
          <div className="space-y-4">
            <div>
              <label className="stat-label block mb-1.5">Weekly Study Goal (hours)</label>
              <input
                type="number"
                min={0}
                max={100}
                value={goalDraft.weeklyStudyHours}
                onChange={(e) => setGoalDraft({ ...goalDraft, weeklyStudyHours: Number(e.target.value) })}
                className="input-field"
              />
            </div>
            <div>
              <label className="stat-label block mb-1.5">Daily Sleep Goal (hours)</label>
              <input
                type="number"
                min={0}
                max={14}
                step={0.5}
                value={goalDraft.dailySleepHours}
                onChange={(e) => setGoalDraft({ ...goalDraft, dailySleepHours: Number(e.target.value) })}
                className="input-field"
              />
            </div>
            <div>
              <label className="stat-label block mb-1.5">Target Mood (1–10)</label>
              <input
                type="number"
                min={1}
                max={10}
                value={goalDraft.targetMood}
                onChange={(e) => setGoalDraft({ ...goalDraft, targetMood: Number(e.target.value) })}
                className="input-field"
              />
            </div>
            <button onClick={handleSaveGoals} className="btn-primary">
              <span className="flex items-center gap-2">
                <Save className="w-4 h-4" />
                Save Goals
              </span>
            </button>
          </div>
        </div>

        {/* Preferences */}
        <div className="glass p-6 animate-slide-up">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-primary-500/15 flex items-center justify-center">
              <Bell className="w-5 h-5 text-primary-400" />
            </div>
            <h3 className="font-semibold text-white">Preferences</h3>
          </div>
          <div className="space-y-4">
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <p className="text-sm font-medium text-slate-200">Notifications</p>
                <p className="text-xs text-slate-500">Reminders to check in daily</p>
              </div>
              <button
                onClick={() => setPreferences({ ...preferences, notifications: !preferences.notifications })}
                className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${
                  preferences.notifications ? 'bg-primary-600' : 'bg-slate-700'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform duration-200 ${
                    preferences.notifications ? 'translate-x-6' : ''
                  }`}
                />
              </button>
            </label>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Palette className="w-5 h-5 text-slate-500" />
                <div>
                  <p className="text-sm font-medium text-slate-200">Theme</p>
                  <p className="text-xs text-slate-500">Dark mode</p>
                </div>
              </div>
              <span className="px-3 py-1.5 rounded-lg bg-primary-600/20 text-primary-300 text-sm font-medium">
                Dark
              </span>
            </div>
          </div>
        </div>

        {/* Account */}
        <div className="glass p-6 animate-slide-up">
          <h3 className="font-semibold text-white mb-5">Account</h3>
          <div className="space-y-3">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 transition-all duration-200"
            >
              <LogOut className="w-5 h-5" />
              Log Out
            </button>
            <button
              onClick={() => setShowReset(true)}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-concern/10 hover:bg-concern/20 text-concern transition-all duration-200"
            >
              <Trash2 className="w-5 h-5" />
              Reset VibeCheck Data
            </button>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={showReset}
        title="Reset all VibeCheck data?"
        message="This will permanently delete all your check-ins, goals, and profile. This action cannot be undone."
        confirmLabel="Reset Everything"
        danger
        onConfirm={handleReset}
        onCancel={() => setShowReset(false)}
      />
    </div>
  );
}
