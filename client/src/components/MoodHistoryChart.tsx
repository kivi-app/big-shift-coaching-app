/**
 * MoodHistoryChart – Stimmungsverlauf der letzten 30 Tage
 * Design: Apple iOS 18 – SVG-Liniendiagramm mit Gradient-Fill, Tooltips
 * Liest Check-in-Daten aus localStorage (checkin_history_v1)
 */

import { useState, useMemo } from "react";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

// ─── Types & Storage ──────────────────────────────────────────────────────────

interface CheckinEntry {
  date: string; // ISO date string "YYYY-MM-DD"
  score: number; // 1–10
  microStep?: string;
}

const CHECKIN_KEY = "checkin_history_v1";

function loadCheckinHistory(): CheckinEntry[] {
  try {
    return JSON.parse(localStorage.getItem(CHECKIN_KEY) || "[]");
  } catch {
    return [];
  }
}

// Generate demo data if no real data exists
function generateDemoData(days: number): CheckinEntry[] {
  const entries: CheckinEntry[] = [];
  const now = new Date();
  // Simulate a realistic mood journey: starts low, improves over time with variance
  const baseScores = [4, 5, 4, 6, 5, 7, 6, 5, 7, 8, 6, 7, 8, 7, 9, 7, 8, 6, 7, 8, 7, 9, 8, 7, 8, 9, 8, 9, 8, 9];
  for (let i = days - 1; i >= 0; i--) {
    // Only add ~70% of days (some days no check-in)
    if (Math.random() > 0.3 || i === 0) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const baseScore = baseScores[days - 1 - i] ?? 5;
      const variance = (Math.random() - 0.5) * 1.5;
      const score = Math.max(1, Math.min(10, Math.round(baseScore + variance)));
      entries.push({ date: dateStr, score });
    }
  }
  return entries;
}

// ─── Main Component ───────────────────────────────────────────────────────────

interface MoodHistoryChartProps {
  days?: number;
}

