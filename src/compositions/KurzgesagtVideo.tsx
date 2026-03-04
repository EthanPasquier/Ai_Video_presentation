import React from "react";
import { AbsoluteFill } from "remotion";
import {
  TransitionSeries,
  linearTiming,
} from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { clockWipe } from "@remotion/transitions/clock-wipe";
import { flip } from "@remotion/transitions/flip";
import { VideoManifest } from "../types";
import { TitleCard } from "./TitleCard";
import { OutroCard } from "./OutroCard";
import { SceneComponent } from "./Scene";
import { KURZGESAGT } from "./styles";

export interface KurzgesagtVideoProps extends Record<string, unknown> {
  manifest: VideoManifest;
}

function getTransition(index: number): { presentation: any; timing: any } {
  const transitions = [
    { presentation: fade(), timing: linearTiming({ durationInFrames: 18 }) },
    { presentation: slide({ direction: "from-right" }), timing: linearTiming({ durationInFrames: 15 }) },
    { presentation: wipe({ direction: "from-left" }), timing: linearTiming({ durationInFrames: 18 }) },
    { presentation: clockWipe({ width: 1920, height: 1080 }), timing: linearTiming({ durationInFrames: 22 }) },
    { presentation: fade(), timing: linearTiming({ durationInFrames: 20 }) },
    { presentation: slide({ direction: "from-bottom" }), timing: linearTiming({ durationInFrames: 15 }) },
    { presentation: flip({ direction: "from-right" }), timing: linearTiming({ durationInFrames: 18 }) },
    { presentation: wipe({ direction: "from-top" }), timing: linearTiming({ durationInFrames: 16 }) },
  ];
  return transitions[index % transitions.length];
}

export const KurzgesagtVideo: React.FC<KurzgesagtVideoProps> = ({
  manifest,
}) => {
  const elements: React.ReactNode[] = [];

  // Title
  elements.push(
    <TransitionSeries.Sequence key="title" durationInFrames={KURZGESAGT.timing.titleDurationFrames}>
      <TitleCard title={manifest.title} />
    </TransitionSeries.Sequence>
  );

  const t0 = getTransition(0);
  elements.push(
    <TransitionSeries.Transition key="t-title" presentation={t0.presentation} timing={t0.timing} />
  );

  // Scenes
  manifest.scenes.forEach((scene, i) => {
    elements.push(
      <TransitionSeries.Sequence key={`s-${i}`} durationInFrames={scene.durationInFrames}>
        <SceneComponent
          videoClipPath={scene.videoClipPath}
          imagePath={scene.imagePath}
          audioPath={scene.audioPath}
          sceneIndex={i}
          keyFact={scene.keyFact}
          visualItems={scene.visualItems}
        />
      </TransitionSeries.Sequence>
    );

    const t = getTransition(i + 1);
    elements.push(
      <TransitionSeries.Transition key={`t-${i}`} presentation={t.presentation} timing={t.timing} />
    );
  });

  // Outro
  elements.push(
    <TransitionSeries.Sequence key="outro" durationInFrames={KURZGESAGT.timing.outroDurationFrames}>
      <OutroCard title={manifest.title} />
    </TransitionSeries.Sequence>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: KURZGESAGT.colors.bgDark }}>
      <TransitionSeries>{elements}</TransitionSeries>
    </AbsoluteFill>
  );
};

export const calculateKurzgesagtMetadata = ({
  props,
}: {
  props: KurzgesagtVideoProps;
}) => {
  const scenesFrames = props.manifest.scenes.reduce((s, sc) => s + sc.durationInFrames, 0);
  const transCount = props.manifest.scenes.length + 1;
  const overlap = transCount * 17;

  return {
    durationInFrames: Math.max(
      KURZGESAGT.timing.titleDurationFrames + scenesFrames + KURZGESAGT.timing.outroDurationFrames - overlap,
      60
    ),
    fps: KURZGESAGT.timing.fps,
    width: KURZGESAGT.dimensions.width,
    height: KURZGESAGT.dimensions.height,
  };
};
