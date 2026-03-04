import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
  spring,
  Easing,
} from "remotion";

interface FillerProps {
  palette: {
    bg1: string;
    bg2: string;
    accent: string;
    accent2: string;
    glow: string;
  };
  variant: number;
}

// ── 1. Keyword Reveal ──────────────────────────────────────────────
// Un ou deux mots qui apparaissent en grand avec glow
export const KeywordReveal: React.FC<FillerProps & { word: string }> = ({
  palette,
  word,
  variant,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const entrance = spring({ frame, fps, config: { damping: 12, stiffness: 80 } });
  const fadeOut = interpolate(frame, [durationInFrames - 20, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const glowPulse = Math.sin(frame * 0.05) * 0.3 + 0.7;
  const bgZoom = interpolate(frame, [0, durationInFrames], [1, 1.1]);

  // Ligne décorative
  const lineWidth = interpolate(frame, [15, 45], [0, 500], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at ${variant % 2 === 0 ? "30% 40%" : "70% 60%"}, ${palette.bg2}, ${palette.bg1})`,
        transform: `scale(${bgZoom})`,
      }}
    >
      {/* Particules flottantes en fond */}
      {Array.from({ length: 30 }, (_, i) => {
        const x = (i * 37 + 13) % 100;
        const baseY = (i * 53 + 7) % 100;
        const y = baseY - (frame * (0.2 + (i % 5) * 0.1)) % 120;
        const size = 2 + (i % 4);
        const opacity = (Math.sin(frame * 0.03 + i * 2) * 0.3 + 0.4) * fadeOut;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${x}%`,
              top: `${y}%`,
              width: size,
              height: size,
              borderRadius: "50%",
              backgroundColor: i % 3 === 0 ? palette.accent : palette.accent2,
              opacity,
            }}
          />
        );
      })}

      {/* Mot central */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 20,
          opacity: fadeOut,
        }}
      >
        <div
          style={{
            fontSize: Math.min(140, 1600 / Math.max(word.length, 1)),
            fontFamily: "Arial, Helvetica, sans-serif",
            fontWeight: "bold",
            color: "#fff",
            textAlign: "center",
            transform: `scale(${entrance})`,
            opacity: entrance,
            textShadow: `0 0 ${60 * glowPulse}px ${palette.glow}80, 0 0 ${120 * glowPulse}px ${palette.glow}30`,
            maxWidth: "80%",
            lineHeight: 1.1,
          }}
        >
          {word}
        </div>
        <div
          style={{
            width: lineWidth,
            height: 3,
            background: `linear-gradient(90deg, transparent, ${palette.accent}, ${palette.accent2}, transparent)`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

// ── 2. Pulsing Rings ───────────────────────────────────────────────
// Cercles concentriques qui pulsent depuis le centre
export const PulsingRings: React.FC<FillerProps> = ({ palette, variant }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const fadeOut = interpolate(frame, [durationInFrames - 15, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const rings = Array.from({ length: 6 }, (_, i) => {
    const delay = i * 25;
    const progress = Math.max(0, frame - delay) / 80;
    const scale = Math.min(progress, 1) * (1.5 + i * 0.6);
    const opacity = Math.max(0, 1 - progress * 0.7) * 0.6;
    return { scale, opacity };
  });

  const centerX = variant % 2 === 0 ? "50%" : "45%";
  const centerY = variant % 3 === 0 ? "50%" : "55%";

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at ${centerX} ${centerY}, ${palette.bg2}, ${palette.bg1})`,
        opacity: fadeOut,
      }}
    >
      {rings.map((ring, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: centerX,
            top: centerY,
            width: 200,
            height: 200,
            marginLeft: -100,
            marginTop: -100,
            borderRadius: "50%",
            border: `2px solid ${i % 2 === 0 ? palette.accent : palette.accent2}`,
            transform: `scale(${ring.scale})`,
            opacity: ring.opacity,
          }}
        />
      ))}

      {/* Centre lumineux */}
      <div
        style={{
          position: "absolute",
          left: centerX,
          top: centerY,
          width: 30,
          height: 30,
          marginLeft: -15,
          marginTop: -15,
          borderRadius: "50%",
          backgroundColor: palette.accent,
          boxShadow: `0 0 40px ${palette.glow}, 0 0 80px ${palette.glow}60`,
        }}
      />
    </AbsoluteFill>
  );
};

// ── 3. Floating Shapes ─────────────────────────────────────────────
// Formes géométriques qui flottent et tournent
export const FloatingShapes: React.FC<FillerProps> = ({ palette, variant }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(frame, [durationInFrames - 15, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const shapes = Array.from({ length: 15 }, (_, i) => {
    const seed = i * 7 + variant * 13;
    const x = 10 + (seed * 37) % 80;
    const baseY = 10 + (seed * 53) % 80;
    const y = baseY + Math.sin(frame * 0.015 + i) * 15;
    const rotation = frame * (0.5 + (i % 4) * 0.3) * (i % 2 === 0 ? 1 : -1);
    const size = 20 + (i % 5) * 15;
    const opacity = (Math.sin(frame * 0.02 + i * 1.5) * 0.2 + 0.5) * fadeIn * fadeOut;
    const isCircle = i % 3 === 0;
    const isTriangle = i % 3 === 1;
    const color = i % 2 === 0 ? palette.accent : palette.accent2;

    return { x, y, rotation, size, opacity, isCircle, isTriangle, color };
  });

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(${135 + variant * 30}deg, ${palette.bg1}, ${palette.bg2})`,
      }}
    >
      {shapes.map((s, i) =>
        s.isTriangle ? (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: 0,
              height: 0,
              borderLeft: `${s.size / 2}px solid transparent`,
              borderRight: `${s.size / 2}px solid transparent`,
              borderBottom: `${s.size}px solid ${s.color}`,
              transform: `rotate(${s.rotation}deg)`,
              opacity: s.opacity,
              filter: `drop-shadow(0 0 8px ${s.color}60)`,
            }}
          />
        ) : (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: s.size,
              height: s.size,
              borderRadius: s.isCircle ? "50%" : "4px",
              backgroundColor: "transparent",
              border: `2px solid ${s.color}`,
              transform: `rotate(${s.rotation}deg)`,
              opacity: s.opacity,
              boxShadow: `0 0 12px ${s.color}40`,
            }}
          />
        )
      )}
    </AbsoluteFill>
  );
};