export default function MoodHistoryChart({ days = 30 }: MoodHistoryChartProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { accent } = useThemeColor();
  const accentColor = isDark ? accent.dark : accent.light;

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Load data
  const rawHistory = loadCheckinHistory();
  const hasRealData = rawHistory.length > 0;
  const history = hasRealData ? rawHistory : generateDemoData(days);

  // Filter to last N days and sort by date
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const filtered = history
    .filter((e) => new Date(e.date) >= cutoff)
    .sort((a, b) => a.date.localeCompare(b.date));

  // Stats
  const stats = useMemo(() => {
    if (filtered.length === 0) return { avg: 0, trend: 0, max: 0, min: 0 };
    const scores = filtered.map((e) => e.score);
    const avg = scores.reduce((s, v) => s + v, 0) / scores.length;
    const half = Math.floor(scores.length / 2);
    const firstHalf = scores.slice(0, half);
    const secondHalf = scores.slice(half);
    const avgFirst = firstHalf.length ? firstHalf.reduce((s, v) => s + v, 0) / firstHalf.length : avg;
    const avgSecond = secondHalf.length ? secondHalf.reduce((s, v) => s + v, 0) / secondHalf.length : avg;
    return {
      avg: Math.round(avg * 10) / 10,
      trend: Math.round((avgSecond - avgFirst) * 10) / 10,
      max: Math.max(...scores),
      min: Math.min(...scores),
    };
  }, [filtered]);

  // Colors
  const cardBg = isDark ? "#1C1C1E" : "#FFFFFF";
  const textPrimary = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "rgba(235,235,245,0.5)" : "#8E8E93";
  const border = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)";
  const gridColor = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)";

  // SVG dimensions
  const svgW = 600;
  const svgH = 120;
  const padL = 28;
  const padR = 16;
  const padT = 12;
  const padB = 24;
  const chartW = svgW - padL - padR;
  const chartH = svgH - padT - padB;

  // Map data to SVG coordinates
  const points = useMemo(() => {
    if (filtered.length === 0) return [];
    return filtered.map((entry, i) => {
      const x = padL + (i / Math.max(filtered.length - 1, 1)) * chartW;
      const y = padT + chartH - ((entry.score - 1) / 9) * chartH;
      return { x, y, entry };
    });
  }, [filtered, chartW, chartH]);

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");

  const areaPath = points.length > 0
    ? `${linePath} L${points[points.length - 1].x.toFixed(1)},${(padT + chartH).toFixed(1)} L${points[0].x.toFixed(1)},${(padT + chartH).toFixed(1)} Z`
    : "";

  // Y-axis labels
  const yLabels = [10, 7, 4, 1];

  // X-axis: show every ~7 days
  const xLabels = useMemo(() => {
    if (filtered.length === 0) return [];
    const step = Math.max(1, Math.floor(filtered.length / 5));
    return filtered
      .filter((_, i) => i % step === 0 || i === filtered.length - 1)
      .map((e, _, arr) => {
        const d = new Date(e.date);
        return {
          date: e.date,
          label: `${d.getDate()}.${d.getMonth() + 1}.`,
          x: padL + (filtered.indexOf(e) / Math.max(filtered.length - 1, 1)) * chartW,
        };
      });
  }, [filtered, chartW]);

  // Dramaland / Erfolgsreich zones
  const dramalandY = padT + chartH - ((5 - 1) / 9) * chartH;

  const hoveredPoint = hoveredIndex !== null ? points[hoveredIndex] : null;

  return (
    <div
      className="rounded-3xl overflow-hidden"
      style={{
        background: cardBg,
        border: `1px solid ${border}`,
        boxShadow: isDark
          ? "0 2px 12px rgba(0,0,0,0.3)"
          : "0 2px 12px rgba(0,0,0,0.06)",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <div>
          <p className="text-sm font-semibold" style={{ color: textPrimary }}>
            Stimmungsverlauf
          </p>
          <p className="text-xs mt-0.5" style={{ color: textSecondary }}>
            {hasRealData ? `Letzte ${days} Tage · ${filtered.length} Check-ins` : `Demo-Daten · ${filtered.length} Einträge`}
          </p>
        </div>
        {/* Trend indicator */}
        <div className="flex items-center gap-3">
          {[
            { label: "Ø Score", value: stats.avg.toFixed(1), color: accentColor },
            { label: "Trend", value: stats.trend > 0 ? `+${stats.trend}` : String(stats.trend), color: stats.trend > 0 ? "#34C759" : stats.trend < 0 ? "#FF3B30" : textSecondary },
            { label: "Hoch", value: String(stats.max), color: "#34C759" },
            { label: "Tief", value: String(stats.min), color: "#FF3B30" },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-sm font-bold" style={{ color: s.color }}>{s.value}</p>
              <p className="text-[10px]" style={{ color: textSecondary }}>{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* SVG Chart */}
      <div className="px-4 pb-4 relative" style={{ touchAction: "none" }}>
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="w-full"
          style={{ height: 120, overflow: "visible" }}
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <defs>
            <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={accentColor} stopOpacity="0.25" />
              <stop offset="100%" stopColor={accentColor} stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="dramaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FF3B30" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#FF3B30" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Dramaland zone (1–5) */}
          <rect
            x={padL}
            y={dramalandY}
            width={chartW}
            height={padT + chartH - dramalandY}
            fill="url(#dramaGradient)"
          />

          {/* Grid lines */}
          {yLabels.map((val) => {
            const y = padT + chartH - ((val - 1) / 9) * chartH;
            return (
              <g key={val}>
                <line
                  x1={padL} y1={y} x2={padL + chartW} y2={y}
                  stroke={gridColor} strokeWidth={0.8} strokeDasharray="3,4"
                />
                <text
                  x={padL - 5} y={y + 4}
                  textAnchor="end"
                  fontSize={8}
                  fill={textSecondary}
                >
                  {val}
                </text>
              </g>
            );
          })}

          {/* Area fill */}
          {areaPath && (
            <path d={areaPath} fill="url(#moodGradient)" />
          )}

          {/* Line */}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke={accentColor}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Data points (only show every few to avoid clutter) */}
          {points.map((p, i) => {
            const show = filtered.length <= 10 || i % Math.ceil(filtered.length / 10) === 0 || i === filtered.length - 1;
            return (
              <g key={i}>
                {/* Hover hit area */}
                <rect
                  x={p.x - 10}
                  y={padT}
                  width={20}
                  height={chartH}
                  fill="transparent"
                  onMouseEnter={() => setHoveredIndex(i)}
                  style={{ cursor: "crosshair" }}
                />
                {show && (
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={hoveredIndex === i ? 5 : 3}
                    fill={accentColor}
                    stroke={isDark ? "#1C1C1E" : "#fff"}
                    strokeWidth={1.5}
                    style={{ transition: "r 0.15s ease" }}
                  />
                )}
              </g>
            );
          })}

          {/* Hover tooltip */}
          {hoveredPoint && (
            <g>
              {/* Vertical line */}
              <line
                x1={hoveredPoint.x} y1={padT}
                x2={hoveredPoint.x} y2={padT + chartH}
                stroke={accentColor} strokeWidth={1} strokeDasharray="3,3" opacity={0.6}
              />
              {/* Tooltip box */}
              {(() => {
                const tx = Math.min(hoveredPoint.x, svgW - 80);
                const ty = Math.max(hoveredPoint.y - 36, padT);
                const d = new Date(hoveredPoint.entry.date);
                const label = `${d.getDate()}.${d.getMonth() + 1}.`;
                const score = hoveredPoint.entry.score;
                const zone = score >= 6 ? "Erfolgsreich" : score >= 4 ? "Neutral" : "Dramaland";
                return (
                  <g>
                    <rect
                      x={tx - 4} y={ty - 4}
                      width={72} height={32}
                      rx={6}
                      fill={isDark ? "#2C2C2E" : "#FFFFFF"}
                      stroke={border}
                      strokeWidth={0.5}
                      filter="drop-shadow(0 2px 6px rgba(0,0,0,0.15))"
                    />
                    <text x={tx + 32} y={ty + 8} textAnchor="middle" fontSize={10} fontWeight="700" fill={accentColor}>{score}/10</text>
                    <text x={tx + 32} y={ty + 20} textAnchor="middle" fontSize={8} fill={textSecondary}>{label} · {zone}</text>
                  </g>
                );
              })()}
            </g>
          )}

          {/* X-axis labels */}
          {xLabels.map((xl) => (
            <text
              key={xl.date}
              x={xl.x}
              y={svgH - 4}
              textAnchor="middle"
              fontSize={8}
              fill={textSecondary}
            >
              {xl.label}
            </text>
          ))}
        </svg>

        {/* Zone legend */}
        <div className="flex items-center gap-4 mt-1 px-1">
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full" style={{ background: accentColor }} />
            <span className="text-[10px]" style={{ color: textSecondary }}>Erfolgsreich (6–10)</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full" style={{ background: "#FF3B30" }} />
            <span className="text-[10px]" style={{ color: textSecondary }}>Dramaland (1–5)</span>
          </div>
          {!hasRealData && (
            <div className="flex items-center gap-1 ml-auto">
              <span className="text-[10px] italic" style={{ color: textSecondary }}>Demo-Daten – mache deinen ersten Check-in!</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
