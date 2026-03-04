import * as fs from "fs";
import * as path from "path";
import { generateScript } from "./scriptGenerator";
import { generateSceneImages } from "./imageGenerator";
import { generateVideoClips } from "./videoClipGenerator";
import { generateAudio } from "./audioGenerator";
import { renderVideo } from "./videoRenderer";
import { VideoManifest, SceneManifest, VideoScript } from "../types";
import { KURZGESAGT } from "../compositions/styles";

const ora = require("ora");
const chalk = require("chalk");

export async function runPipeline(topic: string, existingSlug?: string): Promise<string> {
  const projectRoot = path.resolve(__dirname, "../..");
  const slug = existingSlug || topic
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // accents → ASCII
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const outputDir = path.join(projectRoot, "output", slug);
  const publicDir = path.join(projectRoot, "public");
  const assetsDir = path.join(publicDir, "assets", slug);

  fs.mkdirSync(outputDir, { recursive: true });
  fs.mkdirSync(path.join(assetsDir, "images"), { recursive: true });
  fs.mkdirSync(path.join(assetsDir, "clips"), { recursive: true });
  fs.mkdirSync(path.join(assetsDir, "audio"), { recursive: true });

  const scriptPath = path.join(outputDir, "script.json");
  const isResume = fs.existsSync(scriptPath);

  console.log(chalk.bold.cyan(`\n🎬 Générateur Vidéo Kurzgesagt\n`));
  console.log(chalk.gray(`Sujet : ${topic}`));
  console.log(chalk.gray(`Sortie : ${outputDir}`));
  if (isResume) {
    console.log(chalk.cyan(`↺ Reprise d'une génération précédente\n`));
  } else {
    console.log();
  }

  // ── 1. Script (reprise si existant) ──
  let script: VideoScript;
  if (isResume) {
    script = JSON.parse(fs.readFileSync(scriptPath, "utf-8")) as VideoScript;
    console.log(chalk.green(`✔ Script existant : "${script.title}" (${script.scenes.length} scènes)`));
  } else {
    let spinner = ora(chalk.yellow("Génération du script...")).start();
    script = await generateScript(topic);
    spinner.succeed(chalk.green(`Script : "${script.title}" (${script.scenes.length} scènes)`));
    fs.writeFileSync(scriptPath, JSON.stringify(script, null, 2));
  }

  // ── 2. Images Kurzgesagt (reprise des existantes) ──
  let imageMap: Map<number, string>;
  const imagesDir = path.join(assetsDir, "images");

  // Récupérer les images déjà générées
  const existingImages = new Map<number, string>();
  for (const scene of script.scenes) {
    const imgPath = path.join(imagesDir, `scene_${scene.sceneNumber}.png`);
    if (fs.existsSync(imgPath) && fs.statSync(imgPath).size > 1000) {
      existingImages.set(scene.sceneNumber, imgPath);
    }
  }

  const missingImageScenes = script.scenes.filter(
    (s: any) => !existingImages.has(s.sceneNumber)
  );

  if (missingImageScenes.length === 0) {
    imageMap = existingImages;
    console.log(chalk.green(`✔ ${imageMap.size}/${script.scenes.length} illustrations (existantes)`));
  } else {
    let spinner = ora(
      chalk.yellow(`Génération de ${missingImageScenes.length} illustrations manquantes...`)
    ).start();
    try {
      const newImages = await generateSceneImages(missingImageScenes, imagesDir);
      imageMap = new Map([...existingImages, ...newImages]);
      spinner.succeed(chalk.green(`${imageMap.size}/${script.scenes.length} illustrations`));
    } catch {
      imageMap = existingImages;
      spinner.warn(chalk.yellow(`${existingImages.size} illustrations existantes (nouvelles non disponibles)`));
    }
  }

  // ── 3. Clips vidéo animés (Veo — gère la reprise en interne) ──
  let spinner = ora(chalk.yellow("Animation des scènes avec Veo (peut prendre plusieurs minutes)...")).start();
  spinner.stopAndPersist({ symbol: "🎥" });
  let clipMap: Map<number, string>;
  try {
    clipMap = await generateVideoClips(
      script.scenes,
      imageMap,
      path.join(assetsDir, "clips")
    );
    console.log(chalk.green(`  ✔ ${clipMap.size}/${script.scenes.length} clips vidéo générés`));
  } catch {
    clipMap = new Map();
    console.log(chalk.yellow("  ⚠ Clips vidéo non disponibles, fallback images"));
  }

  // ── 4. Audio narration (reprise des existants) ──
  spinner = ora(chalk.yellow("Génération des narrations audio...")).start();
  const audioResults = await generateAudio(script.scenes, path.join(assetsDir, "audio"));
  spinner.succeed(chalk.green(`${audioResults.length} narrations audio`));

  // ── 5. Manifest ──
  spinner = ora(chalk.yellow("Construction du manifest...")).start();

  const sceneManifests: SceneManifest[] = script.scenes.map((scene, i) => {
    const audioDuration = audioResults[i].durationSeconds;
    const durationInFrames =
      Math.ceil(audioDuration * KURZGESAGT.timing.fps) + KURZGESAGT.timing.scenePaddingFrames;

    const hasClip = clipMap.has(scene.sceneNumber);
    const hasImage = imageMap.has(scene.sceneNumber);

    return {
      sceneNumber: scene.sceneNumber,
      title: scene.title,
      narration: scene.narration,
      keyFact: scene.keyFact,
      visualItems: scene.visualItems || [],
      videoClipPath: hasClip ? `assets/${slug}/clips/scene_${scene.sceneNumber}.mp4` : "",
      imagePath: hasImage ? `assets/${slug}/images/scene_${scene.sceneNumber}.png` : "",
      audioPath: `assets/${slug}/audio/scene_${scene.sceneNumber}.mp3`,
      audioDurationSeconds: audioDuration,
      durationInFrames,
    };
  });

  const totalSceneFrames = sceneManifests.reduce((s, sc) => s + sc.durationInFrames, 0);

  const manifest: VideoManifest = {
    topic,
    title: script.title,
    fps: KURZGESAGT.timing.fps,
    width: KURZGESAGT.dimensions.width,
    height: KURZGESAGT.dimensions.height,
    scenes: sceneManifests,
    totalDurationInFrames:
      KURZGESAGT.timing.titleDurationFrames + totalSceneFrames + KURZGESAGT.timing.outroDurationFrames,
  };

  fs.writeFileSync(path.join(outputDir, "manifest.json"), JSON.stringify(manifest, null, 2));
  spinner.succeed(chalk.green("Manifest construit"));

  const totalSec = manifest.totalDurationInFrames / KURZGESAGT.timing.fps;
  console.log(chalk.gray(`  Durée : ${Math.floor(totalSec / 60)}m${Math.round(totalSec % 60)}s`));
  sceneManifests.forEach((s) => {
    const mode = s.videoClipPath ? "🎥" : s.imagePath ? "📷" : "🎨";
    console.log(chalk.gray(`    ${mode} Scène ${s.sceneNumber} : ${s.audioDurationSeconds.toFixed(1)}s`));
  });

  // ── 6. Rendu ──
  spinner = ora(chalk.yellow("Rendu de la vidéo finale...")).start();
  const videoPath = path.join(outputDir, "video.mp4");
  await renderVideo(manifest, videoPath);
  spinner.succeed(chalk.green("Vidéo rendue !"));

  console.log(chalk.bold.green(`\n✅ ${videoPath}\n`));
  return videoPath;
}
