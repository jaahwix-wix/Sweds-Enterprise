import { InterpretedPlanData } from '../types';

// Crisp SVG data URI representing the architectural roof plan blueprint uploaded by the user
export const SAMPLE_BLUEPRINT_SVG = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000">
  <rect width="800" height="1000" fill="%230b1329"/>
  
  <!-- Grid Lines -->
  <defs>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="%231a294d" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="800" height="1000" fill="url(%23grid)" />
  
  <!-- Title Block -->
  <rect x="50" y="40" width="700" height="60" fill="none" stroke="%2338bdf8" stroke-width="2" rx="4"/>
  <text x="70" y="75" font-family="monospace" font-size="20" font-weight="bold" fill="%237dd3fc" letter-spacing="2">SUSSEX BEACH OCEANFRONT RESIDENCE • ARCHITECTURAL SPEC</text>
  <text x="700" y="75" font-family="monospace" font-size="13" fill="%2338bdf8">LOCATION: FREETOWN, SIERRA LEONE</text>

  <!-- Outer Building Boundary 51' x 63' -->
  <polygon points="150,220 660,220 660,810 210,810 210,750 150,750" fill="%231e293b" fill-opacity="0.8" stroke="%2338bdf8" stroke-width="3"/>
  
  <!-- Ocean Frontage Bar (50m to Sussex Beach) -->
  <rect x="50" y="880" width="700" height="80" fill="%230284c7" fill-opacity="0.25" stroke="%2338bdf8" stroke-width="2" rx="6"/>
  <text x="400" y="925" font-family="monospace" font-size="18" font-weight="bold" fill="%2338bdf8" text-anchor="middle">50 METERS FRONTAGE TO ATLANTIC OCEAN &amp; SUSSEX BEACH</text>

  <!-- Left Access Road Bar -->
  <rect x="30" y="220" width="80" height="590" fill="%23334155" fill-opacity="0.5" stroke="%2394a3b8" stroke-width="2" rx="4"/>
  <line x1="70" y1="220" x2="70" y2="810" stroke="%23facc15" stroke-width="2" stroke-dasharray="8,6"/>
  <text x="70" y="520" font-family="monospace" font-size="13" font-weight="bold" fill="%23fde047" text-anchor="middle" transform="rotate(-90 70 520)">WEST ACCESS ROAD (LEFT)</text>

  <!-- Inner Courtyard / Central Sea Breeze Atrium -->
  <rect x="340" y="430" width="130" height="130" fill="%230f172a" stroke="%23f43f5e" stroke-width="3" stroke-dasharray="6,3"/>
  <text x="405" y="485" font-family="sans-serif" font-size="11" font-weight="bold" fill="%23fb7185" text-anchor="middle">SEA BREEZE ATRIUM</text>
  <text x="405" y="505" font-family="sans-serif" font-size="11" font-weight="bold" fill="%23fb7185" text-anchor="middle">LIGHTWELL / VOID</text>

  <!-- Roof Ridge Lines -->
  <line x1="220" y1="360" x2="340" y2="430" stroke="%23fb923c" stroke-width="2.5"/>
  <line x1="590" y1="360" x2="470" y2="430" stroke="%23fb923c" stroke-width="2.5"/>
  <line x1="220" y1="630" x2="340" y2="560" stroke="%23fb923c" stroke-width="2.5"/>
  <line x1="590" y1="630" x2="470" y2="560" stroke="%23fb923c" stroke-width="2.5"/>

  <!-- Slope Pitch Annotations (6:12 TYP.) -->
  <text x="320" y="270" font-family="monospace" font-size="13" font-weight="bold" fill="%23e0f2fe">6:12 HIP ROOF &#8595;</text>
  <text x="500" y="270" font-family="monospace" font-size="13" font-weight="bold" fill="%23e0f2fe">OCEAN VIEW &#8593;</text>

  <!-- Top 51' Overall Dimension -->
  <line x1="150" y1="170" x2="660" y2="170" stroke="%2338bdf8" stroke-width="1.5"/>
  <text x="405" y="162" font-family="sans-serif" font-size="16" font-weight="bold" fill="%237dd3fc" text-anchor="middle">51' - 0" (WIDTH)</text>
