import { GoogleGenAI } from "@google/genai";
import * as fs from "fs";
import * as path from "path";
import { execSync } from "child_process";
import { Scene } from "../types";

const chalk = require("chalk");

const ANIM_STYLE = `Animated in the exact style of Kurzgesagt – In a Nutshell YouTube channel. Flat 2D vector animation, dark navy blue cosmic background, vibrant teal/orange/magenta colors, clean geometric shapes, smooth motion, atmospheric glow effects. Cinematic camera movement. `;

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

function needsReencode(filePath: string): boolean {
  try {
    const info = execSync(
      `ffprobe -v error -select_streams v:0 -show_entries stream=codec_name,profile,r_frame_rate -of csv=p=0 "${filePath}"`,
      { stdio: "pipe" }
    ).toString().trim();
    // Doit être h264 baseline ET 30fps
    const isBaseline = info.includes("h264") && (info.toLowerCase().includes("baseline") || info.toLowerCase().includes("constrained"));
    const is30fps = info.includes("30/1");
    return !isBaseline || !is30fps;
  } catch {
    return true;
  }
}

function reencodeForRemotionSync(inputPath: string): boolean {
  const tmpPath = inputPath + ".tmp.mp4";
  try {
    execSync(
      `ffmpeg -y -i "${inputPath}" -c:v libx264 -profile:v baseline -level 3.0 -r 30 -crf 18 -pix_fmt yuv420p -an -movflags +faststart "${tmpPath}"`,
      { stdio: "pipe" }
    );
    fs.renameSync(tmpPath, inputPath);
    return true;
  } catch {
    try { fs.unlinkSync(tmpPath); } catch {}
    return false;
  }
}

async function generateClipFromImage(
  ai: any,
  imageBytes: string,
  prompt: string,
  outputPath: string
): Promise<boolean> {
  try {
    let op = await ai.models.generateVideos({
      model: "veo-2.0-generate-001",
      prompt: `${ANIM_STYLE}${prompt}`,
      image: { imageBytes, mimeType: "image/png" },
      config: { aspectRatio: "16:9", numberOfVideos: 1 },
    });

    let attempts = 0;
    while (!op.done && attempts < 60) {
      await sleep(10000);
      op = await ai.operations.getVideosOperation({ operation: op });
      attempts++;
    }

    if (!op.done) return false;
    const video = op.response?.generatedVideos?.[0]?.video;
    if (!video) return false;

    await ai.files.download({ file: video, downloadPath: outputPath });
    if (!fs.existsSync(outputPath)) return false;

    // Re-encode pour compatibilité Remotion
    return reencodeForRemotionSync(outputPath);
  } catch (err: any) {
    console.log(chalk.gray(`\n      ⚠ img→vid: ${err.message?.substring(0, 80)}`));
    return false;
  }
}

async function generateClipFromText(
  ai: any,
  prompt: string,
  outputPath: string
): Promise<boolean> {
  try {
    let op = await ai.models.generateVideos({
      model: "veo-2.0-generate-001",
      prompt: `${ANIM_STYLE}${prompt}`,
      config: { aspectRatio: "16:9", numberOfVideos: 1 },
    });

    let attempts = 0;
    while (!op.done && attempts < 60) {
      await sleep(10000);
      op = await ai.operations.getVideosOperation({ operation: op });
      attempts++;
    }

    if (!op.done) return false;
    const video = op.response?.generatedVideos?.[0]?.video;
    if (!video) return false;

    await ai.files.download({ file: video, downloadPath: outputPath });
    if (!fs.existsSync(outputPath)) return false;

    return reencodeForRemotionSync(outputPath);
  } catch (err: any) {
    console.log(chalk.gray(`\n      ⚠ txt→vid: ${err.message?.substring(0, 80)}`));
    return false;
  }
}

export async function generateVideoClips(
  scenes: Scene[],
  imageMap: Map<number, string>,
  outputDir: string
): Promise<Map<number, string>> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return new Map();

  const ai = new GoogleGenAI({ apiKey });
  const results = new Map<number, string>();
  fs.mkdirSync(outputDir, { recursive: true });

  for (const scene of scenes) {
    const clipPath = path.join(outputDir, `scene_${scene.sceneNumber}.mp4`);

    // Skip si le clip existe déjà et est valide
    if (fs.existsSync(clipPath) && fs.statSync(clipPath).size > 10000) {
      // Vérifier l'encodage — ré-encoder si pas H.264 baseline 30fps
      if (needsReencode(clipPath)) {
        process.stdout.write(chalk.gray(`    Scène ${scene.sceneNumber}/${scenes.length}...`) + chalk.yellow(" ↺ ré-encodage..."));
        if (reencodeForRemotionSync(clipPath)) {
          console.log(chalk.green(" ✓"));
        } else {
          console.log(chalk.red(" ✗"));
        }
      } else {
        console.log(chalk.gray(`    Scène ${scene.sceneNumber}/${scenes.length}...`) + chalk.cyan(" ↺ existant"));
      }
      results.set(scene.sceneNumber, clipPath);
      continue;
    }

    process.stdout.write(chalk.gray(`    Scène ${scene.sceneNumber}/${scenes.length}...`));

    let ok = false;

    const imagePath = imageMap.get(scene.sceneNumber);
    if (imagePath && fs.existsSync(imagePath)) {
      const imageBytes = fs.readFileSync(imagePath).toString("base64");
      ok = await generateClipFromImage(ai, imageBytes, scene.visualDescription, clipPath);
    }

    if (!ok) {
      ok = await generateClipFromText(ai, scene.visualDescription, clipPath);
    }

    if (ok) {
      results.set(scene.sceneNumber, clipPath);
      console.log(chalk.green(" ✓"));
    } else {
      console.log(chalk.yellow(" ⊘ fallback image"));
    }
  }

  return results;
}
