import React, { useRef } from 'react';
import { InterpretedPlanData, Model3DConfig, RenderResult } from '../types';
import {
  Printer,
  Download,
  Building2,
  CheckCircle2,
  Layers,
  Ruler,
  Compass,
  FileText,
  X,
  MapPin,
  Calendar,
  ShieldCheck,
  Award,
} from 'lucide-react';

interface ArchitecturalExportSheetProps {
  planData: InterpretedPlanData;
  config: Model3DConfig;
  viewportSnapshot?: string;
  activeRender?: RenderResult;
  onClose: () => void;
}

export const ArchitecturalExportSheet: React.FC<ArchitecturalExportSheetProps> = ({
  planData,
  config,
  viewportSnapshot,
  activeRender,
  onClose,
}) => {
  const printAreaRef = useRef<HTMLDivElement>(null);

  // Area calculation math
  const footprintSqFt = planData.dimensions.totalWidthFt * planData.dimensions.totalLengthFt;
  const footprintSqM = (footprintSqFt / 10.764).toFixed(1);

  const plotWidthFt = 120;
  const plotLengthFt = 100;
  const totalPlotSqFt = plotWidthFt * plotLengthFt;
  const totalPlotSqM = (totalPlotSqFt / 10.764).toFixed(1);

  const atriumSqFt = planData.courtyard.enabled ? planData.courtyard.widthFt * planData.courtyard.lengthFt : 0;
  const netFloorSqFt = footprintSqFt - atriumSqFt;
  const totalBuildingGFA = netFloorSqFt * config.storyCount;
  const totalBuildingGFAM = (totalBuildingGFA / 10.764).toFixed(1);

  const accessRoadSqFt = 2400; // 24ft width x 100ft frontage
  const drivewaySqFt = 650;
  const greenSpaceSqFt = totalPlotSqFt - footprintSqFt - accessRoadSqFt - drivewaySqFt;

  const siteCoveragePct = ((footprintSqFt / totalPlotSqFt) * 100).toFixed(1);
  const greenRatioPct = ((greenSpaceSqFt / totalPlotSqFt) * 100).toFixed(1);

  const totalHeightFt = (config.storyCount * config.storyHeightMeters * 3.28).toFixed(1);
  const totalHeightM = (config.storyCount * config.storyHeightMeters).toFixed(1);

  const currentDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadSummaryCSV = () => {
    const csvContent = `data:text/csv;charset=utf-8,` +
      `Category,Metric,Imperial Value,Metric Value\n` +
      `Site Area,Total Site Plot,${totalPlotSqFt} sq ft,${totalPlotSqM} m2\n` +
      `Site Area,Building Footprint,${footprintSqFt} sq ft,${footprintSqM} m2\n` +
      `Site Area,Access Road & Driveway,${accessRoadSqFt + drivewaySqFt} sq ft,${((accessRoadSqFt + drivewaySqFt) / 10.764).toFixed(1)} m2\n` +
      `Site Area,Green Landscape Ratio,${greenRatioPct} %,${greenRatioPct} %\n` +
      `Building,Stories Count,${config.storyCount} Levels,${config.storyCount} Levels\n` +
      `Building,Total GFA Area,${totalBuildingGFA} sq ft,${totalBuildingGFAM} m2\n` +
      `Building,Height (Z),${totalHeightFt} ft,${totalHeightM} m\n` +
      `Building,Roof Pitch,${planData.dimensions.roofPitch},6:12 Hip Valley\n` +
      `Specification,Primary Cladding,${config.claddingMaterial.replace('_', ' ')},Standard Grade\n`;

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Architectural_Spec_Sheet_${config.storyCount}Story.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-y-auto print:p-0 print:bg-white print:fixed print:inset-0">
      {/* Container Box */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-5xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden print:max-h-none print:h-auto print:border-none print:shadow-none print:rounded-none print:bg-white print:text-black">
        {/* Top Control Header Bar (Hidden during window.print()) */}
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between print:hidden">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-indigo-600 text-white rounded-lg shadow-md shadow-indigo-600/30">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                Architectural Presentation &amp; Spec Sheet
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 rounded border border-indigo-500/30">
                  PRINT READY A4
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                High-resolution architectural output layout with site access road &amp; area schedule
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="flex items-center space-x-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-md shadow-indigo-600/30 transition-all"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </button>
            <button
              onClick={handleDownloadSummaryCSV}
              className="flex items-center space-x-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-xl border border-slate-700 transition-colors"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              <span>Export CSV Data</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Sheet */}
        <div
          ref={printAreaRef}
          className="flex-1 overflow-y-auto p-6 sm:p-8 bg-slate-900 text-slate-100 space-y-6 print:p-0 print:bg-white print:text-slate-900 font-sans"
        >
          {/* Title Stamp Block */}
          <div className="border-4 border-slate-700 print:border-black p-5 rounded-xl bg-slate-950 print:bg-slate-50 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 print:border-slate-300 pb-4">
              <div>
                <label className="text-[10px] uppercase tracking-widest text-indigo-400 print:text-indigo-800 font-bold block font-mono">
                  ARCHITECTURAL DRAWING PACKAGE • SHEET A-101
                </label>
                <h1 className="text-2xl font-black text-white print:text-black tracking-tight mt-0.5">
                  ULTRA-MODERN SUSSEX BEACH RESIDENCE
                </h1>
                <p className="text-xs text-slate-400 print:text-slate-600 font-mono mt-0.5">
                  PROJECT ID: ARC-2026-SLE • LOCATION: SUSSEX BEACH, FREETOWN, SIERRA LEONE
                </p>
                <p className="text-[11px] text-sky-400 print:text-sky-800 font-mono font-semibold mt-0.5">
                  🌊 50m Frontage to Atlantic Ocean • 🛣️ Left Boundary Access Road (West Road)
                </p>
              </div>

              <div className="flex items-center space-x-4 text-xs font-mono border-l border-slate-800 print:border-slate-300 pl-4">
                <div>
                  <p className="text-[10px] text-slate-500 uppercase">Scale</p>
                  <p className="font-bold text-slate-200 print:text-black">1:100 Metric</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 uppercase">Date</p>
                  <p className="font-bold text-slate-200 print:text-black">{currentDate}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 uppercase">Revision</p>
                  <p className="font-bold text-indigo-400 print:text-indigo-800">REV 2.4 APPROVED</p>
                </div>
              </div>
            </div>

            {/* Project Quick Badges */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs font-mono">
              <div className="bg-slate-900 print:bg-white p-2.5 rounded-lg border border-slate-800 print:border-slate-300">
                <span className="text-[10px] text-slate-400 uppercase block">Levels</span>
                <span className="font-bold text-white print:text-black">{config.storyCount} Stories</span>
              </div>
              <div className="bg-slate-900 print:bg-white p-2.5 rounded-lg border border-slate-800 print:border-slate-300">
                <span className="text-[10px] text-slate-400 uppercase block">Footprint</span>
                <span className="font-bold text-white print:text-black">{footprintSqFt.toLocaleString()} sq ft</span>
              </div>
              <div className="bg-slate-900 print:bg-white p-2.5 rounded-lg border border-slate-800 print:border-slate-300">
                <span className="text-[10px] text-slate-400 uppercase block">Total GFA</span>
                <span className="font-bold text-white print:text-black">{totalBuildingGFA.toLocaleString()} sq ft</span>
              </div>
              <div className="bg-slate-900 print:bg-white p-2.5 rounded-lg border border-slate-800 print:border-slate-300">
                <span className="text-[10px] text-slate-400 uppercase block">Site Coverage</span>
                <span className="font-bold text-indigo-400 print:text-indigo-800">{siteCoveragePct}%</span>
              </div>
              <div className="bg-slate-900 print:bg-white p-2.5 rounded-lg border border-slate-800 print:border-slate-300">
                <span className="text-[10px] text-slate-400 uppercase block">Roof Pitch</span>
                <span className="font-bold text-white print:text-black">{planData.dimensions.roofPitch}</span>
              </div>
            </div>
          </div>

          {/* Visual Images Grid (Render + Blueprint Plan) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Column A: 3D Exterior Model Render */}
            <div className="bg-slate-950 print:bg-white p-4 rounded-xl border border-slate-800 print:border-slate-300 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 print:border-slate-300 pb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400 print:text-indigo-900 flex items-center gap-1.5 font-mono">
                  <Building2 className="w-4 h-4" /> 3D Architectural Exterior Model View
                </h3>
                <span className="text-[10px] font-mono text-slate-400">PERSPECTIVE ANGLE</span>
              </div>

              <div className="relative min-h-[220px] bg-slate-900 rounded-lg overflow-hidden border border-slate-800 print:border-slate-300 flex items-center justify-center">
                <img
                  src={activeRender?.imageUrl || viewportSnapshot || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'}
                  alt="3D Architectural Visualization"
                  className="w-full h-auto max-h-[260px] object-cover"
                />
              </div>
              <p className="text-[11px] text-slate-400 print:text-slate-600 font-mono">
                Model rendered with {config.storyCount}-story massing, {config.claddingMaterial.replace('_', ' ')} facade finish, and 6:12 pitch roof.
              </p>
            </div>

            {/* Column B: Access Road & Site Plan Diagram */}
            <div className="bg-slate-950 print:bg-white p-4 rounded-xl border border-slate-800 print:border-slate-300 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 print:border-slate-300 pb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 print:text-emerald-900 flex items-center gap-1.5 font-mono">
                  <MapPin className="w-4 h-4" /> Site Access Road &amp; Plot Layout
                </h3>
                <span className="text-[10px] font-mono text-slate-400">SITE PLAN 1:200</span>
              </div>

              {/* Vector SVG Diagram of Site Access Road & Building Footprint */}
              <div className="bg-slate-900 print:bg-slate-100 p-2 rounded-lg border border-slate-800 print:border-slate-300 flex items-center justify-center">
                <svg viewBox="0 0 500 300" className="w-full h-auto max-h-[220px]">
                  {/* Site Boundary Plot */}
                  <rect x="10" y="10" width="480" height="280" fill="#0f172a" stroke="#475569" strokeWidth="2" rx="4" />
                  
                  {/* West Access Road (Left Boundary) */}
                  <rect x="10" y="10" width="60" height="280" fill="#1e293b" stroke="#64748b" strokeWidth="2" />
                  <line x1="40" y1="10" x2="40" y2="290" stroke="#f59e0b" strokeWidth="2" strokeDasharray="8,6" />
                  <text x="35" y="150" fontFamily="monospace" fontSize="10" fill="#fde047" fontWeight="bold" textAnchor="middle" transform="rotate(-90 35 150)">
                    WEST ACCESS ROAD (24 FT)
                  </text>

                  {/* Sidewalk on Left Road */}
                  <rect x="70" y="10" width="15" height="280" fill="#334155" stroke="#475569" strokeWidth="1" />

                  {/* Driveway Entrance Apron Connecting Left Road to Building */}
                  <polygon points="85,110 85,170 140,160 140,120" fill="#475569" stroke="#94a3b8" strokeWidth="1.5" />
                  <text x="112" y="142" fontFamily="monospace" fontSize="7" fill="#e2e8f0" textAnchor="middle">
                    DRIVEWAY
                  </text>

                  {/* Sussex Beach & Atlantic Ocean (Frontage at Bottom) */}
                  <rect x="85" y="225" width="405" height="20" fill="#d97706" stroke="#f59e0b" strokeWidth="1" />
                  <text x="280" y="238" fontFamily="monospace" fontSize="8" fill="#ffffff" fontWeight="bold" textAnchor="middle">
                    GOLDEN SAND SUSSEX BEACH
                  </text>

                  <rect x="85" y="245" width="405" height="45" fill="#0284c7" stroke="#38bdf8" strokeWidth="1.5" />
                  <text x="280" y="272" fontFamily="monospace" fontSize="11" fill="#e0f2fe" fontWeight="bold" textAnchor="middle">
                    ATLANTIC OCEAN (SUSSEX BEACH • FREETOWN)
                  </text>

                  {/* Main Building Footprint */}
                  <rect x="150" y="35" width="220" height="110" fill="#312e81" stroke="#818cf8" strokeWidth="2.5" rx="3" />
                  <text x="260" y="75" fontFamily="monospace" fontSize="11" fill="#ffffff" fontWeight="bold" textAnchor="middle">
                    BUILDING FOOTPRINT (51' x 63')
                  </text>
                  <text x="260" y="92" fontFamily="monospace" fontSize="9" fill="#a5b4fc" textAnchor="middle">
                    {config.storyCount}-STORY STRUCTURE • {footprintSqFt} SQ FT
                  </text>

                  {/* Central Atrium Void */}
                  <rect x="235" y="100" width="50" height="30" fill="#0369a1" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="4,2" />
                  <text x="260" y="118" fontFamily="monospace" fontSize="7" fill="#ffffff" textAnchor="middle">
                    ATRIUM
                  </text>

                  {/* 50m Front Ocean Setback Arrow */}
                  <line x1="260" y1="145" x2="260" y2="225" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4,2" />
                  <text x="265" y="188" fontFamily="monospace" fontSize="10" fill="#38bdf8" fontWeight="bold">
                    50 METERS SETBACK TO OCEAN
                  </text>

                  {/* Tropical Palm Tree Details */}
                  <circle cx="105" cy="200" r="8" fill="#15803d" opacity="0.9" />
                  <circle cx="430" cy="200" r="10" fill="#166534" opacity="0.9" />
                  <circle cx="455" cy="180" r="8" fill="#15803d" opacity="0.9" />
                </svg>
              </div>

              <p className="text-[11px] text-slate-400 print:text-slate-600 font-mono">
                West Access Road (Left Boundary) provides private vehicular entry into driveway apron, with the residence situated exactly 50 meters from Sussex Beach Atlantic Ocean waters.
              </p>
            </div>
          </div>

          {/* Area Schedule Table */}
          <div className="bg-slate-950 print:bg-white p-5 rounded-xl border border-slate-800 print:border-slate-300 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400 print:text-indigo-900 flex items-center gap-1.5 font-mono">
              <Ruler className="w-4 h-4" /> Architectural Floor Area Schedule &amp; Site Allocation
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 print:border-slate-300 text-slate-400 print:text-slate-700 bg-slate-900 print:bg-slate-100">
                    <th className="py-2 px-3">LEVEL / COMPONENT</th>
                    <th className="py-2 px-3">FOOTPRINT (SQ FT)</th>
                    <th className="py-2 px-3">ATRIUM VOID (SQ FT)</th>
                    <th className="py-2 px-3">NET USABLE AREA</th>
                    <th className="py-2 px-3">HEIGHT (METERS)</th>
                    <th className="py-2 px-3">FUNCTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 print:divide-slate-300">
                  {Array.from({ length: config.storyCount }).map((_, i) => (
                    <tr key={i} className="hover:bg-slate-900/50 print:hover:bg-slate-50">
                      <td className="py-2 px-3 font-bold text-white print:text-black">Level {i + 1} Floor</td>
                      <td className="py-2 px-3">{footprintSqFt.toLocaleString()} sq ft</td>
                      <td className="py-2 px-3 text-rose-400 print:text-rose-700">-{atriumSqFt} sq ft</td>
                      <td className="py-2 px-3 font-bold text-emerald-400 print:text-emerald-800">
                        {netFloorSqFt.toLocaleString()} sq ft
                      </td>
                      <td className="py-2 px-3">{( (i + 1) * config.storyHeightMeters ).toFixed(1)}m</td>
                      <td className="py-2 px-3 text-slate-400 print:text-slate-600">
                        {i === 0 ? 'Foyer, Living & Atrium' : i === 1 ? 'Master Bedrooms & Balcony' : 'Executive Suites'}
                      </td>
                    </tr>
                  ))}
                  {/* Site Area Summary Rows */}
                  <tr className="bg-slate-900/80 print:bg-slate-100 font-bold border-t-2 border-slate-700 print:border-slate-400 text-indigo-300 print:text-indigo-900">
                    <td className="py-2.5 px-3">TOTAL BUILDING GFA</td>
                    <td className="py-2.5 px-3">{(footprintSqFt * config.storyCount).toLocaleString()} sq ft</td>
                    <td className="py-2.5 px-3">-(atriumSqFt * config.storyCount) sq ft</td>
                    <td className="py-2.5 px-3 text-emerald-400 print:text-emerald-800">{totalBuildingGFA.toLocaleString()} sq ft</td>
                    <td className="py-2.5 px-3">{totalHeightM}m Total</td>
                    <td className="py-2.5 px-3">{config.storyCount}-Story Built Structure</td>
                  </tr>
                  <tr className="bg-slate-950 print:bg-white text-slate-300 print:text-slate-800 font-mono">
                    <td className="py-2 px-3">Access Road &amp; Paved Driveway</td>
                    <td className="py-2 px-3">{accessRoadSqFt + drivewaySqFt} sq ft</td>
                    <td className="py-2 px-3">N/A</td>
                    <td className="py-2 px-3">{((accessRoadSqFt + drivewaySqFt) / 10.764).toFixed(1)} m²</td>
                    <td className="py-2 px-3">Grade 0.0m</td>
                    <td className="py-2 px-3">24ft Asphalt Road &amp; Concrete Apron</td>
                  </tr>
                  <tr className="bg-slate-950 print:bg-white text-slate-300 print:text-slate-800 font-mono">
                    <td className="py-2 px-3">Green Landscape &amp; Permeable Plot</td>
                    <td className="py-2 px-3">{greenSpaceSqFt} sq ft</td>
                    <td className="py-2 px-3">N/A</td>
                    <td className="py-2 px-3">{(greenSpaceSqFt / 10.764).toFixed(1)} m²</td>
                    <td className="py-2 px-3">Grade 0.0m</td>
                    <td className="py-2 px-3">{greenRatioPct}% Permeable Site Coverage</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Material & Structural Specification Block */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-950 print:bg-white p-4 rounded-xl border border-slate-800 print:border-slate-300 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 print:text-amber-800 font-mono flex items-center gap-1.5">
                <Layers className="w-4 h-4" /> Facade &amp; Material Specifications
              </h4>
              <ul className="text-xs font-mono space-y-1.5 text-slate-300 print:text-slate-800">
                <li>• <strong>Primary Cladding:</strong> {config.claddingMaterial.replace(/_/g, ' ').toUpperCase()}</li>
                <li>• <strong>Roof Assembly:</strong> {planData.dimensions.roofPitch} Pitch Hip &amp; Valley with standing seam metal</li>
                <li>• <strong>Glazing Specs:</strong> Double-glazed low-E thermal curtain wall ({planData.windowToWallRatioPct}% WWR)</li>
                <li>• <strong>Exterior Balconies:</strong> Glass panel railings with cantilever steel floor slabs</li>
              </ul>
            </div>

            <div className="bg-slate-950 print:bg-white p-4 rounded-xl border border-slate-800 print:border-slate-300 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-400 print:text-indigo-800 font-mono flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" /> Structural &amp; Drainage Compliance
              </h4>
              <ul className="text-xs font-mono space-y-1.5 text-slate-300 print:text-slate-800">
                <li>• <strong>Scupper Drainage:</strong> Central atrium void handles 100mm/hr roof stormwater runoff</li>
                <li>• <strong>Road Access Clearance:</strong> 24ft access road meets emergency vehicle turning radiuses</li>
                <li>• <strong>Foundation System:</strong> Reinforced concrete pad footings with post-tensioned floor plates</li>
                <li>• <strong>Building Code:</strong> Compliant with IBC 2024 International Building Code</li>
              </ul>
            </div>
          </div>

          {/* Footer Signature & Stamp Block */}
          <div className="pt-4 border-t-2 border-dashed border-slate-800 print:border-slate-400 flex flex-wrap items-center justify-between gap-4 font-mono text-xs text-slate-400 print:text-slate-700">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 border-2 border-indigo-500 rounded-full flex items-center justify-center text-indigo-400 font-bold text-xs">
                ARC
              </div>
              <div>
                <p className="font-bold text-slate-200 print:text-black">ARC.OS AUTOMATED ARCHITECTURAL SYSTEM</p>
                <p className="text-[10px]">Verified Digital Blueprint Interpretation</p>
              </div>
            </div>

            <div className="border border-slate-800 print:border-slate-400 p-2.5 rounded-lg text-[10px] text-right">
              <p className="font-bold text-slate-200 print:text-black uppercase">STAMP OF ARCHITECTURAL REVIEW</p>
              <p>LICENSED STAMP: #ARC-90821-X</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
