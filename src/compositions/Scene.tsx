import React from "react";
import {
  AbsoluteFill,
  Img,
  Audio,
  OffthreadVideo,
  Sequence,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
  staticFile,
} from "remotion";
import { SCENE_PALETTES } from "./styles";
import {
  renderFiller,
  FILLER_COMPONENTS,
  DATA_COMPONENTS,
  FillerType,
  DataFillerType,
  AnyFillerType,
  DataItem,
} from "./Fillers";
import { VisualItem } from "../types";

interface SceneProps {
  videoClipPath: string;
  imagePath: string;
  audioPath: string;
  sceneIndex: number;
  keyFact: string;
  visualItems?: VisualItem[];
}

// Durées en frames (30fps)
const CLIP_MAX_FRAMES = 240; // 8s (Veo clips = 8s exactement)
const SEGMENT_MIN = 120; // 4s minimum par segment
const SEGMENT_MAX = 210; // 7s maximum par segment
const CROSSFADE = 12; // 0.4s crossfade entre segments

interface Segment {
  type: "clip" | "image" | AnyFillerType;
  from: number;
  duration: number;
  variant: number;
  word?: string;
  items?: DataItem[];
}

function extractKeywords(keyFact: string): string[] {
  const words = keyFact
    .replace(/[.,!?;:«»""']/g, "")
    .split(/\s+/)
    .filter((w) => w.length > 3);
  const sorted = [...words].sort((a, b) => b.length - a.length);
  const unique = [...new Set(sorted)];
  return unique.slice(0, 4);
}

// Choisir le type de graphique selon les données
function pickDataComponent(items: DataItem[], variant: number): DataFillerType {
  const hasValues = items.some((it) => it.value !== undefined);

  if (!hasValues) {
    // Que des labels → cascade de mots
    return "wordCascade";
  }

  // Avec valeurs → alterner entre les types de graphiques
  const dataTypes: DataFillerType[] = ["statsCounter", "dataBarChart", "donutChart", "wordCascade"];
  return dataTypes[variant % dataTypes.length];
}

function buildSegments(
  durationInFrames: number,
  hasClip: boolean,
  hasImage: boolean,
  keyFact: string,
  sceneIndex: number,
  visualItems?: VisualItem[]
): Segment[] {
  const segments: Segment[] = [];
  let cursor = 0;
  let fillerIdx = sceneIndex;
  const keywords = extractKeywords(keyFact);
  let kwIdx = 0;
  const items: DataItem[] = (visualItems || []).map((vi) => ({
    label: vi.label,
    value: vi.value,
    unit: vi.unit,
  }));
  const hasData = items.length >= 2;
  let dataUsed = false;

  // 1. Clip vidéo (joué une seule fois)
  if (hasClip) {
    const clipDur = Math.min(CLIP_MAX_FRAMES, durationInFrames);
    segments.push({ type: "clip", from: 0, duration: clipDur, variant: sceneIndex });
    cursor = clipDur - CROSSFADE;
  }

  // 2. Remplir le reste
  const fillerTypes: FillerType[] = [...FILLER_COMPONENTS];

  while (cursor < durationInFrames) {
    const remaining = durationInFrames - cursor;
    if (remaining < SEGMENT_MIN / 2) break;

    const segDur = Math.min(
      remaining,
      Math.max(SEGMENT_MIN, Math.min(SEGMENT_MAX, remaining))
    );

    const segmentIndex = segments.length;

    // Priorité 1 : graphique de données (si disponible et pas encore utilisé)
    if (hasData && !dataUsed && segmentIndex >= (hasClip ? 1 : 0)) {
      const dataType = pickDataComponent(items, sceneIndex + segmentIndex);
      segments.push({
        type: dataType,
        from: cursor,
        duration: Math.min(segDur, 210), // max 7s pour un graphique
        variant: sceneIndex * 10 + segmentIndex,
        items,
      });
      dataUsed = true;
      cursor += Math.min(segDur, 210) - CROSSFADE;
      continue;
    }

    // Priorité 2 : image Ken Burns
    if (hasImage && segmentIndex % 3 === (hasClip ? 1 : 0)) {
      segments.push({
        type: "image",
        from: cursor,
        duration: segDur,
        variant: sceneIndex * 10 + segmentIndex,
      });
    }
    // Priorité 3 : mot-clé
    else if (keywords.length > 0 && segmentIndex % 4 === (hasClip ? 2 : 1)) {
      segments.push({
        type: "keyword",
        from: cursor,
        duration: Math.min(segDur, 150),
        variant: sceneIndex * 10 + segmentIndex,
        word: keywords[kwIdx % keywords.length],
      });
      kwIdx++;
    }
    // Priorité 4 : 2e graphique de données (si beaucoup de temps restant)
    else if (hasData && dataUsed && remaining > SEGMENT_MAX && segmentIndex % 3 === 0) {
      const dataType2 = pickDataComponent(items, sceneIndex + segmentIndex + 2);
      segments.push({
        type: dataType2,
        from: cursor,
        duration: Math.min(segDur, 180),
        variant: sceneIndex * 10 + segmentIndex + 5,
        items,
      });
    }
    // Priorité 5 : filler animé
    else {
      const fType = fillerTypes[fillerIdx % fillerTypes.length];
      segments.push({
        type: fType,
        from: cursor,
        duration: segDur,
        variant: sceneIndex * 10 + segmentIndex,
      });
      fillerIdx++;
    }

    cursor += segDur - CROSSFADE;
  }

  return segments;
}

// Composant segment individuel avec crossfade
const SegmentWrapper: React.FC<{
  children: React.ReactNode;
  segDuration: number;
  isFirst: boolean;
  isLast: boolean;
}> = ({ children, segDuration, isFirst, isLast }) => {
  const frame = useCurrentFrame();

  const fadeIn = isFirst
    ? 1
    : interpolate(frame, [0, CROSSFADE], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
  const fadeOut = isLast
    ? interpolate(frame, [segDuration - 15, segDuration], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;

  return <AbsoluteFill style={{ opacity: fadeIn * fadeOut }}>{children}</AbsoluteFill>;
};

// Ken Burns avec paramètres variés
const KenBurnsImage: React.FC<{ imagePath: string; variant: number }> = ({
  imagePath,
  variant,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const zoomFrom = 1.0 + (variant % 3) * 0.05;
  const zoomTo = zoomFrom + 0.15 + (variant % 2) * 0.05;
  const zoom = interpolate(frame, [0, durationInFrames], [zoomFrom, zoomTo], {
    extrapolateRight: "clamp",
  });

  const panDirections = [
    [-20, 20, -10, 10],
    [20, -20, 10, -10],
    [-15, 15, 10, -10],
    [15, -15, -8, 8],
    [0, 0, -15, 15],
    [10, -10, 0, 0],
  ];
  const dir = panDirections[variant % panDirections.length];
  const panX = interpolate(frame, [0, durationInFrames], [dir[0], dir[1]]);
  const panY = interpolate(frame, [0, durationInFrames], [dir[2], dir[3]]);

  return (
    <div style={{ width: "100%", height: "100%", overflow: "hidden" }}>
      <Img
        src={staticFile(imagePath)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${zoom}) translate(${panX}px, ${panY}px)`,
        }}
      />
    </div>
  );
};

export const SceneComponent: React.FC<SceneProps> = ({
  videoClipPath,
  imagePath,
  audioPath,
  sceneIndex,
  keyFact,
  visualItems,
}) => {
  const { durationInFrames } = useVideoConfig();

  const hasClip = videoClipPath !== "";
  const hasImage = imagePath !== "";
  const hasAudio = audioPath !== "";

  const palette = SCENE_PALETTES[sceneIndex % SCENE_PALETTES.length];

  const segments = buildSegments(
    durationInFrames,
    hasClip,
    hasImage,
    keyFact,
    sceneIndex,
    visualItems
  );

  return (
    <AbsoluteFill style={{ backgroundColor: palette.bg1 }}>
      {/* Segments visuels empilés avec crossfade */}
      {segments.map((seg, i) => (
        <Sequence key={i} from={seg.from} durationInFrames={seg.duration}>
          <SegmentWrapper
            segDuration={seg.duration}
            isFirst={i === 0}
            isLast={i === segments.length - 1}
          >
            {seg.type === "clip" && (
              <OffthreadVideo
                src={staticFile(videoClipPath)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
                volume={0}
              />
            )}
            {seg.type === "image" && (
              <KenBurnsImage imagePath={imagePath} variant={seg.variant} />
            )}
            {seg.type !== "clip" &&
              seg.type !== "image" &&
              renderFiller(seg.type, palette, seg.variant, seg.word, seg.items)}
          </SegmentWrapper>
        </Sequence>
      ))}

      {/* Vignette cinématique (toujours visible) */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.5) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Audio narration (continu sur toute la scène) */}
      {hasAudio && <Audio src={staticFile(audioPath)} />}
    </AbsoluteFill>
  );
};
