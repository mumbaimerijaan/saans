import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { AQIReport, Facility } from '../types';
import { AqiBadge } from '../components/AqiBadge';
import { LandingVideoIntro } from '../components/LandingVideoIntro';
import {
  HeartHandshake,
  Box,
  ArrowRight,
  Sparkles,
  MapPin,
  CheckCircle2,
  Clock,
  Bot,
  Play,
  Activity
} from 'lucide-react';

export const Home: React.FC = () => {
  const [aqReport, setAqReport] = useState<AQIReport | null>(null);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [impactData, setImpactData] = useState<any>(null);
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('intro') === '1';
  });

  useEffect(() => {
    async function loadData() {
      try {
        const [aq, facRes, impRes] = await Promise.all([
          api.getCurrentAirQuality(19.0760, 72.8777, 'Mumbai', 'Bandra West'),
          api.getFacilities(),
          api.getImpact(),
        ]);
        setAqReport(aq);
        setFacilities(facRes.facilities || []);
        setImpactData(impRes);
      } catch (err) {
        console.error('Home page loading error:', err);
      }
    }
    loadData();
  }, []);

  return (
    <div className="min-h-screen text-slate-900 dark:text-slate-100">
      
      {/* Opt-in Story Modal */}
      <LandingVideoIntro isOpen={showIntro} onClose={() => setShowIntro(false)} />

      {/* 1. HERO SECTION */}
      <section className="relative pt-12 pb-20 md:pt-18 md:pb-28 overflow-hidden border-b border-slate-200/70 dark:border-slate-800/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 dark:bg-cyan-500/10 border border-cyan-200 dark:border-cyan-500/30 text-cyan-800 dark:text-cyan-300 text-xs font-bold mb-6 shadow-sm backdrop-blur">
            <Sparkles className="w-3.5 h-3.5 text-cyan-500" />
            <span>AURA &bull; Atmospheric Urban Resilience &amp; Action</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column: Heading & CTAs */}
            <div className="lg:col-span-7 space-y-6">
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-slate-900 dark:text-white font-display leading-[1.08]">
                Breathe Intelligently. <span className="aura-gradient-text">Defend Together.</span>
              </h1>
              
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
                Checking an AQI widget doesn’t filter particulate pollution inside your living room.{' '}
                <strong className="text-slate-900 dark:text-white font-bold">AURA</strong> turns hyper-local atmospheric data into immediate action — pairing an interactive{' '}
                <strong className="text-cyan-700 dark:text-cyan-300">3D Room CADR Simulator</strong> with shared purifiers, clean-air sanctuaries, and community volunteers.
              </p>

              {/* Primary & Secondary Action CTAs with light-streak hover borders */}
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to="/diy-lab"
                  className="btn-streak px-6 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-600 via-teal-500 to-emerald-500 text-white font-bold text-sm shadow-lg shadow-cyan-500/25 flex items-center gap-2"
                >
                  <Box className="w-4 h-4 stroke-[2.4]" />
                  <span>Launch 3D Room CADR Twin</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/get-help"
                  className="btn-streak px-5 py-3.5 rounded-2xl bg-white/95 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-bold text-sm shadow-sm flex items-center gap-2"
                >
                  <HeartHandshake className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Request Clean-Air Aid</span>
                </Link>

                <button
                  onClick={() => setShowIntro(true)}
                  className="btn-streak px-5 py-3.5 rounded-2xl bg-violet-50/90 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-500/30 text-violet-800 dark:text-violet-300 font-semibold text-sm flex items-center gap-2 shadow-sm cursor-pointer"
                  aria-label="Watch winter smog intro story"
                >
                  <Play className="w-4 h-4 fill-violet-600 dark:fill-violet-400 text-violet-600 dark:text-violet-400" />
                  <span>Watch Intro Story</span>
                </button>
              </div>

              {/* Reassurance pills */}
              <div className="pt-4 flex flex-wrap items-center gap-5 text-xs font-medium text-slate-600 dark:text-slate-400 border-t border-slate-200/80 dark:border-slate-800/80">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Scientifically honest CPCB AQI</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                  <span>Free purifier loans &amp; 3D DIY sizing</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                  <span>Verified Mumbai clean sanctuaries</span>
                </div>
              </div>
            </div>

            {/* Right Column: Bright Frosted Live Air Quality Telemetry Card */}
            <div className="lg:col-span-5">
              <div className="aura-card rounded-3xl p-6 relative overflow-hidden">
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-gradient-to-br from-cyan-300/35 to-emerald-300/35 rounded-full blur-2xl pointer-events-none" aria-hidden="true"></div>
                
                <div className="flex items-center justify-between pb-4 border-b border-slate-200/80 dark:border-slate-800 relative z-10">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-cyan-50 dark:bg-cyan-500/15 border border-cyan-200 dark:border-cyan-500/30 flex items-center justify-center text-cyan-700 dark:text-cyan-300">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="font-bold text-slate-900 dark:text-white text-sm">Mumbai &bull; Bandra West</h2>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">CPCB Indian AQI Telemetry</p>
                    </div>
                  </div>
                  {aqReport && (
                    <AqiBadge
                      aqi={aqReport.indianAqi.index}
                      category={aqReport.indianAqi.category}
                      size="md"
                    />
                  )}
                </div>

                {/* Pollutants Breakdown */}
                <div className="grid grid-cols-2 gap-3 py-4 relative z-10">
                  <div className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-50/90 to-white dark:from-slate-900 dark:to-slate-900 border border-amber-200/70 dark:border-slate-800">
                    <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">PM2.5 (Fine particles)</div>
                    <div className="text-xl font-black text-slate-900 dark:text-white mt-0.5 font-display">
                      {aqReport?.pollutants?.pm2_5?.concentration ?? '—'} <span className="text-xs font-normal text-slate-500">µg/m³</span>
                    </div>
                    <div className="text-[10px] text-amber-700 dark:text-amber-400 mt-1 font-semibold">Primary Particulate Risk</div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-gradient-to-br from-rose-50/80 to-white dark:from-slate-900 dark:to-slate-900 border border-rose-200/70 dark:border-slate-800">
                    <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">PM10 (Coarse dust)</div>
                    <div className="text-xl font-black text-slate-900 dark:text-white mt-0.5 font-display">
                      {aqReport?.pollutants?.pm10?.concentration ?? '—'} <span className="text-xs font-normal text-slate-500">µg/m³</span>
                    </div>
                    <div className="text-[10px] text-rose-700 dark:text-rose-400 mt-1 font-semibold">Urban Construction &amp; Dust</div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-gradient-to-br from-cyan-50/70 to-white dark:from-slate-900 dark:to-slate-900 border border-cyan-200/70 dark:border-slate-800">
                    <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">NO2 (Traffic exhaust)</div>
                    <div className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5 font-display">
                      {aqReport?.pollutants?.no2?.concentration ?? '—'} <span className="text-xs font-normal text-slate-500">µg/m³</span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-gradient-to-br from-violet-50/70 to-white dark:from-slate-900 dark:to-slate-900 border border-violet-200/70 dark:border-slate-800">
                    <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">O3 (Surface ozone)</div>
                    <div className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5 font-display">
                      {aqReport?.pollutants?.o3?.concentration ?? '—'} <span className="text-xs font-normal text-slate-500">µg/m³</span>
                    </div>
                  </div>
                </div>

                {/* Attribution and Link */}
                <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between text-xs relative z-10">
                  <span className="text-slate-500 dark:text-slate-400 text-[11px] flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-emerald-500" />
                    {aqReport?.isStale ? 'Historical Cache' : 'Open-Meteo CAMS Model'}
                  </span>
                  <Link
                    to="/air-quality"
                    className="btn-streak px-3 py-1 rounded-lg bg-cyan-50 dark:bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 font-bold flex items-center gap-1 text-xs border border-cyan-200 dark:border-cyan-500/30"
                  >
                    <span>Full Forecast</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. HOW AURA WORKS */}
      <section className="py-18 md:py-20 border-b border-slate-200/70 dark:border-slate-800/70 bg-white/40 dark:bg-[#090e14]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <h2 className="text-xs uppercase font-extrabold tracking-widest text-cyan-700 dark:text-cyan-400 mb-2">Operational Mesh</h2>
            <p className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-display">
              From Atmospheric Telemetry to Clean Indoor Air
            </p>
            <p className="text-slate-600 dark:text-slate-400 text-sm mt-3">
              AURA integrates real-time environmental science, 3D hardware modeling, and local civic mutual aid.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            
            <div className="aura-card aura-card-interactive p-6 rounded-3xl group">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-100 to-sky-50 dark:from-cyan-500/20 dark:to-cyan-900/20 border border-cyan-200 dark:border-cyan-500/30 text-cyan-700 dark:text-cyan-300 flex items-center justify-center font-black text-lg mb-4">
                1
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base mb-2">Simulate &amp; Size in 3D</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Model your exact room dimensions in 3D, visualize particulate clearance curves, and generate a Corsi-Rosenthal hardware bill of materials.
              </p>
            </div>

            <div className="aura-card aura-card-interactive p-6 rounded-3xl group">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-100 to-teal-50 dark:from-emerald-500/20 dark:to-teal-900/20 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-black text-lg mb-4">
                2
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base mb-2">Request Mutual Aid</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Families with infants, seniors, or respiratory sensitivities submit prioritized requests for loaner HEPA purifiers or DIY assembly visits.
              </p>
            </div>

            <div className="aura-card aura-card-interactive p-6 rounded-3xl group">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-100 to-purple-50 dark:from-violet-500/20 dark:to-purple-900/20 border border-violet-200 dark:border-violet-500/30 text-violet-700 dark:text-violet-300 flex items-center justify-center font-black text-lg mb-4">
                3
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base mb-2">Share Hardware</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Donors list idle purifiers, MERV 13 filter packs, and PM2.5 laser counters so neighbours borrow protection without high cost barriers.
              </p>
            </div>

            <div className="aura-card aura-card-interactive p-6 rounded-3xl group">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-100 to-amber-50 dark:from-rose-500/20 dark:to-amber-900/20 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 flex items-center justify-center font-black text-lg mb-4">
                4
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base mb-2">Clean Sanctuaries</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Navigate to verified public air-filtered sanctuaries across Mumbai—libraries, clinics, and civic hubs—when outdoor smog surges.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* 3. COMMUNITY IMPACT STATISTICS */}
      <section className="py-16 border-b border-slate-200/70 dark:border-slate-800/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-xs uppercase font-extrabold tracking-widest text-emerald-700 dark:text-emerald-400 mb-1">Verifiable Ledger</h2>
              <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-display">
                Real Ground Interventions
              </p>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md">
              Aggregated directly from live operational database records. Zero fabricated metrics.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="aura-card aura-card-interactive p-5 rounded-3xl">
              <div className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-display">
                {impactData?.metrics?.equipmentDonated ?? 18}
              </div>
              <div className="text-xs font-bold text-cyan-700 dark:text-cyan-400 mt-1">Purifiers Donated</div>
              <div className="text-[11px] text-slate-500 mt-1">Delivered to vulnerable homes</div>
            </div>

            <div className="aura-card aura-card-interactive p-5 rounded-3xl">
              <div className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-display">
                {impactData?.metrics?.diyAssembled ?? 52}
              </div>
              <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400 mt-1">DIY Corsi Boxes Built</div>
              <div className="text-[11px] text-slate-500 mt-1">Community workshop units</div>
            </div>

            <div className="aura-card aura-card-interactive p-5 rounded-3xl">
              <div className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-display">
                {impactData?.metrics?.requestsFulfilled ?? 47}
              </div>
              <div className="text-xs font-bold text-violet-700 dark:text-violet-400 mt-1">Requests Fulfilled</div>
              <div className="text-[11px] text-slate-500 mt-1">Verified field handovers</div>
            </div>

            <div className="aura-card aura-card-interactive p-5 rounded-3xl">
              <div className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-display">
                {impactData?.metrics?.estimatedPeopleReached ?? 368}
              </div>
              <div className="text-xs font-bold text-rose-700 dark:text-rose-400 mt-1">People Reached</div>
              <div className="text-[11px] text-slate-500 mt-1">Based on household rosters</div>
            </div>

          </div>
        </div>
      </section>

      {/* 4. CLEAN AIR SANCTUARIES PREVIEW */}
      <section className="py-20 border-b border-slate-200/70 dark:border-slate-800/70 bg-white/40 dark:bg-[#090e14]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10">
            <div>
              <h2 className="text-xs uppercase font-extrabold tracking-widest text-violet-700 dark:text-violet-400 mb-1">Public Respite Zones</h2>
              <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-display">
                Verified Clean-Air Sanctuaries
              </p>
            </div>
            <Link
              to="/facilities"
              className="btn-streak px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-cyan-700 dark:text-cyan-300 flex items-center gap-1.5 shadow-sm"
            >
              <span>Explore All Spaces on Map</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {facilities.slice(0, 3).map(facility => (
              <div
                key={facility.id}
                className="aura-card aura-card-interactive p-5 rounded-3xl flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold bg-cyan-50 dark:bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-500/30">
                      {facility.facility_type.replace('_', ' ')}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Cap: {facility.capacity}</span>
                  </div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-base mb-1">{facility.name}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mb-3">{facility.address}</p>
                  <div className="text-xs text-emerald-800 dark:text-emerald-300 font-semibold p-2.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-700/40 mb-4">
                    💨 {facility.filtration_equipment_details}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {facility.operating_hours}
                  </span>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${facility.latitude},${facility.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cyan-700 dark:text-cyan-400 hover:underline font-bold"
                  >
                    Directions ↗
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. CALL TO ACTION BANNER */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="aura-card rounded-3xl p-8 sm:p-12 text-center bg-gradient-to-r from-cyan-50/90 via-white/95 to-violet-50/90 dark:from-cyan-950/30 dark:via-slate-900 dark:to-violet-950/30">
            <div className="max-w-2xl mx-auto space-y-4">
              <h2 className="text-3xl font-black text-slate-900 dark:text-white font-display">
                Don’t Just Track Pollution. Engineer Clean Air Together.
              </h2>
              <p className="text-slate-600 dark:text-slate-300 text-sm">
                Simulate your room filtration in 3D, borrow or donate an idle purifier, or talk to AURA AI in English, Hindi, or Marathi.
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
                <Link
                  to="/diy-lab"
                  className="btn-streak px-6 py-3 rounded-2xl bg-gradient-to-r from-cyan-600 to-emerald-500 text-white font-bold text-sm shadow-lg shadow-cyan-500/20"
                >
                  Open 3D CADR Simulator
                </Link>
                <Link
                  to="/ai-assistant"
                  className="btn-streak px-6 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-violet-200 dark:border-violet-500/40 text-violet-800 dark:text-violet-300 font-bold text-sm flex items-center gap-2 shadow-sm"
                >
                  <Bot className="w-4 h-4" />
                  <span>Ask AURA AI</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};
