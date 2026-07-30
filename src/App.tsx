import React, { useState } from 'react';
import { InterpretedPlanData, Model3DConfig, RenderResult } from './types';
import { DEFAULT_PLAN_INTERPRETATION } from './data/samplePlan';
import { ThreeViewport } from './components/ThreeViewport';
import { PlanUploader } from './components/PlanUploader';
import { StyleCustomizer } from './components/StyleCustomizer';
import { RenderPanel } from './components/RenderPanel';
import { EngineeringDashboard } from './components/EngineeringDashboard';
import { ArchitecturalExportSheet } from './components/ArchitecturalExportSheet';
import { Building2, Sparkles, Cpu, Layers, Box, Compass, RefreshCw, ShieldCheck, Activity, Printer } from 'lucide-react';

export default function App() {
  // Main architectural plan data derived from image analysis
  const [planData, setPlanData] = useState<InterpretedPlanData>(DEFAULT_PLAN_INTERPRETATION);

  // 3D Model Configuration (Stories 1 to 5, style, materials, lighting)
  const [config, setConfig] = useState<Model3DConfig>({
    storyCount: 3, // Default 3 stories, slider allows 1 to 5 max
    architecturalStyle: 'modern_minimalist',
    claddingMaterial: 'board_formed_concrete',
    roofStyle: 'hip_valley',
    storyHeightMeters: 3.5,
    glassOpacity: 0.55,
    showWireframe: false,
    showDimensions: true,
    showSectionCut: false,
    explodedDistance: 0,
    daylightHour: 15, // 3:00 PM Afternoon light
    cameraView: 'perspective',
    showSurroundings: true,
    showAccessRoad: true,
    accentLighting: true,
  });

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGeneratingRender, setIsGeneratingRender] = useState(false);
  const [renderHistory, setRenderHistory] = useState<RenderResult[]>([]);
  const [viewportSnapshot, setViewportSnapshot] = useState<string | undefined>(undefined);
  const [showExportSheet, setShowExportSheet] = useState(false);

  const handleAddRenderResult = (result: RenderResult) => {
    setRenderHistory((prev) => [result, ...prev]);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans antialiased selection:bg-indigo-500 selection:text-white flex flex-col">
      {/* Sleek Header Navigation (ARC.OS v2.4 theme) */}
      <nav className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-lg border-b border-slate-800 px-4 lg:px-8 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-600/30">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold tracking-tight text-white">
                  ARC.OS <span className="text-indigo-400 font-light">v2.4</span>
                </span>
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 rounded border border-indigo-500/30">
                  Plan to 3D Engine
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Multimodal 3D Architectural Exterior Synthesis &amp; Facade Interpreter
              </p>
            </div>
          </div>

          {/* Nav Quick Modes, Print Export & Status */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowExportSheet(true)}
              className="flex items-center space-x-2 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-lg shadow-md shadow-indigo-600/30 transition-all"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">Print / Export Design Package</span>
              <span className="sm:hidden">Export</span>
            </button>

            <div className="hidden md:flex items-center gap-2 bg-slate-800/80 p-1 rounded-lg border border-slate-700/60 text-xs">
              <span className="px-3 py-1 bg-indigo-600 text-white font-medium rounded shadow-sm">
                3D Visualizer
              </span>
              <span className="px-3 py-1 text-slate-400 font-medium">
                Blueprint Scan
              </span>
              <span className="px-3 py-1 text-slate-400 font-medium">
                Structure Logic
              </span>
            </div>

            <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800 text-xs text-slate-300 font-mono">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
              <span className="text-indigo-300 font-bold">{config.storyCount}/5 Stories</span>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Workspace Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Main Viewport Column (7 Cols) */}
          <div className="lg:col-span-7 space-y-6 flex flex-col">
            {/* Interactive 3D WebGL Canvas Viewport */}
            <div className="h-[550px] w-full">
              <ThreeViewport
                config={config}
                planData={planData}
                onConfigChange={setConfig}
                onCaptureSnapshot={(snap) => setViewportSnapshot(snap)}
              />
            </div>

            {/* Engineering & Area Metrics Dashboard */}
            <EngineeringDashboard
              planData={planData}
              config={config}
              onOpenExportSheet={() => setShowExportSheet(true)}
            />
          </div>

          {/* Right Controls Column (5 Cols) */}
          <div className="lg:col-span-5 space-y-6 flex flex-col">
            {/* 1. Plan Inspector & Blueprint Vector Scan */}
            <PlanUploader
              planData={planData}
              config={config}
              onPlanDataChange={setPlanData}
              onConfigChange={setConfig}
              isAnalyzing={isAnalyzing}
              setIsAnalyzing={setIsAnalyzing}
            />

            {/* 2. Modern Architectural Styling & Materials Synthesis */}
            <StyleCustomizer
              config={config}
              onConfigChange={setConfig}
              onTriggerAIRender={() => {
                const renderPanel = document.getElementById('render-panel-section');
                if (renderPanel) {
                  renderPanel.scrollIntoView({ behavior: 'smooth' });
                }
              }}
              isGeneratingRender={isGeneratingRender}
            />

            {/* 3. AI Exterior Design Render Engine */}
            <div id="render-panel-section">
              <RenderPanel
                config={config}
                planData={planData}
                viewportSnapshot={viewportSnapshot}
                isGeneratingRender={isGeneratingRender}
                setIsGeneratingRender={setIsGeneratingRender}
                renderHistory={renderHistory}
                onAddRenderResult={handleAddRenderResult}
              />
            </div>
          </div>
        </div>
      </main>

      {/* Printable Architectural Presentation Sheet Modal */}
      {showExportSheet && (
        <ArchitecturalExportSheet
          planData={planData}
          config={config}
          viewportSnapshot={viewportSnapshot}
          activeRender={renderHistory[0]}
          onClose={() => setShowExportSheet(false)}
        />
      )}

      {/* Sleek System Status Footer */}
      <footer className="h-9 border-t border-slate-800 bg-slate-900 px-4 flex items-center justify-between text-[11px] text-slate-400 font-mono">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            Session: Localhost:3000
          </span>
          <span className="hidden sm:inline">Latency: 22ms</span>
          <span className="text-indigo-400 font-medium">Model: Gemini 3.6 Flash</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="hidden md:inline">VRAM: 3.8GB</span>
          <span className="text-white font-bold tracking-widest bg-indigo-500/20 px-2 py-0.5 rounded border border-indigo-500/30">
            SYSTEM READY
          </span>
        </div>
      </footer>
    </div>
  );
}
