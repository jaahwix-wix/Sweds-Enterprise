import React from 'react';
import { InterpretedPlanData, Model3DConfig } from '../types';
import { Calculator, Ruler, Layers, Droplets, Sun, Activity, CheckCircle2, MapPin, Printer, Compass } from 'lucide-react';

interface EngineeringDashboardProps {
  planData: InterpretedPlanData;
  config: Model3DConfig;
  onOpenExportSheet?: () => void;
}

export const EngineeringDashboard: React.FC<EngineeringDashboardProps> = ({ planData, config, onOpenExportSheet }) => {
  const footprintSqFt = planData.dimensions.totalWidthFt * planData.dimensions.totalLengthFt;
  const footprintSqM = (footprintSqFt / 10.764).toFixed(1);

  const plotWidthFt = 120;
  const plotLengthFt = 100;
  const totalPlotSqFt = plotWidthFt * plotLengthFt;
  const siteCoveragePct = ((footprintSqFt / totalPlotSqFt) * 100).toFixed(1);

  const accessRoadAreaSqFt = 2400 + 650; // 24ft asphalt road + entrance apron

  const atriumSqFt = planData.courtyard.enabled ? planData.courtyard.widthFt * planData.courtyard.lengthFt : 0;
  const netFloorSqFt = footprintSqFt - atriumSqFt;

  const totalBuildingGFA = netFloorSqFt * config.storyCount;
  const totalBuildingGFAM = (totalBuildingGFA / 10.764).toFixed(1);

  const totalHeightFt = (config.storyCount * config.storyHeightMeters * 3.28).toFixed(1);
  const totalHeightM = (config.storyCount * config.storyHeightMeters).toFixed(1);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-5">
      {/* Title */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-indigo-600 text-white rounded-lg shadow-md shadow-indigo-600/30">
            <Calculator className="w-4 h-4" />
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block">
              Interpretation &amp; Site Metrics
            </label>
            <h3 className="text-sm font-bold text-slate-100">Engineering Area &amp; Access Road Schedule</h3>
          </div>
        </div>

        {onOpenExportSheet && (
          <button
            onClick={onOpenExportSheet}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs rounded-xl shadow-md shadow-indigo-600/30 transition-all"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Download Sheet</span>
          </button>
        )}
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {/* Footprint Area */}
        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex flex-col justify-between">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1">
            <Ruler className="w-3.5 h-3.5 text-indigo-400" /> FOOTPRINT
          </p>
          <h4 className="text-base font-extrabold text-white font-mono mt-1">
            {footprintSqFt.toLocaleString()} <span className="text-[10px] font-normal text-slate-400 font-sans">sq ft</span>
          </h4>
          <p className="text-[10px] font-mono text-indigo-300 mt-1">{footprintSqM} m² slab</p>
        </div>

        {/* Total Built-up Area GFA */}
        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex flex-col justify-between">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-emerald-400" /> TOTAL GFA
          </p>
          <h4 className="text-base font-extrabold text-white font-mono mt-1">
            {totalBuildingGFA.toLocaleString()} <span className="text-[10px] font-normal text-slate-400 font-sans">sq ft</span>
          </h4>
          <p className="text-[10px] font-mono text-emerald-400 mt-1">{config.storyCount} Levels • {totalBuildingGFAM} m²</p>
        </div>

        {/* Site Plot & Coverage */}
        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex flex-col justify-between">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1">
            <Compass className="w-3.5 h-3.5 text-indigo-400" /> SITE PLOT
          </p>
          <h4 className="text-base font-extrabold text-white font-mono mt-1">
            12,000 <span className="text-[10px] font-normal text-slate-400 font-sans">sq ft</span>
          </h4>
          <p className="text-[10px] font-mono text-indigo-300 mt-1">Coverage: {siteCoveragePct}%</p>
        </div>

        {/* Access Road & Driveway */}
        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex flex-col justify-between">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-amber-400" /> ACCESS ROAD
          </p>
          <h4 className="text-base font-extrabold text-white font-mono mt-1">
            {accessRoadAreaSqFt.toLocaleString()} <span className="text-[10px] font-normal text-slate-400 font-sans">sq ft</span>
          </h4>
          <p className="text-[10px] font-mono text-amber-300 mt-1">24ft Asphalt &amp; Apron</p>
        </div>

        {/* Atrium Lightwell Void */}
        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex flex-col justify-between">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1">
            <Droplets className="w-3.5 h-3.5 text-rose-400" /> ATRIUM VOID
          </p>
          <h4 className="text-base font-extrabold text-white font-mono mt-1">
            {atriumSqFt} <span className="text-[10px] font-normal text-slate-400 font-sans">sq ft</span>
          </h4>
          <p className="text-[10px] font-mono text-rose-400 mt-1">Central light shaft</p>
        </div>
      </div>

      {/* Structural & Environmental System Advice */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
          <h4 className="font-bold text-indigo-400 flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
            <CheckCircle2 className="w-4 h-4 text-indigo-400" /> Structural Load &amp; Core Framing
          </h4>
          <ul className="space-y-1 text-slate-300">
            <li>• <strong>1-2 Stories:</strong> Reinforced concrete post-and-beam with load-bearing masonry walls.</li>
            <li>• <strong>3-5 Stories:</strong> Post-tensioned concrete floor slabs with shear core framing surrounding the atrium void.</li>
            <li>• <strong>Cantilevers:</strong> Perimeter slab edge allows up to 2m floating cantilever balconies.</li>
          </ul>
        </div>

        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
          <h4 className="font-bold text-emerald-400 flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
            <Sun className="w-4 h-4 text-emerald-400" /> Daylight &amp; Passive Solar System
          </h4>
          <ul className="space-y-1 text-slate-300">
            <li>• <strong>Central Lightwell:</strong> Delivers natural sunlight to inner core rooms across all {config.storyCount} stories.</li>
            <li>• <strong>Roof Drainage:</strong> 6:12 hip and valley slopes route rainwater directly to the central scuppers.</li>
            <li>• <strong>Glazing WWR:</strong> {planData.windowToWallRatioPct}% facade glazing balances natural light with thermal insulation.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
