import React, { useState } from 'react';
import { Model3DConfig, InterpretedPlanData, RenderResult } from '../types';
import { Sparkles, Download, RefreshCw, Camera, Sun, Image as ImageIcon, X, Maximize2, ExternalLink } from 'lucide-react';

interface RenderPanelProps {
  config: Model3DConfig;
  planData: InterpretedPlanData;
  viewportSnapshot?: string;
  isGeneratingRender: boolean;
  setIsGeneratingRender: (val: boolean) => void;
  renderHistory: RenderResult[];
  onAddRenderResult: (result: RenderResult) => void;
}

export const RenderPanel: React.FC<RenderPanelProps> = ({
  config, 
  planData,
  viewportSnapshot,
  isGeneratingRender,
  setIsGeneratingRender,
  renderHistory,
  onAddRenderResult,
}) => {
  const [cameraAngle, setCameraAngle] = useState<'eye_level_front' | 'corner_perspective' | 'high_drone_aerial' | 'facade_detail'>('corner_perspective');
  const [lightingCondition, setLightingCondition] = useState<'golden_hour' | 'bright_daylight' | 'dramatic_twilight' | 'overcast_soft'>('golden_hour');
  const [environment, setEnvironment] = useState<'suburban' | 'urban' | 'coastal' | 'forest_cliff'>('suburban');
  const [activeLightboxImage, setActiveLightboxImage] = useState<string | null>(null);

  const generateAIRender = async () => {
    setIsGeneratingRender(true);
    try {
      const response = await fetch('/api/generate-render', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storyCount: config.storyCount,
          architecturalStyle: config.architecturalStyle,
          claddingMaterial: config.claddingMaterial,
          roofStyle: config.roofStyle,
          environment,
          lightingCondition,
          cameraAngle,
          dimensions: {
            totalWidthFt: planData.dimensions.totalWidthFt,
            totalLengthFt: planData.dimensions.totalLengthFt,
          },
        }),
      });

      const data = await response.json();
      if (data.success && data.imageUrl) {
        onAddRenderResult({
          imageUrl: data.imageUrl,
          timestamp: data.timestamp || new Date().toISOString(),
          params: {
            planData,
            modelConfig: config,
            environment,
            lightingCondition,
            cameraAngle,
          },
          description: `${config.storyCount}-Story ${config.architecturalStyle.replace('_', ' ')} (${lightingCondition.replace('_', ' ')})`,
        });
      }
    } catch (err) {
      console.error('Failed to generate AI render:', err);
    } finally {
      setIsGeneratingRender(false);
    }
  };

  const currentRender = renderHistory[0];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-5">
      {/* Title */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-indigo-600 text-white rounded-lg shadow-md shadow-indigo-600/30">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block">
              Generative Engine
            </label>
            <h3 className="text-sm font-bold text-slate-100">AI Architectural Photorealistic Render</h3>
          </div>
        </div>

        <button
          onClick={generateAIRender}
          disabled={isGeneratingRender}
          className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow-md shadow-indigo-600/30 transition-all disabled:opacity-50"
        >
          <Sparkles className={`w-3.5 h-3.5 ${isGeneratingRender ? 'animate-spin' : ''}`} />
          <span>{isGeneratingRender ? 'Rendering Exterior...' : 'Render Exterior AI'}</span>
        </button>
      </div>

      {/* Render Controls Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Camera Perspective */}
        <div>
          <label className="text-[10px] uppercase tracking-widest font-bold text-slate-500 block mb-1 flex items-center gap-1">
            <Camera className="w-3.5 h-3.5 text-indigo-400" /> Camera Angle
          </label>
          <select
            value={cameraAngle}
            onChange={(e) => setCameraAngle(e.target.value as any)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-100 focus:border-indigo-500 focus:outline-none"
          >
            <option value="corner_perspective">Hero 3/4 Corner Angle</option>
            <option value="eye_level_front">Human Eye-Level Front</option>
            <option value="high_drone_aerial">High Drone Aerial View</option>
            <option value="facade_detail">Facade Material Detail</option>
          </select>
        </div>

        {/* Lighting Condition */}
        <div>
          <label className="text-[10px] uppercase tracking-widest font-bold text-slate-500 block mb-1 flex items-center gap-1">
            <Sun className="w-3.5 h-3.5 text-amber-400" /> Environment Light
          </label>
          <select
            value={lightingCondition}
            onChange={(e) => setLightingCondition(e.target.value as any)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-100 focus:border-indigo-500 focus:outline-none"
          >
            <option value="golden_hour">Golden Hour Sunset</option>
            <option value="bright_daylight">Clear Noon Daylight</option>
            <option value="dramatic_twilight">Blue Hour Twilight &amp; Lights</option>
            <option value="overcast_soft">Soft Overcast Architectural Light</option>
          </select>
        </div>

        {/* Site Environment */}
        <div>
          <label className="text-[10px] uppercase tracking-widest font-bold text-slate-500 block mb-1 flex items-center gap-1">
            <ImageIcon className="w-3.5 h-3.5 text-emerald-400" /> Site Context
          </label>
          <select
            value={environment}
            onChange={(e) => setEnvironment(e.target.value as any)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-100 focus:border-indigo-500 focus:outline-none"
          >
            <option value="suburban">Suburban Estate Park</option>
            <option value="urban">Urban High-Density Boulevard</option>
            <option value="coastal">Coastal Bluff View</option>
            <option value="forest_cliff">Scandinavian Pine Forest</option>
          </select>
        </div>
      </div>

      {/* Main Render Display Area */}
      <div className="relative min-h-[300px] bg-slate-950 rounded-xl border border-slate-800 overflow-hidden flex flex-col items-center justify-center group">
        {isGeneratingRender ? (
          <div className="p-8 flex flex-col items-center justify-center space-y-3 text-center">
            <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin" />
            <h4 className="text-sm font-bold text-slate-200">Generating Modern 3D Exterior Render...</h4>
            <p className="text-xs text-slate-400 max-w-md">
              Synthesizing {config.storyCount}-story building, {config.claddingMaterial.replace('_', ' ')} cladding, and {lightingCondition.replace('_', ' ')} environment lighting.
            </p>
          </div>
        ) : currentRender ? (
          <div className="relative w-full h-full min-h-[320px] bg-black flex items-center justify-center">
            <img
              src={currentRender.imageUrl}
              alt="AI Architectural Exterior Render"
              className="w-full h-auto max-h-[420px] object-cover"
            />
            {/* Hover Actions */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-4 flex flex-col justify-between">
              <div className="flex justify-end space-x-2">
                <button
                  onClick={() => setActiveLightboxImage(currentRender.imageUrl)}
                  className="p-2 bg-slate-900/80 hover:bg-slate-800 text-white rounded-lg backdrop-blur-md transition-colors"
                  title="Expand Fullscreen"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-200">
                <div>
                  <p className="font-semibold">{currentRender.description}</p>
                  <p className="text-[10px] text-slate-400">Generated with Gemini AI</p>
                </div>
                <a
                  href={currentRender.imageUrl}
                  download={`architectural-render-${config.storyCount}-story.png`}
                  className="flex items-center space-x-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg shadow transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </a>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-8 flex flex-col items-center justify-center text-center space-y-3">
            <div className="p-3 bg-slate-900 text-indigo-400 rounded-full border border-slate-800">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">No Render Generated Yet</h4>
              <p className="text-xs text-slate-500 mt-1 max-w-sm">
                Click "Render Exterior AI" above to produce a photorealistic architectural visualization for your {config.storyCount}-story model.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Render Gallery History */}
      {renderHistory.length > 1 && (
        <div className="space-y-2">
          <label className="text-[10px] uppercase tracking-widest font-bold text-slate-500 block">
            Render History ({renderHistory.length}):
          </label>
          <div className="flex space-x-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-slate-800">
            {renderHistory.map((render, idx) => (
              <button
                key={idx}
                onClick={() => setActiveLightboxImage(render.imageUrl)}
                className="relative w-28 h-20 shrink-0 rounded-lg overflow-hidden border border-slate-800 hover:border-indigo-500 transition-all group"
              >
                <img src={render.imageUrl} alt={`Render ${idx}`} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 group-hover:bg-transparent transition-colors" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Lightbox Modal */}
      {activeLightboxImage && (
        <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-lg flex items-center justify-center p-4">
          <button
            onClick={() => setActiveLightboxImage(null)}
            className="absolute top-6 right-6 p-2 bg-slate-800 hover:bg-slate-700 text-white rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="max-w-5xl w-full flex flex-col items-center">
            <img
              src={activeLightboxImage}
              alt="Full-screen Render"
              className="max-h-[80vh] w-auto object-contain rounded-xl shadow-2xl border border-slate-800"
            />
            <div className="mt-4 flex items-center space-x-4">
              <a
                href={activeLightboxImage}
                download="architectural-exterior-render.png"
                className="flex items-center space-x-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow-lg transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Save High-Resolution Image</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