// ── 4. Network Constellation ────────────────────────────────────────
// Points connectés formant un réseau qui évolue
export const NetworkConstellation: React.FC<FillerProps> = ({ palette, variant }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 25], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(frame, [durationInFrames - 15, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const nodes = Array.from({ length: 20 }, (_, i) => {
    const seed = i * 11 + variant * 7;
    const baseX = 10 + (seed * 41) % 80;
    const baseY = 10 + (seed * 67) % 80;
    const x = baseX + Math.sin(frame * 0.01 + i * 0.8) * 5;
    const y = baseY + Math.cos(frame * 0.012 + i * 0.6) * 5;
    const appeared = spring({
      frame: frame - i * 4,
      fps: 30,
      config: { damping: 15, stiffness: 100 },
    });
    return { x, y, appeared };
  });

  // Lignes entre nœuds proches
  const lines: { x1: number; y1: number; x2: number; y2: number; opacity: number }[] = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const dx = nodes[i].x - nodes[j].x;
      const dy = nodes[i].y - nodes[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 30) {
        lines.push({
          x1: nodes[i].x,
          y1: nodes[i].y,
          x2: nodes[j].x,
          y2: nodes[j].y,
          opacity: (1 - dist / 30) * 0.4 * Math.min(nodes[i].appeared, nodes[j].appeared),
        });
      }
    }
  }

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at center, ${palette.bg2}, ${palette.bg1})`,
        opacity: fadeIn * fadeOut,
      }}
    >
      <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
        {lines.map((l, i) => (
          <line
            key={`l-${i}`}
            x1={`${l.x1}%`}
            y1={`${l.y1}%`}
            x2={`${l.x2}%`}
            y2={`${l.y2}%`}
            stroke={palette.accent}
            strokeWidth="0.15"
            opacity={l.opacity}
          />
        ))}
      </svg>

      {nodes.map((n, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: `${n.x}%`,
            top: `${n.y}%`,
            width: 6 + (i % 3) * 3,
            height: 6 + (i % 3) * 3,
            marginLeft: -3,
            marginTop: -3,
            borderRadius: "50%",
            backgroundColor: i % 3 === 0 ? palette.accent : palette.accent2,
            opacity: n.appeared * 0.8,
            boxShadow: `0 0 10px ${i % 3 === 0 ? palette.glow : palette.accent2}60`,
            transform: `scale(${n.appeared})`,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

// ── 5. Gradient Wave ────────────────────────────────────────────────
// Vagues de gradient animées
export const GradientWave: React.FC<FillerProps> = ({ palette, variant }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const fadeOut = interpolate(frame, [durationInFrames - 15, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const waves = Array.from({ length: 5 }, (_, i) => {
    const yBase = 40 + i * 12;
    const amplitude = 30 + i * 8;
    const speed = 0.02 + i * 0.005;
    const phase = variant * 2 + i;
    return { yBase, amplitude, speed, phase, color: i % 2 === 0 ? palette.accent : palette.accent2 };
  });

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${palette.bg1}, ${palette.bg2})`,
        opacity: fadeOut,
      }}
    >
      <svg width="100%" height="100%" viewBox="0 0 1920 1080" preserveAspectRatio="none">
        {waves.map((w, i) => {
          const points: string[] = [];
          for (let x = 0; x <= 1920; x += 20) {
            const y = w.yBase * 10.8 + Math.sin(x * 0.003 + frame * w.speed + w.phase) * w.amplitude;
            points.push(`${x},${y}`);
          }
          points.push("1920,1080", "0,1080");
          return (
            <polygon
              key={i}
              points={points.join(" ")}
              fill={w.color}
              opacity={0.08 + i * 0.03}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ── 6. Rising Bars ──────────────────────────────────────────────────
// Barres verticales qui montent avec animation spring
export const RisingBars: React.FC<FillerProps> = ({ palette, variant }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const fadeOut = interpolate(frame, [durationInFrames - 15, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const barCount = 12;
  const bars = Array.from({ length: barCount }, (_, i) => {
    const height = 20 + ((i * 37 + variant * 13) % 60);
    const rise = spring({
      frame: frame - i * 5,
      fps,
      config: { damping: 10, stiffness: 60 },
    });
    const glow = Math.sin(frame * 0.04 + i) * 0.3 + 0.7;
    return { height, rise, glow };
  });

  const barWidth = 80;
  const gap = (1920 - barCount * barWidth) / (barCount + 1);

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${palette.bg1}, ${palette.bg2})`,
        opacity: fadeOut,
      }}
    >
      {bars.map((bar, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            bottom: 200,
            left: gap + i * (barWidth + gap),
            width: barWidth,
            height: bar.height * 8 * bar.rise,
            borderRadius: "8px 8px 0 0",
            background: `linear-gradient(180deg, ${i % 2 === 0 ? palette.accent : palette.accent2}, ${palette.bg2})`,
            opacity: 0.7 * bar.glow,
            boxShadow: `0 0 20px ${i % 2 === 0 ? palette.glow : palette.accent2}40`,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

// ── 7. Orbital System ───────────────────────────────────────────────
// Orbites concentriques avec des particules
export const OrbitalSystem: React.FC<FillerProps> = ({ palette, variant }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(frame, [durationInFrames - 15, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const cx = 960;
  const cy = 540;

  const orbits = Array.from({ length: 4 }, (_, i) => {
    const radius = 120 + i * 90;
    const speed = (0.01 + i * 0.005) * (i % 2 === 0 ? 1 : -1);
    const angle = frame * speed + (variant + i) * 1.5;
    const particleX = cx + Math.cos(angle) * radius;
    const particleY = cy + Math.sin(angle) * radius;
    return { radius, particleX, particleY };
  });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at center, ${palette.bg2}, ${palette.bg1})`,
        opacity: fadeIn * fadeOut,
      }}
    >
      {/* Orbites */}
      <svg width="1920" height="1080" style={{ position: "absolute" }}>
        {orbits.map((o, i) => (
          <circle
            key={`orbit-${i}`}
            cx={cx}
            cy={cy}
            r={o.radius}
            fill="none"
            stroke={palette.accent}
            strokeWidth="1"
            opacity={0.15}
            strokeDasharray="8 8"
          />
        ))}
      </svg>

      {/* Centre */}
      <div
        style={{
          position: "absolute",
          left: cx - 20,
          top: cy - 20,
          width: 40,
          height: 40,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${palette.accent}, ${palette.bg2})`,
          boxShadow: `0 0 50px ${palette.glow}80`,
        }}
      />

      {/* Particules orbitales */}
      {orbits.map((o, i) => (
        <div
          key={`p-${i}`}
          style={{
            position: "absolute",
            left: o.particleX - 8,
            top: o.particleY - 8,
            width: 16 - i * 2,
            height: 16 - i * 2,
            borderRadius: "50%",
            backgroundColor: i % 2 === 0 ? palette.accent : palette.accent2,
            boxShadow: `0 0 15px ${i % 2 === 0 ? palette.glow : palette.accent2}`,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

// ── 8. Word Cascade ─────────────────────────────────────────────────
// Mots qui apparaissent un par un avec spring animation
export const WordCascade: React.FC<FillerProps & { items: DataItem[] }> = ({
  palette,
  items,
  variant,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const fadeOut = interpolate(frame, [durationInFrames - 15, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const count = items.length;
  const delay = Math.min(25, Math.floor((durationInFrames - 40) / Math.max(count, 1)));

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at center, ${palette.bg2}, ${palette.bg1})`,
        opacity: fadeOut,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: count > 5 ? 20 : 35,
        }}
      >
        {items.map((item, i) => {
          const entrance = spring({
            frame: frame - i * delay,
            fps,
            config: { damping: 12, stiffness: 80 },
          });
          const slideX = interpolate(entrance, [0, 1], [i % 2 === 0 ? -200 : 200, 0]);
          const colors = [palette.accent, palette.accent2, palette.glow];

          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 20,
                opacity: entrance,
                transform: `translateX(${slideX}px)`,
              }}
            >
              <div
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: "50%",
                  backgroundColor: colors[i % colors.length],
                  boxShadow: `0 0 15px ${colors[i % colors.length]}80`,
                  flexShrink: 0,
                }}
              />
              <div
                style={{
                  fontSize: count > 5 ? 42 : 56,
                  fontFamily: "Arial, Helvetica, sans-serif",
                  fontWeight: "bold",
                  color: "#fff",
                  textShadow: `0 0 20px ${colors[i % colors.length]}40`,
                }}
              >
                {item.label}
              </div>
              {item.value !== undefined && (
                <div
                  style={{
                    fontSize: count > 5 ? 38 : 50,
                    fontFamily: "Arial, Helvetica, sans-serif",
                    fontWeight: "bold",
                    color: colors[i % colors.length],
                    textShadow: `0 0 25px ${colors[i % colors.length]}60`,
                  }}
                >
                  {formatNumber(Math.round(item.value * entrance))}
                  {item.unit || ""}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ── 9. Donut Chart ──────────────────────────────────────────────────
// Graphique en anneau animé
export const DonutChart: React.FC<FillerProps & { items: DataItem[] }> = ({
  palette,
  items,
  variant,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const fadeOut = interpolate(frame, [durationInFrames - 15, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const progress = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 40 },
  });

  const colors = [palette.accent, palette.accent2, palette.glow, "#f5a623", "#8b5cf6", "#22c55e"];
  const total = items.reduce((s, it) => s + Math.abs(it.value || 1), 0);

  const cx = 960;
  const cy = 480;
  const radius = 220;
  const thickness = 50;

  let cumAngle = -Math.PI / 2;
  const arcs = items.map((item, i) => {
    const val = Math.abs(item.value || 1);
    const angle = (val / total) * Math.PI * 2 * progress;
    const startAngle = cumAngle;
    cumAngle += angle;
    const endAngle = cumAngle;
    const midAngle = startAngle + angle / 2;

    const largeArc = angle > Math.PI ? 1 : 0;

    const outerR = radius;
    const innerR = radius - thickness;

    const x1o = cx + Math.cos(startAngle) * outerR;
    const y1o = cy + Math.sin(startAngle) * outerR;
    const x2o = cx + Math.cos(endAngle) * outerR;
    const y2o = cy + Math.sin(endAngle) * outerR;
    const x1i = cx + Math.cos(endAngle) * innerR;
    const y1i = cy + Math.sin(endAngle) * innerR;
    const x2i = cx + Math.cos(startAngle) * innerR;
    const y2i = cy + Math.sin(startAngle) * innerR;

    const path = `M ${x1o} ${y1o} A ${outerR} ${outerR} 0 ${largeArc} 1 ${x2o} ${y2o} L ${x1i} ${y1i} A ${innerR} ${innerR} 0 ${largeArc} 0 ${x2i} ${y2i} Z`;

    const labelX = cx + Math.cos(midAngle) * (radius + 60);
    const labelY = cy + Math.sin(midAngle) * (radius + 60);

    return { path, color: colors[i % colors.length], label: item.label, value: item.value, unit: item.unit, labelX, labelY };
  });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at center, ${palette.bg2}, ${palette.bg1})`,
        opacity: fadeOut,
      }}
    >
      <svg width="1920" height="1080" style={{ position: "absolute" }}>
        {arcs.map((arc, i) => (
          <g key={i}>
            <path d={arc.path} fill={arc.color} opacity={0.85} />
          </g>
        ))}
      </svg>

      {/* Labels */}
      {arcs.map((arc, i) => {
        const labelEntrance = spring({
          frame: frame - 20 - i * 8,
          fps,
          config: { damping: 12, stiffness: 80 },
        });
        return (
          <div
            key={`label-${i}`}
            style={{
              position: "absolute",
              left: arc.labelX - 100,
              top: arc.labelY - 15,
              width: 200,
              textAlign: "center",
              opacity: labelEntrance,
              transform: `scale(${labelEntrance})`,
            }}
          >
            <div style={{ fontSize: 26, color: "#fff", fontWeight: "bold", fontFamily: "Arial" }}>
              {arc.label}
            </div>
            {arc.value !== undefined && (
              <div style={{ fontSize: 22, color: arc.color, fontWeight: "bold", fontFamily: "Arial" }}>
                {formatNumber(Math.round(arc.value * progress))}{arc.unit || ""}
              </div>
            )}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ── 10. Stats Counter ───────────────────────────────────────────────
// Gros chiffres animés qui comptent
export const StatsCounter: React.FC<FillerProps & { items: DataItem[] }> = ({
  palette,
  items,
  variant,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const fadeOut = interpolate(frame, [durationInFrames - 15, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const colors = [palette.accent, palette.accent2, palette.glow, "#f5a623"];
  const count = items.length;
  const cols = count <= 2 ? count : count <= 4 ? 2 : 3;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(135deg, ${palette.bg1}, ${palette.bg2})`,
        opacity: fadeOut,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "center",
          gap: 60,
          padding: 100,
        }}
      >
        {items.map((item, i) => {
          const entrance = spring({
            frame: frame - i * 12,
            fps,
            config: { damping: 14, stiffness: 60 },
          });
          const countUp = interpolate(
            frame,
            [i * 12, i * 12 + 50],
            [0, item.value || 0],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          );
          const color = colors[i % colors.length];
          const glowPulse = Math.sin(frame * 0.04 + i) * 0.3 + 0.7;

          return (
            <div
              key={i}
              style={{
                width: `${Math.floor(90 / cols)}%`,
                textAlign: "center",
                opacity: entrance,
                transform: `scale(${entrance})`,
              }}
            >
              <div
                style={{
                  fontSize: count <= 2 ? 120 : count <= 4 ? 90 : 70,
                  fontFamily: "Arial, Helvetica, sans-serif",
                  fontWeight: "bold",
                  color,
                  textShadow: `0 0 ${40 * glowPulse}px ${color}60`,
                  lineHeight: 1,
                }}
              >
                {item.value !== undefined
                  ? `${formatNumber(Math.round(countUp))}${item.unit || ""}`
                  : item.label}
              </div>
              <div
                style={{
                  fontSize: count <= 2 ? 36 : 28,
                  color: "#b0b8d1",
                  fontFamily: "Arial, Helvetica, sans-serif",
                  marginTop: 12,
                }}
              >
                {item.value !== undefined ? item.label : ""}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ── 11. Data Bar Chart ──────────────────────────────────────────────
// Barres horizontales avec labels et valeurs
export const DataBarChart: React.FC<FillerProps & { items: DataItem[] }> = ({
  palette,
  items,
  variant,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const fadeOut = interpolate(frame, [durationInFrames - 15, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const colors = [palette.accent, palette.accent2, palette.glow, "#f5a623", "#8b5cf6"];
  const maxVal = Math.max(...items.map((it) => Math.abs(it.value || 1)));
  const barHeight = Math.min(60, Math.floor(500 / items.length));
  const gap = Math.min(25, Math.floor(200 / items.length));

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${palette.bg1}, ${palette.bg2})`,
        opacity: fadeOut,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 200,
          right: 200,
          top: "50%",
          transform: "translateY(-50%)",
          display: "flex",
          flexDirection: "column",
          gap,
        }}
      >
        {items.map((item, i) => {
          const barGrow = spring({
            frame: frame - i * 10,
            fps,
            config: { damping: 12, stiffness: 50 },
          });
          const widthPct = (Math.abs(item.value || 1) / maxVal) * 100 * barGrow;
          const color = colors[i % colors.length];

          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <div
                style={{
                  width: 200,
                  textAlign: "right",
                  fontSize: 28,
                  color: "#b0b8d1",
                  fontFamily: "Arial, Helvetica, sans-serif",
                  fontWeight: "bold",
                  flexShrink: 0,
                }}
              >
                {item.label}
              </div>
              <div style={{ flex: 1, position: "relative", height: barHeight }}>
                <div
                  style={{
                    width: `${widthPct}%`,
                    height: "100%",
                    borderRadius: barHeight / 2,
                    background: `linear-gradient(90deg, ${color}, ${color}80)`,
                    boxShadow: `0 0 20px ${color}40`,
                    position: "relative",
                  }}
                />
              </div>
              <div
                style={{
                  fontSize: 30,
                  color,
                  fontWeight: "bold",
                  fontFamily: "Arial, Helvetica, sans-serif",
                  opacity: barGrow,
                  width: 150,
                  flexShrink: 0,
                }}
              >
                {item.value !== undefined
                  ? `${formatNumber(Math.round((item.value || 0) * barGrow))}${item.unit || ""}`
                  : ""}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ── Helpers ──
function formatNumber(n: number): string {
  if (Math.abs(n) >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (Math.abs(n) >= 10_000) return (n / 1000).toFixed(0) + "k";
  if (Math.abs(n) >= 1_000) return n.toLocaleString("fr-FR");
  return String(n);
}

export interface DataItem {
  label: string;
  value?: number;
  unit?: string;
}

// ── Export helper ──
export const FILLER_COMPONENTS = [
  "keyword",
  "rings",
  "shapes",
  "network",
  "wave",
  "bars",
  "orbital",
] as const;

// Data-driven components (need items)
export const DATA_COMPONENTS = [
  "wordCascade",
  "donutChart",
  "statsCounter",
  "dataBarChart",
] as const;

export type FillerType = (typeof FILLER_COMPONENTS)[number];
export type DataFillerType = (typeof DATA_COMPONENTS)[number];
export type AnyFillerType = FillerType | DataFillerType;

export const renderFiller = (
  type: AnyFillerType,
  palette: FillerProps["palette"],
  variant: number,
  word?: string,
  items?: DataItem[]
): React.ReactNode => {
  switch (type) {
    case "keyword":
      return <KeywordReveal palette={palette} variant={variant} word={word || ""} />;
    case "rings":
      return <PulsingRings palette={palette} variant={variant} />;
    case "shapes":
      return <FloatingShapes palette={palette} variant={variant} />;
    case "network":
      return <NetworkConstellation palette={palette} variant={variant} />;
    case "wave":
      return <GradientWave palette={palette} variant={variant} />;
    case "bars":
      return <RisingBars palette={palette} variant={variant} />;
    case "orbital":
      return <OrbitalSystem palette={palette} variant={variant} />;
    case "wordCascade":
      return <WordCascade palette={palette} variant={variant} items={items || []} />;
    case "donutChart":
      return <DonutChart palette={palette} variant={variant} items={items || []} />;
    case "statsCounter":
      return <StatsCounter palette={palette} variant={variant} items={items || []} />;
    case "dataBarChart":
      return <DataBarChart palette={palette} variant={variant} items={items || []} />;
  }
};
