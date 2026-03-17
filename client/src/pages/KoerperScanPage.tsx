/**
 * KoerperScanPage – Geführter Körper-Scan
 * Ein leuchtender Punkt wandert durch den Körper, der Nutzer nimmt wahr.
 */
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import { Home, ChevronRight, Check, RotateCcw } from "lucide-react";
import AppleSidebar from "@/components/AppleSidebar";

const BODY_ZONES = [
  { id: "kopf", label: "Kopf & Stirn", description: "Nimm wahr: Gibt es Spannung, Druck oder Weite?", y: 8, emoji: "🧠" },
  { id: "kiefer", label: "Kiefer & Nacken", description: "Ist der Kiefer entspannt? Wo hältst du Spannung?", y: 17, emoji: "😮" },
  { id: "schultern", label: "Schultern", description: "Hochgezogen oder locker? Lass sie fallen.", y: 26, emoji: "🤷" },
  { id: "brust", label: "Brust & Herz", description: "Wie atmet deine Brust? Eng oder weit?", y: 36, emoji: "❤️" },
  { id: "bauch", label: "Bauch & Mitte", description: "Ist der Bauch angespannt oder weich?", y: 48, emoji: "🌀" },
  { id: "hueften", label: "Hüften & Becken", description: "Wo sitzt du? Spürst du den Kontakt zur Unterlage?", y: 58, emoji: "🪑" },
  { id: "beine", label: "Oberschenkel & Knie", description: "Schwer oder leicht? Warm oder kühl?", y: 70, emoji: "🦵" },
  { id: "fuesse", label: "Unterschenkel & Füße", description: "Spürst du den Boden? Wie fühlen sich deine Zehen an?", y: 82, emoji: "🦶" },
];

const SENSATIONS = ["Entspannt", "Angespannt", "Warm", "Kühl", "Kribbeln", "Taubheit", "Schmerz", "Leicht", "Schwer", "Neutral"];

interface ZoneNote {
  zone: string;
  sensation: string;
  note: string;
}

