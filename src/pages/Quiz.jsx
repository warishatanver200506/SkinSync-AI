import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// ─── Step definitions ──────────────────────────────────────────────────────────
// Each step has a field name that maps to the profile object.
// multi: true means the user can select multiple options (Step 4 - Lifestyle).
const STEPS = [
  {
    title: 'What is your skin type?',
    subtitle: 'Pick the one that best describes your skin.',
    field: 'skinType',
    multi: false,
    options: [
      { value: 'Oily',        icon: '💧', desc: 'Shiny, prone to enlarged pores' },
      { value: 'Dry',         icon: '🏜️', desc: 'Tight, flaky, or rough patches' },
      { value: 'Combination', icon: '⚖️', desc: 'Oily T-zone, dry cheeks' },
      { value: 'Sensitive',   icon: '🌸', desc: 'Easily irritated or reactive' },
      { value: 'Normal',      icon: '✨', desc: 'Balanced and comfortable' },
    ],
  },
  {
    title: 'What is your primary skin concern?',
    subtitle: 'We will target this with your routine.',
    field: 'concern',
    multi: false,
    options: [
      { value: 'Acne & Breakouts',     icon: '🔴', desc: 'Pimples, blackheads, congestion' },
      { value: 'Hyperpigmentation',    icon: '🟤', desc: 'Dark spots, uneven skin tone' },
      { value: 'Anti-Aging',           icon: '⏳', desc: 'Fine lines, firmness, elasticity' },
      { value: 'Dryness',              icon: '💦', desc: 'Dehydration, flaking, dullness' },
      { value: 'Redness',              icon: '🌹', desc: 'Flushing, inflammation, rosacea' },
    ],
  },
  {
    title: 'What is your climate like?',
    subtitle: 'Your environment affects your skin daily.',
    field: 'climate',
    multi: false,
    options: [
      { value: 'Humid',      icon: '🌊', desc: 'Hot and muggy most of the year' },
      { value: 'Dry',        icon: '☀️', desc: 'Low humidity, parched air' },
      { value: 'Temperate',  icon: '🍃', desc: 'Mild with seasonal changes' },
      { value: 'Tropical',   icon: '🌴', desc: 'Warm year-round with rain' },
    ],
  },
  {
    title: 'What describes your lifestyle?',
    subtitle: 'Select all that apply.',
    field: 'lifestyle',
    multi: true,
    options: [
      { value: 'High Stress',       icon: '😰', desc: 'Work, school, or life stress' },
      { value: 'Low Water Intake',  icon: '🚱', desc: 'Drink less than 6 glasses/day' },
      { value: 'Poor Sleep',        icon: '😴', desc: 'Less than 7 hours most nights' },
      { value: 'Outdoor Exposure',  icon: '🌤️', desc: 'Spend time in the sun' },
      { value: 'Wears Makeup',      icon: '💄', desc: 'Foundation, concealer, etc.' },
    ],
  },
  {
    title: 'What is your skincare budget?',
    subtitle: 'We will recommend products in your price range.',
    field: 'budget',
    multi: false,
    options: [
      { value: 'Drugstore',  icon: '💊', desc: 'Affordable everyday finds' },
      { value: 'Mid-Range',  icon: '💳', desc: 'Quality without breaking the bank' },
      { value: 'Premium',    icon: '💎', desc: 'High-end, luxury formulas' },
    ],
  },
];

