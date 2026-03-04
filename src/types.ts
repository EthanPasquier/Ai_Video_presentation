export interface VisualItem {
  label: string;
  value?: number;
  unit?: string;
}

export interface Scene {
  sceneNumber: number;
  title: string;
  narration: string;
  visualDescription: string;
  keyFact: string;
  visualItems?: VisualItem[];
}

export interface VideoScript {
  topic: string;
  title: string;
  scenes: Scene[];
}

export interface SceneManifest {
  sceneNumber: number;
  title: string;
  narration: string;
  keyFact: string;
  visualItems?: VisualItem[];
  videoClipPath: string;
  imagePath: string;
  audioPath: string;
  audioDurationSeconds: number;
  durationInFrames: number;
}

export interface VideoManifest {
  topic: string;
  title: string;
  fps: number;
  width: number;
  height: number;
  scenes: SceneManifest[];
  totalDurationInFrames: number;
}
