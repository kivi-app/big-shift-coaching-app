/**
 * WheelOfLifePage – Interaktives Lebensrad mit 8 Bereichen
 * Design: Apple iOS 18 – elegantes SVG-Radar-Diagramm, animiert, mit Verlaufshistorie
 *
 * 8 Lebensbereiche: Gesundheit, Karriere, Finanzen, Beziehungen,
 *                   Persönlichkeit, Freizeit, Spiritualität, Umgebung
 *
 * Features:
 * - Interaktive Bewertung (1–10) per Slider oder Klick
 * - Animiertes SVG-Radar-Diagramm
 * - Verlaufshistorie (letzte 5 Snapshots)
 * - Coaching-Impuls pro Bereich
 * - localStorage-Persistenz
 */

import { useState, useCallback, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import {
  ChevronLeft, Save, RotateCcw, History, Lightbulb,
  TrendingUp, ChevronRight, X, Info,
} from "lucide-react";
import AppleSidebar from "@/components/AppleSidebar";
import { toast } from "sonner";

// ─── Types & Constants ────────────────────────────────────────────────────────

interface LifeArea {
  id: string;
  label: string;
  emoji: string;
  color: string;
  darkColor: string;
  description: string;
  coachingImpulse: string[];
}

interface WheelSnapshot {
  id: string;
  date: string;
  scores: Record<string, number>;
  note?: string;
}

const LIFE_AREAS: LifeArea[] = [
  {
    id: "health",
    label: "Gesundheit",
    emoji: "💚",
    color: "#34C759",
    darkColor: "#30D158",
    description: "Körper, Energie, Schlaf, Ernährung, Bewegung",
    coachingImpulse: [
      "Was wäre ein kleiner Schritt, der deine Energie heute erhöht?",
      "Welche Gewohnheit würde deinen Körper langfristig stärken?",
      "Wann hast du dich zuletzt wirklich lebendig gefühlt – was war anders?",
    ],
  },
  {
    id: "career",
    label: "Karriere",
    emoji: "🚀",
    color: "#007AFF",
    darkColor: "#0A84FF",
    description: "Beruf, Sinn, Wirkung, Wachstum, Anerkennung",
    coachingImpulse: [
      "Welche Fähigkeit würde deine Karriere am stärksten voranbringen?",
      "Was würdest du tun, wenn Scheitern unmöglich wäre?",
      "Wie nah bist du deiner beruflichen Berufung – und was fehlt noch?",
    ],
  },
  {
    id: "finances",
    label: "Finanzen",
    emoji: "💰",
    color: "#FF9500",
    darkColor: "#FF9F0A",
    description: "Einkommen, Sicherheit, Freiheit, Investitionen",
    coachingImpulse: [
      "Was ist deine tiefste Überzeugung über Geld – und woher kommt sie?",
      "Welche eine finanzielle Entscheidung würde dein Leben in 5 Jahren verändern?",
      "Wo sabotierst du unbewusst deinen finanziellen Erfolg?",
    ],
  },
  {
    id: "relationships",
    label: "Beziehungen",
    emoji: "❤️",
    color: "#FF375F",
    darkColor: "#FF375F",
    description: "Partner, Familie, Freunde, Netzwerk, Gemeinschaft",
    coachingImpulse: [
      "Welche Beziehung verdient gerade mehr deine Aufmerksamkeit?",
      "Was bräuchtest du, um dich in Beziehungen sicherer zu fühlen?",
      "Wie viel von dir selbst bringst du wirklich in deine wichtigsten Beziehungen?",
    ],
  },
  {
    id: "personal",
    label: "Persönlichkeit",
    emoji: "🌱",
    color: "#5AC8FA",
    darkColor: "#64D2FF",
    description: "Wachstum, Lernen, Selbstkenntnis, Werte",
    coachingImpulse: [
      "Welche Eigenschaft möchtest du in den nächsten 6 Monaten entwickeln?",
      "Was hält dich davon ab, die Version deiner selbst zu sein, die du dir wünschst?",
      "Welches Buch, welcher Kurs oder welcher Mentor würde dich jetzt am meisten weiterbringen?",
    ],
  },
  {
    id: "leisure",
    label: "Freizeit",
    emoji: "🎨",
    color: "#BF5AF2",
    darkColor: "#BF5AF2",
    description: "Hobbys, Kreativität, Erholung, Abenteuer, Spaß",
    coachingImpulse: [
      "Wann hast du zuletzt etwas nur zum Spaß gemacht – ohne Ziel?",
      "Welche Aktivität lässt dich die Zeit vergessen?",
      "Was würdest du öfter tun, wenn du keine Erlaubnis bräuchtest?",
    ],
  },
  {
    id: "spirituality",
    label: "Spiritualität",
    emoji: "✨",
    color: "#FFD60A",
    darkColor: "#FFD60A",
    description: "Sinn, Verbindung, Stille, Glaube, Intuition",
    coachingImpulse: [
      "Wann fühlst du dich mit etwas Größerem verbunden?",
      "Was gibt deinem Leben tiefsten Sinn – jenseits von Erfolg und Leistung?",
      "Welche spirituelle Praxis würde dich erden und stärken?",
    ],
  },
  {
    id: "environment",
    label: "Umgebung",
    emoji: "🏡",
    color: "#5E5CE6",
    darkColor: "#5E5CE6",
    description: "Wohnen, Ordnung, Natur, Inspiration, Sicherheit",
    coachingImpulse: [
      "Wie sehr spiegelt deine Umgebung wider, wer du sein möchtest?",
      "Was wäre eine kleine Veränderung, die deine tägliche Energie erhöht?",
      "Welcher Ort lässt dich am meisten aufblühen – und wie oft bist du dort?",
    ],
  },
];

const STORAGE_KEY = "wheel_of_life_v1";

function loadSnapshots(): WheelSnapshot[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveSnapshot(snap: WheelSnapshot) {
  const existing = loadSnapshots();
  const updated = [snap, ...existing].slice(0, 10); // keep last 10
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

function getDefaultScores(): Record<string, number> {
  return Object.fromEntries(LIFE_AREAS.map((a) => [a.id, 5]));
}

// ─── SVG Radar Chart ──────────────────────────────────────────────────────────

function RadarChart({
  scores,
  previousScores,
  isDark,
  accentColor,
  onAreaClick,
  selectedArea,
}: {
  scores: Record<string, number>;
  previousScores?: Record<string, number>;
  isDark: boolean;
  accentColor: string;
  onAreaClick: (id: string) => void;
  selectedArea: string | null;
}) {
  const size = 320;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 120;
  const n = LIFE_AREAS.length;

  function angleFor(i: number) {
    return (i / n) * 2 * Math.PI - Math.PI / 2;
  }

  function pointFor(i: number, score: number) {
    const r = (score / 10) * maxR;
    const angle = angleFor(i);
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  }

  function labelFor(i: number) {
    const r = maxR + 28;
    const angle = angleFor(i);
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  }

  // Build polygon path
  const currentPath = LIFE_AREAS.map((area, i) => {
    const p = pointFor(i, scores[area.id] || 5);
    return `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  }).join(" ") + " Z";

  const previousPath = previousScores
    ? LIFE_AREAS.map((area, i) => {
        const p = pointFor(i, previousScores[area.id] || 5);
        return `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
      }).join(" ") + " Z"
    : null;

  const gridColor = isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.06)";
  const labelColor = isDark ? "rgba(235,235,245,0.6)" : "#6D6D72";

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      style={{ width: "100%", maxWidth: 360, height: "auto" }}
    >
      <defs>
        <radialGradient id="radar-fill" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={accentColor} stopOpacity="0.35" />
          <stop offset="100%" stopColor={accentColor} stopOpacity="0.08" />
        </radialGradient>
      </defs>

      {/* Grid rings */}
      {[2, 4, 6, 8, 10].map((level) => {
        const r = (level / 10) * maxR;
        const points = LIFE_AREAS.map((_, i) => {
          const angle = angleFor(i);
          return `${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`;
        }).join(" ");
        return (
          <polygon
            key={level}
            points={points}
            fill="none"
            stroke={gridColor}
            strokeWidth="1"
          />
        );
      })}

      {/* Axis lines */}
      {LIFE_AREAS.map((_, i) => {
        const p = pointFor(i, 10);
        return (
          <line
            key={i}
            x1={cx} y1={cy}
            x2={p.x.toFixed(1)} y2={p.y.toFixed(1)}
            stroke={gridColor}
            strokeWidth="1"
          />
        );
      })}

      {/* Previous snapshot (ghost) */}
      {previousPath && (
        <motion.path
          d={previousPath}
          fill="none"
          stroke={isDark ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.12)"}
          strokeWidth="1.5"
          strokeDasharray="4 3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        />
      )}

      {/* Current fill */}
      <motion.path
        d={currentPath}
        fill="url(#radar-fill)"
        stroke={accentColor}
        strokeWidth="2"
        strokeLinejoin="round"
        initial={{ scale: 0, transformOrigin: `${cx}px ${cy}px` }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      />

      {/* Data points */}
      {LIFE_AREAS.map((area, i) => {
        const p = pointFor(i, scores[area.id] || 5);
        const isSelected = selectedArea === area.id;
        const areaColor = isDark ? area.darkColor : area.color;
        return (
          <g key={area.id}>
            {isSelected && (
              <circle
                cx={p.x} cy={p.y} r={10}
                fill={areaColor}
                fillOpacity="0.2"
              />
            )}
            <circle
              cx={p.x} cy={p.y}
              r={isSelected ? 6 : 4}
              fill={areaColor}
              stroke={isDark ? "#1C1C1E" : "#FFFFFF"}
              strokeWidth="2"
              style={{ cursor: "pointer", transition: "r 0.2s ease" }}
              onClick={() => onAreaClick(area.id)}
            />
          </g>
        );
      })}

      {/* Labels */}
      {LIFE_AREAS.map((area, i) => {
        const lp = labelFor(i);
        const isSelected = selectedArea === area.id;
        const areaColor = isDark ? area.darkColor : area.color;
        return (
          <g key={area.id} style={{ cursor: "pointer" }} onClick={() => onAreaClick(area.id)}>
            <text
              x={lp.x.toFixed(1)}
              y={(lp.y - 8).toFixed(1)}
              textAnchor="middle"
              fontSize="16"
            >
              {area.emoji}
            </text>
            <text
              x={lp.x.toFixed(1)}
              y={(lp.y + 8).toFixed(1)}
              textAnchor="middle"
              fontSize="9"
              fontWeight={isSelected ? "700" : "500"}
              fill={isSelected ? areaColor : labelColor}
            >
              {area.label}
            </text>
            <text
              x={lp.x.toFixed(1)}
              y={(lp.y + 19).toFixed(1)}
              textAnchor="middle"
              fontSize="9"
              fontWeight="600"
              fill={areaColor}
            >
              {scores[area.id] || 5}
            </text>
          </g>
        );
      })}

      {/* Center score */}
      <text x={cx} y={cy - 8} textAnchor="middle" fontSize="22" fontWeight="700" fill={accentColor}>
        {(Object.values(scores).reduce((s, v) => s + v, 0) / LIFE_AREAS.length).toFixed(1)}
      </text>
      <text x={cx} y={cy + 10} textAnchor="middle" fontSize="9" fill={labelColor}>
        Ø Gesamt
      </text>
    </svg>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────

export default function WheelOfLifePage() {
  const [, navigate] = useLocation();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { accent } = useThemeColor();
  const accentColor = isDark ? accent.dark : accent.light;

  const [scores, setScores] = useState<Record<string, number>>(getDefaultScores);
  const [selectedArea, setSelectedArea] = useState<string | null>(null);
  const [view, setView] = useState<"wheel" | "history">("wheel");
  const [snapshots, setSnapshots] = useState<WheelSnapshot[]>([]);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [saveNote, setSaveNote] = useState("");
  const [showImpulse, setShowImpulse] = useState(false);

  // Colors
  const bg = "var(--app-bg)";
  const cardBg = isDark ? "#1C1C1E" : "#FFFFFF";
  const text = isDark ? "#F5F5F7" : "#1D1D1F";
  const textSecondary = isDark ? "#AEAEB2" : "#6D6D72";
  const border = isDark ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.06)";

  useEffect(() => {
    const snaps = loadSnapshots();
    setSnapshots(snaps);
    // Load last snapshot as starting point
    if (snaps.length > 0) {
      setScores(snaps[0].scores);
    }
  }, []);

  const selectedAreaData = useMemo(
    () => LIFE_AREAS.find((a) => a.id === selectedArea),
    [selectedArea]
  );

  const previousScores = snapshots.length > 1 ? snapshots[1].scores : undefined;

  const handleScoreChange = useCallback((areaId: string, value: number) => {
    setScores((prev) => ({ ...prev, [areaId]: value }));
  }, []);

  const handleSave = useCallback(() => {
    const snap: WheelSnapshot = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      scores: { ...scores },
      note: saveNote.trim() || undefined,
    };
    saveSnapshot(snap);
    setSnapshots(loadSnapshots());
    setShowSaveModal(false);
    setSaveNote("");
    toast.success("Lebensrad gespeichert ✓");
  }, [scores, saveNote]);

  const handleReset = useCallback(() => {
    setScores(getDefaultScores());
    setSelectedArea(null);
    toast("Werte zurückgesetzt");
  }, []);

  const getRandomImpulse = useCallback((areaId: string) => {
    const area = LIFE_AREAS.find((a) => a.id === areaId);
    if (!area) return "";
    return area.coachingImpulse[Math.floor(Math.random() * area.coachingImpulse.length)];
  }, []);

  const [currentImpulse, setCurrentImpulse] = useState("");

  const handleAreaClick = useCallback((id: string) => {
    setSelectedArea((prev) => {
      if (prev === id) return null;
      setCurrentImpulse(getRandomImpulse(id));
      setShowImpulse(true);
      return id;
    });
  }, [getRandomImpulse]);

  // Average score
  const avgScore = (Object.values(scores).reduce((s, v) => s + v, 0) / LIFE_AREAS.length).toFixed(1);

  // Balance score (how evenly distributed)
  const variance = useMemo(() => {
    const vals = Object.values(scores);
    const mean = vals.reduce((s, v) => s + v, 0) / vals.length;
    return Math.sqrt(vals.reduce((s, v) => s + (v - mean) ** 2, 0) / vals.length).toFixed(1);
  }, [scores]);

  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{ background: bg, fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif" }}
    >
      <AppleSidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4 flex-shrink-0"
          style={{
            background: isDark ? "rgba(28,28,30,0.92)" : "rgba(242,242,247,0.92)",
            backdropFilter: "blur(20px)",
            borderBottom: `1px solid ${border}`,
          }}
        >
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/")}
              className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{ background: isDark ? "#2C2C2E" : "#E5E5EA" }}
            >
              <ChevronLeft size={16} style={{ color: text }} />
            </button>
            <div>
              <h1 className="text-xl font-bold" style={{ color: text }}>Wheel of Life</h1>
              <p className="text-xs" style={{ color: textSecondary }}>8 Lebensbereiche bewerten</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setView(view === "wheel" ? "history" : "wheel")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium"
              style={{
                background: view === "history" ? `${accentColor}18` : (isDark ? "#2C2C2E" : "#E5E5EA"),
                color: view === "history" ? accentColor : textSecondary,
              }}
            >
              <History size={13} />
              Verlauf
            </button>
            <button
              onClick={() => setShowSaveModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-white"
              style={{ background: accentColor }}
            >
              <Save size={13} />
              Speichern
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">

            {/* ── WHEEL VIEW ── */}
            {view === "wheel" && (
              <motion.div
                key="wheel"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="p-4 md:p-6"
              >
                <div className="max-w-4xl mx-auto">
                  <div className="flex flex-col lg:flex-row gap-6">

                    {/* Left: Radar + Stats */}
                    <div className="flex-1">
                      {/* Summary stats */}
                      <div className="grid grid-cols-3 gap-3 mb-4">
                        {[
                          { label: "Ø Score", value: avgScore, color: accentColor },
                          { label: "Balance", value: `±${variance}`, color: parseFloat(variance) < 2 ? "#34C759" : parseFloat(variance) < 3 ? "#FF9500" : "#FF3B30" },
                          { label: "Snapshots", value: String(snapshots.length), color: accentColor },
                        ].map((stat) => (
                          <div
                            key={stat.label}
                            className="rounded-2xl p-3 text-center"
                            style={{ background: cardBg, border: `1px solid ${border}` }}
                          >
                            <div className="text-xl font-bold" style={{ color: stat.color }}>{stat.value}</div>
                            <div className="text-xs mt-0.5" style={{ color: textSecondary }}>{stat.label}</div>
                          </div>
                        ))}
                      </div>

                      {/* Radar chart */}
                      <div
                        className="rounded-3xl p-4 flex items-center justify-center"
                        style={{ background: cardBg, border: `1px solid ${border}` }}
                      >
                        <RadarChart
                          scores={scores}
                          previousScores={previousScores}
                          isDark={isDark}
                          accentColor={accentColor}
                          onAreaClick={handleAreaClick}
                          selectedArea={selectedArea}
                        />
                      </div>

                      {/* Legend */}
                      <p className="text-center text-xs mt-2" style={{ color: textSecondary }}>
                        Tippe auf einen Bereich, um ihn zu bearbeiten
                        {previousScores && " · Gestrichelt = letzter Snapshot"}
                      </p>
                    </div>

                    {/* Right: Sliders */}
                    <div className="lg:w-72 space-y-2">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: textSecondary }}>
                          Bewertungen
                        </p>
                        <button
                          onClick={handleReset}
                          className="flex items-center gap-1 text-xs"
                          style={{ color: textSecondary }}
                        >
                          <RotateCcw size={11} />
                          Zurücksetzen
                        </button>
                      </div>

                      {LIFE_AREAS.map((area) => {
                        const areaColor = isDark ? area.darkColor : area.color;
                        const score = scores[area.id] || 5;
                        const isSelected = selectedArea === area.id;

                        return (
                          <motion.div
                            key={area.id}
                            className="rounded-2xl p-3 cursor-pointer"
                            style={{
                              background: isSelected ? `${areaColor}12` : cardBg,
                              border: `1px solid ${isSelected ? areaColor + "44" : border}`,
                              transition: "all 0.2s ease",
                            }}
                            onClick={() => handleAreaClick(area.id)}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <span className="text-lg">{area.emoji}</span>
                                <span className="text-sm font-semibold" style={{ color: isSelected ? areaColor : text }}>
                                  {area.label}
                                </span>
                              </div>
                              <span className="text-base font-bold tabular-nums" style={{ color: areaColor }}>
                                {score}
                              </span>
                            </div>

                            {/* Slider */}
                            <input
                              type="range"
                              min={1}
                              max={10}
                              value={score}
                              onChange={(e) => {
                                e.stopPropagation();
                                handleScoreChange(area.id, Number(e.target.value));
                              }}
                              onClick={(e) => e.stopPropagation()}
                              className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                              style={{
                                background: `linear-gradient(to right, ${areaColor} 0%, ${areaColor} ${(score - 1) / 9 * 100}%, ${isDark ? "#3A3A3C" : "#E5E5EA"} ${(score - 1) / 9 * 100}%, ${isDark ? "#3A3A3C" : "#E5E5EA"} 100%)`,
                                accentColor: areaColor,
                              }}
                            />

                            {/* Tick marks */}
                            <div className="flex justify-between mt-1">
                              <span className="text-xs" style={{ color: "#FF3B30" }}>1</span>
                              <span className="text-xs" style={{ color: textSecondary }}>5</span>
                              <span className="text-xs" style={{ color: "#34C759" }}>10</span>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Coaching impulse */}
                  <AnimatePresence>
                    {showImpulse && selectedAreaData && (
                      <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="mt-4 rounded-2xl p-4"
                        style={{
                          background: cardBg,
                          border: `1px solid ${isDark ? selectedAreaData.darkColor : selectedAreaData.color}33`,
                        }}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 flex-1">
                            <div
                              className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                              style={{ background: `${isDark ? selectedAreaData.darkColor : selectedAreaData.color}18` }}
                            >
                              <Lightbulb size={14} style={{ color: isDark ? selectedAreaData.darkColor : selectedAreaData.color }} />
                            </div>
                            <div>
                              <p className="text-xs font-semibold mb-1" style={{ color: isDark ? selectedAreaData.darkColor : selectedAreaData.color }}>
                                {selectedAreaData.emoji} Coaching-Impuls: {selectedAreaData.label}
                              </p>
                              <p className="text-sm leading-relaxed" style={{ color: text }}>
                                {currentImpulse}
                              </p>
                              <p className="text-xs mt-1" style={{ color: textSecondary }}>
                                {selectedAreaData.description}
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => setShowImpulse(false)}
                            className="flex-shrink-0 opacity-50 hover:opacity-100"
                          >
                            <X size={14} style={{ color: text }} />
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}

            {/* ── HISTORY VIEW ── */}
            {view === "history" && (
              <motion.div
                key="history"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="p-4 md:p-6"
              >
                <div className="max-w-2xl mx-auto">
                  {snapshots.length === 0 ? (
                    <div className="text-center py-16">
                      <div className="text-5xl mb-4">🌀</div>
                      <p className="text-lg font-semibold mb-2" style={{ color: text }}>
                        Noch keine Snapshots
                      </p>
                      <p className="text-sm" style={{ color: textSecondary }}>
                        Bewerte dein Lebensrad und speichere deinen ersten Snapshot.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <p className="text-xs font-semibold uppercase tracking-wide mb-4" style={{ color: textSecondary }}>
                        {snapshots.length} gespeicherte Snapshots
                      </p>
                      {snapshots.map((snap, idx) => {
                        const avg = (Object.values(snap.scores).reduce((s, v) => s + v, 0) / LIFE_AREAS.length).toFixed(1);
                        const date = new Date(snap.date);
                        const dateStr = date.toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" });

                        return (
                          <motion.div
                            key={snap.id}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            className="rounded-2xl p-4"
                            style={{ background: cardBg, border: `1px solid ${border}` }}
                          >
                            <div className="flex items-center justify-between mb-3">
                              <div>
                                <p className="text-sm font-semibold" style={{ color: text }}>{dateStr}</p>
                                {snap.note && (
                                  <p className="text-xs mt-0.5 italic" style={{ color: textSecondary }}>„{snap.note}"</p>
                                )}
                              </div>
                              <div className="flex items-center gap-2">
                                <div
                                  className="text-lg font-bold px-3 py-1 rounded-xl"
                                  style={{ background: `${accentColor}18`, color: accentColor }}
                                >
                                  Ø {avg}
                                </div>
                                {idx === 0 && (
                                  <span
                                    className="text-xs px-2 py-0.5 rounded-full font-medium"
                                    style={{ background: `${accentColor}18`, color: accentColor }}
                                  >
                                    Aktuell
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Mini bar chart */}
                            <div className="grid grid-cols-4 gap-1.5">
                              {LIFE_AREAS.map((area) => {
                                const score = snap.scores[area.id] || 5;
                                const areaColor = isDark ? area.darkColor : area.color;
                                return (
                                  <div key={area.id} className="text-center">
                                    <div className="text-xs mb-1">{area.emoji}</div>
                                    <div
                                      className="rounded-full mx-auto"
                                      style={{
                                        width: "100%",
                                        height: 4,
                                        background: isDark ? "#3A3A3C" : "#E5E5EA",
                                        position: "relative",
                                      }}
                                    >
                                      <div
                                        style={{
                                          position: "absolute",
                                          left: 0, top: 0, bottom: 0,
                                          width: `${(score / 10) * 100}%`,
                                          background: areaColor,
                                          borderRadius: "inherit",
                                        }}
                                      />
                                    </div>
                                    <div className="text-xs mt-0.5 font-medium" style={{ color: areaColor }}>{score}</div>
                                  </div>
                                );
                              })}
                            </div>

                            {idx > 0 && (
                              <button
                                onClick={() => {
                                  setScores(snap.scores);
                                  setView("wheel");
                                  toast("Snapshot geladen");
                                }}
                                className="mt-3 w-full py-2 rounded-xl text-xs font-medium"
                                style={{ background: isDark ? "#2C2C2E" : "#F2F2F7", color: textSecondary }}
                              >
                                Diesen Snapshot laden
                              </button>
                            )}
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Save Modal */}
      <AnimatePresence>
        {showSaveModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
            style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(8px)" }}
            onClick={() => setShowSaveModal(false)}
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              className="w-full max-w-sm rounded-3xl p-6"
              style={{ background: cardBg }}
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-lg font-bold mb-1" style={{ color: text }}>Snapshot speichern</h2>
              <p className="text-sm mb-4" style={{ color: textSecondary }}>
                Füge optional eine Notiz hinzu, um diesen Moment zu beschreiben.
              </p>
              <textarea
                placeholder="z.B. Nach dem Urlaub - fuehle mich ausgeglichener"
                value={saveNote}
                onChange={(e) => setSaveNote(e.target.value)}
                className="w-full rounded-2xl p-3 text-sm resize-none outline-none"
                style={{
                  background: isDark ? "#2C2C2E" : "#F2F2F7",
                  color: text,
                  border: `1px solid ${border}`,
                  minHeight: 80,
                }}
              />
              <div className="flex gap-3 mt-4">
                <button
                  onClick={() => setShowSaveModal(false)}
                  className="flex-1 py-3 rounded-2xl text-sm font-semibold"
                  style={{ background: isDark ? "#2C2C2E" : "#E5E5EA", color: text }}
                >
                  Abbrechen
                </button>
                <button
                  onClick={handleSave}
                  className="flex-1 py-3 rounded-2xl text-sm font-semibold text-white"
                  style={{ background: accentColor }}
                >
                  Speichern
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
