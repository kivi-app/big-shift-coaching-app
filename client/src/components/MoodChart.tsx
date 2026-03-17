/**
 * MoodChart – SVG-Liniendiagramm für den Check-in-Verlauf
 * Design: Apple iOS 18 – clean, minimalistisch, mit Gradient-Fill
 *
 * Zeigt die letzten 14 Tage als Liniengraph (Dramaland ↔ Erfolgsreich)
 * mit Tooltip bei Hover, Wochentag-Labels und Farbverlauf.
 */

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";

interface CheckinRecord {
  date: string;
  moodScore: number;
  moodLabel: string;
  completedAt: string;
}

interface MoodChartProps {
  records: CheckinRecord[];
  height?: number;
}

const MOOD_EMOJIS: Record<number, string> = {
  1: "🌑", 2: "🌘", 3: "🌗", 4: "🌖", 5: "🌕",
  6: "🌔", 7: "🌓", 8: "🌒", 9: "🌑", 10: "☀️",
};

function getMoodColor(score: number): string {
  if (score <= 2) return "#FF3B30";
  if (score <= 4) return "#FF9500";
  if (score === 5) return "#8E8E93";
  if (score <= 7) return "#34C759";
  if (score <= 9) return "#007AFF";
  return "#FFD60A";
}

function formatShortDate(dateStr: string): string {
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("de-DE", { weekday: "short" }).slice(0, 2);
}

function formatFullDate(dateStr: string): string {
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("de-DE", { day: "numeric", month: "short" });
}

export default function MoodChart({ records, height = 160 }: MoodChartProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { accent } = useThemeColor();
  const accentColor = isDark ? accent.dark : accent.light;

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Build last 14 days grid
  const days = useMemo(() => {
    const result: { date: string; record: CheckinRecord | null }[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const record = records.find((r) => r.date === dateStr) || null;
      result.push({ date: dateStr, record });
    }
    return result;
  }, [records]);

  // SVG dimensions
  const W = 600;
  const H = height;
  const padL = 28;
  const padR = 16;
  const padT = 16;
  const padB = 36;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;

  // Only days with data for the line
  const dataPoints = days
    .map((d, i) => ({ ...d, i }))
    .filter((d) => d.record !== null);

  function xPos(i: number) {
    return padL + (i / (days.length - 1)) * chartW;
  }

  function yPos(score: number) {
    return padT + chartH - ((score - 1) / 9) * chartH;
  }

  // Build SVG path for the line
  const linePath = dataPoints
    .map((p, idx) => {
      const x = xPos(p.i);
      const y = yPos(p.record!.moodScore);
      return idx === 0 ? `M ${x} ${y}` : `L ${x} ${y}`;
    })
    .join(" ");

  // Build filled area path
  const areaPath =
    dataPoints.length > 0
      ? [
          `M ${xPos(dataPoints[0].i)} ${padT + chartH}`,
          ...dataPoints.map((p) => `L ${xPos(p.i)} ${yPos(p.record!.moodScore)}`),
          `L ${xPos(dataPoints[dataPoints.length - 1].i)} ${padT + chartH}`,
          "Z",
        ].join(" ")
      : "";

  const gradientId = "mood-gradient";
  const textColor = isDark ? "rgba(235,235,245,0.45)" : "#8E8E93";
  const gridColor = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)";

  return (
    <div style={{ width: "100%", position: "relative" }}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        style={{ width: "100%", height: "auto", overflow: "visible" }}
        onMouseLeave={() => setHoveredIndex(null)}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accentColor} stopOpacity="0.25" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines (1, 5, 10) */}
        {[1, 5, 10].map((score) => (
          <g key={score}>
            <line
              x1={padL} y1={yPos(score)}
              x2={W - padR} y2={yPos(score)}
              stroke={gridColor} strokeWidth="1"
            />
            <text
              x={padL - 6} y={yPos(score) + 4}
              textAnchor="end"
              fontSize="9"
              fill={textColor}
            >
              {score}
            </text>
          </g>
        ))}

        {/* Area fill */}
        {areaPath && (
          <motion.path
            d={areaPath}
            fill={`url(#${gradientId})`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          />
        )}

        {/* Line */}
        {linePath && (
          <motion.path
            d={linePath}
            fill="none"
            stroke={accentColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        )}

        {/* Day labels (every 2nd day) */}
        {days.map((d, i) => (
          i % 2 === 0 && (
            <text
              key={d.date}
              x={xPos(i)}
              y={H - 6}
              textAnchor="middle"
              fontSize="9"
              fill={textColor}
            >
              {formatShortDate(d.date)}
            </text>
          )
        ))}

        {/* Data points with hover */}
        {dataPoints.map((p) => {
          const x = xPos(p.i);
          const y = yPos(p.record!.moodScore);
          const color = getMoodColor(p.record!.moodScore);
          const isHovered = hoveredIndex === p.i;

          return (
            <g key={p.date}>
              {/* Hover area (larger invisible circle) */}
              <circle
                cx={x} cy={y} r={14}
                fill="transparent"
                style={{ cursor: "pointer" }}
                onMouseEnter={() => setHoveredIndex(p.i)}
              />
              {/* Outer ring on hover */}
              {isHovered && (
                <circle
                  cx={x} cy={y} r={8}
                  fill="none"
                  stroke={color}
                  strokeWidth="1.5"
                  strokeOpacity="0.4"
                />
              )}
              {/* Data point */}
              <circle
                cx={x} cy={y}
                r={isHovered ? 5 : 3.5}
                fill={color}
                stroke={isDark ? "#1C1C1E" : "#FFFFFF"}
                strokeWidth="2"
                style={{ transition: "r 0.15s ease" }}
              />
            </g>
          );
        })}

        {/* Tooltip */}
        {hoveredIndex !== null && (() => {
          const day = days[hoveredIndex];
          if (!day.record) return null;
          const x = xPos(hoveredIndex);
          const y = yPos(day.record.moodScore);
          const color = getMoodColor(day.record.moodScore);
          const emoji = MOOD_EMOJIS[day.record.moodScore] || "🌕";
          const tipW = 120;
          const tipH = 44;
          const tipX = Math.min(Math.max(x - tipW / 2, padL), W - padR - tipW);
          const tipY = y - tipH - 10;

          return (
            <g>
              <rect
                x={tipX} y={tipY}
                width={tipW} height={tipH}
                rx="8"
                fill={isDark ? "#2C2C2E" : "#FFFFFF"}
                stroke={color}
                strokeWidth="1"
                strokeOpacity="0.5"
                filter="drop-shadow(0 2px 6px rgba(0,0,0,0.15))"
              />
              <text x={tipX + tipW / 2} y={tipY + 16} textAnchor="middle" fontSize="11" fill={color} fontWeight="600">
                {emoji} {day.record.moodLabel}
              </text>
              <text x={tipX + tipW / 2} y={tipY + 32} textAnchor="middle" fontSize="9" fill={textColor}>
                {formatFullDate(day.date)}
              </text>
            </g>
          );
        })()}
      </svg>

      {/* Empty state */}
      {dataPoints.length === 0 && (
        <div
          style={{
            position: "absolute", inset: 0,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 13, color: textColor,
          }}
        >
          Noch keine Check-in-Daten vorhanden
        </div>
      )}
    </div>
  );
}
