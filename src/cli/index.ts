import * as path from "path";
import * as fs from "fs";
import { config } from "dotenv";

// Charger les variables d'environnement
config({ path: path.resolve(__dirname, "../../.env") });

const prompts = require("prompts");
const chalk = require("chalk");

import { runPipeline } from "./pipeline";

async function main() {
  console.log(chalk.bold.cyan("\n🌌 Générateur Vidéo Kurzgesagt\n"));

  // Chercher les projets existants incomplets
  const outputRoot = path.resolve(__dirname, "../../output");
  const incomplete: { slug: string; topic: string; title: string }[] = [];

  if (fs.existsSync(outputRoot)) {
    for (const slug of fs.readdirSync(outputRoot)) {
      const dir = path.join(outputRoot, slug);
      if (!fs.statSync(dir).isDirectory()) continue;
      const scriptPath = path.join(dir, "script.json");
      if (!fs.existsSync(scriptPath)) continue;
      if (fs.existsSync(path.join(dir, "video.mp4"))) continue; // déjà fini
      try {
        const script = JSON.parse(fs.readFileSync(scriptPath, "utf-8"));
        incomplete.push({ slug, topic: script.topic, title: script.title });
      } catch {}
    }
  }

  let topic: string;
  let slug: string | undefined;

  if (incomplete.length > 0) {
    console.log(chalk.yellow(`${incomplete.length} vidéo(s) en cours trouvée(s)\n`));

    const choices = [
      ...incomplete.map((p) => ({
        title: `↺  ${p.title}`,
        description: p.topic,
        value: p.slug, // on passe le slug directement
      })),
      { title: "📝  Nouveau sujet", value: "__new__" },
    ];

    const { action } = await prompts({
      type: "select",
      name: "action",
      message: "Que voulez-vous faire ?",
      choices,
    });

    if (!action) {
      console.log(chalk.yellow("\nAu revoir.\n"));
      process.exit(0);
    }

    if (action === "__new__") {
      const response = await prompts({
        type: "text",
        name: "topic",
        message: "Quel sujet voulez-vous explorer ?",
        validate: (v: string) => v.trim().length > 0 || "Veuillez entrer un sujet",
      });
      if (!response.topic) { process.exit(0); }
      topic = response.topic.trim();
    } else {
      // Reprise : on récupère le topic depuis le script.json et on passe le slug
      slug = action;
      const found = incomplete.find((p) => p.slug === slug);
      topic = found!.topic;
    }
  } else {
    const response = await prompts({
      type: "text",
      name: "topic",
      message: "Quel sujet voulez-vous explorer ?",
      validate: (v: string) => v.trim().length > 0 || "Veuillez entrer un sujet",
    });
    if (!response.topic) {
      console.log(chalk.yellow("\nAu revoir.\n"));
      process.exit(0);
    }
    topic = response.topic.trim();
  }

  try {
    await runPipeline(topic, slug);
  } catch (error: any) {
    console.error(chalk.red(`\n❌ Erreur : ${error.message}\n`));
    if (error.stack) console.error(chalk.gray(error.stack));
    process.exit(1);
  }
}

main();
