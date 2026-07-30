import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Body parser with 20MB limit for image uploads
app.use(express.json({ limit: "20mb" }));

// Initialize Google GenAI client for server-side operations
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

/**
 * Endpoint: /api/analyze-plan
 * Uses Gemini 3.6 Flash multimodal vision to analyze an architectural plan image or blueprint
 * and extract precise 3D dimensions, roof pitch, central atrium/courtyard, and layout parameters.
 */
app.post("/api/analyze-plan", async (req, res) => {
  try {
    const { imageBase64, mimeType = "image/png", additionalPrompt = "" } = req.body;

    const systemInstruction = `You are an expert principal structural engineer and senior architectural CAD specialist.
Analyze the provided architectural floorplan, roof plan, or blueprint image.
Extract geometric dimensions, wall setbacks, roof pitch, valley drainage lines, central courtyard/atrium voids, window ratios, and recommend a 3D building configuration for 1 to 5 stories with modern architectural styling.

Return a valid JSON object matching the requested schema.`;

    const userPrompt = `Analyze this architectural plan blueprint in detail. Identify total footprint width and length in feet, setbacks, roof pitch (e.g. 6:12), central atrium/drainage area, roof geometry type (hip_valley, flat_parapet, sloped_mono, or butterfly), optimal story count (1 to 5), and structural notes. ${additionalPrompt}`;

    const contentsParts: any[] = [{ text: userPrompt }];

    if (imageBase64) {
      // Strip data URL prefix if present
      const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, "");
      contentsParts.unshift({
        inlineData: {
          mimeType,
          data: cleanBase64,
        },
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: { parts: contentsParts },
      config: {
        systemInstruction,
        temperature: 0.2,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Descriptive title of the architectural plan" },
            dimensions: {
              type: Type.OBJECT,
              properties: {
                totalWidthFt: { type: Type.NUMBER, description: "Total footprint width in feet" },
                totalLengthFt: { type: Type.NUMBER, description: "Total footprint length in feet" },
                frontSetbackFt: { type: Type.NUMBER, description: "Front setback in feet" },
                rearSetbackFt: { type: Type.NUMBER, description: "Rear setback in feet" },
                leftSetbackFt: { type: Type.NUMBER, description: "Left wing setback in feet" },
                centerGapFt: { type: Type.NUMBER, description: "Center atrium/gap width in feet" },
                rightSetbackFt: { type: Type.NUMBER, description: "Right wing setback in feet" },
                roofPitch: { type: Type.STRING, description: "Roof slope pitch e.g. 6:12" },
              },
              required: ["totalWidthFt", "totalLengthFt", "leftSetbackFt", "rightSetbackFt", "roofPitch"],
            },
            courtyard: {
              type: Type.OBJECT,
              properties: {
                enabled: { type: Type.BOOLEAN, description: "Whether the plan contains a central atrium or lightwell courtyard" },
                widthFt: { type: Type.NUMBER, description: "Atrium width in feet" },
                lengthFt: { type: Type.NUMBER, description: "Atrium length in feet" },
                hasScuppers: { type: Type.BOOLEAN, description: "Whether central drainage/scuppers are noted" },
                notes: { type: Type.STRING, description: "Notes on courtyard/drainage" },
              },
              required: ["enabled", "widthFt", "lengthFt", "notes"],
            },
            roofType: { type: Type.STRING, description: "One of: hip_valley, flat_parapet, sloped_mono, butterfly" },
            suggestedStories: { type: Type.NUMBER, description: "Recommended building stories count from 1 to 5" },
            windowToWallRatioPct: { type: Type.NUMBER, description: "Percentage of glazing facade from 20 to 80" },
            balconyStyle: { type: Type.STRING, description: "One of: cantilever, recessed, none" },
            detectedFeatures: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of key architectural blueprint features detected",
            },
            structuralNotes: { type: Type.STRING, description: "Engineering and structural framing guidance" },
          },
          required: [
            "title",
            "dimensions",
            "courtyard",
            "roofType",
            "suggestedStories",
            "windowToWallRatioPct",
            "balconyStyle",
            "detectedFeatures",
            "structuralNotes",
          ],
        },
      },
    });

    const parsedData = JSON.parse(response.text || "{}");
    return res.json({ success: true, planData: parsedData, rawAIAnalysis: response.text });
  } catch (error: any) {
    console.error("Error in /api/analyze-plan:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to analyze architectural plan",
    });
  }
});

