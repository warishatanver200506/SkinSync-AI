import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function Routine() {
  const navigate  = useNavigate();
  const location  = useLocation();

  const [routine,   setRoutine]   = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState(null);
  const [activeTab, setActiveTab] = useState('morning');
  const [checked,   setChecked]   = useState({});  // tracks "Mark as done today"

  // ─── On mount: load saved routine OR fetch from API ─────────────────────────
  useEffect(() => {
    const saved = localStorage.getItem('skinsync_routine');
    if (saved) {
      setRoutine(JSON.parse(saved));
      setLoading(false);
      return;
    }

    // Try to get the profile from navigation state first, then localStorage
    const profile =
      location.state?.profile ||
      JSON.parse(localStorage.getItem('skinsync_profile') || 'null');

    if (!profile) {
      // No profile at all — send them back to the quiz
      navigate('/quiz');
      return;
    }

    callRoutineAPI(profile);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ─── API call ───────────────────────────────────────────────────────────────
  const callRoutineAPI = async (profile) => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch('/api/routine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      });

      if (!res.ok) throw new Error(`Server responded with ${res.status}`);

      const data = await res.json();

      // The backend returns { routine: "...json string..." }
      // Parse it if it comes back as a string
      const parsed =
        typeof data.routine === 'string'
          ? JSON.parse(data.routine)
          : data.routine;

      setRoutine(parsed);
      localStorage.setItem('skinsync_routine', JSON.stringify(parsed));

    } catch (err) {
      console.error(err);
      setError('Something went wrong generating your routine. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ─── Checkbox toggle ────────────────────────────────────────────────────────
  const toggleCheck = (id) => {
    setChecked(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // ─── Clear data and restart quiz ────────────────────────────────────────────
  const handleRetake = () => {
    localStorage.removeItem('skinsync_routine');
    localStorage.removeItem('skinsync_profile');
    navigate('/quiz');
  };

  // ─── Loading state ──────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#fffafc] via-[#fff7f3] to-[#f7f2ee] px-4 py-8">
        <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md items-center justify-center">
          <div className="w-full rounded-[30px] border border-[#f2e2e8] bg-white/90 p-8 text-center shadow-[0_20px_60px_-28px_rgba(190,133,154,0.65)] backdrop-blur-sm">
            <img src="/logo.jpg" alt="SkinSync AI" className="mx-auto mb-6 h-20 w-auto animate-bounce object-contain" />
            <p className="text-xl font-semibold tracking-[-0.02em] text-[#4a3b40]">Analyzing your skin profile...</p>
            <p className="mt-2 text-sm text-[#9a848b]">This usually takes 3–8 seconds</p>
          </div>
        </div>
      </div>
    );
  }

  // ─── Error state ────────────────────────────────────────────────────────────
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#fffafc] via-[#fff7f3] to-[#f7f2ee] px-4 py-8">
        <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md items-center justify-center">
          <div className="w-full rounded-[30px] border border-[#f2e2e8] bg-white/90 p-8 text-center shadow-[0_20px_60px_-28px_rgba(190,133,154,0.65)] backdrop-blur-sm">
            <div className="mb-4 text-5xl">😔</div>
            <p className="mb-6 text-lg font-medium text-[#4a3b40]">{error}</p>
            <button
              onClick={() => {
                const profile = JSON.parse(localStorage.getItem('skinsync_profile') || 'null');
                if (profile) callRoutineAPI(profile);
              }}
              className="rounded-full bg-gradient-to-r from-pink-500 to-pink-400 px-8 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(236,72,153,0.9)] transition-all duration-200 hover:-translate-y-0.5 hover:from-pink-600 hover:to-pink-500 active:scale-[0.99]"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ─── Determine which steps to show based on active tab ──────────────────────
  // The Claude API might return "morning" and "evening" or "morning" and "night"
  const morningSteps = routine?.morning || [];
  const nightSteps   = routine?.evening || routine?.night || [];
  const steps        = activeTab === 'morning' ? morningSteps : nightSteps;

  // ─── Success / main view ────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#fffafc] via-[#fff7f3] to-[#f7f2ee] px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-2xl">
        <div className="rounded-[30px] border border-[#f2e2e8] bg-white/90 p-4 shadow-[0_20px_60px_-28px_rgba(190,133,154,0.65)] backdrop-blur-sm sm:p-6 lg:p-8">
          <div className="mb-6 sm:mb-8">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#b3959f]">
                Your Routine
              </span>
              {routine?.skinType && (
                <span className="rounded-full bg-[#f4e8eb] px-3 py-1 text-xs font-semibold capitalize text-[#8f6a77]">
                  {routine.skinType} skin
                </span>
              )}
            </div>

            <h1 className="text-2xl font-semibold tracking-[-0.03em] text-[#4a3b40] sm:text-[2rem]">
              Personalized Routine
            </h1>
          </div>

          <div className="mb-6 flex rounded-[20px] border border-[#f1e2e7] bg-[#fffdfd] p-1 shadow-[0_10px_24px_-20px_rgba(194,133,156,0.9)]">
            {['morning', 'evening'].map(tab => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`flex-1 rounded-[16px] py-2.5 text-sm font-semibold capitalize transition-all duration-200 ${
                  activeTab === tab
                    ? 'bg-gradient-to-r from-pink-500 to-pink-400 text-white shadow-[0_8px_20px_-12px_rgba(236,72,153,0.9)]'
                    : 'text-[#8f7d81] hover:text-pink-500'
                }`}
              >
                {tab === 'morning' ? '☀️ Morning' : '🌙 Night'}
              </button>
            ))}
          </div>

          <div className="mb-8 flex flex-col gap-3">
            {steps.length === 0 && (
              <p className="rounded-[22px] border border-dashed border-[#ead7dd] bg-[#fffafc] py-8 text-center text-sm text-[#9a848b]">
                No steps found for this routine.
              </p>
            )}

            {steps.map((step, i) => {
              const id = `${activeTab}-${i}`;
              return (
                <div
                  key={id}
                  className="rounded-[24px] border border-[#f1e2e7] bg-white p-4 shadow-[0_12px_28px_-22px_rgba(194,133,156,0.72)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_38px_-24px_rgba(194,133,156,0.85)] sm:p-5"
                >
                  <div className="flex items-start gap-3 sm:gap-4">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f3e8ec] text-sm font-bold text-[#8f6a77] sm:h-10 sm:w-10">
                      {i + 1}
                    </span>

                    <div className="min-w-0 flex-1">
                      <h3 className="text-base font-semibold text-[#4f3c41] sm:text-[1.05rem]">
                        {step.product || step.type || step.name || `Step ${i + 1}`}
                      </h3>

                      {step.ingredients && (
                        <p className="mt-1 text-sm font-medium text-[#c08a9c]">
                          Key ingredients: {step.ingredients}
                        </p>
                      )}

                      {(step.reason || step.why || step.description) && (
                        <p className="mt-1 text-sm leading-relaxed text-[#8f7d81]">
                          {step.reason || step.why || step.description}
                        </p>
                      )}

                      <label className="mt-3 flex cursor-pointer items-center gap-2 select-none">
                        <input
                          type="checkbox"
                          checked={!!checked[id]}
                          onChange={() => toggleCheck(id)}
                          className="h-4 w-4 rounded accent-[#d98fa8]"
                        />
                        <span className={`text-sm transition-colors ${checked[id] ? 'text-[#a08a92] line-through' : 'text-[#8f7d81]'}`}>
                          Mark as done today
                        </span>
                      </label>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => navigate('/tracker')}
              className="flex-1 rounded-full bg-gradient-to-r from-pink-500 to-pink-400 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(236,72,153,0.9)] transition-all duration-200 hover:-translate-y-0.5 hover:from-pink-600 hover:to-pink-500 active:scale-[0.99]"
            >
              View My Progress
            </button>
            <button
              type="button"
              onClick={handleRetake}
              className="flex-1 rounded-full border border-pink-200 bg-pink-50 py-3 text-sm font-semibold text-pink-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-pink-400 hover:bg-pink-100 active:scale-[0.99]"
            >
              Retake Quiz
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
