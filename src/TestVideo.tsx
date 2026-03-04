import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
  spring,
} from "remotion";

export const TestVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const opacity = interpolate(frame, [0, 30], [0, 1], {
    extrapolateRight: "clamp",
  });

  const scale = spring({
    frame,
    fps,
    config: { damping: 10, stiffness: 100 },
  });

  const rotation = interpolate(frame, [0, durationInFrames], [0, 360]);

  const backgroundColor = interpolate(frame, [0, durationInFrames], [0, 255], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: `rgb(30, 30, ${Math.round(backgroundColor)})`,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{
          opacity,
          transform: `scale(${scale})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 30,
        }}
      >
        <div
          style={{
            width: 120,
            height: 120,
            backgroundColor: "#ff6b6b",
            borderRadius: 20,
            transform: `rotate(${rotation}deg)`,
          }}
        />
        <h1
          style={{
            color: "white",
            fontSize: 72,
            fontFamily: "sans-serif",
            fontWeight: "bold",
            textAlign: "center",
          }}
        >
          Test Video
        </h1>
        <p
          style={{
            color: "#aaa",
            fontSize: 24,
            fontFamily: "sans-serif",
          }}
        >
          Made with Remotion
        </p>
      </div>
    </AbsoluteFill>
  );
};
