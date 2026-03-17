/**
 * WerteKompassPage – Animierter Werte-Kompass
 * Werte-Paare werden präsentiert, intuitive Entscheidung, am Ende 4 Kernwerte.
 */
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import { Home, ChevronRight, RotateCcw } from "lucide-react";
import AppleSidebar from "@/components/AppleSidebar";

const VALUE_PAIRS = [
  { a: { label: "Freiheit", emoji: "🕊️", desc: "Unabhängig, selbstbestimmt, offen" }, b: { label: "Sicherheit", emoji: "🏠", desc: "Stabil, verlässlich, geschützt" } },
  { a: { label: "Abenteuer", emoji: "🌍", desc: "Neues entdecken, Risiko eingehen" }, b: { label: "Beständigkeit", emoji: "⚓", desc: "Tiefe Wurzeln, Kontinuität" } },
  { a: { label: "Leistung", emoji: "🏆", desc: "Ziele erreichen, wachsen, gewinnen" }, b: { label: "Harmonie", emoji: "☮️", desc: "Frieden, Balance, Einklang" } },
  { a: { label: "Nähe", emoji: "❤️", desc: "Tiefe Verbindungen, Intimität" }, b: { label: "Unabhängigkeit", emoji: "🦅", desc: "Eigenständig, autark, frei" } },
  { a: { label: "Kreativität", emoji: "🎨", desc: "Erschaffen, ausdrücken, gestalten" }, b: { label: "Struktur", emoji: "📐", desc: "Ordnung, Planung, Klarheit" } },
  { a: { label: "Fürsorge", emoji: "🤲", desc: "Für andere da sein, helfen" }, b: { label: "Selbstverwirklichung", emoji: "✨", desc: "Das eigene Potenzial entfalten" } },
  { a: { label: "Ehrlichkeit", emoji: "🪞", desc: "Authentisch, direkt, transparent" }, b: { label: "Diplomatie", emoji: "🤝", desc: "Taktvoll, vermittelnd, einfühlsam" } },
  { a: { label: "Genuss", emoji: "🌸", desc: "Schönheit, Freude, Lebensqualität" }, b: { label: "Disziplin", emoji: "💪", desc: "Konsequenz, Selbstkontrolle" } },
];

const COMPASS_DIRECTIONS = [
  { label: "Nord", color: "#007AFF", angle: 0 },
  { label: "Ost", color: "#34C759", angle: 90 },
  { label: "Süd", color: "#FF9500", angle: 180 },
  { label: "West", color: "#FF3B30", angle: 270 },
];

interface ChosenValue {
  label: string;
  emoji: string;
  count: number;
}

