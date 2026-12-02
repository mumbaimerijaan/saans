import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sparkles, ArrowRight } from 'lucide-react';

const MUMBAI_AREAS = [
  'Bandra West', 'Kurla West', 'Dadar', 'Andheri East',
  'Chembur', 'Worli', 'Colaba', 'Malad', 'Ghatkopar', 'Thane West'
];

export const Register: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [step, setStep] = useState<1 | 2>(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [neighbourhood, setNeighbourhood] = useState(MUMBAI_AREAS[0]);
  const [accountType, setAccountType] = useState<'citizen' | 'volunteer' | 'donor' | 'admin'>(
    (searchParams.get('role') as any) || 'citizen'
  );
  const [preferredLanguage, setPreferredLanguage] = useState<'en' | 'hi' | 'mr'>('en');

  const [memberCount, setMemberCount] = useState(4);
  const [elderlyPresent, setElderlyPresent] = useState(false);
  const [childrenPresent, setChildrenPresent] = useState(false);
  const [sensitivePersons, setSensitivePersons] = useState(false);
  const [roomSizeSqft, setRoomSizeSqft] = useState(250);
  const [existingPurifiers, setExistingPurifiers] = useState('None');

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !password) {
      setError('Please fill in all required fields');
      return;
    }
    setError(null);
    setStep(2);
  };

  const handleFinalSubmit = async (includeHousehold: boolean) => {
    setSubmitting(true);
    setError(null);
    try {
      const payload: Record<string, unknown> = {
        fullName,
        email,
        password,
        phone: phone || undefined,
        city: 'Mumbai',
        neighbourhood,
        preferredLanguage,
        accountType,
      };

      if (includeHousehold) {
        payload.household = {
          memberCount,
          elderlyPresent,
          childrenPresent,
          sensitivePersons,
          housingType: 'Apartment',
          roomSizeSqft,
          existingPurifiers
        };
      }

      await register(payload);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="aura-card max-w-xl w-full p-8 rounded-3xl space-y-6">
        
        {/* Brand */}
        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 via-emerald-400 to-violet-500 flex items-center justify-center text-white font-bold mx-auto mb-3 shadow-lg shadow-cyan-500/20">
            <Sparkles className="w-6 h-6 stroke-[2.3]" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white font-display">Join the AURA Grid</h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            {step === 1 ? 'Step 1: Your Profile & Role' : 'Step 2: Household Clean-Air Profile (Optional)'}
          </p>
        </div>

        {error && (
          <div role="alert" className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/80 border border-rose-300 dark:border-rose-500/40 text-rose-800 dark:text-rose-300 text-xs">
            {error}
          </div>
        )}

        {step === 1 && (
          <form onSubmit={handleStep1Submit} className="space-y-4 text-xs">
            <div>
              <label htmlFor="reg-fullname" className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Full Name *</label>
              <input
                id="reg-fullname"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                placeholder="e.g. Vikram Joshi"
                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="reg-email" className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Email Address *</label>
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="vikram@example.com"
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  required
                />
              </div>
              <div>
                <label htmlFor="reg-password" className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Password *</label>
                <input
                  id="reg-password"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="reg-phone" className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Phone Number (Optional)</label>
                <input
                  id="reg-phone"
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="+91 98200 XXXXX"
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>
              <div>
                <label htmlFor="reg-neighbourhood" className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Mumbai Neighbourhood *</label>
                <select
                  id="reg-neighbourhood"
                  value={neighbourhood}
                  onChange={e => setNeighbourhood(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                >
                  {MUMBAI_AREAS.map(a => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1.5">Primary Platform Role *</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="radiogroup" aria-label="Primary Platform Role">
                {[
                  { id: 'citizen', label: 'Citizen', desc: 'Need clean air aid' },
                  { id: 'volunteer', label: 'Volunteer', desc: 'Help build & install' },
                  { id: 'donor', label: 'Donor / Org', desc: 'Share purifiers' },
                  { id: 'admin', label: 'Admin', desc: 'Coordinate grid' },
                ].map(r => (
                  <button
                    key={r.id}
                    type="button"
                    role="radio"
                    aria-checked={accountType === r.id}
                    onClick={() => setAccountType(r.id as any)}
                    className={`btn-streak p-2.5 rounded-xl border text-center transition-all ${
                      accountType === r.id
                        ? 'bg-cyan-50 dark:bg-cyan-950/60 border-cyan-500 text-cyan-800 dark:text-cyan-300 font-bold'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <div className="font-bold text-xs text-slate-900 dark:text-white">{r.label}</div>
                    <div className="text-[10px] opacity-80 mt-0.5">{r.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="reg-language" className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Preferred Language</label>
              <select
                id="reg-language"
                value={preferredLanguage}
                onChange={e => setPreferredLanguage(e.target.value as any)}
                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="mr">मराठी (Marathi)</option>
              </select>
            </div>

            <button
              type="submit"
              aria-label="Continue to Household Profile"
              className="btn-streak w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-emerald-500 text-white font-bold text-xs shadow-md flex items-center justify-center gap-1.5"
            >
              <span>Continue to Household Profile</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        )}

        {step === 2 && (
          <div className="space-y-4 text-xs">
            <p className="text-slate-600 dark:text-slate-400 text-xs">
              This optional profile helps AURA size recommended 3D CADR purifiers and prioritize aid for vulnerable households.
            </p>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="reg-members" className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Total Household Members</label>
                <input
                  id="reg-members"
                  type="number"
                  min={1}
                  max={20}
                  value={memberCount}
                  onChange={e => setMemberCount(parseInt(e.target.value, 10) || 1)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label htmlFor="reg-roomsize" className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Approx Room Size (Sq Ft)</label>
                <input
                  id="reg-roomsize"
                  type="number"
                  value={isNaN(roomSizeSqft) ? 200 : roomSizeSqft}
                  onChange={e => setRoomSizeSqft(parseInt(e.target.value, 10) || 200)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="space-y-2 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
              <label htmlFor="reg-elderly" className="flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-300">
                <input
                  id="reg-elderly"
                  type="checkbox"
                  checked={elderlyPresent}
                  onChange={e => setElderlyPresent(e.target.checked)}
                  className="rounded border-slate-300 accent-cyan-600"
                />
                <span>Elderly family members (60+ yrs) present</span>
              </label>

              <label htmlFor="reg-children" className="flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-300">
                <input
                  id="reg-children"
                  type="checkbox"
                  checked={childrenPresent}
                  onChange={e => setChildrenPresent(e.target.checked)}
                  className="rounded border-slate-300 accent-cyan-600"
                />
                <span>Young children or infants present</span>
              </label>

              <label htmlFor="reg-sensitive" className="flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-300">
                <input
                  id="reg-sensitive"
                  type="checkbox"
                  checked={sensitivePersons}
                  onChange={e => setSensitivePersons(e.target.checked)}
                  className="rounded border-slate-300 accent-cyan-600"
                />
                <span>Individuals with asthma or respiratory sensitivity</span>
              </label>
            </div>

            <div>
              <label htmlFor="reg-existing-purifiers" className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Existing Air Purification Equipment</label>
              <input
                id="reg-existing-purifiers"
                type="text"
                value={existingPurifiers}
                onChange={e => setExistingPurifiers(e.target.value)}
                placeholder="e.g. None, or 1 bedroom purifier"
                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => handleFinalSubmit(false)}
                disabled={submitting}
                className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white font-semibold"
              >
                Skip This Step
              </button>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2 rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-semibold"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => handleFinalSubmit(true)}
                  disabled={submitting}
                  className="btn-streak px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-emerald-500 text-white font-bold shadow-md"
                >
                  {submitting ? 'Creating Account...' : 'Complete Registration'}
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="text-center text-xs text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800">
          Already registered?{' '}
          <Link to="/login" className="text-cyan-700 dark:text-cyan-400 font-bold hover:underline">
            Sign in
          </Link>
        </div>

      </div>
    </div>
  );
};