/**
 * Endpoint: /api/generate-render
 * Generates modern photorealistic architectural exterior renders using Gemini Image AI
 * tailored to the parsed 3D model geometry, story count (1-5), cladding materials, and lighting.
 */
app.post("/api/generate-render", async (req, res) => {
  try {
    const {
      storyCount = 3,
      architecturalStyle = "modern_minimalist",
      claddingMaterial = "board_formed_concrete",
      roofStyle = "hip_valley",
      environment = "suburban",
      lightingCondition = "golden_hour",
      cameraAngle = "corner_perspective",
      dimensions = { totalWidthFt: 51, totalLengthFt: 63 },
      customPrompt = "",
    } = req.body;

    const styleDescriptions: Record<string, string> = {
      modern_minimalist: "Sleek modern minimalist architectural design with razor-sharp geometric lines, floor-to-ceiling glass panels, and off-white board-formed concrete facade.",
      glass_steel_hitech: "High-tech contemporary architecture featuring structural black steel columns, curtain wall glass facade, and exposed floating floor plates.",
      scandinavian_organic: "Scandinavian modern organic architecture with warm cedar vertical timber louvers, light beige stucco, and lush integrated planters.",
      industrial_zinc: "Industrial brutalist modern building featuring dark charcoal standing-seam zinc cassette panels, raw architectural concrete, and ribbon windows.",
      luxury_travertine: "Ultra-luxury modern pavilion featuring honed beige travertine stone slabs, bronze window mullions, and subtle architectural accent lighting.",
    };

    const cameraAnglePrompts: Record<string, string> = {
      eye_level_front: "Eye-level human perspective directly facing the front entry facade.",
      corner_perspective: "Three-quarter hero perspective showing both front and side architectural elevations in dramatic depth.",
      high_drone_aerial: "High-angle architectural drone view showing the roof geometry, central open atrium void, and ground surroundings.",
      facade_detail: "Close-up architectural detail shot highlighting the cladding textures, glass reflection, and balcony cantilevers.",
    };

    const promptText = `A professional ArchDaily cover photograph of a luxury modern ${storyCount}-story architectural building based on a ${dimensions.totalWidthFt}ft x ${dimensions.totalLengthFt}ft plan footprint.
Style: ${styleDescriptions[architecturalStyle] || styleDescriptions.modern_minimalist}.
Cladding material: ${claddingMaterial.replace(/_/g, " ")}.
Roof design: ${roofStyle.replace(/_/g, " ")} roof with a central inner atrium courtyard lightwell.
Story count: exactly ${storyCount} levels with modern cantilevered balconies and floor-to-ceiling glass windows.
Camera shot: ${cameraAnglePrompts[cameraAngle] || cameraAnglePrompts.corner_perspective}.
Lighting: ${lightingCondition.replace(/_/g, " ")} with warm glowing interior architectural lights.
Environment: ${environment.replace(/_/g, " ")} site with elegant minimalist landscaping, reflective water feature, and subtle human scale silhouette.
8k resolution, crisp architectural visualization, photorealistic render, clean sharp edges. ${customPrompt}`;

    let imageUrl = "";

    try {
      // Call Gemini Image generation model
      const imageResponse = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite-image",
        contents: {
          parts: [{ text: promptText }],
        },
        config: {
          imageConfig: {
            aspectRatio: "16:9",
          },
        },
      });

      if (imageResponse.candidates && imageResponse.candidates[0]?.content?.parts) {
        for (const part of imageResponse.candidates[0].content.parts) {
          if (part.inlineData && part.inlineData.data) {
            imageUrl = `data:${part.inlineData.mimeType || "image/png"};base64,${part.inlineData.data}`;
            break;
          }
        }
      }
    } catch (genError: any) {
      console.warn("Gemini image generation API call note:", genError.message);
    }

    return res.json({
      success: true,
      imageUrl,
      promptUsed: promptText,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("Error in /api/generate-render:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to generate render image",
    });
  }
});

// Start Express server and attach Vite middleware in development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
