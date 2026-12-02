import React, { useState } from 'react';
import { api } from '../services/api';
import { Room3DSimulator } from '../components/Room3DSimulator';
import {
  Wrench,
  Calculator,
  Layers,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Bot,
  Fan,
  Sparkles,
  Send,
  Info,
  Box
} from 'lucide-react';

export const DiyLab: React.FC = () => {
  // Room Calculator State
  const [lengthFt, setLengthFt] = useState<number>(15);
  const [widthFt, setWidthFt] = useState<number>(12);
  const [heightFt, setHeightFt] = useState<number>(10);
  const [targetACH, setTargetACH] = useState<number>(5);
  const [calcResult, setCalcResult] = useState<any>(null);
  const [calcLoading, setCalcLoading] = useState(false);
  const [calcError, setCalcError] = useState<string | null>(null);

  // Performance Tracking State
  const [preReading, setPreReading] = useState<number>(145);
  const [postReading, setPostReading] = useState<number>(28);
  const [readingLogged, setReadingLogged] = useState(false);

  // AI Assistant Chat State
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  // Active Tab
  const [activeTab, setActiveTab] = useState<'calculator' | 'components' | 'assembly' | 'performance'>('calculator');

  // Derived real-time values for instant 3D feedback
  const liveVolumeCuFt = Math.max(1, (lengthFt || 15) * (widthFt || 12) * (heightFt || 10));
  const liveCadrCfm = calcResult?.requiredCadrCfm ?? Math.round((liveVolumeCuFt * targetACH) / 60);
  const liveCadrM3h = calcResult?.requiredCadrM3h ?? Math.round(liveVolumeCuFt * 0.0283168 * targetACH);
  const liveFilterCount = calcResult?.filterCount ?? (liveCadrM3h > 450 ? 4 : liveCadrM3h > 250 ? 2 : 1);

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lengthFt || lengthFt <= 0 || !widthFt || widthFt <= 0 || !heightFt || heightFt <= 0) {
      setCalcError('Please enter positive room dimensions (length, width, height must be greater than 0).');
      return;
    }
    setCalcError(null);
    setCalcLoading(true);
    try {
      const data = await api.calculateDiyCadr(lengthFt, widthFt, heightFt, targetACH);
      setCalcResult(data);
    } catch (err: any) {
      setCalcError(err.message || 'Calculation failed');
    } finally {
      setCalcLoading(false);
    }
  };

  const handleAskAi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuestion.trim()) return;
    setAiLoading(true);
    try {
      const res = await api.sendAiChat([
        { role: 'user', content: `DIY Air Purifier Question: ${aiQuestion}` }
      ], 'en');
      setAiAnswer(res.content);
    } catch (err: any) {
      alert(err.message || 'AI request failed');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-8 text-slate-900 dark:text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200/80 dark:border-slate-800">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-700 dark:text-cyan-400 uppercase tracking-widest mb-1">
              <Box className="w-3.5 h-3.5" />
              Open Hardware &amp; 3D Airflow Lab
            </div>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white font-display">
              3D Room CADR Simulator &amp; DIY Purifier Lab
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Visualize room airflow in 3D, compute exact particulate clearance curves, and build safe Corsi-Rosenthal purifiers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-1.5 rounded-2xl text-xs shadow-sm">
            {[
              { id: 'calculator', label: '3D CADR Simulator' },
              { id: 'components', label: 'Components' },
              { id: 'assembly', label: 'Assembly Guide' },
              { id: 'performance', label: 'Performance' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`btn-streak px-3 py-1.5 rounded-xl font-bold transition-all ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-cyan-600 to-emerald-500 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* TAB 1: 3D ROOM SIMULATOR & CADR CALCULATOR */}
        {activeTab === 'calculator' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Column: Room Inputs & Official Blueprint */}
            <div className="lg:col-span-5 space-y-6">
              <div className="aura-card rounded-3xl p-6">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white mb-1 flex items-center gap-2 font-display">
                  <Calculator className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                  Room Geometry &amp; Airflow Target
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mb-5">
                  Formula: <code className="text-cyan-700 dark:text-cyan-300 font-mono font-semibold">CADR = Volume × ACH / 60</code>
                </p>

                <form onSubmit={handleCalculate} className="space-y-4 text-xs">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="cadr-length" className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Room Length (ft)</label>
                      <input
                        id="cadr-length"
                        type="number"
                        min={6}
                        max={60}
                        value={lengthFt}
                        aria-label="Room length in feet"
                        onChange={e => setLengthFt(parseFloat(e.target.value) || 0)}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="cadr-width" className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Room Width (ft)</label>
                      <input
                        id="cadr-width"
                        type="number"
                        min={6}
                        max={60}
                        value={widthFt}
                        aria-label="Room width in feet"
                        onChange={e => setWidthFt(parseFloat(e.target.value) || 0)}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="cadr-height" className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Ceiling Height (ft)</label>
                      <input
                        id="cadr-height"
                        type="number"
                        min={7}
                        max={20}
                        value={heightFt}
                        aria-label="Room ceiling height in feet"
                        onChange={e => setHeightFt(parseFloat(e.target.value) || 0)}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="cadr-ach" className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Target Clean ACH</label>
                      <select
                        id="cadr-ach"
                        value={targetACH}
                        aria-label="Target air changes per hour"
                        onChange={e => setTargetACH(parseInt(e.target.value, 10))}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      >
                        <option value={3}>3 ACH (Moderate Baseline)</option>
                        <option value={5}>5 ACH (Winter Smog Recommended)</option>
                        <option value={6}>6 ACH (Asthmatic / Infant Care)</option>
                      </select>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-cyan-50/70 dark:bg-slate-900/80 border border-cyan-200/80 dark:border-slate-800 text-[11px] text-slate-700 dark:text-slate-300">
                    <Info className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 inline mr-1 -mt-0.5" />
                    Volume: <strong className="font-mono">{liveVolumeCuFt.toLocaleString()} cu ft</strong> (~{(liveVolumeCuFt * 0.0283).toFixed(1)} m³) &bull; Required: <strong className="font-mono text-cyan-700 dark:text-cyan-300">{liveCadrCfm} CFM</strong>
                  </div>

                  {calcError && (
                    <div role="alert" className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-500/40 text-rose-800 dark:text-rose-300 text-xs flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-rose-500 flex-shrink-0" />
                      <span>{calcError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={calcLoading}
                    className="btn-streak w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-600 via-teal-500 to-emerald-500 text-white font-bold text-xs shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{calcLoading ? 'Generating Blueprint...' : 'Generate Hardware Blueprint'}</span>
                  </button>
                </form>
              </div>

              {/* Blueprint Output Card */}
              {calcResult && (
                <div className="aura-card rounded-3xl p-6 space-y-4 border-emerald-300/80 dark:border-emerald-500/30 animate-in fade-in duration-200">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                    <span className="text-xs uppercase font-extrabold text-emerald-700 dark:text-emerald-400 tracking-wider">
                      Validated Hardware Spec
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/40">
                      {calcResult.recommendedSystem || 'Corsi-Rosenthal Cube'}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 text-center">
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800">
                      <div className="text-[10px] text-slate-500">CADR</div>
                      <div className="text-lg font-black text-slate-900 dark:text-white font-display">{liveCadrCfm} <span className="text-[10px] font-normal">CFM</span></div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800">
                      <div className="text-[10px] text-slate-500">Filters</div>
                      <div className="text-lg font-black text-emerald-600 dark:text-emerald-400 font-display">{liveFilterCount}x</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800">
                      <div className="text-[10px] text-slate-500">Cycle</div>
                      <div className="text-lg font-black text-cyan-600 dark:text-cyan-400 font-display">{Math.round(60 / targetACH)}m</div>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-xs">
                    <h4 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5 mb-1">
                      <Fan className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                      Fan Specification:
                    </h4>
                    <p className="text-slate-600 dark:text-slate-300">{calcResult.fanRecommendation}</p>
                  </div>

                  <div className="space-y-1.5">
                    <h4 className="text-xs font-bold text-amber-700 dark:text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4 text-amber-500" />
                      Fire &amp; Electrical Safety
                    </h4>
                    <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                      {(calcResult.safetyNotes || []).map((note: string, idx: number) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                          <span>{note}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Live 3D Room Airflow Twin + AI Lab Assistant */}
            <div className="lg:col-span-7 space-y-6">
              <Room3DSimulator
                lengthFt={lengthFt}
                widthFt={widthFt}
                heightFt={heightFt}
                targetACH={targetACH}
                cadrCfm={liveCadrCfm}
                filterCount={liveFilterCount}
              />

              {/* Ask AURA AI about this setup */}
              <div className="aura-card rounded-3xl p-6">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2 font-display">
                  <Bot className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                  Ask AURA AI About This Purifier Build
                </h3>
                <form onSubmit={handleAskAi} className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={aiQuestion}
                      onChange={e => setAiQuestion(e.target.value)}
                      placeholder="e.g. Where should I place the box in a 15x12 room? Can I use MERV 13?"
                      className="flex-1 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    />
                    <button
                      type="submit"
                      disabled={aiLoading}
                      className="btn-streak px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-md"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{aiLoading ? 'Thinking...' : 'Ask'}</span>
                    </button>
                  </div>
                </form>

                {aiAnswer && (
                  <div className="mt-4 p-4 rounded-2xl bg-violet-50/60 dark:bg-slate-900 border border-violet-200 dark:border-violet-500/30 text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {aiAnswer}
                  </div>
                )}
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: COMPONENT SELECTOR */}
        {activeTab === 'components' && (
          <div className="space-y-6">
            <div className="max-w-3xl">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white font-display mb-1">Compatible Hardware Specifications</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Select components balancing high air velocity against low static pressure resistance.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="aura-card aura-card-interactive p-6 rounded-3xl space-y-4">
                <div className="w-10 h-10 rounded-xl bg-cyan-50 dark:bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 flex items-center justify-center font-bold border border-cyan-200 dark:border-cyan-500/30">
                  <Fan className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">1. Box Fan / Axial Fan</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  20-inch (500mm) flat-blade box fan (Orient, Crompton, or Usha) with a 3-speed selector and thermal overload fuse protection.
                </p>
                <div className="p-2.5 rounded-xl bg-cyan-50/70 dark:bg-slate-900 border border-cyan-200/70 dark:border-slate-800 text-[11px] font-semibold text-cyan-800 dark:text-cyan-300">
                  ✓ Minimum 1,200 CFM free-air rating
                </div>
              </div>

              <div className="aura-card aura-card-interactive p-6 rounded-3xl space-y-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold border border-emerald-200 dark:border-emerald-500/30">
                  <Layers className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">2. Air Filters (MERV 13 / HEPA)</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Four 20&quot;×20&quot;×1&quot; or 20&quot;×20&quot;×2&quot; pleated HVAC filters rated MERV 13 (or HEPA H11). Lower grades fail to trap PM2.5 smog.
                </p>
                <div className="p-2.5 rounded-xl bg-emerald-50/70 dark:bg-slate-900 border border-emerald-200/70 dark:border-slate-800 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                  ✓ ≥85% capture of 0.3 – 1.0 µm particles
                </div>
              </div>

              <div className="aura-card aura-card-interactive p-6 rounded-3xl space-y-4">
                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold border border-amber-200 dark:border-amber-500/30">
                  <Wrench className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">3. Airtight Shroud &amp; Sealing</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Heavy-duty duct tape, cardboard base (20&quot;×20&quot;), and a circular shroud cut to match the fan blade sweep radius.
                </p>
                <div className="p-2.5 rounded-xl bg-amber-50/70 dark:bg-slate-900 border border-amber-200/70 dark:border-slate-800 text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                  ✓ Cuts corner vortex leaks by up to 40%
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: STEP-BY-STEP ASSEMBLY GUIDE */}
        {activeTab === 'assembly' && (
          <div className="space-y-6">
            <div className="max-w-3xl">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white font-display mb-1">Step-by-Step Construction Guide</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Assemble a 4-filter Corsi-Rosenthal cube safely in under 45 minutes.
              </p>
            </div>

            <div className="space-y-3.5">
              {[
                { n: 1, title: 'Filter Direction Check', body: 'Inspect each of the four MERV 13 filters for the printed Airflow Arrow (→). Arrange them into a square cube with every arrow pointing INWARD.' },
                { n: 2, title: 'Corner Airtight Taping', body: 'Seal all four vertical filter joints with long strips of duct tape so bypass leaks cannot form.' },
                { n: 3, title: 'Bottom Base Seal', body: 'Cut a 20"×20" rigid cardboard base and seal all four bottom edges airtight against the filter frames.' },
                { n: 4, title: 'Fan Orientation & Cord Routing', body: 'Mount the 20-inch box fan on top blowing UPWARD (outward). Route the power cable cleanly from a corner without pinching.' },
                { n: 5, title: 'Cardboard Corner Shroud', body: 'Cut a circular opening matching the blade diameter (~16–17 inches) and tape the shroud onto the top face to eliminate backdraft eddies.' },
              ].map(step => (
                <div key={step.n} className="aura-card p-5 rounded-2xl flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-500 to-emerald-500 text-white flex items-center justify-center font-black text-sm flex-shrink-0">
                    {step.n}
                  </div>
                  <div className="space-y-1 text-xs">
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">{step.title}</h4>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{step.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: PERFORMANCE TRACKING */}
        {activeTab === 'performance' && (
          <div className="max-w-3xl space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white font-display mb-1">Particulate Reduction Logging</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Log verified before-and-after PM2.5 readings from a laser-scattering sensor.
              </p>
            </div>

            <div className="aura-card p-6 rounded-3xl space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="pre-pm" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Baseline PM2.5 (µg/m³)</label>
                  <input
                    id="pre-pm"
                    type="number"
                    value={preReading}
                    onChange={e => setPreReading(parseFloat(e.target.value) || 0)}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label htmlFor="post-pm" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">After 45 Mins Run (µg/m³)</label>
                  <input
                    id="post-pm"
                    type="number"
                    value={postReading}
                    onChange={e => setPostReading(parseFloat(e.target.value) || 0)}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-slate-900 border border-emerald-200 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-600 dark:text-slate-400">Measured Particle Reduction</div>
                  <div className="text-2xl font-black text-emerald-700 dark:text-emerald-400 font-display mt-0.5">
                    {preReading > 0 ? Math.round(((preReading - postReading) / preReading) * 100) : 0}% Drop
                  </div>
                </div>
                <button
                  onClick={() => {
                    setReadingLogged(true);
                    setTimeout(() => setReadingLogged(false), 3000);
                  }}
                  className="btn-streak px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-emerald-500 text-white font-bold text-xs shadow-md"
                >
                  {readingLogged ? 'Logged!' : 'Log Verified Telemetry'}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
