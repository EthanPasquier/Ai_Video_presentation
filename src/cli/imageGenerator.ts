import { GoogleGenAI } from "@google/genai";
import * as fs from "fs";
import * as path from "path";
import { Scene } from "../types";

const STYLE = `In the exact visual style of Kurzgesagt – In a Nutshell YouTube channel:
- Dark deep navy blue cosmic background (#0a0e27)
- Flat 2D vector illustration, NO outlines
- Vibrant saturated colors: teal (#2dd4bf), orange (#f5a623), magenta (#e030a0), warm yellow (#fbbf24)
- Clean geometric shapes with rounded corners
- Characters with simple round heads if present
- Smooth subtle gradients for depth (not completely flat)
- Atmospheric glow effects on bright elements
- Scientific/cosmic aesthetic
- Lots of negative space
- NO text, NO labels, NO watermarks, NO UI elements
- High quality, cinematic composition, 16:9

Scene: `;

export async function generateSceneImages(
  scenes: Scene[],
  outputDir: string
): Promise<Map<number, string>> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return new Map();

  const ai = new GoogleGenAI({ apiKey });
  const results = new Map<number, string>();
  fs.mkdirSync(outputDir, { recursive: true });

  for (const scene of scenes) {
    const filePath = path.join(outputDir, `scene_${scene.sceneNumber}.png`);

    // Skip si l'image existe déjà et est valide
    if (fs.existsSync(filePath) && fs.statSync(filePath).size > 1000) {
      results.set(scene.sceneNumber, filePath);
      continue;
    }

    try {
      // Nano Banana Pro — meilleure qualité que Imagen
      const response = await ai.models.generateContent({
        model: "gemini-3-pro-image-preview",
        contents: `${STYLE}${scene.visualDescription}`,
        config: {
          responseModalities: ["IMAGE"],
          imageConfig: { aspectRatio: "16:9" },
        },
      });

      const parts = (response as any).candidates?.[0]?.content?.parts;
      if (parts) {
        for (const part of parts) {
          if (part.inlineData?.data) {
            fs.writeFileSync(filePath, Buffer.from(part.inlineData.data, "base64"));
            results.set(scene.sceneNumber, filePath);
            break;
          }
        }
      }
    } catch {
      // Fallback Imagen si Nano Banana Pro échoue
      try {
        const response = await ai.models.generateImages({
          model: "imagen-4.0-generate-001",
          prompt: `${STYLE}${scene.visualDescription}`,
          config: { numberOfImages: 1, aspectRatio: "16:9" },
        });
        const image = response.generatedImages?.[0];
        if (image?.image?.imageBytes) {
          fs.writeFileSync(filePath, Buffer.from(image.image.imageBytes, "base64"));
          results.set(scene.sceneNumber, filePath);
        }
      } catch {
        // Skip silently
      }
    }
  }

  return results;
}
