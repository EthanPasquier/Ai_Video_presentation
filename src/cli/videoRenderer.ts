import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import * as path from "path";
import { VideoManifest } from "../types";

export async function renderVideo(
  manifest: VideoManifest,
  outputPath: string
): Promise<string> {
  const entryPoint = path.resolve(__dirname, "../index.ts");

  // Bundle the Remotion project
  const bundleLocation = await bundle({
    entryPoint,
    webpackOverride: (config) => config,
  });

  const inputProps = { manifest };

  // Select the composition
  const composition = await selectComposition({
    serveUrl: bundleLocation,
    id: "KurzgesagtVideo",
    inputProps,
  });

  // Render the video
  await renderMedia({
    composition,
    serveUrl: bundleLocation,
    codec: "h264",
    outputLocation: outputPath,
    inputProps,
  });

  return outputPath;
}
