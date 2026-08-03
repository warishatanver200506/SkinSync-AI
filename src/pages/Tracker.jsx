import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

// ─── Streak calculator ────────────────────────────────────────────────────────
// Reads localStorage date keys and counts consecutive days backwards from today
function calculateStreak() {
  const today = new Date();
  let streak = 0;

  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = `skinsync_progress_${d.toISOString().split('T')[0]}`;
    const entry = JSON.parse(localStorage.getItem(key) || 'null');

    // A day counts if all steps were completed
    if (entry?.completed) {
      streak++;
    } else {
      break; // streak is broken — stop counting
    }
  }
  return streak;
}

// Today's date as YYYY-MM-DD (used as localStorage key)
const todayKey = new Date().toISOString().split('T')[0];

// ─── Emoji rating options ─────────────────────────────────────────────────────
const RATINGS = [
  { val: 1, emoji: '😣', label: 'Very bad' },
  { val: 2, emoji: '😕', label: 'Bad' },
  { val: 3, emoji: '😐', label: 'Okay' },
  { val: 4, emoji: '🙂', label: 'Good' },
  { val: 5, emoji: '✨', label: 'Glowing' },
];

const MILESTONES = [7, 14, 30];

// ─── Component ────────────────────────────────────────────────────────────────
export default function Tracker() {
  const navigate = useNavigate();

  const [routine,      setRoutine]      = useState(null);
  const [todayChecked, setTodayChecked] = useState([]);
  const [skinRating,   setSkinRating]   = useState(0);
  const [notes,        setNotes]        = useState('');
  const [streak,       setStreak]       = useState(0);
  const [totalDays,    setTotalDays]    = useState(0);
  const [savedMsg,     setSavedMsg]     = useState(false);

  // ─── Load all data on mount ─────────────────────────────────────────────────
  useEffect(() => {
    // Load routine
    const r = localStorage.getItem('skinsync_routine');
    if (r) setRoutine(JSON.parse(r));

    // Load today's progress
    const todayData = JSON.parse(
      localStorage.getItem(`skinsync_progress_${todayKey}`) || 'null'
    );
    if (todayData) {
      setTodayChecked(todayData.checked || []);
      setSkinRating(todayData.rating  || 0);
      setNotes(todayData.notes        || '');
    }

    // Calculate streak
    setStreak(calculateStreak());

    // Count total days ever tracked
    let count = 0;
    for (let i = 0; i < 365; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = `skinsync_progress_${d.toISOString().split('T')[0]}`;
      if (localStorage.getItem(key)) count++;
    }
    setTotalDays(count);
  }, []);

  // ─── Toggle a checklist item ────────────────────────────────────────────────
  const toggleCheck = (id) => {
    const updated = todayChecked.includes(id)
      ? todayChecked.filter(x => x !== id)
      : [...todayChecked, id];

    setTodayChecked(updated);

    // Count total steps across AM + PM
    const morningSteps = (routine?.morning || []).map((_, i) => `morning-${i}`);
    const nightSteps   = (routine?.evening || routine?.night || []).map((_, i) => `evening-${i}`);
    const allSteps     = [...morningSteps, ...nightSteps];
    const allCompleted = allSteps.every(s => updated.includes(s));

    // Save to localStorage — merge with existing entry for today
    const existing = JSON.parse(
      localStorage.getItem(`skinsync_progress_${todayKey}`) || '{}'
    );
    localStorage.setItem(`skinsync_progress_${todayKey}`, JSON.stringify({
      ...existing,
      checked:   updated,
      completed: allCompleted,
    }));

    // Refresh streak display
    setStreak(calculateStreak());
  };

  // ─── Save skin rating + notes ───────────────────────────────────────────────
  const saveRating = () => {
    const existing = JSON.parse(
      localStorage.getItem(`skinsync_progress_${todayKey}`) || '{}'
    );
    localStorage.setItem(`skinsync_progress_${todayKey}`, JSON.stringify({
      ...existing,
      rating: skinRating,
      notes,
      date: todayKey,
    }));
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2000);
  };

  // ─── No routine yet ─────────────────────────────────────────────────────────
  if (!routine) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#fffafc] via-[#fff7f3] to-[#f7f2ee] px-4 py-8">
        <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md items-center justify-center">
          <div className="w-full rounded-[30px] border border-[#f2e2e8] bg-white/90 p-8 text-center shadow-[0_20px_60px_-28px_rgba(190,133,154,0.65)] backdrop-blur-sm">
            <div className="mb-4 text-5xl">📋</div>
            <p className="mb-6 text-lg font-medium text-[#4a3b40]">You don't have a routine yet.</p>
            <button
              onClick={() => navigate('/quiz')}
              className="rounded-full bg-gradient-to-r from-pink-500 to-pink-400 px-8 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(236,72,153,0.9)] transition-all duration-200 hover:-translate-y-0.5 hover:from-pink-600 hover:to-pink-500 active:scale-[0.99]"
            >
              Take the Quiz
            </button>
          </div>
        </div>
      </div>
    );
  }

  const morningSteps = routine?.morning || [];
  const nightSteps   = routine?.evening || routine?.night || [];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#fffafc] via-[#fff7f3] to-[#f7f2ee] px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6">
          <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#b3959f]">
            Progress Tracker
          </span>
          <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-[#4a3b40] sm:text-[2rem]">
            Stay consistent with your routine
          </h1>
        </div>

        <div className="mb-6 rounded-[28px] border border-[#f2e2e8] bg-white/90 p-5 shadow-[0_18px_60px_-28px_rgba(190,133,154,0.65)] backdrop-blur-sm sm:p-6">
          <div className="text-center">
            <p className="text-5xl font-semibold tracking-[-0.04em] text-[#4a3b40]">🔥 {streak}</p>
            <p className="mt-1 text-sm font-medium text-[#8f7d81]">day streak</p>
            <p className="mt-1 text-sm text-[#a28a92]">{totalDays} total days tracked</p>
          </div>

          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {MILESTONES.map(m => (
              <div
                key={m}
                className={`flex flex-col items-center rounded-[18px] px-4 py-3 transition-all duration-200 ${
                  streak >= m
                    ? 'bg-[#f4e8eb] text-[#8f6a77] shadow-[0_8px_18px_-14px_rgba(194,133,156,0.85)]'
                    : 'bg-[#f7f3f4] text-[#b6a9af]'
                }`}
              >
                <span className="text-2xl">{streak >= m ? '🏅' : '⬜'}</span>
                <span className="mt-1 text-xs font-semibold">{m} days</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-6 rounded-[28px] border border-[#f2e2e8] bg-white/90 p-5 shadow-[0_18px_60px_-28px_rgba(190,133,154,0.65)] backdrop-blur-sm sm:p-6">
          <h2 className="mb-4 text-lg font-semibold text-[#4a3b40]">☀️ Morning Routine</h2>

          <div className="mb-6 flex flex-col gap-3">
            {morningSteps.map((step, i) => {
              const id = `morning-${i}`;
              const done = todayChecked.includes(id);
              return (
                <label key={id} className="flex cursor-pointer items-center gap-3 select-none rounded-[18px] bg-[#fffafc] px-3 py-3 transition-all duration-200 hover:bg-[#fff7fb]">
                  <input
                    type="checkbox"
                    checked={done}
                    onChange={() => toggleCheck(id)}
                    className="h-5 w-5 flex-shrink-0 rounded accent-[#d98fa8]"
                  />
                  <span className={`text-sm text-[#5e4a4f] ${done ? 'text-[#a08a92] line-through' : ''}`}>
                    {step.product || step.type || step.name || `Step ${i + 1}`}
                  </span>
                </label>
              );
            })}
          </div>

          <h2 className="mb-4 text-lg font-semibold text-[#4a3b40]">🌙 Night Routine</h2>

          <div className="flex flex-col gap-3">
            {nightSteps.map((step, i) => {
              const id = `evening-${i}`;
              const done = todayChecked.includes(id);
              return (
                <label key={id} className="flex cursor-pointer items-center gap-3 select-none rounded-[18px] bg-[#fffafc] px-3 py-3 transition-all duration-200 hover:bg-[#fff7fb]">
                  <input
                    type="checkbox"
                    checked={done}
                    onChange={() => toggleCheck(id)}
                    className="h-5 w-5 flex-shrink-0 rounded accent-[#d98fa8]"
                  />
                  <span className={`text-sm text-[#5e4a4f] ${done ? 'text-[#a08a92] line-through' : ''}`}>
                    {step.product || step.type || step.name || `Step ${i + 1}`}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="mb-6 rounded-[28px] border border-[#f2e2e8] bg-white/90 p-5 shadow-[0_18px_60px_-28px_rgba(190,133,154,0.65)] backdrop-blur-sm sm:p-6">
          <h2 className="mb-4 text-lg font-semibold text-[#4a3b40]">
            How does your skin feel today?
          </h2>

          <div className="mb-4 flex flex-wrap justify-center gap-2">
            {RATINGS.map(({ val, emoji, label }) => (
              <button
                key={val}
                onClick={() => setSkinRating(val)}
                title={label}
                className={`rounded-[18px] p-2 text-3xl transition-all duration-200 ${
                  skinRating === val
                    ? 'scale-110 bg-[#f4e8eb] shadow-[0_10px_24px_-16px_rgba(194,133,156,0.85)]'
                    : 'bg-[#fbf5f7] opacity-75 hover:scale-105 hover:opacity-100'
                }`}
              >
                {emoji}
              </button>
            ))}
          </div>

          {skinRating > 0 && (
            <p className="mb-3 text-center text-sm font-semibold text-[#c08a9c]">
              {RATINGS.find(r => r.val === skinRating)?.label}
            </p>
          )}

          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Optional note about your skin today..."
            rows={3}
            className="w-full resize-none rounded-[18px] border border-[#ead7dd] bg-[#fffafc] p-3 text-sm text-[#5e4a4f] outline-none transition-all duration-200 placeholder:text-[#b39da4] focus:border-[#d5a5b8] focus:ring-2 focus:ring-[#f3dbe5]"
          />

          <button
            onClick={saveRating}
            disabled={skinRating === 0}
            className="mt-3 w-full rounded-full bg-gradient-to-r from-pink-500 to-pink-400 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(236,72,153,0.9)] transition-all duration-200 hover:-translate-y-0.5 hover:from-pink-600 hover:to-pink-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
          >
            {savedMsg ? '✓ Saved!' : 'Save Rating'}
          </button>
        </div>

        <button
          type="button"
          onClick={() => navigate('/charts')}
          className="w-full rounded-full border border-pink-200 bg-pink-50 py-3 text-sm font-semibold text-pink-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-pink-400 hover:bg-pink-100 active:scale-[0.99]"
        >
          View Progress Charts →
        </button>
      </div>
    </div>
  );
}
