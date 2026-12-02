import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { AssistanceRequest } from '../types';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import {
  HeartHandshake,
  PlusCircle,
  Clock,
  MapPin,
  CheckCircle2,
  UserCheck,
  Send
} from 'lucide-react';

const CATEGORIES = [
  { id: 'purifier_loan', label: 'Air Purifier Loan', desc: 'Borrow an idle HEPA purifier for severe smog weeks' },
  { id: 'purifier_donation', label: 'Air Purifier Donation', desc: 'Permanent purifier unit for low-income or vulnerable family' },
  { id: 'diy_installation', label: 'DIY Purifier Assembly Assistance', desc: 'A volunteer builds a Corsi-Rosenthal unit in your home' },
  { id: 'filter_replacement', label: 'Filter Replacement Help', desc: 'Need replacement HEPA / MERV 13 filter cartridge' },
  { id: 'equipment_repair', label: 'Equipment Repair & Maintenance', desc: 'Motor check, noisy fan repair, or electrical safety check' },
  { id: 'protective_gear', label: 'Protective Equipment (N95 Masks)', desc: 'Respirator masks for outdoor workers or families' },
  { id: 'iaq_assessment', label: 'Indoor Air Quality Assessment', desc: 'Request a volunteer to measure PM2.5 in your residence' },
  { id: 'facility_access', label: 'Clean-Air Sanctuary Access', desc: 'Assistance finding nearby public filtered space' },
  { id: 'other', label: 'Other Community Assistance', desc: 'General smog response coordination' },
];

const MUMBAI_AREAS = [
  'Bandra West', 'Kurla West', 'Dadar', 'Andheri East',
  'Chembur', 'Worli', 'Colaba', 'Malad', 'Ghatkopar', 'Thane West'
];

