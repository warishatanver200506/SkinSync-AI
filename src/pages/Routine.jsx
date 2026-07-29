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
      <div className="min-h-screen bg-rose-50 flex flex-col items-center justify-center text-center px-4">
        <img src="/logo.jpg" alt="SkinSync AI" className="h-20 w-auto object-contain animate-bounce mb-6" />
        <p className="text-gray-700 text-xl font-semibold">Analyzing your skin profile...</p>
        <p className="text-gray-400 text-sm mt-2">This usually takes 3–8 seconds</p>
      </div>
    );
  }

  // ─── Error state ────────────────────────────────────────────────────────────
  if (error) {
    return (
      <div className="min-h-screen bg-rose-50 flex flex-col items-center justify-center text-center px-4">
        <div className="text-5xl mb-4">😔</div>
        <p className="text-gray-700 text-lg mb-6">{error}</p>
        <button
          onClick={() => {
            const profile = JSON.parse(localStorage.getItem('skinsync_profile') || 'null');
            if (profile) callRoutineAPI(profile);
          }}
          className="bg-pink-500 hover:bg-pink-600 text-white px-8 py-3 rounded-full font-semibold transition"
        >
          Try Again
        </button>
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
    <div className="min-h-screen bg-rose-50 px-4 py-8">
      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Your Personalized Routine</h1>
          {routine?.skinType && (
            <span className="inline-block mt-2 bg-pink-100 text-pink-600 text-sm font-semibold px-3 py-1 rounded-full capitalize">
              {routine.skinType} skin
            </span>
          )}
        </div>

        {/* AM / PM Tab switcher */}
        <div className="flex bg-white rounded-xl p-1 shadow-sm mb-6">
          {['morning', 'evening'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2.5 rounded-lg font-semibold text-sm transition-all capitalize ${
                activeTab === tab
                  ? 'bg-pink-500 text-white shadow'
                  : 'text-gray-500 hover:text-pink-400'
              }`}
            >
              {tab === 'morning' ? '☀️ Morning' : '🌙 Night'}
            </button>
          ))}
        </div>

        {/* Step cards */}
        <div className="flex flex-col gap-4 mb-8">
          {steps.length === 0 && (
            <p className="text-gray-400 text-center py-8">No steps found for this routine.</p>
          )}

          {steps.map((step, i) => {
            const id = `${activeTab}-${i}`;
            return (
              <div
                key={id}
                className="bg-white rounded-xl p-5 shadow-sm border border-rose-100"
              >
                <div className="flex items-start gap-4">
                  {/* Step number badge */}
                  <span className="bg-pink-100 text-pink-600 font-bold text-sm w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    {i + 1}
                  </span>

                  <div className="flex-1">
                    {/* Product type */}
                    <h3 className="font-bold text-gray-800 text-base">
                      {step.product || step.type || step.name || `Step ${i + 1}`}
                    </h3>

                    {/* Key ingredients */}
                    {step.ingredients && (
                      <p className="text-pink-500 text-sm mt-1">
                        Key ingredients: {step.ingredients}
                      </p>
                    )}

                    {/* Why it's recommended */}
                    {(step.reason || step.why || step.description) && (
                      <p className="text-gray-500 text-sm mt-1">
                        {step.reason || step.why || step.description}
                      </p>
                    )}

                    {/* Checkbox */}
                    <label className="flex items-center gap-2 mt-3 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={!!checked[id]}
                        onChange={() => toggleCheck(id)}
                        className="accent-pink-500 w-4 h-4"
                      />
                      <span className={`text-sm ${checked[id] ? 'line-through text-gray-400' : 'text-gray-400'}`}>
                        Mark as done today
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom action bar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => navigate('/tracker')}
            className="flex-1 py-3 bg-pink-500 hover:bg-pink-600 text-white rounded-full font-semibold transition"
          >
            View My Progress
          </button>
          <button
            onClick={handleRetake}
            className="flex-1 py-3 border-2 border-pink-300 text-pink-500 hover:bg-pink-50 rounded-full font-semibold transition"
          >
            Retake Quiz
          </button>
        </div>

      </div>
    </div>
  );
}