export default function KoerperScanPage() {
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

  const [phase, setPhase] = useState<"intro" | "scan" | "summary">("intro");
  const [currentZoneIdx, setCurrentZoneIdx] = useState(0);
  const [selectedSensation, setSelectedSensation] = useState("");
  const [note, setNote] = useState("");
  const [notes, setNotes] = useState<ZoneNote[]>([]);
  const [autoAdvance, setAutoAdvance] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentZone = BODY_ZONES[currentZoneIdx];

  useEffect(() => {
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, []);

  const handleNext = () => {
    const entry: ZoneNote = {
      zone: currentZone.label,
      sensation: selectedSensation || "Neutral",
      note: note.trim(),
    };
    const newNotes = [...notes, entry];
    setNotes(newNotes);
    setSelectedSensation("");
    setNote("");
    if (currentZoneIdx < BODY_ZONES.length - 1) {
      setCurrentZoneIdx(i => i + 1);
    } else {
      setPhase("summary");
    }
  };

  const progress = ((currentZoneIdx) / BODY_ZONES.length) * 100;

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
              <h1 className="text-lg font-bold" style={{ color: text }}>Körper-Scan</h1>
              <p className="text-xs" style={{ color: textSecondary }}>5–10 Minuten · Achtsamkeit</p>
            </div>
          </div>

          <AnimatePresence mode="wait">

            {/* ── INTRO ── */}
            {phase === "intro" && (
              <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">
                <div className="text-center py-6">
                  {/* Body silhouette animation */}
                  <div className="relative mx-auto mb-6" style={{ width: 120, height: 200 }}>
                    <svg viewBox="0 0 120 200" className="w-full h-full">
                      {/* Simple body outline */}
                      <ellipse cx="60" cy="20" rx="18" ry="18" fill="none" stroke={isDark ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.15)"} strokeWidth="2" />
                      <rect x="38" y="40" width="44" height="60" rx="8" fill="none" stroke={isDark ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.15)"} strokeWidth="2" />
                      <rect x="18" y="42" width="18" height="50" rx="8" fill="none" stroke={isDark ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.15)"} strokeWidth="2" />
                      <rect x="84" y="42" width="18" height="50" rx="8" fill="none" stroke={isDark ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.15)"} strokeWidth="2" />
                      <rect x="42" y="102" width="16" height="60" rx="8" fill="none" stroke={isDark ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.15)"} strokeWidth="2" />
                      <rect x="62" y="102" width="16" height="60" rx="8" fill="none" stroke={isDark ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.15)"} strokeWidth="2" />
                      {/* Scanning dot */}
                      <motion.circle
                        cx="60" cy="20"
                        r="6"
                        fill={accentColor}
                        animate={{ cy: [20, 35, 55, 72, 96, 115, 135, 162], opacity: [1, 0.8, 1, 0.8, 1, 0.8, 1, 0.8] }}
                        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                        style={{ filter: `drop-shadow(0 0 8px ${accentColor})` }}
                      />
                    </svg>
                  </div>
                  <h2 className="text-2xl font-bold mb-3" style={{ color: text }}>Reise durch deinen Körper</h2>
                  <p className="text-sm leading-relaxed" style={{ color: textSecondary }}>
                    Wir wandern gemeinsam von Kopf bis Fuß. Bei jeder Station hältst du kurz inne und nimmst wahr, was ist – ohne zu bewerten.
                  </p>
                </div>
                <div className="rounded-2xl p-4 space-y-2" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  {BODY_ZONES.map((z, i) => (
                    <div key={z.id} className="flex items-center gap-3 py-1">
                      <span className="text-lg">{z.emoji}</span>
                      <span className="text-sm" style={{ color: i === 0 ? text : textSecondary }}>{z.label}</span>
                    </div>
                  ))}
                </div>
                <button onClick={() => setPhase("scan")} className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2" style={{ background: accentColor }}>
                  Scan starten <ChevronRight size={18} />
                </button>
              </motion.div>
            )}

            {/* ── SCAN ── */}
            {phase === "scan" && (
              <motion.div key={`scan-${currentZoneIdx}`} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-6">
                {/* Progress */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs" style={{ color: textSecondary }}>
                    <span>Zone {currentZoneIdx + 1} von {BODY_ZONES.length}</span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)" }}>
                    <motion.div className="h-full rounded-full" style={{ background: accentColor }} animate={{ width: `${progress}%` }} transition={{ duration: 0.4 }} />
                  </div>
                </div>

                {/* Body visualization */}
                <div className="flex justify-center">
                  <div className="relative" style={{ width: 100, height: 180 }}>
                    <svg viewBox="0 0 120 200" className="w-full h-full">
                      <ellipse cx="60" cy="20" rx="18" ry="18" fill="none" stroke={isDark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.1)"} strokeWidth="1.5" />
                      <rect x="38" y="40" width="44" height="60" rx="8" fill="none" stroke={isDark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.1)"} strokeWidth="1.5" />
                      <rect x="18" y="42" width="18" height="50" rx="8" fill="none" stroke={isDark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.1)"} strokeWidth="1.5" />
                      <rect x="84" y="42" width="18" height="50" rx="8" fill="none" stroke={isDark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.1)"} strokeWidth="1.5" />
                      <rect x="42" y="102" width="16" height="60" rx="8" fill="none" stroke={isDark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.1)"} strokeWidth="1.5" />
                      <rect x="62" y="102" width="16" height="60" rx="8" fill="none" stroke={isDark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.1)"} strokeWidth="1.5" />
                      {/* Active zone highlight */}
                      <motion.circle
                        cx="60"
                        cy={currentZone.y * 2}
                        r="10"
                        fill={`${accentColor}30`}
                        stroke={accentColor}
                        strokeWidth="2"
                        animate={{ r: [8, 12, 8], opacity: [0.8, 1, 0.8] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        style={{ filter: `drop-shadow(0 0 6px ${accentColor})` }}
                      />
                    </svg>
                  </div>
                </div>

                {/* Zone card */}
                <div className="rounded-2xl p-5 space-y-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{currentZone.emoji}</span>
                    <div>
                      <h2 className="text-xl font-bold" style={{ color: text }}>{currentZone.label}</h2>
                      <p className="text-sm" style={{ color: textSecondary }}>{currentZone.description}</p>
                    </div>
                  </div>

                  {/* Sensation picker */}
                  <div>
                    <p className="text-xs font-semibold mb-2" style={{ color: textSecondary }}>Was nimmst du wahr?</p>
                    <div className="flex flex-wrap gap-2">
                      {SENSATIONS.map(s => (
                        <button
                          key={s}
                          onClick={() => setSelectedSensation(s === selectedSensation ? "" : s)}
                          className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
                          style={{
                            background: selectedSensation === s ? accentColor : (isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)"),
                            color: selectedSensation === s ? "white" : text,
                            border: `1px solid ${selectedSensation === s ? accentColor : border}`,
                          }}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Optional note */}
                  <textarea
                    placeholder="Optionale Notiz (was fällt dir auf?)..."
                    value={note}
                    onChange={e => setNote(e.target.value)}
                    rows={2}
                    className="w-full resize-none outline-none bg-transparent text-sm"
                    style={{ color: text, borderTop: `1px solid ${border}`, paddingTop: "0.75rem" }}
                  />
                </div>

                <button onClick={handleNext} className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2" style={{ background: accentColor }}>
                  {currentZoneIdx < BODY_ZONES.length - 1 ? (
                    <><ChevronRight size={18} /> Weiter</>
                  ) : (
                    <><Check size={18} /> Abschließen</>
                  )}
                </button>
              </motion.div>
            )}

            {/* ── SUMMARY ── */}
            {phase === "summary" && (
              <motion.div key="summary" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                <div className="text-center py-4">
                  <motion.div className="text-5xl mb-3" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 0.6 }}>🌿</motion.div>
                  <h2 className="text-2xl font-bold mb-2" style={{ color: text }}>Deine Körperkarte</h2>
                  <p className="text-sm" style={{ color: textSecondary }}>Du hast deinen Körper von Kopf bis Fuß bewusst wahrgenommen.</p>
                </div>

                <div className="space-y-3">
                  {notes.map((n, i) => (
                    <div key={i} className="rounded-2xl p-4 flex items-start gap-3" style={{ background: cardBg, border: `1px solid ${border}` }}>
                      <span className="text-xl">{BODY_ZONES[i]?.emoji}</span>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-semibold" style={{ color: text }}>{n.zone}</span>
                          <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: `${accentColor}20`, color: accentColor }}>{n.sensation}</span>
                        </div>
                        {n.note && <p className="text-xs" style={{ color: textSecondary }}>{n.note}</p>}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex gap-3">
                  <button onClick={() => { setPhase("intro"); setCurrentZoneIdx(0); setNotes([]); }} className="flex-1 py-3 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2" style={{ background: cardBg, border: `1px solid ${border}`, color: text }}>
                    <RotateCcw size={15} /> Wiederholen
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
