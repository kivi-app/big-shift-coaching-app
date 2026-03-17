/* ============================================================
   MiniWheelChart – Wheel of Life Radar auf der Startseite
   Design: Großes Spinnen-Netz, rosafarbener Fill, farbige Punkte,
   Emoji + Label + Score außen, Ø-Score in der Mitte
   Referenz: CleanShot2026-03-08 (Spinnen-Netz mit 8 Achsen)
   ============================================================ */

import { useMemo, useEffect, useState } from "react";
import { useTheme } from "@/contexts/ThemeContext";
import { Link } from "wouter";

const AREAS = [
  { key: "health",         label: "Gesundheit",    emoji: "🔻", color: "#34C759" },
  { key: "career",         label: "Karriere",      emoji: "🚀", color: "#007AFF" },
  { key: "finances",       label: "Finanzen",      emoji: "💰", color: "#FF9500" },
  { key: "relationships",  label: "Beziehungen",   emoji: "❤️", color: "#FF2D55" },
  { key: "personal",       label: "Persönlichkeit",emoji: "🌱", color: "#30D158" },
  { key: "leisure",        label: "Freizeit",      emoji: "🎨", color: "#AF52DE" },
  { key: "spirituality",   label: "Spiritualität", emoji: "✨", color: "#FFD60A" },
  { key: "environment",    label: "Umgebung",      emoji: "🏡", color: "#5E5CE6" },
];

const N = AREAS.length;
const RINGS = 5;
const MAX = 10;
const STORAGE_KEY = "wheel_of_life_v1";

function loadScores(): Record<string, number> | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (Array.isArray(data) && data.length > 0) return data[0].scores;
    return null;
  } catch { return null; }
}

