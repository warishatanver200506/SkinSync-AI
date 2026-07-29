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
    <div className="min-h-screen bg-rose-50 px-4 py-8">
      <div className="max-w-xl mx-auto">

        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex justify-between text-sm text-gray-400 mb-2">
            <span>Step {step + 1} of {STEPS.length}</span>
            <span>{Math.round(((step + 1) / STEPS.length) * 100)}%</span>
          </div>
          <div className="h-2 bg-pink-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-pink-500 rounded-full transition-all duration-500"
              style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Step heading */}
        <h2 className="text-2xl font-bold text-gray-800 mb-1">{current.title}</h2>
        <p className="text-gray-500 text-sm mb-6">{current.subtitle}</p>

        {/* Option cards */}
        <div className="flex flex-col gap-3 mb-8">
          {current.options.map(opt => (
            <button
              key={opt.value}
              onClick={() => handleOptionClick(opt.value)}
              className={`flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all duration-150 ${
                isSelected(opt.value)
                  ? 'border-pink-500 bg-pink-50 shadow-sm'
                  : 'border-gray-200 bg-white hover:border-pink-300'
              }`}
            >
              <span className="text-2xl flex-shrink-0">{opt.icon}</span>
              <div>
                <p className="font-semibold text-gray-800">{opt.value}</p>
                <p className="text-sm text-gray-500 mt-0.5">{opt.desc}</p>
              </div>
              {/* Checkmark for selected */}
              {isSelected(opt.value) && (
                <span className="ml-auto text-pink-500 font-bold text-lg">✓</span>
              )}
            </button>
          ))}
        </div>

        {/* Navigation buttons */}
        <div className="flex gap-3">
          <button
            onClick={handleBack}
            disabled={step === 0}
            className="flex-1 py-3 rounded-full border-2 border-gray-200 text-gray-600 font-semibold disabled:opacity-30 hover:border-gray-300 transition"
          >
            Back
          </button>
          <button
            onClick={handleNext}
            disabled={!canGoNext()}
            className="flex-1 py-3 rounded-full bg-pink-500 text-white font-semibold disabled:opacity-40 hover:bg-pink-600 transition"
          >
            {step === STEPS.length - 1 ? 'Generate My Routine ✨' : 'Next →'}
          </button>
        </div>

      </div>
    </div>
  );
}
