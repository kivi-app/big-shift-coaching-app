/* ============================================================
   DESIGN: "Frosted Light / Midnight Pro" – Emotional Reset
   Mehrstufiger interaktiver Prozess: Emotion → Körper → Atemübung → Reflexion
   Rosa/Lila-Akzente, sanfte Animationen
   ============================================================ */

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef, useCallback } from "react";
import {
  ChevronLeft, ChevronRight, Heart, Wind, Brain,
  Sparkles, CheckCircle2, RotateCcw, Pause, Play,
} from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import AppleSidebar from "@/components/AppleSidebar";
import { useLocation } from "wouter";

// ── Typen ──────────────────────────────────────────────────────

type Phase = "intro" | "emotion" | "body" | "breath" | "reframe" | "action" | "done";

interface Emotion {
  id: string;
  label: string;
  emoji: string;
  color: string;
  bodyArea: string;
  description: string;
}

const EMOTIONS: Emotion[] = [
  { id: "anger", label: "Wut", emoji: "😤", color: "#FF3B30", bodyArea: "Brust, Kiefer, Hände", description: "Energie, die nach außen drängt" },
  { id: "anxiety", label: "Angst", emoji: "😰", color: "#FF9500", bodyArea: "Magen, Brust, Kehle", description: "Alarm, der schützen will" },
  { id: "sadness", label: "Trauer", emoji: "😢", color: "#5856D6", bodyArea: "Brust, Kehle, Augen", description: "Liebe, die einen Verlust betrauert" },
  { id: "shame", label: "Scham", emoji: "😳", color: "#FF2D55", bodyArea: "Gesicht, Brust, Bauch", description: "Wunsch nach Zugehörigkeit" },
  { id: "overwhelm", label: "Überwältigung", emoji: "🌊", color: "#007AFF", bodyArea: "Kopf, Schultern, Brust", description: "Zu viel auf einmal" },
  { id: "frustration", label: "Frustration", emoji: "😤", color: "#FF6B00", bodyArea: "Stirn, Schultern, Hände", description: "Blockierte Energie" },
  { id: "loneliness", label: "Einsamkeit", emoji: "💙", color: "#5AC8FA", bodyArea: "Brust, Bauch", description: "Sehnsucht nach Verbindung" },
  { id: "guilt", label: "Schuld", emoji: "😔", color: "#AF52DE", bodyArea: "Bauch, Brust", description: "Wunsch, es besser zu machen" },
];

// ── Atemübungs-Konfiguration ───────────────────────────────────

interface BreathPhase {
  label: string;
  duration: number;
  color: string;
}

const BREATH_SEQUENCE: BreathPhase[] = [
  { label: "Einatmen", duration: 4, color: "#34C759" },
  { label: "Halten", duration: 4, color: "#FF9500" },
  { label: "Ausatmen", duration: 6, color: "#5AC8FA" },
  { label: "Pause", duration: 2, color: "#AF52DE" },
];

const TOTAL_BREATH_CYCLES = 3;

// ── Reframe-Texte nach Emotion ─────────────────────────────────

const REFRAMES: Record<string, { insight: string; affirmation: string }> = {
  anger: {
    insight: "Wut zeigt dir, dass eine Grenze überschritten wurde oder etwas Wichtiges auf dem Spiel steht. Sie ist eine kraftvolle Energie – die Frage ist, wie du sie lenkst.",
    affirmation: "Ich erkenne meine Grenzen und kommuniziere sie klar und respektvoll.",
  },
  anxiety: {
    insight: "Angst ist dein innerer Beschützer, der auf mögliche Gefahren hinweist. Oft übertreibt er – aber er meint es gut mit dir.",
    affirmation: "Ich bin sicher in diesem Moment. Ich vertraue meiner Fähigkeit, mit dem umzugehen, was kommt.",
  },
  sadness: {
    insight: "Trauer ist der Ausdruck tiefer Liebe und Verbundenheit. Nur was uns wirklich wichtig ist, kann uns wirklich berühren.",
    affirmation: "Ich erlaube mir zu trauern. Meine Gefühle sind berechtigt und ich bin nicht allein.",
  },
  shame: {
    insight: "Scham flüstert dir, du seist nicht gut genug. Aber Scham und Schuld sind verschieden: Schuld sagt 'Ich habe etwas Schlechtes getan', Scham sagt 'Ich bin schlecht'. Ersteres ist heilbar.",
    affirmation: "Ich bin mehr als meine Fehler. Ich bin würdig, geliebt und verbunden zu sein.",
  },
  overwhelm: {
    insight: "Überwältigung entsteht, wenn zu viel auf einmal passiert. Dein System braucht Pausen und Priorisierung – das ist keine Schwäche, sondern Weisheit.",
    affirmation: "Ich muss nicht alles auf einmal lösen. Ein Schritt nach dem anderen ist genug.",
  },
  frustration: {
    insight: "Frustration zeigt dir, dass du etwas wirklich willst und Hindernisse im Weg sind. Diese Energie kann, richtig gelenkt, zu Kreativität und Lösungen führen.",
    affirmation: "Ich akzeptiere, was ich nicht ändern kann, und handle dort, wo ich Einfluss habe.",
  },
  loneliness: {
    insight: "Einsamkeit ist der Hunger nach echter Verbindung. Sie erinnert dich daran, wie wichtig Beziehungen für dich sind.",
    affirmation: "Ich öffne mich für Verbindung. Ich bin liebenswert und es gibt Menschen, die mich sehen wollen.",
  },
  guilt: {
    insight: "Schuldgefühle können ein Zeichen sein, dass du deine Werte verletzt hast – oder dass du zu hohe Erwartungen an dich stellst. Beides verdient Aufmerksamkeit.",
    affirmation: "Ich kann Fehler machen und trotzdem ein guter Mensch sein. Ich lerne und wachse.",
  },
};

