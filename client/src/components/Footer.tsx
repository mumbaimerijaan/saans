import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, MapPin, ExternalLink } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white/75 dark:bg-[#06090e] text-slate-600 dark:text-slate-400 text-xs backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand Info */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 via-emerald-400 to-violet-500 flex items-center justify-center text-white font-bold shadow-sm">
                <Sparkles className="w-4 h-4 stroke-[2.3]" />
              </div>
              <span className="font-extrabold text-lg text-slate-900 dark:text-white font-display">AURA</span>
            </div>
            <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed">
              Atmospheric Urban Resilience &amp; Action. Turning environmental telemetry into coordinated clean-air interventions, 3D purifier engineering, shared equipment, and mutual aid.
            </p>
            <div className="flex items-center gap-1.5 text-[11px] text-cyan-700 dark:text-cyan-400 font-semibold">
              <MapPin className="w-3.5 h-3.5" />
              <span>Active Mesh: Mumbai Metropolitan Region</span>
            </div>
          </div>

          {/* Core Modules */}
          <div>
            <h4 className="font-bold text-slate-900 dark:text-slate-200 uppercase tracking-wider text-[11px] mb-3">Resilience Modules</h4>
            <ul className="space-y-2">
              <li><Link to="/air-quality" className="hover:text-cyan-700 dark:hover:text-cyan-400 transition-colors">Air Quality Intelligence (CPCB)</Link></li>
              <li><Link to="/get-help" className="hover:text-cyan-700 dark:hover:text-cyan-400 transition-colors">Assistance Requests Wizard</Link></li>
              <li><Link to="/equipment" className="hover:text-cyan-700 dark:hover:text-cyan-400 transition-colors">Shared Purifier Library</Link></li>
              <li><Link to="/diy-lab" className="hover:text-cyan-700 dark:hover:text-cyan-400 transition-colors">3D Room CADR &amp; DIY Lab</Link></li>
              <li><Link to="/facilities" className="hover:text-cyan-700 dark:hover:text-cyan-400 transition-colors">Clean-Air Sanctuaries Map</Link></li>
              <li><Link to="/community-reports" className="hover:text-cyan-700 dark:hover:text-cyan-400 transition-colors">Pollution Incident Watch</Link></li>
            </ul>
          </div>

          {/* AI & Intelligence */}
          <div>
            <h4 className="font-bold text-slate-900 dark:text-slate-200 uppercase tracking-wider text-[11px] mb-3">Environmental Science</h4>
            <ul className="space-y-2">
              <li><Link to="/ai-assistant" className="hover:text-violet-700 dark:hover:text-violet-400 transition-colors flex items-center gap-1">AURA AI Specialist <Sparkles className="w-3 h-3 text-violet-500" /></Link></li>
              <li><Link to="/system-status" className="hover:text-cyan-700 dark:hover:text-cyan-400 transition-colors">Live Integration Telemetry</Link></li>
              <li><a href="https://cpcb.nic.in" target="_blank" rel="noopener noreferrer" className="hover:text-cyan-700 dark:hover:text-cyan-400 transition-colors flex items-center gap-1">CPCB National AQI Standards <ExternalLink className="w-3 h-3" /></a></li>
              <li><a href="https://open-meteo.com" target="_blank" rel="noopener noreferrer" className="hover:text-cyan-700 dark:hover:text-cyan-400 transition-colors flex items-center gap-1">Open-Meteo CAMS Model <ExternalLink className="w-3 h-3" /></a></li>
              <li><a href="https://openaq.org" target="_blank" rel="noopener noreferrer" className="hover:text-cyan-700 dark:hover:text-cyan-400 transition-colors flex items-center gap-1">OpenAQ Sensor Network <ExternalLink className="w-3 h-3" /></a></li>
            </ul>
          </div>

          {/* Ethics & Transparency */}
          <div>
            <h4 className="font-bold text-slate-900 dark:text-slate-200 uppercase tracking-wider text-[11px] mb-3">Scientific Honesty</h4>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed mb-3">
              AURA never fabricates live telemetry or makes unverified medical claims. Cached readings are always timestamped and clearly labeled as historical.
            </p>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500">
              AURA Platform &bull; Urban Environmental Action Grid
            </div>
          </div>

        </div>

        <div className="mt-8 pt-6 border-t border-slate-200/80 dark:border-slate-800/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <div>
            &copy; {new Date().getFullYear()} AURA (Atmospheric Urban Resilience &amp; Action). Open civic clean-air infrastructure.
          </div>
          <div className="flex items-center gap-4">
            <span className="text-cyan-700 dark:text-cyan-400 font-semibold">English &bull; हिन्दी &bull; मराठी</span>
            <span>&bull;</span>
            <Link to="/system-status" className="hover:text-slate-900 dark:hover:text-slate-300">System Status</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
