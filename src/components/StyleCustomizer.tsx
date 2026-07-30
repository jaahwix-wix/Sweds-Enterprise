import React from 'react';
import { Model3DConfig, ArchitecturalStyle, CladdingMaterial } from '../types';
import { Paintbrush, Layers, ShieldAlert, Sparkles, Building2, Sun, Trees, Compass } from 'lucide-react';

interface StyleCustomizerProps {
  config: Model3DConfig;
  onConfigChange: (updater: (prev: Model3DConfig) => Model3DConfig) => void;
  onTriggerAIRender: () => void;
  isGeneratingRender: boolean;
}

export const StyleCustomizer: React.FC<StyleCustomizerProps> = ({
  config,
  onConfigChange,
  onTriggerAIRender,
  isGeneratingRender,
}) => {
  const stylesList: { id: ArchitecturalStyle; name: string; desc: string; iconColor: string }[] = [
    {
      id: 'modern_minimalist',
      name: 'Modern Minimalist',
      desc: 'Monolithic raw concrete, bronze mullions, crisp geometric lines',
      iconColor: 'from-slate-400 to-slate-600',
    },
    {
      id: 'glass_steel_hitech',
      name: 'Glass & Steel High-Tech',
      desc: 'Curtain wall glazing, black I-beam columns, cantilevered floorplates',
      iconColor: 'from-sky-400 to-blue-600',
    },
    {
      id: 'scandinavian_organic',
      name: 'Scandinavian Organic',
      desc: 'Warm vertical cedar timber louvers, beige stucco, integrated planters',
      iconColor: 'from-amber-400 to-orange-600',
    },
    {
      id: 'industrial_zinc',
      name: 'Industrial Zinc',
      desc: 'Charcoal standing-seam zinc cassette panels, ribbon windows',
      iconColor: 'from-zinc-500 to-zinc-800',
    },
    {
      id: 'luxury_travertine',
      name: 'Luxury Travertine',
      desc: 'Honed warm limestone slabs, frosted glass accents, subtle lighting',
      iconColor: 'from-yellow-200 to-amber-500',
    },
  ];

  const claddingList: { id: CladdingMaterial; label: string }[] = [
    { id: 'board_formed_concrete', label: 'Board-Formed Concrete' },
    { id: 'dark_zinc_panels', label: 'Dark Zinc Panels' },
    { id: 'cedar_timber_louvers', label: 'Cedar Timber Louvers' },
    { id: 'white_stucco', label: 'White Architectural Stucco' },
    { id: 'travertine_stone', label: 'Travertine Stone Slabs' },
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-5">
      {/* Title */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-indigo-600 text-white rounded-lg shadow-md shadow-indigo-600/30">
            <Paintbrush className="w-4 h-4" />
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block">
              Material Synthesis
            </label>
            <h3 className="text-sm font-bold text-slate-100">Architectural Styling &amp; Cladding</h3>
          </div>
        </div>

        {/* Generate AI Render Button */}
        <button
          onClick={onTriggerAIRender}
          disabled={isGeneratingRender}
          className="flex items-center space-x-2 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs rounded-lg shadow-md shadow-indigo-600/30 transition-all disabled:opacity-50"
        >
          <Sparkles className={`w-3.5 h-3.5 ${isGeneratingRender ? 'animate-spin' : ''}`} />
          <span>{isGeneratingRender ? 'Rendering Exterior...' : 'Generate AI Render'}</span>
        </button>
      </div>

      {/* Story Count Slider & Buttons (1 to 5 max) */}
      <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-[10px] font-bold uppercase tracking-widest text-indigo-400 flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5" /> Floor Count Constraint
          </label>
          <span className="text-xs font-bold font-mono px-2 py-0.5 bg-indigo-500/20 text-indigo-300 rounded border border-indigo-500/30">
            {config.storyCount} {config.storyCount === 1 ? 'Level' : 'Levels'} ({(config.storyCount * 3.5 * 3.28).toFixed(0)} ft / {(config.storyCount * 3.5).toFixed(1)}m Height)
          </span>
        </div>

        <div className="grid grid-cols-5 gap-2 pt-1">
          {[1, 2, 3, 4, 5].map((stories) => (
            <button
              key={stories}
              onClick={() => onConfigChange((prev) => ({ ...prev, storyCount: stories }))}
              className={`py-2 px-1 rounded-lg text-xs font-bold transition-all flex flex-col items-center justify-center space-y-0.5 ${
                config.storyCount === stories
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/40 ring-1 ring-indigo-400 border border-indigo-500'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <span className="text-sm font-mono">{stories}</span>
              <span className="text-[9px] uppercase tracking-wider opacity-80 font-mono">
                {stories === 1 ? 'Ground' : stories === 5 ? 'Penthouse' : `Floor ${stories}`}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Architectural Style Preset Cards */}
      <div className="space-y-2">
        <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block">
          Preset Aesthetic Strategy
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {stylesList.map((st) => (
            <button
              key={st.id}
              onClick={() =>
                onConfigChange((prev) => ({
                  ...prev,
                  architecturalStyle: st.id,
                }))
              }
              className={`p-2.5 rounded-lg border text-left transition-all relative overflow-hidden flex flex-col justify-between ${
                config.architecturalStyle === st.id
                  ? 'bg-indigo-500/10 border-indigo-500 text-slate-100 shadow-sm'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center space-x-2 mb-1">
                <div className={`w-2.5 h-2.5 rounded-full bg-gradient-to-tr ${st.iconColor}`} />
                <h4 className="font-semibold text-xs text-slate-100">{st.name}</h4>
              </div>
              <p className="text-[10px] text-slate-400 leading-snug">{st.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Cladding Materials Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block mb-1.5">
            Exterior Facade Finish
          </label>
          <select
            value={config.claddingMaterial}
            onChange={(e) =>
              onConfigChange((prev) => ({
                ...prev,
                claddingMaterial: e.target.value as CladdingMaterial,
              }))
            }
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:border-indigo-500 focus:outline-none"
          >
            {claddingList.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        {/* Glass Transparency */}
        <div>
          <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block mb-1.5">
            Curtain Wall Glazing: <span className="text-indigo-400 font-mono">{Math.round(config.glassOpacity * 100)}%</span>
          </label>
          <input
            type="range"
            min="0.2"
            max="0.9"
            step="0.05"
            value={config.glassOpacity}
            onChange={(e) =>
              onConfigChange((prev) => ({
                ...prev,
                glassOpacity: parseFloat(e.target.value),
              }))
            }
            className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-indigo-500"
          />
        </div>
      </div>
    </div>
  );
};
