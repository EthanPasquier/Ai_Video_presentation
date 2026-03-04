import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  spring,
  useVideoConfig,
} from "remotion";
import { KURZGESAGT } from "./styles";

export const OutroCard: React.FC<{ title: string }> = ({ title }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [durationInFrames - 12, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scale = spring({ frame, fps, config: { damping: 14, stiffness: 50 } });

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, #0d1244, ${KURZGESAGT.colors.bgDark})`, opacity: fadeIn * fadeOut }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 25, transform: `scale(${scale})` }}>
        <div style={{ width: 60, height: 60, borderRadius: "50%", background: `linear-gradient(135deg, ${KURZGESAGT.colors.orange}, ${KURZGESAGT.colors.teal})` }} />
        <div style={{ width: 150, height: 2, background: `linear-gradient(90deg, transparent, ${KURZGESAGT.colors.orange}, transparent)` }} />
      </div>
    </AbsoluteFill>
  );
};
