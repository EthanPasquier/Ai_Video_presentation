import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  spring,
  useVideoConfig,
} from "remotion";
import { KURZGESAGT } from "./styles";

export const TitleCard: React.FC<{ title: string }> = ({ title }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const titleIn = spring({ frame: frame - 25, fps, config: { damping: 12, stiffness: 60 } });
  const lineW = interpolate(frame, [50, 75], [0, 400], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [durationInFrames - 15, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bgZoom = interpolate(frame, [0, durationInFrames], [1, 1.08]);

  // Stars
  const stars = Array.from({ length: 80 }, (_, i) => ({
    x: ((i * 37 + 13) % 100),
    y: ((i * 53 + 7) % 100),
    s: 1 + (i % 3),
    t: Math.sin(frame * 0.03 + i) * 0.4 + 0.6,
  }));

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, #0d1244, ${KURZGESAGT.colors.bgDark})`, opacity: fadeOut }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, transform: `scale(${bgZoom})` }}>
        {stars.map((st, i) => (
          <div key={i} style={{ position: "absolute", left: `${st.x}%`, top: `${st.y}%`, width: st.s, height: st.s, borderRadius: "50%", backgroundColor: "#fff", opacity: st.t * 0.6 }} />
        ))}
      </div>

      <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 25, zIndex: 1 }}>
        <h1 style={{
          color: "#fff", fontSize: 76, fontFamily: KURZGESAGT.fonts.heading, fontWeight: "bold",
          textAlign: "center", maxWidth: 1300, lineHeight: 1.2, margin: 0,
          opacity: titleIn, transform: `scale(${titleIn})`,
          textShadow: `0 0 50px ${KURZGESAGT.colors.teal}40`,
        }}>
          {title}
        </h1>
        <div style={{ width: lineW, height: 3, background: `linear-gradient(90deg, transparent, ${KURZGESAGT.colors.orange}, ${KURZGESAGT.colors.teal}, transparent)` }} />
      </div>
    </AbsoluteFill>
  );
};