function polarXY(angleDeg: number, r: number, cx: number, cy: number) {
  const rad = (angleDeg - 90) * (Math.PI / 180);
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

export default function MiniWheelChart() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [scores, setScores] = useState<Record<string, number>>(() => {
    const saved = loadScores();
    if (saved) return saved;
    return Object.fromEntries(AREAS.map(a => [a.key, 5]));
  });
  const [hasData, setHasData] = useState(false);

  useEffect(() => {
    const saved = loadScores();
    if (saved) { setScores(saved); setHasData(true); }
  }, []);

  const avg = useMemo(() =>
    (AREAS.reduce((s, a) => s + (scores[a.key] ?? 5), 0) / N).toFixed(1),
  [scores]);

  // SVG layout
  const W = 380;
  const H = 380;
  const CX = W / 2;
  const CY = H / 2;
  const MAX_R = 110;       // radius at score=10
  const LABEL_R = MAX_R + 46; // label ring radius

  // Ring polygons
  const rings = Array.from({ length: RINGS }, (_, i) => {
    const r = MAX_R * ((i + 1) / RINGS);
    return AREAS.map((_, idx) => {
      const pt = polarXY((360 / N) * idx, r, CX, CY);
      return `${pt.x},${pt.y}`;
    }).join(" ");
  });

  // Data polygon
  const dataPoints = AREAS.map((area, idx) => {
    const score = scores[area.key] ?? 5;
    const r = MAX_R * (score / MAX);
    return polarXY((360 / N) * idx, r, CX, CY);
  });
  const dataPolygon = dataPoints.map(p => `${p.x},${p.y}`).join(" ");

  // Axis outer endpoints
  const axisEnds = AREAS.map((_, idx) => polarXY((360 / N) * idx, MAX_R, CX, CY));

  // Label positions
  const labels = AREAS.map((area, idx) => {
    const angle = (360 / N) * idx;
    const pt = polarXY(angle, LABEL_R, CX, CY);
    const norm = ((angle % 360) + 360) % 360;
    let anchor: "middle" | "start" | "end" = "middle";
    if (norm > 22 && norm < 158) anchor = "start";
    else if (norm > 202 && norm < 338) anchor = "end";
    return { ...pt, anchor, area, score: scores[area.key] ?? 5 };
  });

  const gridColor = isDark ? "rgba(255,255,255,0.13)" : "rgba(0,0,0,0.09)";
  const cardBg = isDark ? "#1C1C1E" : "white";
  const cardShadow = isDark
    ? "0 2px 12px rgba(0,0,0,0.4), 0 0 0 0.5px rgba(84,84,88,0.6)"
    : "0 2px 16px rgba(0,0,0,0.07), 0 0 0 0.5px rgba(0,0,0,0.04)";
  const textPrimary = isDark ? "#FFFFFF" : "#000000";
  const textMuted = isDark ? "rgba(235,235,245,0.45)" : "#8E8E93";

  return (
    <Link href="/wheel-of-life">
      <div
        style={{
          background: cardBg,
          borderRadius: 22,
          padding: "20px 16px 16px",
          boxShadow: cardShadow,
          cursor: "pointer",
          transition: "transform 0.22s ease, box-shadow 0.22s ease",
        }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLDivElement).style.transform = "translateY(-2px)";
          (e.currentTarget as HTMLDivElement).style.boxShadow = isDark
            ? "0 10px 28px rgba(0,0,0,0.55), 0 0 0 0.5px rgba(84,84,88,0.6)"
            : "0 10px 28px rgba(0,0,0,0.12), 0 0 0 0.5px rgba(0,0,0,0.04)";
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)";
          (e.currentTarget as HTMLDivElement).style.boxShadow = cardShadow;
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
          <span style={{ fontSize: 15, fontWeight: 700, color: textPrimary, letterSpacing: "-0.01em" }}>
            Wheel of Life
          </span>
          <span style={{ fontSize: 12, color: textMuted }}>
            {hasData ? "Bearbeiten →" : "Jetzt bewerten →"}
          </span>
        </div>
        <div style={{ fontSize: 12, color: textMuted, marginBottom: 12 }}>
          {hasData ? "Dein aktueller Stand" : "Noch nicht bewertet"}
        </div>

        {/* SVG Radar */}
        <div style={{ display: "flex", justifyContent: "center", overflow: "visible" }}>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            style={{ width: "100%", maxWidth: 380, overflow: "visible" }}
          >
            {/* Ring polygons */}
            {rings.map((pts, i) => (
              <polygon
                key={i}
                points={pts}
                fill="none"
                stroke={gridColor}
                strokeWidth={i === RINGS - 1 ? 1.5 : 1}
              />
            ))}

            {/* Axis spokes */}
            {axisEnds.map((pt, i) => (
              <line
                key={i}
                x1={CX} y1={CY}
                x2={pt.x} y2={pt.y}
                stroke={gridColor}
                strokeWidth={1}
              />
            ))}

            {/* Data fill – rosa */}
            <polygon
              points={dataPolygon}
              fill="rgba(255,45,85,0.15)"
              stroke="#FF2D55"
              strokeWidth={2.2}
              strokeLinejoin="round"
            />

            {/* Colored dots */}
            {dataPoints.map((pt, i) => (
              <circle
                key={i}
                cx={pt.x} cy={pt.y}
                r={5.5}
                fill={AREAS[i].color}
                stroke={isDark ? "#1C1C1E" : "white"}
                strokeWidth={2}
              />
            ))}

            {/* Center: avg score */}
            <text
              x={CX} y={CY - 7}
              textAnchor="middle"
              fill="#FF2D55"
              fontSize={30}
              fontWeight={700}
              fontFamily="-apple-system, BlinkMacSystemFont, sans-serif"
              letterSpacing="-0.02em"
            >
              {avg}
            </text>
            <text
              x={CX} y={CY + 14}
              textAnchor="middle"
              fill={textMuted}
              fontSize={11}
              fontFamily="-apple-system, BlinkMacSystemFont, sans-serif"
            >
              Ø Gesamt
            </text>

            {/* Labels: emoji + name + score */}
            {labels.map(({ x, y, anchor, area, score }, i) => (
              <g key={i}>
                <text
                  x={x} y={y - 17}
                  textAnchor={anchor}
                  fontSize={20}
                  fontFamily="-apple-system, BlinkMacSystemFont, sans-serif"
                >
                  {area.emoji}
                </text>
                <text
                  x={x} y={y + 1}
                  textAnchor={anchor}
                  fill={isDark ? "rgba(235,235,245,0.75)" : "#3C3C43"}
                  fontSize={11}
                  fontWeight={500}
                  fontFamily="-apple-system, BlinkMacSystemFont, sans-serif"
                >
                  {area.label}
                </text>
                <text
                  x={x} y={y + 16}
                  textAnchor={anchor}
                  fill={area.color}
                  fontSize={11}
                  fontWeight={700}
                  fontFamily="-apple-system, BlinkMacSystemFont, sans-serif"
                >
                  {score}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>
    </Link>
  );
}
