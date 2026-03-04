import { GoogleGenAI } from "@google/genai";
import { VideoScript } from "../types";

const SYSTEM_PROMPT = `Tu es scénariste pour Kurzgesagt – In a Nutshell.
Tu crées des scripts captivants en français avec des descriptions visuelles très détaillées pour de l'animation.

Structure Kurzgesagt :
1. Accroche surprenante
2. Contexte
3. Explication principale
4. Implications
5. Conclusion philosophique

La narration est en français, conversationnelle mais autoritaire, 2-4 phrases par scène.
Les descriptions visuelles sont en ANGLAIS et décrivent une ANIMATION : mouvements de caméra, actions des personnages, transitions visuelles.

IMPORTANT pour visualItems :
Quand la narration mentionne des chiffres, des statistiques, des listes, des comparaisons ou des énumérations, tu DOIS remplir le champ "visualItems" avec les données structurées.
Exemples de quand utiliser visualItems :
- "L'armée française compte 200 000 soldats" → { label: "Soldats", value: 200000 }
- "Le PIB chuterait de 15%" → { label: "PIB", value: -15, unit: "%" }
- "3 phases : mobilisation, défense, contre-attaque" → 3 items avec juste des labels
- Des comparaisons entre pays, des parts de marché, des proportions → items avec values`;

const JSON_SCHEMA = `{
  "topic": "string",
  "title": "string - titre accrocheur en français",
  "scenes": [
    {
      "sceneNumber": "number (1-indexed)",
      "title": "string - titre court en français",
      "narration": "string - narration en français, 2-4 phrases",
      "visualDescription": "string - EN ANGLAIS. Describe an ANIMATED SCENE in Kurzgesagt flat vector style. Include: what is shown, what MOVES, camera direction (slow zoom in, pan left, pull back, etc), character actions, particle effects. Dark blue cosmic background, vibrant teal/orange/magenta colors.",
      "keyFact": "string - fait clé en français",
      "visualItems": [
        {
          "label": "string - mot ou phrase courte en français",
          "value": "number (optionnel) - valeur numérique si c'est un chiffre/stat",
          "unit": "string (optionnel) - unité (%, km, M€, soldats, etc.)"
        }
      ]
    }
  ]
}

RÈGLES pour visualItems :
- TOUJOURS fournir au moins 2-5 items quand la narration contient des énumérations, stats ou comparaisons
- Les labels doivent être COURTS (1-4 mots max)
- Si c'est juste une liste de concepts → items sans value
- Si c'est des stats → items avec value et unit
- Si rien à énumérer dans la scène → tableau vide []
- Au moins 4 scènes sur le total doivent avoir des visualItems non vides`;

export async function generateScript(topic: string): Promise<VideoScript> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY non défini dans .env");

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `Crée un script vidéo Kurzgesagt sur : "${topic}"

6-8 scènes. Pour chaque scène, la visualDescription doit décrire une ANIMATION (pas une image statique).
Décris les mouvements de caméra, les actions, les effets visuels, comme un storyboard animé.

VARIE les plans entre scènes :
- Plan large cosmique avec zoom lent
- Gros plan sur un personnage/objet avec pan
- Vue en coupe/diagramme qui se construit
- Scène avec plusieurs personnages en action
- Vue aérienne/plongée
- Transition d'échelle (micro → macro ou inverse)

IMPORTANT : quand le narrateur parle de chiffres, énumère des choses, compare des données, ou liste des éléments, remplis visualItems avec les données structurées. C'est crucial pour les graphiques animés.

Réponds UNIQUEMENT avec du JSON valide :
${JSON_SCHEMA}`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    config: { systemInstruction: SYSTEM_PROMPT, temperature: 0.8 },
  });

  const text = response.text ?? "";
  const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, text];
  const jsonStr = (jsonMatch[1] ?? text).trim();

  let script: VideoScript;
  try {
    script = JSON.parse(jsonStr);
  } catch {
    throw new Error(`Impossible de parser le JSON.\n${text.substring(0, 500)}`);
  }

  if (!script.scenes?.length) throw new Error("Aucune scène générée");

  // S'assurer que visualItems est toujours un tableau
  for (const scene of script.scenes) {
    if (!Array.isArray(scene.visualItems)) {
      scene.visualItems = [];
    }
  }

  return script;
}