// ─── Component ─────────────────────────────────────────────────────────────────
export default function Quiz() {
  const navigate = useNavigate();

  const [step, setStep]     = useState(0);
  const [profile, setProfile] = useState({
    skinType:  '',
    concern:   '',
    climate:   '',
    lifestyle: [],  // array because multi-select
    budget:    '',
  });

  const current = STEPS[step];

  // Check if a value is currently selected
  const isSelected = (value) => {
    if (current.multi) return profile.lifestyle.includes(value);
    return profile[current.field] === value;
  };

  // Single-select: replace the field value
  const selectSingle = (value) => {
    setProfile(prev => ({ ...prev, [current.field]: value }));
  };

  // Multi-select: toggle the value in/out of the array
  const toggleMulti = (value) => {
    setProfile(prev => {
      const updated = prev.lifestyle.includes(value)
        ? prev.lifestyle.filter(v => v !== value)
        : [...prev.lifestyle, value];
      return { ...prev, lifestyle: updated };
    });
  };

  // Disable Next button if nothing is selected on this step
  const canGoNext = () => {
    if (current.multi) return profile.lifestyle.length > 0;
    return profile[current.field] !== '';
  };

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      // Last step: save profile and navigate to routine page
      localStorage.setItem('skinsync_profile', JSON.stringify(profile));
      navigate('/routine', { state: { profile } });
    }
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  const handleOptionClick = (value) => {
  if (current.multi) {
    toggleMulti(value);          // multi stays manual — user clicks Next themselves
  } else {
    selectSingle(value);
    setTimeout(() => {
      handleNext();               // auto-advance after a short delay so they see the selection
    }, 350);                      // gives time to see the pink highlight + checkmark before sliding
  }
};

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#fffafc] via-[#fff7f3] to-[#f7f2ee] px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-2xl">
        <div className="rounded-[30px] border border-[#f2e2e8] bg-white/90 p-4 shadow-[0_18px_60px_-28px_rgba(190,133,154,0.65)] backdrop-blur-sm sm:p-6 lg:p-8">
          <div className="mb-6 sm:mb-8">
            <div className="mb-3 flex items-center justify-between gap-3 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#b3959f]">
              <span>SkinSync Quiz</span>
              <span>{Math.round(((step + 1) / STEPS.length) * 100)}%</span>
            </div>

            <div className="mb-3 flex items-center justify-between text-sm text-[#8b6f77]">
              <span>Step {step + 1} of {STEPS.length}</span>
              <span className="font-medium">{current.multi ? 'Multi-select' : 'Single-choice'}</span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-[#f6e7ec]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#eec8d5] via-[#e8c9d6] to-[#d1e6d8] transition-all duration-500 ease-out"
                style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
              />
            </div>
          </div>

          <div className="mb-6 sm:mb-8">
            <h2 className="mb-2 text-2xl font-semibold tracking-[-0.02em] text-[#4a3b40] sm:text-[2rem]">
              {current.title}
            </h2>
            <p className="text-sm leading-relaxed text-[#8f7d81] sm:text-[15px]">
              {current.subtitle}
            </p>
          </div>

          <div className="mb-8 flex flex-col gap-3">
            {current.options.map(opt => (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleOptionClick(opt.value)}
                className={`group relative flex items-start gap-3 rounded-[22px] p-3 text-left transition-all duration-300 ease-out sm:gap-4 sm:p-4 ${
                  isSelected(opt.value)
                    ? 'scale-[1.01] border border-[#d5a5b8] bg-[#fff7fa] shadow-[0_12px_28px_-18px_rgba(194,133,156,0.8)]'
                    : 'border border-[#f1e2e7] bg-white hover:-translate-y-0.5 hover:border-[#dfbfd1] hover:shadow-[0_12px_28px_-20px_rgba(194,133,156,0.75)]'
                }`}
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#f8edf2] text-2xl shadow-inner shadow-white sm:h-14 sm:w-14">
                  {opt.icon}
                </span>

                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="text-[15px] font-semibold text-[#4f3c41] sm:text-base">
                    {opt.value}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#9a848b]">
                    {opt.desc}
                  </p>
                </div>

                {isSelected(opt.value) && (
                  <span className="ml-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#dce8dd] text-base font-semibold text-[#6f8e71] shadow-sm">
                    ✓
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleBack}
              disabled={step === 0}
              className="flex-1 rounded-full border border-pink-200 bg-pink-50 py-3 text-sm font-semibold text-pink-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-pink-400 hover:bg-pink-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Back
            </button>
            <button
              type="button"
              onClick={handleNext}
              disabled={!canGoNext()}
              className="flex-1 rounded-full bg-gradient-to-r from-pink-500 to-pink-400 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(236,72,153,0.9)] transition-all duration-200 hover:-translate-y-0.5 hover:from-pink-600 hover:to-pink-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {step === STEPS.length - 1 ? 'Generate My Routine ✨' : 'Next →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
