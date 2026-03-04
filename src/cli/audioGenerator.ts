import Replicate from "replicate";
import * as fs from "fs";
import * as path from "path";
import { Scene } from "../types";

const mp3Duration = require("mp3-duration");

function getMp3Duration(filePath: string): Promise<number> {
  return new Promise((resolve, reject) => {
    mp3Duration(filePath, (err: Error | null, duration: number) => {
      if (err) reject(err);
      else resolve(duration);
    });
  });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface AudioResult {
  filePath: string;
  durationSeconds: number;
}

async function runWithRetry(
  replicate: Replicate,
  text: string,
  maxRetries: number = 5
): Promise<any> {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await replicate.run("minimax/speech-2.8-turbo", {
        input: {
          text,
          voice_id: "R8_OWJUNTS6",
          speed: 1.0,
        },
      });
    } catch (err: any) {
      const isRateLimit =
        err?.status === 429 ||
        (err?.message && err.message.includes("429"));

      if (isRateLimit && attempt < maxRetries - 1) {
        // Extraire le retry_after ou attendre 10s par défaut
        const retryMatch = err.message?.match(/resets in ~(\d+)s/);
        const waitSec = retryMatch ? parseInt(retryMatch[1]) + 2 : 10;
        process.stdout.write(
          `\n    ⏳ Rate limit, attente ${waitSec}s...`
        );
        await sleep(waitSec * 1000);
        continue;
      }
      throw err;
    }
  }
}

async function saveOutput(output: any, filePath: string): Promise<void> {
  if (typeof output === "string") {
    const response = await fetch(output);
    const arrayBuffer = await response.arrayBuffer();
    fs.writeFileSync(filePath, Buffer.from(arrayBuffer));
  } else if (output && typeof (output as any).url === "string") {
    const response = await fetch((output as any).url);
    const arrayBuffer = await response.arrayBuffer();
    fs.writeFileSync(filePath, Buffer.from(arrayBuffer));
  } else if (
    output instanceof ReadableStream ||
    (output && typeof (output as any).getReader === "function")
  ) {
    const reader = (output as ReadableStream).getReader();
    const chunks: Uint8Array[] = [];
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
    }
    fs.writeFileSync(filePath, Buffer.concat(chunks));
  } else {
    fs.writeFileSync(filePath, output as any);
  }
}

export async function generateAudio(
  scenes: Scene[],
  outputDir: string
): Promise<AudioResult[]> {
  const apiToken = process.env.REPLICATE_API_TOKEN;
  if (!apiToken) {
    throw new Error("REPLICATE_API_TOKEN non défini dans .env");
  }

  const replicate = new Replicate({ auth: apiToken });
  const results: AudioResult[] = [];

  fs.mkdirSync(outputDir, { recursive: true });

  let generated = 0;

  for (let i = 0; i < scenes.length; i++) {
    const scene = scenes[i];
    const filename = `scene_${scene.sceneNumber}.mp3`;
    const filePath = path.join(outputDir, filename);

    // Skip si l'audio existe déjà et est valide
    if (fs.existsSync(filePath) && fs.statSync(filePath).size > 1000) {
      const durationSeconds = await getMp3Duration(filePath);
      results.push({ filePath, durationSeconds });
      continue;
    }

    // Attente entre chaque requête pour éviter le rate limit (burst=1)
    if (generated > 0) {
      await sleep(8000);
    }

    const output = await runWithRetry(replicate, scene.narration);
    await saveOutput(output, filePath);
    generated++;

    const durationSeconds = await getMp3Duration(filePath);
    results.push({ filePath, durationSeconds });
  }

  return results;
}