export const GetHelp: React.FC = () => {
  const { user } = useAuth();
  const { refreshNotifications } = useNotifications();

  const [requests, setRequests] = useState<AssistanceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showWizard, setShowWizard] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [category, setCategory] = useState(CATEGORIES[0].id);
  const [description, setDescription] = useState('');
  const [neighbourhood, setNeighbourhood] = useState(MUMBAI_AREAS[0]);
  const [urgency, setUrgency] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [householdType, setHouseholdType] = useState('Family with elderly & children');
  const [existingEquipment, setExistingEquipment] = useState('None');
  const [contactMethod, setContactMethod] = useState('In-app message & phone');
  const [consentShared, setConsentShared] = useState(true);

  const loadRequests = async () => {
    try {
      const data = await api.getRequests();
      setRequests(data.requests || []);
    } catch (err) {
      console.error('Error fetching requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || description.length < 10) {
      alert('Please provide at least 10 characters describing your need.');
      return;
    }
    setSubmitting(true);
    try {
      await api.createRequest({
        category,
        description,
        locationCity: 'Mumbai',
        locationNeighbourhood: neighbourhood,
        urgency,
        householdType,
        existingEquipment,
        contactMethod,
        consentShared
      });
      setSuccessMessage('Assistance request created successfully! Our community volunteers have been notified.');
      setDescription('');
      setShowWizard(false);
      await loadRequests();
      await refreshNotifications();
    } catch (err: any) {
      alert(err.message || 'Failed to submit request');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const config: Record<string, { label: string; class: string }> = {
      submitted: { label: 'Submitted', class: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700' },
      under_review: { label: 'Under Review', class: 'bg-amber-50 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-500/40' },
      approved: { label: 'Approved', class: 'bg-cyan-50 dark:bg-cyan-950/70 text-cyan-800 dark:text-cyan-300 border-cyan-300 dark:border-cyan-500/40' },
      assigned: { label: 'Volunteer Assigned', class: 'bg-sky-50 dark:bg-sky-950/70 text-sky-800 dark:text-sky-300 border-sky-300 dark:border-sky-500/40' },
      in_progress: { label: 'In Progress', class: 'bg-violet-50 dark:bg-violet-950/70 text-violet-800 dark:text-violet-300 border-violet-300 dark:border-violet-500/40' },
      completed: { label: 'Completed', class: 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-500/40' },
      cancelled: { label: 'Cancelled', class: 'bg-rose-50 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-500/40' },
    };

    const s = config[status] || { label: status, class: 'bg-slate-100 text-slate-700 border-slate-300' };
    return (
      <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${s.class}`}>
        {s.label}
      </span>
    );
  };

  const getUrgencyBadge = (urgencyLevel: string) => {
    const map: Record<string, string> = {
      low: 'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-900 border-slate-300 dark:border-slate-800',
      medium: 'text-cyan-700 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-950/40 border-cyan-200 dark:border-cyan-500/30',
      high: 'text-amber-800 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-500/30',
      critical: 'text-rose-800 dark:text-red-400 bg-rose-50 dark:bg-red-950/50 border-rose-300 dark:border-red-500/40 animate-pulse',
    };
    return (
      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${map[urgencyLevel] || map.medium}`}>
        {urgencyLevel} Priority
      </span>
    );
  };

  return (
    <div className="min-h-screen py-8 text-slate-900 dark:text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Page Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200/80 dark:border-slate-800">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-widest mb-1">
              <HeartHandshake className="w-3.5 h-3.5" />
              Community Mutual Aid Gateway
            </div>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white font-display">
              Get Help With Clean Air Protection
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Request air purifiers, DIY system assembly, filter replacements, or protective gear across Mumbai.
            </p>
          </div>

          <button
            onClick={() => setShowWizard(!showWizard)}
            className="btn-streak px-5 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-600 to-emerald-500 text-white font-bold text-xs shadow-md flex items-center gap-2 self-start md:self-auto"
          >
            <PlusCircle className="w-4 h-4 stroke-[2.5]" />
            <span>{showWizard ? 'Close Form' : 'New Assistance Request'}</span>
          </button>
        </div>

        {/* Success Alert */}
        {successMessage && (
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-500/40 text-emerald-900 dark:text-emerald-200 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>{successMessage}</span>
            </div>
            <button onClick={() => setSuccessMessage(null)} className="text-slate-500 hover:text-slate-900 dark:hover:text-white">✕</button>
          </div>
        )}

        {/* REQUEST CREATION WIZARD */}
        {showWizard && (
          <div className="aura-card rounded-3xl p-6 sm:p-8 animate-in fade-in duration-200">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2 font-display">Create Assistance Request</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mb-6">
              Requests are verified and matched with available local volunteers and equipment inventory.
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Select Request Category *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3" role="radiogroup" aria-label="Request Category">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat.id}
                      type="button"
                      role="radio"
                      aria-checked={category === cat.id}
                      onClick={() => setCategory(cat.id)}
                      className={`btn-streak p-3.5 rounded-2xl border text-left transition-all ${
                        category === cat.id
                          ? 'bg-cyan-50 dark:bg-cyan-950/40 border-cyan-500 text-slate-900 dark:text-white shadow-sm'
                          : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <div className="text-xs font-bold mb-1">{cat.label}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">{cat.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="req-description" className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Detailed Explanation of Your Situation *
                </label>
                <textarea
                  id="req-description"
                  rows={3}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="e.g. My 74-year-old mother has COPD and our flat is adjacent to Western Express Highway..."
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="req-neighbourhood" className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                    Mumbai Neighbourhood *
                  </label>
                  <select
                    id="req-neighbourhood"
                    value={neighbourhood}
                    onChange={e => setNeighbourhood(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-slate-100"
                  >
                    {MUMBAI_AREAS.map(area => (
                      <option key={area} value={area}>{area}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="req-urgency" className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                    Urgency Level *
                  </label>
                  <select
                    id="req-urgency"
                    value={urgency}
                    onChange={e => setUrgency(e.target.value as any)}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-slate-100"
                  >
                    <option value="low">Low (Planning)</option>
                    <option value="medium">Medium (2-3 Days)</option>
                    <option value="high">High (Urgent Smog)</option>
                    <option value="critical">Critical (Vulnerable Distress)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="req-household" className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                    Household Composition
                  </label>
                  <input
                    id="req-household"
                    type="text"
                    value={householdType}
                    onChange={e => setHouseholdType(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="req-existing-equip" className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                    Purification Devices Already Available
                  </label>
                  <input
                    id="req-existing-equip"
                    type="text"
                    value={existingEquipment}
                    onChange={e => setExistingEquipment(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label htmlFor="req-contact-method" className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                    Preferred Contact Method
                  </label>
                  <input
                    id="req-contact-method"
                    type="text"
                    value={contactMethod}
                    onChange={e => setContactMethod(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex items-start gap-3">
                <input
                  type="checkbox"
                  id="consent"
                  checked={consentShared}
                  onChange={e => setConsentShared(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 accent-cyan-600"
                  required
                />
                <label htmlFor="consent" className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed cursor-pointer">
                  I consent to sharing my specified location and contact details with verified AURA volunteers and donors solely to coordinate this intervention.
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowWizard(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-streak px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-emerald-500 text-white font-bold text-xs shadow-md flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? 'Submitting...' : 'Submit Request'}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ACTIVE REQUESTS LIST */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 dark:text-white text-base font-display">Community Assistance Requests</h3>
            <span className="text-xs text-slate-500 font-mono">{requests.length} Requests on Record</span>
          </div>

          {loading ? (
            <div className="aura-card p-12 text-center text-slate-500 rounded-3xl">
              <Clock className="w-6 h-6 mx-auto animate-spin text-cyan-600 mb-2" />
              <p className="text-xs">Loading requests...</p>
            </div>
          ) : requests.length === 0 ? (
            <div className="aura-card p-12 text-center text-slate-500 rounded-3xl">
              <HeartHandshake className="w-10 h-10 mx-auto text-slate-400 mb-3" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No active assistance requests in this view.</p>
              <p className="text-xs text-slate-500 mt-1">Click &quot;New Assistance Request&quot; above to ask for community help.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {requests.map(req => (
                <div
                  key={req.id}
                  className="aura-card aura-card-interactive p-5 rounded-3xl flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      {getStatusBadge(req.status)}
                      {getUrgencyBadge(req.urgency)}
                    </div>

                    <h4 className="font-bold text-slate-900 dark:text-white text-sm mb-1 capitalize">
                      {req.category.replace('_', ' ')}
                    </h4>

                    <p className="text-xs text-slate-600 dark:text-slate-300 mb-3 leading-relaxed">
                      {req.description}
                    </p>

                    <div className="space-y-1 text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800/80 pt-2 mb-3">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3 h-3 text-cyan-600 dark:text-cyan-400" />
                        <span>{req.location_neighbourhood}, Mumbai</span>
                      </div>
                      {req.creatorName && (
                        <div className="flex items-center gap-1.5">
                          <UserCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                          <span>Requester: {req.creatorName}</span>
                        </div>
                      )}
                      {req.assignedVolunteerName && (
                        <div className="flex items-center gap-1.5 text-cyan-700 dark:text-cyan-300 font-semibold">
                          <CheckCircle2 className="w-3 h-3 text-cyan-600 dark:text-cyan-400" />
                          <span>Assigned Volunteer: {req.assignedVolunteerName}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
                    <span>Requested: {new Date(req.created_at).toLocaleDateString()}</span>
                    <span className="font-mono text-[10px]">ID: #{req.id.slice(0, 8)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
