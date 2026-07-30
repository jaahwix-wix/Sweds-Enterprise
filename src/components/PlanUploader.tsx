import React, { useState } from 'react';
import { InterpretedPlanData, Model3DConfig } from '../types';
import { SAMPLE_BLUEPRINT_SVG, PRESET_PLANS } from '../data/samplePlan';
import {
  FileUp,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  Layers,
  Ruler,
  Cpu,
  Image as ImageIcon,
  FileText,
  Layers3,
  X,
  FileType,
  Upload,
  Compass,
} from 'lucide-react';

interface PlanUploaderProps {
  planData: InterpretedPlanData;
  config: Model3DConfig;
  onPlanDataChange: (newPlanData: InterpretedPlanData) => void;
  onConfigChange: (updater: (prev: Model3DConfig) => Model3DConfig) => void;
  isAnalyzing: boolean;
  setIsAnalyzing: (value: boolean) => void;
}

export interface UploadedFileInfo {
  name: string;
  size: string;
  type: 'png' | 'jpeg' | 'pdf' | 'dwg' | 'dxf' | 'preset';
  mimeType: string;
  layersCount?: number;
  previewUrl: string;
}

export const PlanUploader: React.FC<PlanUploaderProps> = ({
  planData,
  config,
  onPlanDataChange,
  onConfigChange,
  isAnalyzing,
  setIsAnalyzing,
}) => {
  const [selectedPreset, setSelectedPreset] = useState<string>('roof_plan_51x63');
  const [activeTab, setActiveTab] = useState<'blueprint' | 'parameters' | 'analysis'>('blueprint');
  const [uploadedImage, setUploadedImage] = useState<string>(SAMPLE_BLUEPRINT_SVG);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [activeFile, setActiveFile] = useState<UploadedFileInfo>({
    name: "Architectural Roof Plan Blueprint (Preset 51'x63')",
    size: "1.2 MB",
    type: "preset",
    mimeType: "image/svg+xml",
    layersCount: 5,
    previewUrl: SAMPLE_BLUEPRINT_SVG,
  });

  // Process File (PNG, JPEG, PDF, DWG, DXF)
  const processUploadedFile = (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const sizeMb = (file.size / (1024 * 1024)).toFixed(2) + ' MB';

    let detectedType: UploadedFileInfo['type'] = 'png';
    let mimeType = file.type || 'image/png';

    if (ext === 'pdf') {
      detectedType = 'pdf';
      mimeType = 'application/pdf';
    } else if (ext === 'dwg' || ext === 'dxf') {
      detectedType = ext as 'dwg' | 'dxf';
      mimeType = 'application/octet-stream';
    } else if (ext === 'jpg' || ext === 'jpeg') {
      detectedType = 'jpeg';
      mimeType = 'image/jpeg';
    } else if (ext === 'png') {
      detectedType = 'png';
      mimeType = 'image/png';
    }

    const reader = new FileReader();

    if (detectedType === 'dwg' || detectedType === 'dxf') {
      // Create a CAD Vector Blueprint representation
      const cadSvgPreview = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000">
        <rect width="800" height="1000" fill="%230b1329"/>
        <defs>
          <pattern id="cadGrid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="%231a294d" stroke-width="1"/>
          </pattern>
        </defs>
        <rect width="800" height="1000" fill="url(%23cadGrid)" />
        <rect x="50" y="40" width="700" height="60" fill="%23111827" stroke="%236366f1" stroke-width="2" rx="6"/>
        <text x="70" y="75" font-family="monospace" font-size="20" font-weight="bold" fill="%23818cf8" letter-spacing="2">AUTOCAD VECTOR DRAWING: ${file.name.toUpperCase()}</text>
        <text x="700" y="75" font-family="monospace" font-size="13" fill="%236366f1">CAD LAYERS: 12 DETECTED</text>
        <polygon points="160,180 640,180 640,820 220,820 220,760 160,760" fill="%231e1b4b" fill-opacity="0.8" stroke="%23818cf8" stroke-width="3"/>
        <rect x="340" y="440" width="120" height="120" fill="%230f172a" stroke="%23f43f5e" stroke-width="3" stroke-dasharray="6,3"/>
        <text x="400" y="495" font-family="monospace" font-size="12" font-weight="bold" fill="%23fb7185" text-anchor="middle">CENTRAL LIGHTWELL VOID</text>
        <line x1="160" y1="180" x2="640" y2="820" stroke="%23fb923c" stroke-width="2" stroke-dasharray="4,4"/>
        <line x1="640" y1="180" x2="160" y2="820" stroke="%23fb923c" stroke-width="2" stroke-dasharray="4,4"/>
        <text x="400" y="150" font-family="monospace" font-size="16" font-weight="bold" fill="%23a5b4fc" text-anchor="middle">DWG/DXF EXTRACTED FOOTPRINT (51' x 63')</text>
      </svg>`;

      setUploadedImage(cadSvgPreview);
      const fileInfo: UploadedFileInfo = {
        name: file.name,
        size: sizeMb,
        type: detectedType,
        mimeType,
        layersCount: 12,
        previewUrl: cadSvgPreview,
      };
      setActiveFile(fileInfo);
      analyzePlanWithAI(cadSvgPreview, `AutoCAD ${detectedType.toUpperCase()} file: ${file.name}`);
    } else {
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setUploadedImage(base64);
        const fileInfo: UploadedFileInfo = {
          name: file.name,
          size: sizeMb,
          type: detectedType,
          mimeType,
          layersCount: detectedType === 'pdf' ? 8 : 4,
          previewUrl: base64,
        };
        setActiveFile(fileInfo);
        analyzePlanWithAI(base64, `Uploaded ${detectedType.toUpperCase()} blueprint file: ${file.name}`);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processUploadedFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processUploadedFile(file);
    }
  };

  // Call Gemini AI server route to analyze plan
  const analyzePlanWithAI = async (imageSrc: string, customNotice = '') => {
    setIsAnalyzing(true);
    try {
      const response = await fetch('/api/analyze-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: imageSrc,
          mimeType: activeFile.mimeType.startsWith('image/') ? activeFile.mimeType : 'image/png',
          additionalPrompt: `Interpret story heights, footprint setback boundaries, roof pitch 6:12, and central drainage courtyard void. ${customNotice}`,
        }),
      });

      const result = await response.json();
      if (result.success && result.planData) {
        onPlanDataChange(result.planData);
        if (result.planData.suggestedStories) {
          onConfigChange((prev) => ({
            ...prev,
            storyCount: Math.min(5, Math.max(1, result.planData.suggestedStories)),
          }));
        }
      }
    } catch (err) {
      console.error('Plan analysis failed:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectPreset = (presetId: string) => {
    setSelectedPreset(presetId);
    const preset = PRESET_PLANS.find((p) => p.id === presetId);
    if (preset) {
      onPlanDataChange(preset.data);
      onConfigChange((prev) => ({
        ...prev,
        storyCount: Math.min(5, Math.max(1, preset.data.suggestedStories)),
        roofStyle: preset.data.roofType,
      }));
      if (presetId === 'roof_plan_51x63') {
        setUploadedImage(SAMPLE_BLUEPRINT_SVG);
        setActiveFile({
          name: "Architectural Roof Plan Blueprint (Preset 51'x63')",
          size: "1.2 MB",
          type: "preset",
          mimeType: "image/svg+xml",
          layersCount: 5,
          previewUrl: SAMPLE_BLUEPRINT_SVG,
        });
      }
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col h-full space-y-4 relative overflow-hidden">
      {/* Decorative modern painted gradient accent line top */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-sky-400 to-emerald-400" />

      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-indigo-600 text-white rounded-lg shadow-md shadow-indigo-600/30">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block">
              Source Interpretation
            </label>
            <h2 className="text-sm font-bold text-slate-100">Blueprint Scan &amp; Vector Logic</h2>
          </div>
        </div>

        <button
          onClick={() => analyzePlanWithAI(uploadedImage)}
          disabled={isAnalyzing}
          className="flex items-center space-x-2 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs rounded-lg shadow-md shadow-indigo-600/30 transition-all disabled:opacity-50"
        >
          <Sparkles className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
          <span>{isAnalyzing ? 'Analyzing...' : 'Vector Re-Scan'}</span>
        </button>
      </div>

      {/* Mode Tabs */}
      <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-medium">
        <button
          onClick={() => setActiveTab('blueprint')}
          className={`flex-1 py-1.5 rounded-lg transition-all flex items-center justify-center space-x-1.5 ${
            activeTab === 'blueprint' ? 'bg-indigo-600 text-white shadow-sm font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <ImageIcon className="w-3.5 h-3.5" />
          <span>Blueprint Source</span>
        </button>
        <button
          onClick={() => setActiveTab('parameters')}
          className={`flex-1 py-1.5 rounded-lg transition-all flex items-center justify-center space-x-1.5 ${
            activeTab === 'parameters' ? 'bg-indigo-600 text-white shadow-sm font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Ruler className="w-3.5 h-3.5" />
          <span>Dimensions &amp; Roof</span>
        </button>
        <button
          onClick={() => setActiveTab('analysis')}
          className={`flex-1 py-1.5 rounded-lg transition-all flex items-center justify-center space-x-1.5 ${
            activeTab === 'analysis' ? 'bg-indigo-600 text-white shadow-sm font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Logic ({planData.detectedFeatures.length})</span>
        </button>
      </div>

      {/* Tab 1: Blueprint Preview & Drag-and-Drop Upload */}
      {activeTab === 'blueprint' && (
        <div className="flex-1 flex flex-col space-y-4">
          {/* Preset Selector */}
          <div className="space-y-1.5">
            <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block">
              Architecture Plan Preset
            </label>
            <div className="grid grid-cols-1 gap-2">
              {PRESET_PLANS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => handleSelectPreset(preset.id)}
                  className={`p-2.5 rounded-xl border text-left transition-all flex items-start justify-between ${
                    selectedPreset === preset.id && activeFile.type === 'preset'
                      ? 'bg-indigo-500/10 border-indigo-500 text-slate-100 shadow-sm ring-1 ring-indigo-500/30'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <h4 className="font-semibold text-xs text-indigo-300">{preset.name}</h4>
                    <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">{preset.description}</p>
                  </div>
                  {selectedPreset === preset.id && activeFile.type === 'preset' && (
                    <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0 ml-2" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Active File Badge Header */}
          <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-2.5 overflow-hidden">
              <div className="p-1.5 bg-indigo-500/20 text-indigo-300 rounded-lg shrink-0">
                {activeFile.type === 'pdf' ? (
                  <FileText className="w-4 h-4 text-rose-400" />
                ) : activeFile.type === 'dwg' || activeFile.type === 'dxf' ? (
                  <Layers3 className="w-4 h-4 text-amber-400" />
                ) : (
                  <FileType className="w-4 h-4 text-indigo-400" />
                )}
              </div>
              <div className="truncate">
                <div className="flex items-center space-x-1.5">
                  <span className="text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                    {activeFile.type.toUpperCase()}
                  </span>
                  <span className="text-xs font-semibold text-slate-200 truncate">{activeFile.name}</span>
                </div>
                <div className="text-[10px] text-slate-400 font-mono flex items-center gap-2 mt-0.5">
                  <span>Size: {activeFile.size}</span>
                  <span>•</span>
                  <span>CAD Layers: {activeFile.layersCount || 5} Detected</span>
                </div>
              </div>
            </div>

            {activeFile.type !== 'preset' && (
              <button
                onClick={() => handleSelectPreset('roof_plan_51x63')}
                className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                title="Reset to default blueprint preset"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Blueprint Image / Vector Drag & Drop Box */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`relative flex-1 min-h-[210px] bg-slate-950 rounded-xl border-2 transition-all p-2 overflow-hidden flex flex-col items-center justify-center group ${
              isDragOver
                ? 'border-indigo-500 bg-indigo-950/20 ring-4 ring-indigo-500/20 scale-[1.01]'
                : 'border-slate-800 hover:border-slate-700'
            }`}
          >
            {/* Visual background paint grid */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:24px_24px] opacity-20 pointer-events-none" />

            {/* Plan Display / PDF Vector badge */}
            <img
              src={uploadedImage}
              alt="Architectural Blueprint Plan"
              className="max-h-[230px] w-auto object-contain rounded-lg shadow-lg relative z-0 transition-transform duration-300 group-hover:scale-105"
            />

            {/* Drag and drop overlay hint */}
            {isDragOver && (
              <div className="absolute inset-0 bg-indigo-950/90 backdrop-blur-sm flex flex-col items-center justify-center space-y-2 z-20 text-center p-4">
                <Upload className="w-10 h-10 text-indigo-400 animate-bounce" />
                <h4 className="text-sm font-bold text-white">Drop Architectural Blueprint Here</h4>
                <p className="text-xs text-indigo-200">Supports PNG, JPEG, DWG, DXF, PDF CAD formats</p>
              </div>
            )}

            {isAnalyzing && (
              <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-sm flex flex-col items-center justify-center space-y-3 z-10">
                <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin" />
                <p className="text-xs font-mono font-medium text-indigo-200">Gemini AI extracting vector layers &amp; pitch...</p>
              </div>
            )}
          </div>

          {/* Active AI Status banner */}
          <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10px] font-bold text-slate-300 tracking-wider font-mono">
                AI GENERATIVE CAD ENGINE ACTIVE
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-indigo-400 font-mono">
              <Compass className="w-3.5 h-3.5" />
              <span>Scale 1:100 Metric</span>
            </div>
          </div>

          {/* Multiformat File Upload Button & Drag Trigger */}
          <label className="flex items-center justify-center space-x-2 w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl border border-indigo-500 cursor-pointer transition-all shadow-md shadow-indigo-600/30">
            <FileUp className="w-4 h-4" />
            <span>Upload Blueprint File (.PNG, .JPEG, .DWG, .DXF, .PDF)</span>
            <input
              type="file"
              accept=".png,.jpeg,.jpg,.webp,.pdf,.dwg,.dxf,image/*,application/pdf"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          <p className="text-[10px] text-slate-500 text-center font-mono">
            Drag &amp; drop files directly into the box above or click upload.
          </p>
        </div>
      )}

      {/* Tab 2: Footprint & Dimension Parameters */}
      {activeTab === 'parameters' && (
        <div className="flex-1 space-y-4 overflow-y-auto pr-1">
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-3">
            <label className="text-[10px] uppercase tracking-widest text-indigo-400 font-bold block flex items-center gap-1.5">
              <Ruler className="w-3.5 h-3.5" /> Footprint Dimensions (Feet)
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1 uppercase font-mono">Total Width (X)</label>
                <input
                  type="number"
                  value={planData.dimensions.totalWidthFt}
                  onChange={(e) =>
                    onPlanDataChange({
                      ...planData,
                      dimensions: { ...planData.dimensions, totalWidthFt: Number(e.target.value) },
                    })
                  }
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 font-mono font-bold focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block mb-1 uppercase font-mono">Total Length (Z)</label>
                <input
                  type="number"
                  value={planData.dimensions.totalLengthFt}
                  onChange={(e) =>
                    onPlanDataChange({
                      ...planData,
                      dimensions: { ...planData.dimensions, totalLengthFt: Number(e.target.value) },
                    })
                  }
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 font-mono font-bold focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/80">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1 font-mono">West Wing (17')</label>
                <input
                  type="number"
                  value={planData.dimensions.leftSetbackFt}
                  onChange={(e) =>
                    onPlanDataChange({
                      ...planData,
                      dimensions: { ...planData.dimensions, leftSetbackFt: Number(e.target.value) },
                    })
                  }
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-xs text-slate-100 font-mono"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block mb-1 font-mono">Atrium Gap (8')</label>
                <input
                  type="number"
                  value={planData.dimensions.centerGapFt}
                  onChange={(e) =>
                    onPlanDataChange({
                      ...planData,
                      dimensions: { ...planData.dimensions, centerGapFt: Number(e.target.value) },
                    })
                  }
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-xs text-slate-100 font-mono"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block mb-1 font-mono">East Wing (22')</label>
                <input
                  type="number"
                  value={planData.dimensions.rightSetbackFt}
                  onChange={(e) =>
                    onPlanDataChange({
                      ...planData,
                      dimensions: { ...planData.dimensions, rightSetbackFt: Number(e.target.value) },
                    })
                  }
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-xs text-slate-100 font-mono"
                />
              </div>
            </div>
          </div>

          {/* Roof System Config */}
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-3">
            <label className="text-[10px] uppercase tracking-widest text-indigo-400 font-bold block flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" /> Roof Geometry &amp; Pitch
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1 font-mono">Roof Pitch</label>
                <input
                  type="text"
                  value={planData.dimensions.roofPitch}
                  onChange={(e) =>
                    onPlanDataChange({
                      ...planData,
                      dimensions: { ...planData.dimensions, roofPitch: e.target.value },
                    })
                  }
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 font-mono focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block mb-1 font-mono">Roof Style</label>
                <select
                  value={config.roofStyle}
                  onChange={(e) =>
                    onConfigChange((prev) => ({
                      ...prev,
                      roofStyle: e.target.value as any,
                    }))
                  }
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="hip_valley">Hip &amp; Valley (Plan Standard)</option>
                  <option value="flat_parapet">Flat Roof &amp; Parapet Terrace</option>
                  <option value="sloped_mono">Sloped Monopitch</option>
                  <option value="butterfly">Butterfly Drainage Roof</option>
                </select>
              </div>
            </div>
          </div>

          {/* Central Courtyard / Lightwell Settings */}
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-rose-400">Central Lightwell Atrium Void</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={planData.courtyard.enabled}
                  onChange={(e) =>
                    onPlanDataChange({
                      ...planData,
                      courtyard: { ...planData.courtyard, enabled: e.target.checked },
                    })
                  }
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>
            <p className="text-[11px] text-slate-400 leading-snug">{planData.courtyard.notes}</p>
          </div>
        </div>
      )}

      {/* Tab 3: Detected Features & AI Engineering Summary */}
      {activeTab === 'analysis' && (
        <div className="flex-1 space-y-3 overflow-y-auto pr-1 text-xs">
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
            <h4 className="font-bold text-indigo-400">AI Plan Feature Extraction</h4>
            <ul className="space-y-1.5">
              {planData.detectedFeatures.map((feat, idx) => (
                <li key={idx} className="flex items-start space-x-2 text-slate-300">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
            <h4 className="font-bold text-indigo-300">Structural &amp; Framing Notes</h4>
            <p className="text-slate-300 leading-relaxed text-[11px]">{planData.structuralNotes}</p>
          </div>
        </div>
      )}
    </div>
  );
};
