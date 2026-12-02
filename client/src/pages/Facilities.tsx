import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Facility } from '../types';
import { InteractiveMap } from '../components/InteractiveMap';
import { useAuth } from '../context/AuthContext';
import {
  Building2,
  PlusCircle,
  Search,
  Clock,
  ShieldCheck,
  Send,
  Navigation
} from 'lucide-react';

const FACILITY_TYPES = [
  { id: '', label: 'All Facility Types' },
  { id: 'library', label: 'Public Libraries' },
  { id: 'community_hall', label: 'Community Halls' },
  { id: 'clinic', label: 'Health Clinics & Respite' },
  { id: 'school', label: 'Schools & Learning Hubs' },
  { id: 'housing_society', label: 'Housing Societies' },
  { id: 'ngo_centre', label: 'NGO Community Centers' },
];

export const Facilities: React.FC = () => {
  useAuth();
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('');

  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [name, setName] = useState('');
  const [facilityType, setFacilityType] = useState<'library' | 'community_hall' | 'school' | 'clinic' | 'housing_society' | 'ngo_centre'>('library');
  const [address, setAddress] = useState('');
  const [neighbourhood, setNeighbourhood] = useState('Bandra West');
  const [filtrationDetails, setFiltrationDetails] = useState('');
  const [capacity, setCapacity] = useState(40);
  const [operatingHours, setOperatingHours] = useState('09:00 AM - 07:00 PM');
  const [submitting, setSubmitting] = useState(false);

  const loadFacilities = async () => {
    try {
      const params: Record<string, string> = {};
      if (selectedType) params.type = selectedType;
      if (search) params.neighbourhood = search;
      const res = await api.getFacilities(params);
      setFacilities(res.facilities || []);
    } catch (err) {
      console.error('Error loading facilities:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFacilities();
  }, [selectedType, search]);

  const filteredFacilities = facilities.filter(item => {
    if (selectedType) {
      const itemType = (item.facility_type || (item as any).facilityType || '').toLowerCase();
      if (itemType !== selectedType.toLowerCase()) return false;
    }
    if (search) {
      const q = search.toLowerCase();
      const matchName = item.name?.toLowerCase().includes(q);
      const matchNeighbourhood = item.neighbourhood?.toLowerCase().includes(q);
      const matchAddress = item.address?.toLowerCase().includes(q);
      if (!matchName && !matchNeighbourhood && !matchAddress) return false;
    }
    return true;
  });

  const handleSubmitFacility = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !filtrationDetails.trim()) return;
    setSubmitting(true);
    try {
      const coordsMap: Record<string, [number, number]> = {
        'Bandra West': [19.0558, 72.8300],
        'Kurla West': [19.0657, 72.8794],
        'Dadar': [19.0195, 72.8428],
        'Andheri East': [19.1158, 72.8654],
        'Chembur': [19.0622, 72.8992],
        'Worli': [19.0166, 72.8166],
      };
      const [lat, lon] = coordsMap[neighbourhood] || [19.0760, 72.8777];

      await api.submitFacility({
        name,
        facilityType,
        address,
        city: 'Mumbai',
        neighbourhood,
        latitude: lat,
        longitude: lon,
        filtrationEquipmentDetails: filtrationDetails,
        capacity,
        operatingHours,
        accessibilityFeatures: ['wheelchair_accessible', 'drinking_water', 'restrooms']
      });

      alert('Facility recommendation submitted! Once verified, it will appear on the live sanctuary map.');
      setShowSubmitModal(false);
      setName('');
      setAddress('');
      setFiltrationDetails('');
      await loadFacilities();
    } catch (err: any) {
      alert(err.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen py-8 text-slate-900 dark:text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-700 dark:text-cyan-400 uppercase tracking-widest mb-1">
              <Building2 className="w-3.5 h-3.5" />
              Public Respite Directory
            </div>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white font-display">
              Clean-Air Sanctuaries in Mumbai
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Audited public spaces equipped with HEPA or high-CADR filtration for respite during smog spikes.
            </p>
          </div>

          <button
            onClick={() => setShowSubmitModal(true)}
            className="btn-streak px-5 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-600 to-emerald-500 text-white font-bold text-xs shadow-md flex items-center gap-2 self-start md:self-auto"
          >
            <PlusCircle className="w-4 h-4 stroke-[2.5]" />
            <span>Recommend a Clean Air Facility</span>
          </button>
        </div>

        {/* MAP COMPONENT */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Sanctuaries Geolocation Overview</span>
            <span className="text-cyan-700 dark:text-cyan-400 font-semibold">Click any pin for directions &amp; specs</span>
          </div>
          <InteractiveMap
            facilities={filteredFacilities}
            center={[19.0760, 72.8777]}
            zoom={12}
            height="380px"
          />
        </div>

        {/* Filters */}
        <div className="aura-card p-4 rounded-2xl flex flex-wrap items-center gap-3 text-xs">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={search}
              aria-label="Filter clean air sanctuaries by neighbourhood"
              onChange={e => setSearch(e.target.value)}
              placeholder="Filter by neighbourhood (e.g. Bandra, Dadar, Chembur)..."
              className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400"
            />
          </div>

          <select
            value={selectedType}
            aria-label="Filter clean air sanctuaries by facility type"
            onChange={e => setSelectedType(e.target.value)}
            className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
          >
            {FACILITY_TYPES.map(t => (
              <option key={t.id} value={t.id}>{t.label}</option>
            ))}
          </select>

          {(search || selectedType) && (
            <button
              onClick={() => {
                setSearch('');
                setSelectedType('');
              }}
              className="text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white px-2 py-1 font-semibold"
            >
              Clear
            </button>
          )}
        </div>

        {/* Facilities Grid */}
        {loading ? (
          <div className="aura-card p-12 text-center text-slate-500 rounded-3xl">
            <Clock className="w-6 h-6 mx-auto animate-spin text-cyan-600 mb-2" />
            <p className="text-xs">Loading clean air spaces...</p>
          </div>
        ) : filteredFacilities.length === 0 ? (
          <div className="aura-card p-12 text-center text-slate-500 rounded-3xl">
            <Building2 className="w-10 h-10 mx-auto text-slate-400 mb-3" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No facilities found matching your criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredFacilities.map(facility => (
              <div
                key={facility.id}
                className="aura-card aura-card-interactive p-6 rounded-3xl flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-cyan-50 dark:bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-500/30">
                      {facility.facility_type.replace('_', ' ')}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {facility.is_demo && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-50 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30">
                          Demo Benchmark
                        </span>
                      )}
                      <span className="flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-400 font-bold">
                        <ShieldCheck className="w-4 h-4" />
                        {facility.is_demo ? 'Pilot Zone' : 'Verified Sanctuary'}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1 font-display">{facility.name}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mb-4">{facility.address}</p>

                  <div className="p-3.5 rounded-2xl bg-emerald-50/60 dark:bg-slate-900 border border-emerald-200/80 dark:border-slate-800 space-y-1.5 mb-4 text-xs">
                    <div className="text-emerald-800 dark:text-emerald-400 font-semibold">
                      💨 Filtration: <strong className="text-slate-900 dark:text-slate-200">{facility.filtration_equipment_details}</strong>
                    </div>
                    <div className="text-slate-600 dark:text-slate-400">
                      Capacity: <strong className="text-slate-900 dark:text-white">{facility.capacity} citizens</strong> simultaneously
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {facility.accessibility_features.map((feat, idx) => (
                      <span key={idx} className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-medium">
                        ✓ {feat.replace('_', ' ')}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                    <Clock className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                    <span>{facility.operating_hours}</span>
                  </div>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${facility.latitude},${facility.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-streak px-4 py-2 rounded-xl bg-cyan-50 dark:bg-slate-800 text-cyan-800 dark:text-cyan-300 font-bold flex items-center gap-1.5 border border-cyan-200 dark:border-slate-700"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Directions ↗</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* SUBMIT RECOMMENDATION MODAL */}
        {showSubmitModal && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title-facility"
            className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4 bg-slate-900/50 dark:bg-black/75 backdrop-blur-sm"
          >
            <div className="w-full max-w-xl bg-white dark:bg-[#11181c] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
              <h3 id="modal-title-facility" className="text-xl font-bold text-slate-900 dark:text-white mb-1 font-display">
                Recommend Clean-Air Sanctuary
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mb-5">
                Submit an indoor space with air purification equipment for verification.
              </p>

              <form onSubmit={handleSubmitFacility} className="space-y-4 text-xs">
                <div>
                  <label htmlFor="fac-name" className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Facility Name *</label>
                  <input
                    id="fac-name"
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="e.g. Bandra Senior Citizens Reading Hall"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-slate-900 dark:text-slate-100"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="fac-type" className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Facility Type *</label>
                    <select
                      id="fac-type"
                      value={facilityType}
                      onChange={e => setFacilityType(e.target.value as any)}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-slate-900 dark:text-slate-100"
                    >
                      <option value="library">Library</option>
                      <option value="community_hall">Community Hall</option>
                      <option value="school">School / College Room</option>
                      <option value="clinic">Clinic / Wellness Center</option>
                      <option value="housing_society">Housing Society Clubhouse</option>
                      <option value="ngo_centre">NGO Learning Center</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="fac-neighbourhood" className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Neighbourhood *</label>
                    <select
                      id="fac-neighbourhood"
                      value={neighbourhood}
                      onChange={e => setNeighbourhood(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-slate-900 dark:text-slate-100"
                    >
                      <option value="Bandra West">Bandra West</option>
                      <option value="Kurla West">Kurla West</option>
                      <option value="Dadar">Dadar</option>
                      <option value="Andheri East">Andheri East</option>
                      <option value="Chembur">Chembur</option>
                      <option value="Worli">Worli</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="fac-address" className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Street Address *</label>
                  <input
                    id="fac-address"
                    type="text"
                    value={address}
                    onChange={e => setAddress(e.target.value)}
                    placeholder="Full street address and landmark"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-slate-900 dark:text-slate-100"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="fac-filtration" className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Filtration Equipment Installed *</label>
                  <textarea
                    id="fac-filtration"
                    rows={2}
                    value={filtrationDetails}
                    onChange={e => setFiltrationDetails(e.target.value)}
                    placeholder="e.g. 2x Blueair HealthProtect HEPA units"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-slate-900 dark:text-slate-100"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="fac-capacity" className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Seating Capacity</label>
                    <input
                      id="fac-capacity"
                      type="number"
                      value={capacity}
                      onChange={e => setCapacity(parseInt(e.target.value, 10) || 10)}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label htmlFor="fac-hours" className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Operating Hours</label>
                    <input
                      id="fac-hours"
                      type="text"
                      value={operatingHours}
                      onChange={e => setOperatingHours(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowSubmitModal(false)}
                    className="px-4 py-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-streak px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-emerald-500 text-white font-bold shadow-md flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{submitting ? 'Submitting...' : 'Submit for Verification'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
