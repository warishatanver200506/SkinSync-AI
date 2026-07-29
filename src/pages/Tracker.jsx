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
      <div className="min-h-screen bg-rose-50 flex flex-col items-center justify-center text-center px-4">
        <div className="text-5xl mb-4">📋</div>
        <p className="text-gray-600 mb-6 text-lg">You don't have a routine yet.</p>
        <button
          onClick={() => navigate('/quiz')}
          className="bg-pink-500 hover:bg-pink-600 text-white px-8 py-3 rounded-full font-semibold transition"
        >
          Take the Quiz
        </button>
      </div>
    );
  }

  const morningSteps = routine?.morning || [];
  const nightSteps   = routine?.evening || routine?.night || [];

  return (
    <div className="min-h-screen bg-rose-50 px-4 py-8">
      <div className="max-w-2xl mx-auto">

        <h1 className="text-3xl font-bold text-gray-800 mb-6">Progress Tracker</h1>

        {/* ── Section A: Streak & Stats ──────────────────────────────────────── */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-rose-100 mb-6">
          <div className="text-center mb-5">
            <p className="text-5xl font-bold text-gray-800">🔥 {streak}</p>
            <p className="text-gray-500 font-medium mt-1">day streak</p>
            <p className="text-gray-400 text-sm mt-1">{totalDays} total days tracked</p>
          </div>

          {/* Milestone badges */}
          <div className="flex gap-3 justify-center">
            {MILESTONES.map(m => (
              <div
                key={m}
                className={`flex flex-col items-center px-5 py-3 rounded-xl ${
                  streak >= m
                    ? 'bg-pink-100 text-pink-600'
                    : 'bg-gray-100 text-gray-400'
                }`}
              >
                <span className="text-2xl">{streak >= m ? '🏅' : '⬜'}</span>
                <span className="text-xs font-semibold mt-1">{m} days</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Section B: Today's Checklist ───────────────────────────────────── */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-rose-100 mb-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4">☀️ Morning Routine</h2>

          <div className="flex flex-col gap-3 mb-6">
            {morningSteps.map((step, i) => {
              const id = `morning-${i}`;
              const done = todayChecked.includes(id);
              return (
                <label key={id} className="flex items-center gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={done}
                    onChange={() => toggleCheck(id)}
                    className="accent-pink-500 w-5 h-5 flex-shrink-0"
                  />
                  <span className={`text-gray-700 ${done ? 'line-through text-gray-400' : ''}`}>
                    {step.product || step.type || step.name || `Step ${i + 1}`}
                  </span>
                </label>
              );
            })}
          </div>

          <h2 className="text-lg font-bold text-gray-800 mb-4">🌙 Night Routine</h2>

          <div className="flex flex-col gap-3">
            {nightSteps.map((step, i) => {
              const id = `evening-${i}`;
              const done = todayChecked.includes(id);
              return (
                <label key={id} className="flex items-center gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={done}
                    onChange={() => toggleCheck(id)}
                    className="accent-pink-500 w-5 h-5 flex-shrink-0"
                  />
                  <span className={`text-gray-700 ${done ? 'line-through text-gray-400' : ''}`}>
                    {step.product || step.type || step.name || `Step ${i + 1}`}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {/* ── Section C: Skin Rating ─────────────────────────────────────────── */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-rose-100 mb-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4">
            How does your skin feel today?
          </h2>

          {/* Emoji buttons */}
          <div className="flex gap-2 justify-center mb-4">
            {RATINGS.map(({ val, emoji, label }) => (
              <button
                key={val}
                onClick={() => setSkinRating(val)}
                title={label}
                className={`text-3xl p-2 rounded-xl transition-all duration-150 ${
                  skinRating === val
                    ? 'scale-125 bg-pink-100 ring-2 ring-pink-400'
                    : 'opacity-50 hover:opacity-100 hover:scale-110'
                }`}
              >
                {emoji}
              </button>
            ))}
          </div>

          {/* Rating label */}
          {skinRating > 0 && (
            <p className="text-center text-pink-500 font-semibold text-sm mb-3">
              {RATINGS.find(r => r.val === skinRating)?.label}
            </p>
          )}

          {/* Notes textarea */}
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Optional note about your skin today..."
            rows={3}
            className="w-full border border-gray-200 rounded-xl p-3 text-sm text-gray-700 resize-none focus:outline-none focus:border-pink-400 transition"
          />

          <button
            onClick={saveRating}
            disabled={skinRating === 0}
            className="mt-3 w-full bg-pink-500 hover:bg-pink-600 disabled:opacity-40 text-white py-3 rounded-full font-semibold transition"
          >
            {savedMsg ? '✓ Saved!' : 'Save Rating'}
          </button>
        </div>

        {/* View charts */}
        <button
          onClick={() => navigate('/charts')}
          className="w-full py-3 border-2 border-pink-300 text-pink-500 hover:bg-pink-50 rounded-full font-semibold transition"
        >
          View Progress Charts →
        </button>

      </div>
    </div>
  );
}
