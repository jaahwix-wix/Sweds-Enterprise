export type ArchitecturalStyle = 
  | 'modern_minimalist'
  | 'glass_steel_hitech'
  | 'scandinavian_organic'
  | 'industrial_zinc'
  | 'luxury_travertine';

export type RoofStyle = 'hip_valley' | 'flat_parapet' | 'sloped_mono' | 'butterfly';

export type CladdingMaterial = 
  | 'board_formed_concrete'
  | 'dark_zinc_panels'
  | 'cedar_timber_louvers'
  | 'white_stucco'
  | 'travertine_stone';

export interface PlanDimensions {
  totalWidthFt: number; // e.g. 51
  totalLengthFt: number; // e.g. 63
  frontSetbackFt: number; // e.g. 4
  rearSetbackFt: number; // e.g. 6
  leftSetbackFt: number; // e.g. 17
  centerGapFt: number; // e.g. 8
  rightSetbackFt: number; // e.g. 22
  roofPitch: string; // e.g. "6:12"
  accessRoadWidthFt?: number; // default 24
}

export interface CentralCourtyard {
  enabled: boolean;
  widthFt: number; // e.g. 12
  lengthFt: number; // e.g. 14
  hasScuppers: boolean;
  notes: string;
}

export interface InterpretedPlanData {
  title: string;
  dimensions: PlanDimensions;
  courtyard: CentralCourtyard;
  roofType: RoofStyle;
  suggestedStories: number; // 1 - 5
  windowToWallRatioPct: number; // e.g. 45
  balconyStyle: 'cantilever' | 'recessed' | 'none';
  detectedFeatures: string[];
  structuralNotes: string;
  rawAIAnalysis?: string;
}

export interface Model3DConfig {
  storyCount: number; // 1 to 5
  architecturalStyle: ArchitecturalStyle;
  claddingMaterial: CladdingMaterial;
  roofStyle: RoofStyle;
  storyHeightMeters: number; // default 3.5m (~11.5ft)
  glassOpacity: number; // 0.2 to 0.9
  showWireframe: boolean;
  showDimensions: boolean;
  showSectionCut: boolean;
  explodedDistance: number; // 0 (stacked) to 1 (expanded)
  daylightHour: number; // 0 to 24 (e.g. 14.5 = 2:30 PM)
  cameraView: 'perspective' | 'front' | 'side' | 'top' | 'isometric' | 'courtyard';
  showSurroundings: boolean;
  showAccessRoad: boolean;
  accentLighting: boolean;
}

export interface RenderGenerationParams {
  planData: InterpretedPlanData;
  modelConfig: Model3DConfig;
  environment: 'urban' | 'suburban' | 'coastal' | 'forest_cliff';
  lightingCondition: 'golden_hour' | 'bright_daylight' | 'dramatic_twilight' | 'overcast_soft';
  cameraAngle: 'eye_level_front' | 'corner_perspective' | 'high_drone_aerial' | 'facade_detail';
  customPrompt?: string;
}

export interface RenderResult {
  imageUrl: string;
  timestamp: string;
  params: RenderGenerationParams;
  description: string;
}