</svg>`;

export const DEFAULT_PLAN_INTERPRETATION: InterpretedPlanData = {
  title: "Modern Sussex Beach Villa (50m Ocean Frontage)",
  dimensions: {
    totalWidthFt: 51,
    totalLengthFt: 63,
    frontSetbackFt: 4,
    rearSetbackFt: 6,
    leftSetbackFt: 17,
    centerGapFt: 8,
    rightSetbackFt: 22,
    roofPitch: "6:12 Coastal Hip",
  },
  courtyard: {
    enabled: true,
    widthFt: 13,
    lengthFt: 13,
    hasScuppers: true,
    notes: "Central tropical sea-breeze atrium with integrated monsoon rainwater scuppers & ocean airflow chimney."
  },
  roofType: "hip_valley",
  suggestedStories: 3,
  windowToWallRatioPct: 58,
  balconyStyle: "cantilever",
  detectedFeatures: [
    "50 meters direct setback frontage to Atlantic Ocean at Sussex Beach, Freetown",
    "Access road positioned along Left (West) property boundary with paved driveway apron",
    "Modern cantilevered floorplates maximizing panoramic ocean horizons",
    "Central open-air atrium lightwell for natural sea breeze cross-ventilation",
    "High-performance UV solar glass glazing and tropical teak wood louvers",
    "Reinforced coastal anti-corrosion structural frame built for West African marine climate"
  ],
  structuralNotes: "Marine-grade post-tensioned concrete frame with cantilevered ocean terraces, salt-spray resistant cladding, and West access road entry."
};

export const PRESET_PLANS: { id: string; name: string; description: string; data: InterpretedPlanData }[] = [
  {
    id: "roof_plan_51x63",
    name: "Modern Sussex Beach Villa (50m Sea Frontage)",
    description: "Ultra-modern 3-story coastal villa situated 50 meters from Sussex Beach, Freetown, Sierra Leone. Features left access road and central sea-breeze atrium.",
    data: DEFAULT_PLAN_INTERPRETATION
  },
  {
    id: "sussex_ocean_cantilever",
    name: "Minimalist Sussex Coastal Pavilion (50m to Ocean)",
    description: "Sleek horizontal modern pavilion featuring floor-to-ceiling glass walls, cantilevered infinity pool deck, and direct Sussex ocean views.",
    data: {
      title: "Ultra-Modern Minimalist Sussex Pavilion",
      dimensions: {
        totalWidthFt: 48,
        totalLengthFt: 60,
        frontSetbackFt: 0,
        rearSetbackFt: 12,
        leftSetbackFt: 16,
        centerGapFt: 0,
        rightSetbackFt: 0,
        roofPitch: "Flat Parapet Terrace",
      },
      courtyard: {
        enabled: false,
        widthFt: 0,
        lengthFt: 0,
        hasScuppers: true,
        notes: "Open cantilevered oceanfront terrace deck."
      },
      roofType: "flat_parapet",
      suggestedStories: 2,
      windowToWallRatioPct: 65,
      balconyStyle: "cantilever",
      detectedFeatures: [
        "50 meters direct frontage to Sussex Beach ocean waters",
        "Left side West access road entry with private garage",
        "Deep 4m cantilevered upper glass viewing deck",
        "Flat modern green roof garden with solar PV array",
        "Panoramic 180° Atlantic Ocean viewing lounge"
      ],
      structuralNotes: "Engineered steel-reinforced frame with marine-coat titanium trim and floor-to-ceiling structural glass curtain walls."
    }
  },
  {
    id: "freetown_tropical_tower",
    name: "Freetown Contemporary Coastal Residence",
    description: "Multi-tiered contemporary residence with vertical timber shading louvers, sea breeze light shaft, and left-side road frontage.",
    data: {
      title: "Contemporary Freetown Coastal Residence",
      dimensions: {
        totalWidthFt: 42,
        totalLengthFt: 58,
        frontSetbackFt: 0,
        rearSetbackFt: 10,
        leftSetbackFt: 14,
        centerGapFt: 10,
        rightSetbackFt: 18,
        roofPitch: "Sloped Monopitch",
      },
      courtyard: {
        enabled: true,
        widthFt: 12,
        lengthFt: 12,
        hasScuppers: true,
        notes: "Shaded central garden court with water cascade."
      },
      roofType: "sloped_mono",
      suggestedStories: 4,
      windowToWallRatioPct: 52,
      balconyStyle: "glass_railing",
      detectedFeatures: [
        "Positioned 50 meters from Sussex Beach, Freetown, Sierra Leone",
        "Left boundary access road with gated vehicle entry",
        "Monopitch angled roof for optimal solar orientation and rainwater harvesting",
        "Recessed glass balconies with integrated tropical planter boxes",
        "Natural stack-effect thermal cooling shaft"
      ],
      structuralNotes: "Local timber post-and-beam construction integrated with board-formed concrete shear walls and hurricane-rated glazing."
    }
  }
];