// ── Hilfsfunktionen ────────────────────────────────────────────

function useWindowWidth() {
  const [w, setW] = useState(typeof window !== "undefined" ? window.innerWidth : 1200);
  useEffect(() => {
    const handler = () => setW(window.innerWidth);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);
  return w;
}

// ── Atemübungs-Komponente ──────────────────────────────────────

function BreathExercise({ onComplete, isDark }: { onComplete: () => void; isDark: boolean }) {
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(BREATH_SEQUENCE[0].duration);
  const [cycle, setCycle] = useState(1);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const textPrimary = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "rgba(235,235,245,0.5)" : "#8E8E93";

  const currentPhase = BREATH_SEQUENCE[phaseIdx];
  const totalDuration = BREATH_SEQUENCE.reduce((a, b) => a + b.duration, 0);
  const elapsedInCycle = BREATH_SEQUENCE.slice(0, phaseIdx).reduce((a, b) => a + b.duration, 0) + (currentPhase.duration - timeLeft);
  const cycleProgress = elapsedInCycle / totalDuration;
  const circleSize = 200;
  const radius = 80;
  const circumference = 2 * Math.PI * radius;

  const advance = useCallback(() => {
    setTimeLeft(prev => {
      if (prev <= 1) {
        const nextPhaseIdx = (phaseIdx + 1) % BREATH_SEQUENCE.length;
        if (nextPhaseIdx === 0) {
          const nextCycle = cycle + 1;
          if (nextCycle > TOTAL_BREATH_CYCLES) {
            setIsRunning(false);
            setIsFinished(true);
            return 0;
          }
          setCycle(nextCycle);
        }
        setPhaseIdx(nextPhaseIdx);
        return BREATH_SEQUENCE[nextPhaseIdx].duration;
      }
      return prev - 1;
    });
  }, [phaseIdx, cycle]);

  useEffect(() => {
    if (isRunning && !isFinished) {
      intervalRef.current = setInterval(advance, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isRunning, isFinished, advance]);

  const scaleValue = currentPhase.label === "Einatmen" ? 1.15 : currentPhase.label === "Ausatmen" ? 0.85 : 1;

  return (
    <div style={{ textAlign: "center" }}>
      {/* Kreis-Animation */}
      <div style={{ position: "relative", width: circleSize, height: circleSize, margin: "0 auto 24px" }}>
        <svg width={circleSize} height={circleSize} style={{ position: "absolute", inset: 0, transform: "rotate(-90deg)" }}>
          <circle cx={circleSize / 2} cy={circleSize / 2} r={radius} fill="none" stroke={isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)"} strokeWidth={8} />
          <motion.circle
            cx={circleSize / 2} cy={circleSize / 2} r={radius}
            fill="none" stroke={currentPhase.color} strokeWidth={8}
            strokeLinecap="round"
            strokeDasharray={circumference}
            animate={{ strokeDashoffset: circumference * (1 - cycleProgress) }}
            transition={{ duration: 0.5, ease: "linear" }}
          />
        </svg>
        <motion.div
          animate={{ scale: isRunning ? scaleValue : 1 }}
          transition={{ duration: currentPhase.duration * 0.9, ease: "easeInOut" }}
          style={{
            position: "absolute", inset: 0, display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center",
          }}
        >
          <motion.div
            animate={{ backgroundColor: currentPhase.color + "30" }}
            transition={{ duration: 0.5 }}
            style={{
              width: 120, height: 120, borderRadius: "50%",
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            }}
          >
            <Wind size={28} color={currentPhase.color} />
            {isRunning && !isFinished && (
              <div style={{ fontSize: 22, fontWeight: 700, color: currentPhase.color, marginTop: 4 }}>
                {timeLeft}
              </div>
            )}
          </motion.div>
        </motion.div>
      </div>

      {/* Phase-Label */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentPhase.label + cycle}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          style={{ fontSize: 22, fontWeight: 700, color: isFinished ? "#34C759" : currentPhase.color, marginBottom: 6 }}
        >
          {isFinished ? "Fertig! 🎉" : isRunning ? currentPhase.label : "Bereit?"}
        </motion.div>
      </AnimatePresence>

      <div style={{ fontSize: 14, color: textSecondary, marginBottom: 28 }}>
        {isFinished
          ? "Du hast 3 vollständige Atemzyklen abgeschlossen."
          : isRunning
            ? `Zyklus ${cycle} von ${TOTAL_BREATH_CYCLES}`
            : "4-4-6-2 Atemtechnik · 3 Zyklen"
        }
      </div>

      {/* Buttons */}
      {!isFinished ? (
        <button
          onClick={() => setIsRunning(r => !r)}
          style={{
            padding: "14px 32px", borderRadius: 14,
            background: isRunning ? (isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.07)") : `linear-gradient(135deg, #FF2D55, #AF52DE)`,
            border: "none", color: isRunning ? (isDark ? "white" : "black") : "white",
            fontSize: 16, fontWeight: 600, cursor: "pointer",
            display: "inline-flex", alignItems: "center", gap: 8,
            boxShadow: isRunning ? "none" : "0 4px 20px rgba(255,45,85,0.35)",
            fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
          }}
        >
          {isRunning ? <><Pause size={18} /> Pause</> : <><Play size={18} /> {cycle > 1 ? "Weiter" : "Starten"}</>}
        </button>
      ) : (
        <button
          onClick={onComplete}
          style={{
            padding: "14px 32px", borderRadius: 14,
            background: "linear-gradient(135deg, #34C759, #30D158)",
            border: "none", color: "white", fontSize: 16, fontWeight: 600, cursor: "pointer",
            display: "inline-flex", alignItems: "center", gap: 8,
            boxShadow: "0 4px 20px rgba(52,199,89,0.35)",
            fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
          }}
        >
          Weiter <ChevronRight size={18} />
        </button>
      )}
    </div>
  );
}

// ── Haupt-Komponente ───────────────────────────────────────────

export default function EmotionalResetPage() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { accent } = useThemeColor();
  const accentColor = isDark ? accent.dark : accent.light;
  const [, navigate] = useLocation();
  const windowWidth = useWindowWidth();
  const isMobile = windowWidth < 768;
  const [activeNav, setActiveNav] = useState("emotional-reset");

  const [phase, setPhase] = useState<Phase>("intro");
  const [selectedEmotion, setSelectedEmotion] = useState<Emotion | null>(null);
  const [bodyNote, setBodyNote] = useState("");
  const [reframeNote, setReframeNote] = useState("");
  const [actionStep, setActionStep] = useState("");

  const bgGradient = isDark
    ? "linear-gradient(160deg, #1C1C1E 0%, #2A1020 50%, #1C1C1E 100%)"
    : "linear-gradient(160deg, #FFF5F8 0%, #FFF0F5 50%, #FFFBFF 100%)";

  const cardBg = isDark ? "#1C1C1E" : "#FFFFFF";
  const textPrimary = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "rgba(235,235,245,0.5)" : "#8E8E93";
  const borderColor = isDark ? "rgba(84,84,88,0.65)" : "rgba(0,0,0,0.08)";

  const reframe = selectedEmotion ? REFRAMES[selectedEmotion.id] : null;

  const PHASES: { id: Phase; label: string; icon: React.ReactNode }[] = [
    { id: "emotion", label: "Emotion", icon: <Heart size={14} /> },
    { id: "body", label: "Körper", icon: <Sparkles size={14} /> },
    { id: "breath", label: "Atem", icon: <Wind size={14} /> },
    { id: "reframe", label: "Verstehen", icon: <Brain size={14} /> },
    { id: "action", label: "Aktion", icon: <CheckCircle2 size={14} /> },
  ];

  const phaseOrder: Phase[] = ["intro", "emotion", "body", "breath", "reframe", "action", "done"];
  const currentPhaseIdx = phaseOrder.indexOf(phase);
  const progress = phase === "done" ? 1 : Math.max(0, (currentPhaseIdx - 1) / (PHASES.length));

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: bgGradient, transition: "background 0.3s ease" }}>
      <AppleSidebar activeId={activeNav} onSelect={setActiveNav} />

      <main style={{ flex: 1, overflowY: "auto", padding: isMobile ? "72px 16px 40px" : "32px 40px", minWidth: 0 }}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}
        >
          <button
            onClick={() => navigate("/")}
            style={{
              background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
              border: "none", borderRadius: 10, padding: "8px 10px",
              cursor: "pointer", color: textPrimary, display: "flex", alignItems: "center",
            }}
          >
            <ChevronLeft size={18} />
          </button>
          <div className="app-icon-box" style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div className="app-icon-box" style={{
              width: 36, height: 36, borderRadius: 10,
              background: "linear-gradient(135deg, #FF2D55, #AF52DE)",
              display: "flex", alignItems: "center", justifyContent: "center", color: "white",
            }}>
              <Heart size={18} />
            </div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 700, color: textPrimary, letterSpacing: "-0.02em" }}>Emotional Reset</div>
              <div style={{ fontSize: 12, color: textSecondary }}>Umgang mit schwierigen Gefühlen</div>
            </div>
          </div>
        </motion.div>

        {/* Progress */}
        {phase !== "intro" && phase !== "done" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginBottom: 24 }}>
            <div style={{ height: 4, borderRadius: 2, background: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)", marginBottom: 12 }}>
              <motion.div
                animate={{ width: `${progress * 100}%` }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                style={{ height: "100%", borderRadius: 2, background: "linear-gradient(90deg, #FF2D55, #AF52DE)" }}
              />
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {PHASES.map((p, i) => {
                const pIdx = phaseOrder.indexOf(p.id);
                const isDone = currentPhaseIdx > pIdx;
                const isCurrent = phase === p.id;
                return (
                  <div key={p.id} style={{
                    display: "flex", alignItems: "center", gap: 4,
                    padding: "3px 8px", borderRadius: 980,
                    background: isDone ? "rgba(52,199,89,0.15)" : isCurrent ? "rgba(255,45,85,0.15)" : (isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)"),
                    border: `0.5px solid ${isDone ? "rgba(52,199,89,0.3)" : isCurrent ? "rgba(255,45,85,0.3)" : borderColor}`,
                    transition: "all 0.3s ease",
                  }}>
                    <span style={{ color: isDone ? "#34C759" : isCurrent ? "#FF2D55" : textSecondary, display: "flex" }}>
                      {isDone ? <CheckCircle2 size={11} /> : p.icon}
                    </span>
                    {!isMobile && (
                      <span style={{ fontSize: 11, fontWeight: 500, color: isDone ? "#34C759" : isCurrent ? "#FF2D55" : textSecondary }}>
                        {p.label}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Content */}
        <AnimatePresence mode="wait">
          {/* INTRO */}
          {phase === "intro" && (
            <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <div style={{
                borderRadius: 24, overflow: "hidden", marginBottom: 24,
                background: "linear-gradient(135deg, #FF2D55 0%, #AF52DE 100%)",
                padding: isMobile ? "32px 24px" : "48px 48px", position: "relative",
              }}>
                <div style={{ position: "absolute", inset: 0, opacity: 0.1, backgroundImage: "radial-gradient(circle at 20% 50%, white 0%, transparent 50%)" }} />
                <div style={{ position: "relative" }}>
                  <div style={{
                    width: 64, height: 64, borderRadius: 18,
                    background: "rgba(255,255,255,0.2)", backdropFilter: "blur(10px)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    marginBottom: 20, color: "white",
                  }}>
                    <Heart size={32} />
                  </div>
                  <div style={{ fontSize: isMobile ? 28 : 36, fontWeight: 800, color: "white", letterSpacing: "-0.03em", marginBottom: 12, lineHeight: 1.1 }}>
                    Emotional Reset
                  </div>
                  <div style={{ fontSize: 16, color: "rgba(255,255,255,0.85)", lineHeight: 1.6, maxWidth: 480 }}>
                    Ein geführter 5-Schritte-Prozess, der dir hilft, schwierige Emotionen zu verstehen, zu regulieren und in konstruktive Energie umzuwandeln.
                  </div>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(5, 1fr)", gap: 10, marginBottom: 24 }}>
                {PHASES.map((p, i) => (
                  <div key={p.id} style={{
                    background: cardBg, borderRadius: 14, padding: "14px 16px",
                    boxShadow: isDark ? "0 1px 6px rgba(0,0,0,0.35), 0 0 0 0.5px rgba(84,84,88,0.65)" : "0 1px 4px rgba(0,0,0,0.05), 0 0 0 0.5px rgba(0,0,0,0.04)",
                    transition: "background 0.3s ease",
                  }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: textSecondary, marginBottom: 4 }}>Schritt {i + 1}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                      <span style={{ color: "#FF2D55" }}>{p.icon}</span>
                      <span style={{ fontSize: 13, fontWeight: 600, color: textPrimary }}>{p.label}</span>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setPhase("emotion")}
                style={{
                  width: "100%", padding: "16px 24px", borderRadius: 14,
                  background: "linear-gradient(135deg, #FF2D55, #AF52DE)",
                  border: "none", color: "white", fontSize: 17, fontWeight: 600,
                  cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  boxShadow: "0 4px 20px rgba(255,45,85,0.4)",
                  fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                }}
              >
                Emotional Reset starten <ChevronRight size={18} />
              </button>
            </motion.div>
          )}

          {/* SCHRITT 1: EMOTION WÄHLEN */}
          {phase === "emotion" && (
            <motion.div key="emotion" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
              <div style={{ background: cardBg, borderRadius: 24, padding: isMobile ? "24px 20px" : "36px 40px", marginBottom: 16, boxShadow: isDark ? "0 4px 24px rgba(0,0,0,0.5), 0 0 0 0.5px rgba(84,84,88,0.65)" : "0 4px 24px rgba(0,0,0,0.06), 0 0 0 0.5px rgba(0,0,0,0.04)", transition: "background 0.3s ease" }}>
                <div style={{ fontSize: isMobile ? 22 : 26, fontWeight: 700, color: textPrimary, letterSpacing: "-0.02em", marginBottom: 8 }}>
                  Was fühlst du gerade?
                </div>
                <div style={{ fontSize: 15, color: textSecondary, marginBottom: 24, lineHeight: 1.5 }}>
                  Wähle das Gefühl, das dich am meisten beschäftigt. Es ist okay, wenn mehrere zutreffen – wähle das stärkste.
                </div>
                <div style={{ display: "grid", gridTemplateColumns: isMobile ? "repeat(2, 1fr)" : "repeat(4, 1fr)", gap: 10 }}>
                  {EMOTIONS.map(emotion => (
                    <motion.button
                      key={emotion.id}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setSelectedEmotion(emotion)}
                      style={{
                        padding: "16px 12px", borderRadius: 16, border: "none", cursor: "pointer",
                        background: selectedEmotion?.id === emotion.id
                          ? `${emotion.color}20`
                          : isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)",
                        boxShadow: selectedEmotion?.id === emotion.id
                          ? `0 0 0 2px ${emotion.color}, 0 4px 16px ${emotion.color}30`
                          : `0 0 0 0.5px ${borderColor}`,
                        transition: "all 0.2s ease",
                        textAlign: "center",
                        fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                      }}
                    >
                      <div style={{ fontSize: 28, marginBottom: 6 }}>{emotion.emoji}</div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: selectedEmotion?.id === emotion.id ? emotion.color : textPrimary }}>
                        {emotion.label}
                      </div>
                      <div style={{ fontSize: 11, color: textSecondary, marginTop: 3, lineHeight: 1.3 }}>
                        {emotion.description}
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>
              <div style={{ display: "flex", gap: 12 }}>
                <button onClick={() => setPhase("intro")} style={{ flex: 1, padding: "14px", borderRadius: 12, background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)", border: `0.5px solid ${borderColor}`, color: textPrimary, fontSize: 15, fontWeight: 500, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif" }}>
                  <ChevronLeft size={16} /> Zurück
                </button>
                <button onClick={() => setPhase("body")} disabled={!selectedEmotion} style={{ flex: 2, padding: "14px", borderRadius: 12, background: selectedEmotion ? "linear-gradient(135deg, #FF2D55, #AF52DE)" : (isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)"), border: "none", color: selectedEmotion ? "white" : textSecondary, fontSize: 15, fontWeight: 600, cursor: selectedEmotion ? "pointer" : "not-allowed", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, boxShadow: selectedEmotion ? "0 4px 16px rgba(255,45,85,0.35)" : "none", transition: "all 0.25s ease", fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif" }}>
                  Weiter <ChevronRight size={16} />
                </button>
              </div>
            </motion.div>
          )}

          {/* SCHRITT 2: KÖRPER */}
          {phase === "body" && selectedEmotion && (
            <motion.div key="body" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
              <div style={{ background: cardBg, borderRadius: 24, padding: isMobile ? "24px 20px" : "36px 40px", marginBottom: 16, boxShadow: isDark ? "0 4px 24px rgba(0,0,0,0.5), 0 0 0 0.5px rgba(84,84,88,0.65)" : "0 4px 24px rgba(0,0,0,0.06), 0 0 0 0.5px rgba(0,0,0,0.04)", transition: "background 0.3s ease" }}>
                <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 14px", borderRadius: 980, background: `${selectedEmotion.color}20`, border: `0.5px solid ${selectedEmotion.color}40`, marginBottom: 20 }}>
                  <span style={{ fontSize: 18 }}>{selectedEmotion.emoji}</span>
                  <span style={{ fontSize: 14, fontWeight: 600, color: selectedEmotion.color }}>{selectedEmotion.label}</span>
                </div>
                <div style={{ fontSize: isMobile ? 22 : 26, fontWeight: 700, color: textPrimary, letterSpacing: "-0.02em", marginBottom: 8 }}>
                  Wo spürst du es im Körper?
                </div>
                <div style={{ padding: "14px 18px", borderRadius: 12, background: isDark ? `${selectedEmotion.color}15` : `${selectedEmotion.color}10`, border: `0.5px solid ${selectedEmotion.color}30`, borderLeft: `3px solid ${selectedEmotion.color}`, marginBottom: 20 }}>
                  <div style={{ fontSize: 13, color: textSecondary, marginBottom: 4 }}>Typische Körperstellen bei {selectedEmotion.label}:</div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: selectedEmotion.color }}>{selectedEmotion.bodyArea}</div>
                </div>
                <div style={{ fontSize: 15, color: textSecondary, marginBottom: 16, lineHeight: 1.5 }}>
                  Schließe kurz die Augen. Wo genau spürst du {selectedEmotion.label} in deinem Körper? Wie fühlt es sich an – eng, schwer, heiß, kribbelig?
                </div>
                <textarea
                  value={bodyNote}
                  onChange={e => setBodyNote(e.target.value)}
                  placeholder="z.B. Ich spüre ein Ziehen in der Brust und meine Schultern sind angespannt…"
                  rows={4}
                  style={{ width: "100%", borderRadius: 12, padding: "14px 16px", background: isDark ? "rgba(255,255,255,0.05)" : "#F9F9F9", border: `1px solid ${borderColor}`, color: textPrimary, fontSize: 15, lineHeight: 1.65, resize: "vertical", outline: "none", fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif", boxSizing: "border-box" }}
                  onFocus={e => { e.target.style.borderColor = selectedEmotion.color; }}
                  onBlur={e => { e.target.style.borderColor = borderColor; }}
                />
              </div>
              <div style={{ display: "flex", gap: 12 }}>
                <button onClick={() => setPhase("emotion")} style={{ flex: 1, padding: "14px", borderRadius: 12, background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)", border: `0.5px solid ${borderColor}`, color: textPrimary, fontSize: 15, fontWeight: 500, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif" }}>
                  <ChevronLeft size={16} /> Zurück
                </button>
                <button onClick={() => setPhase("breath")} style={{ flex: 2, padding: "14px", borderRadius: 12, background: "linear-gradient(135deg, #FF2D55, #AF52DE)", border: "none", color: "white", fontSize: 15, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, boxShadow: "0 4px 16px rgba(255,45,85,0.35)", fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif" }}>
                  Weiter <ChevronRight size={16} />
                </button>
              </div>
            </motion.div>
          )}

          {/* SCHRITT 3: ATEMÜBUNG */}
          {phase === "breath" && (
            <motion.div key="breath" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
              <div style={{ background: cardBg, borderRadius: 24, padding: isMobile ? "24px 20px" : "36px 40px", marginBottom: 16, boxShadow: isDark ? "0 4px 24px rgba(0,0,0,0.5), 0 0 0 0.5px rgba(84,84,88,0.65)" : "0 4px 24px rgba(0,0,0,0.06), 0 0 0 0.5px rgba(0,0,0,0.04)", transition: "background 0.3s ease" }}>
                <div style={{ fontSize: isMobile ? 22 : 26, fontWeight: 700, color: textPrimary, letterSpacing: "-0.02em", marginBottom: 8 }}>
                  Atemübung zur Regulation
                </div>
                <div style={{ fontSize: 15, color: textSecondary, marginBottom: 28, lineHeight: 1.5 }}>
                  Die 4-4-6-2 Technik aktiviert dein parasympathisches Nervensystem und beruhigt die Stressreaktion deines Körpers.
                </div>
                <BreathExercise onComplete={() => setPhase("reframe")} isDark={isDark} />
              </div>
              <button onClick={() => setPhase("body")} style={{ width: "100%", padding: "14px", borderRadius: 12, background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)", border: `0.5px solid ${borderColor}`, color: textPrimary, fontSize: 15, fontWeight: 500, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif" }}>
                <ChevronLeft size={16} /> Zurück
              </button>
            </motion.div>
          )}

          {/* SCHRITT 4: REFRAME */}
          {phase === "reframe" && selectedEmotion && reframe && (
            <motion.div key="reframe" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
              <div style={{ background: cardBg, borderRadius: 24, padding: isMobile ? "24px 20px" : "36px 40px", marginBottom: 16, boxShadow: isDark ? "0 4px 24px rgba(0,0,0,0.5), 0 0 0 0.5px rgba(84,84,88,0.65)" : "0 4px 24px rgba(0,0,0,0.06), 0 0 0 0.5px rgba(0,0,0,0.04)", transition: "background 0.3s ease" }}>
                <div style={{ fontSize: isMobile ? 22 : 26, fontWeight: 700, color: textPrimary, letterSpacing: "-0.02em", marginBottom: 8 }}>
                  Verstehen & neu einordnen
                </div>
                <div style={{ fontSize: 15, color: textSecondary, marginBottom: 24, lineHeight: 1.5 }}>
                  Jede Emotion hat eine Botschaft. Hier ist, was deine {selectedEmotion.label} dir sagen könnte:
                </div>
                <div style={{ padding: "20px 24px", borderRadius: 16, background: isDark ? `${selectedEmotion.color}12` : `${selectedEmotion.color}08`, border: `0.5px solid ${selectedEmotion.color}30`, marginBottom: 20 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                    <Brain size={16} color={selectedEmotion.color} />
                    <span style={{ fontSize: 13, fontWeight: 600, color: selectedEmotion.color, textTransform: "uppercase", letterSpacing: "0.06em" }}>Erkenntnis</span>
                  </div>
                  <div style={{ fontSize: 15, color: textPrimary, lineHeight: 1.7 }}>{reframe.insight}</div>
                </div>
                <div style={{ padding: "16px 20px", borderRadius: 14, background: isDark ? "rgba(52,199,89,0.12)" : "rgba(52,199,89,0.08)", border: "0.5px solid rgba(52,199,89,0.3)", marginBottom: 24 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                    <Sparkles size={14} color="#34C759" />
                    <span style={{ fontSize: 13, fontWeight: 600, color: "#34C759", textTransform: "uppercase", letterSpacing: "0.06em" }}>Affirmation</span>
                  </div>
                  <div style={{ fontSize: 15, color: textPrimary, lineHeight: 1.6, fontStyle: "italic" }}>"{reframe.affirmation}"</div>
                </div>
                <div style={{ fontSize: 14, color: textSecondary, marginBottom: 12 }}>Was nimmst du für dich mit? (optional)</div>
                <textarea
                  value={reframeNote}
                  onChange={e => setReframeNote(e.target.value)}
                  placeholder="Meine Gedanken dazu…"
                  rows={3}
                  style={{ width: "100%", borderRadius: 12, padding: "14px 16px", background: isDark ? "rgba(255,255,255,0.05)" : "#F9F9F9", border: `1px solid ${borderColor}`, color: textPrimary, fontSize: 15, lineHeight: 1.65, resize: "vertical", outline: "none", fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif", boxSizing: "border-box" }}
                  onFocus={e => { e.target.style.borderColor = selectedEmotion.color; }}
                  onBlur={e => { e.target.style.borderColor = borderColor; }}
                />
              </div>
              <div style={{ display: "flex", gap: 12 }}>
                <button onClick={() => setPhase("breath")} style={{ flex: 1, padding: "14px", borderRadius: 12, background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)", border: `0.5px solid ${borderColor}`, color: textPrimary, fontSize: 15, fontWeight: 500, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif" }}>
                  <ChevronLeft size={16} /> Zurück
                </button>
                <button onClick={() => setPhase("action")} style={{ flex: 2, padding: "14px", borderRadius: 12, background: "linear-gradient(135deg, #FF2D55, #AF52DE)", border: "none", color: "white", fontSize: 15, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, boxShadow: "0 4px 16px rgba(255,45,85,0.35)", fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif" }}>
                  Weiter <ChevronRight size={16} />
                </button>
              </div>
            </motion.div>
          )}

          {/* SCHRITT 5: AKTION */}
          {phase === "action" && (
            <motion.div key="action" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
              <div style={{ background: cardBg, borderRadius: 24, padding: isMobile ? "24px 20px" : "36px 40px", marginBottom: 16, boxShadow: isDark ? "0 4px 24px rgba(0,0,0,0.5), 0 0 0 0.5px rgba(84,84,88,0.65)" : "0 4px 24px rgba(0,0,0,0.06), 0 0 0 0.5px rgba(0,0,0,0.04)", transition: "background 0.3s ease" }}>
                <div style={{ fontSize: isMobile ? 22 : 26, fontWeight: 700, color: textPrimary, letterSpacing: "-0.02em", marginBottom: 8 }}>
                  Dein nächster Schritt
                </div>
                <div style={{ fontSize: 15, color: textSecondary, marginBottom: 24, lineHeight: 1.5 }}>
                  Was ist eine kleine, konkrete Handlung, die du jetzt tun kannst, um dich besser zu fühlen oder die Situation zu verbessern?
                </div>
                <textarea
                  value={actionStep}
                  onChange={e => setActionStep(e.target.value)}
                  placeholder="z.B. Ich rufe jetzt einen Freund an / Ich gehe 10 Minuten spazieren / Ich schreibe meine Gedanken auf…"
                  rows={4}
                  style={{ width: "100%", borderRadius: 12, padding: "14px 16px", background: isDark ? "rgba(255,255,255,0.05)" : "#F9F9F9", border: `1px solid ${borderColor}`, color: textPrimary, fontSize: 15, lineHeight: 1.65, resize: "vertical", outline: "none", fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif", boxSizing: "border-box" }}
                  onFocus={e => { e.target.style.borderColor = "#FF2D55"; }}
                  onBlur={e => { e.target.style.borderColor = borderColor; }}
                />
              </div>
              <div style={{ display: "flex", gap: 12 }}>
                <button onClick={() => setPhase("reframe")} style={{ flex: 1, padding: "14px", borderRadius: 12, background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)", border: `0.5px solid ${borderColor}`, color: textPrimary, fontSize: 15, fontWeight: 500, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif" }}>
                  <ChevronLeft size={16} /> Zurück
                </button>
                <button onClick={() => setPhase("done")} style={{ flex: 2, padding: "14px", borderRadius: 12, background: "linear-gradient(135deg, #FF2D55, #AF52DE)", border: "none", color: "white", fontSize: 15, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, boxShadow: "0 4px 16px rgba(255,45,85,0.35)", fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif" }}>
                  Abschließen <CheckCircle2 size={16} />
                </button>
              </div>
            </motion.div>
          )}

          {/* DONE */}
          {phase === "done" && selectedEmotion && (
            <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}>
              <div style={{ borderRadius: 24, padding: isMobile ? "32px 24px" : "48px 48px", background: "linear-gradient(135deg, #FF2D55 0%, #AF52DE 100%)", marginBottom: 24, textAlign: "center", position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", inset: 0, opacity: 0.1, backgroundImage: "radial-gradient(circle at 30% 70%, white 0%, transparent 50%)" }} />
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: "spring", stiffness: 200 }} style={{ width: 72, height: 72, borderRadius: "50%", background: "rgba(255,255,255,0.25)", backdropFilter: "blur(10px)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", color: "white" }}>
                  <CheckCircle2 size={36} />
                </motion.div>
                <div style={{ fontSize: isMobile ? 26 : 32, fontWeight: 800, color: "white", letterSpacing: "-0.02em", marginBottom: 10 }}>Emotional Reset abgeschlossen!</div>
                <div style={{ fontSize: 16, color: "rgba(255,255,255,0.85)", lineHeight: 1.6 }}>Du hast {selectedEmotion.label} anerkannt, deinen Körper beruhigt und einen klaren nächsten Schritt definiert.</div>
              </div>
              {actionStep && (
                <div style={{ background: cardBg, borderRadius: 20, padding: "20px 24px", marginBottom: 16, boxShadow: isDark ? "0 2px 12px rgba(0,0,0,0.4), 0 0 0 0.5px rgba(84,84,88,0.65)" : "0 2px 8px rgba(0,0,0,0.06), 0 0 0 0.5px rgba(0,0,0,0.04)", borderLeft: "3px solid #34C759", transition: "background 0.3s ease" }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "#34C759", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>Dein nächster Schritt</div>
                  <div style={{ fontSize: 15, color: textPrimary, lineHeight: 1.6 }}>{actionStep}</div>
                </div>
              )}
              <div style={{ display: "flex", gap: 12, flexDirection: isMobile ? "column" : "row" }}>
                <button onClick={() => { setPhase("intro"); setSelectedEmotion(null); setBodyNote(""); setReframeNote(""); setActionStep(""); }} style={{ flex: 1, padding: "14px", borderRadius: 12, background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)", border: `0.5px solid ${borderColor}`, color: textPrimary, fontSize: 15, fontWeight: 500, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif" }}>
                  <RotateCcw size={15} /> Neu starten
                </button>
                <button onClick={() => navigate("/")} style={{ flex: 2, padding: "14px", borderRadius: 12, background: "linear-gradient(135deg, #FF2D55, #AF52DE)", border: "none", color: "white", fontSize: 15, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, boxShadow: "0 4px 16px rgba(255,45,85,0.35)", fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif" }}>
                  Zur Startseite <ChevronRight size={16} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