export default function WerteKompassPage() {
  const [, navigate] = useLocation();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { accent } = useThemeColor();
  const accentColor = isDark ? accent.dark : accent.light;

  const bg = isDark ? "#1C1C1E" : "#F5F5F3";
  const cardBg = isDark ? "#2C2C2E" : "#FFFFFF";
  const text = isDark ? "#FFFFFF" : "#1C1C1E";
  const textSecondary = isDark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.45)";
  const border = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)";

  const [phase, setPhase] = useState<"intro" | "pairs" | "result">("intro");
  const [pairIdx, setPairIdx] = useState(0);
  const [chosen, setChosen] = useState<ChosenValue[]>([]);
  const [compassAngle, setCompassAngle] = useState(0);
  const [lastChosen, setLastChosen] = useState<"a" | "b" | null>(null);

  const currentPair = VALUE_PAIRS[pairIdx];
  const progress = (pairIdx / VALUE_PAIRS.length) * 100;

  const handleChoose = (side: "a" | "b") => {
    const val = currentPair[side];
    setLastChosen(side);
    setCompassAngle(prev => prev + (side === "a" ? 45 : -45));

    setChosen(prev => {
      const existing = prev.find(c => c.label === val.label);
      if (existing) return prev.map(c => c.label === val.label ? { ...c, count: c.count + 1 } : c);
      return [...prev, { label: val.label, emoji: val.emoji, count: 1 }];
    });

    setTimeout(() => {
      setLastChosen(null);
      if (pairIdx < VALUE_PAIRS.length - 1) {
        setPairIdx(i => i + 1);
      } else {
        setPhase("result");
      }
    }, 400);
  };

  const topValues = [...chosen].sort((a, b) => b.count - a.count).slice(0, 4);

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: bg }}>
      <AppleSidebar />
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-lg mx-auto px-4 py-8 pb-24">

          {/* Header */}
          <div className="flex items-center gap-3 mb-8">
            <button onClick={() => navigate("/")} className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: cardBg, border: `1px solid ${border}` }}>
              <Home size={16} style={{ color: textSecondary }} />
            </button>
            <div>
              <h1 className="text-lg font-bold" style={{ color: text }}>Werte-Kompass</h1>
              <p className="text-xs" style={{ color: textSecondary }}>8–12 Minuten · Selbsterkenntnis</p>
            </div>
          </div>

          <AnimatePresence mode="wait">

            {/* ── INTRO ── */}
            {phase === "intro" && (
              <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="text-center py-6">
                  {/* Animated compass */}
                  <div className="flex justify-center mb-6">
                    <motion.div
                      className="relative w-32 h-32 rounded-full flex items-center justify-center"
                      style={{ background: `conic-gradient(${COMPASS_DIRECTIONS.map((d, i) => `${d.color} ${i * 25}% ${(i + 1) * 25}%`).join(", ")})`, boxShadow: `0 0 30px ${accentColor}40` }}
                      animate={{ rotate: [0, 360] }}
                      transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                    >
                      <div className="w-20 h-20 rounded-full flex items-center justify-center text-3xl" style={{ background: bg }}>🧭</div>
                    </motion.div>
                  </div>
                  <h2 className="text-2xl font-bold mb-3" style={{ color: text }}>Dein innerer Kompass</h2>
                  <p className="text-sm leading-relaxed" style={{ color: textSecondary }}>
                    Du siehst {VALUE_PAIRS.length} Werte-Paare. Wähle intuitiv – ohne lange nachzudenken. Dein erster Impuls zählt. Am Ende zeigt dein Kompass deine 4 Kernwerte.
                  </p>
                </div>
                <button onClick={() => setPhase("pairs")} className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2" style={{ background: accentColor }}>
                  Kompass kalibrieren <ChevronRight size={18} />
                </button>
              </motion.div>
            )}

            {/* ── PAIRS ── */}
            {phase === "pairs" && (
              <motion.div key={`pair-${pairIdx}`} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }} className="space-y-6">
                {/* Progress */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs" style={{ color: textSecondary }}>
                    <span>Frage {pairIdx + 1} von {VALUE_PAIRS.length}</span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)" }}>
                    <motion.div className="h-full rounded-full" style={{ background: accentColor }} animate={{ width: `${progress}%` }} />
                  </div>
                </div>

                {/* Compass */}
                <div className="flex justify-center">
                  <motion.div
                    className="w-20 h-20 rounded-full flex items-center justify-center text-3xl"
                    style={{ background: `conic-gradient(${COMPASS_DIRECTIONS.map((d, i) => `${d.color} ${i * 25}% ${(i + 1) * 25}%`).join(", ")})`, boxShadow: `0 0 20px ${accentColor}30` }}
                    animate={{ rotate: compassAngle }}
                    transition={{ type: "spring", stiffness: 100 }}
                  >
                    <div className="w-14 h-14 rounded-full flex items-center justify-center" style={{ background: bg }}>🧭</div>
                  </motion.div>
                </div>

                <p className="text-center text-sm font-medium" style={{ color: textSecondary }}>Was ist dir wichtiger?</p>

                {/* Choice cards */}
                <div className="grid grid-cols-2 gap-4">
                  {(["a", "b"] as const).map(side => {
                    const val = currentPair[side];
                    const isChosen = lastChosen === side;
                    return (
                      <motion.button
                        key={side}
                        onClick={() => handleChoose(side)}
                        className="rounded-2xl p-5 text-left space-y-2 transition-all"
                        style={{
                          background: isChosen ? accentColor : cardBg,
                          border: `2px solid ${isChosen ? accentColor : border}`,
                        }}
                        whileTap={{ scale: 0.96 }}
                        animate={isChosen ? { scale: [1, 1.04, 1] } : {}}
                      >
                        <div className="text-3xl">{val.emoji}</div>
                        <div className="text-base font-bold" style={{ color: isChosen ? "white" : text }}>{val.label}</div>
                        <div className="text-xs" style={{ color: isChosen ? "rgba(255,255,255,0.7)" : textSecondary }}>{val.desc}</div>
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* ── RESULT ── */}
            {phase === "result" && (
              <motion.div key="result" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                <div className="text-center py-4">
                  <div className="flex justify-center mb-4">
                    <div
                      className="w-28 h-28 rounded-full flex items-center justify-center text-4xl"
                      style={{ background: `conic-gradient(${topValues.map((v, i) => `${COMPASS_DIRECTIONS[i]?.color || accentColor} ${i * 25}% ${(i + 1) * 25}%`).join(", ")})`, boxShadow: `0 0 30px ${accentColor}50` }}
                    >
                      <div className="w-20 h-20 rounded-full flex items-center justify-center" style={{ background: bg }}>🧭</div>
                    </div>
                  </div>
                  <h2 className="text-2xl font-bold mb-2" style={{ color: text }}>Deine 4 Kernwerte</h2>
                  <p className="text-sm" style={{ color: textSecondary }}>Diese Werte leiten dich – bewusst oder unbewusst.</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {topValues.map((v, i) => (
                    <motion.div
                      key={v.label}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.15 }}
                      className="rounded-2xl p-5 text-center space-y-2"
                      style={{ background: cardBg, border: `2px solid ${COMPASS_DIRECTIONS[i]?.color || accentColor}40` }}
                    >
                      <div className="text-3xl">{v.emoji}</div>
                      <div className="text-sm font-bold" style={{ color: text }}>{v.label}</div>
                      <div className="text-xs px-2 py-0.5 rounded-full inline-block" style={{ background: `${COMPASS_DIRECTIONS[i]?.color || accentColor}20`, color: COMPASS_DIRECTIONS[i]?.color || accentColor }}>
                        {COMPASS_DIRECTIONS[i]?.label}
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="rounded-2xl p-4" style={{ background: `${accentColor}12`, border: `1px solid ${accentColor}30` }}>
                  <p className="text-sm leading-relaxed" style={{ color: text }}>
                    💡 <strong>Tipp:</strong> Wenn du das nächste Mal vor einer schwierigen Entscheidung stehst, frage dich: Welche Option ehrt meine Kernwerte am meisten?
                  </p>
                </div>

                <div className="flex gap-3">
                  <button onClick={() => { setPhase("intro"); setPairIdx(0); setChosen([]); setCompassAngle(0); }} className="flex-1 py-3 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2" style={{ background: cardBg, border: `1px solid ${border}`, color: text }}>
                    <RotateCcw size={15} /> Neu starten
                  </button>
                  <button onClick={() => navigate("/")} className="flex-1 py-3 rounded-2xl text-sm font-semibold text-white flex items-center justify-center gap-2" style={{ background: accentColor }}>
                    <Home size={15} /> Fertig
                  </button>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
