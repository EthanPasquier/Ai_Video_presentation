import React from "react";
import { Composition } from "remotion";
import {
  KurzgesagtVideo,
  calculateKurzgesagtMetadata,
} from "./compositions/KurzgesagtVideo";
import { VideoManifest } from "./types";

const defaultManifest: VideoManifest = {
  topic: "Preview",
  title: "Preview",
  fps: 30,
  width: 1920,
  height: 1080,
  scenes: [],
  totalDurationInFrames: 90,
};

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="KurzgesagtVideo"
      component={KurzgesagtVideo}
      durationInFrames={90}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{ manifest: defaultManifest }}
      calculateMetadata={calculateKurzgesagtMetadata}
    />
  );
};
