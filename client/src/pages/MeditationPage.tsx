/* ============================================================
   DESIGN: "Frosted Light / Midnight Pro" – Meditation Page
   Geführte Meditationen mit Timer, Atemanimation, Kategorien
   Tiefes Lila/Indigo, ruhige Animationen
   ============================================================ */

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef, useCallback } from "react";
import {
  ChevronLeft, Play, Pause, RotateCcw, Moon, Sun,
  Wind, Heart, Brain, Sparkles, Clock, CheckCircle2, Volume2,
} from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import AppleSidebar from "@/components/AppleSidebar";
import { useLocation } from "wouter";

// ── Typen ──────────────────────────────────────────────────────

interface Meditation {
  id: string;
  title: string;
  subtitle: string;
  duration: number; // Sekunden
  category: string;
  categoryColor: string;
  icon: React.ReactNode;
  description: string;
  steps: string[];
  breathPattern?: { inhale: number; hold: number; exhale: number; pause: number };
  gradient: string;
  darkGradient: string;
}

const MEDITATIONS: Meditation[] = [
  {
    id: "morning",
    title: "Morgenmeditation",
    subtitle: "Starte den Tag mit Klarheit",
    duration: 5 * 60,
    category: "Energie",
    categoryColor: "#FF9500",
    icon: <Sun size={20} />,
    description: "Eine sanfte Morgenmeditation, die dich auf den Tag vorbereitet. Du verbindest dich mit deinen Absichten und tankst positive Energie.",
    steps: [
      "Setze dich aufrecht hin und schließe die Augen.",
      "Atme dreimal tief ein und aus – lass den Schlaf los.",
      "Spüre, wie dein Körper aufwacht. Strecke dich sanft.",
      "Setze eine Intention für heute: Was möchtest du fühlen?",
      "Visualisiere, wie du deinen Tag erfolgreich meisterst.",
      "Öffne die Augen mit einem Lächeln. Du bist bereit.",
    ],
    breathPattern: { inhale: 4, hold: 2, exhale: 4, pause: 2 },
    gradient: "linear-gradient(135deg, #FF9500 0%, #FF6B00 100%)",
    darkGradient: "linear-gradient(135deg, #FF9F0A 0%, #FF6B00 100%)",
  },
  {
    id: "stress",
    title: "Stress abbauen",
    subtitle: "Sofortige Erleichterung in 10 Minuten",
    duration: 10 * 60,
    category: "Entspannung",
    categoryColor: "#5AC8FA",
    icon: <Wind size={20} />,
    description: "Wenn der Alltag zu viel wird: Diese Meditation löst körperliche Anspannung und beruhigt das Nervensystem durch tiefe Atemübungen.",
    steps: [
      "Lege dich hin oder sitze bequem. Schließe die Augen.",
      "Scanne deinen Körper von Kopf bis Fuß – wo ist Spannung?",
      "Atme bewusst in die angespannten Bereiche.",
      "Stelle dir vor, wie du bei jedem Ausatmen Stress loslässt.",
      "Lass deine Gedanken wie Wolken vorbeiziehen – ohne zu urteilen.",
      "Kehre langsam zurück. Bewege Finger und Zehen.",
    ],
    breathPattern: { inhale: 4, hold: 4, exhale: 6, pause: 2 },
    gradient: "linear-gradient(135deg, #5AC8FA 0%, #007AFF 100%)",
    darkGradient: "linear-gradient(135deg, #64D2FF 0%, #0A84FF 100%)",
  },
  {
    id: "focus",
    title: "Fokus & Klarheit",
    subtitle: "Schärfe deinen Geist",
    duration: 7 * 60,
    category: "Produktivität",
    categoryColor: "#34C759",
    icon: <Brain size={20} />,
    description: "Vor wichtigen Aufgaben oder Entscheidungen: Diese Meditation schärft deinen Fokus und bringt mentale Klarheit.",
    steps: [
      "Sitze aufrecht, Füße fest auf dem Boden.",
      "Fokussiere deinen Blick auf einen Punkt, dann schließe die Augen.",
      "Atme in einem gleichmäßigen Rhythmus.",
      "Lass ablenkende Gedanken los – kehre immer zum Atem zurück.",
      "Visualisiere dein Ziel klar und deutlich vor dir.",
      "Öffne die Augen. Du bist fokussiert und bereit.",
    ],
    breathPattern: { inhale: 4, hold: 4, exhale: 4, pause: 4 },
    gradient: "linear-gradient(135deg, #34C759 0%, #00C7BE 100%)",
    darkGradient: "linear-gradient(135deg, #30D158 0%, #5AC8FA 100%)",
  },
  {
    id: "sleep",
    title: "Einschlaf-Meditation",
    subtitle: "Sanft in den Schlaf gleiten",
    duration: 15 * 60,
    category: "Schlaf",
    categoryColor: "#5856D6",
    icon: <Moon size={20} />,
    description: "Eine tiefe Entspannungsmeditation, die deinen Geist beruhigt und deinen Körper auf erholsamen Schlaf vorbereitet.",
    steps: [
      "Lege dich bequem hin. Decke dich zu.",
      "Lass deine Muskeln Schicht für Schicht los – von den Zehen aufwärts.",
      "Atme langsam und tief. Mit jedem Ausatmen wirst du schwerer.",
      "Stelle dir einen ruhigen, sicheren Ort vor.",
      "Lass alle Gedanken des Tages los – sie können warten.",
      "Gleite sanft in den Schlaf.",
    ],
    breathPattern: { inhale: 4, hold: 2, exhale: 8, pause: 2 },
    gradient: "linear-gradient(135deg, #5856D6 0%, #AF52DE 100%)",
    darkGradient: "linear-gradient(135deg, #5E5CE6 0%, #BF5AF2 100%)",
  },
  {
    id: "compassion",
    title: "Selbstmitgefühl",
    subtitle: "Sei freundlich zu dir selbst",
    duration: 8 * 60,
    category: "Herz",
    categoryColor: "#FF2D55",
    icon: <Heart size={20} />,
    description: "Loving-Kindness-Meditation: Kultiviere Mitgefühl für dich selbst und andere. Besonders wertvoll in schwierigen Zeiten.",
    steps: [
      "Sitze bequem und lege eine Hand auf dein Herz.",
      "Spüre deinen Herzschlag – das Zeichen deines Lebens.",
      "Sage dir innerlich: 'Möge ich glücklich sein.'",
      "Sage dir: 'Möge ich gesund sein. Möge ich in Frieden sein.'",
      "Erweitere dieses Gefühl auf Menschen, die du liebst.",
      "Lass das Mitgefühl sich auf alle Wesen ausweiten.",
    ],
    breathPattern: { inhale: 4, hold: 2, exhale: 6, pause: 2 },
    gradient: "linear-gradient(135deg, #FF2D55 0%, #FF6B00 100%)",
    darkGradient: "linear-gradient(135deg, #FF375F 0%, #FF9F0A 100%)",
  },
  {
    id: "gratitude",
    title: "Dankbarkeit",
    subtitle: "Was das Leben reich macht",
    duration: 6 * 60,
    category: "Freude",
    categoryColor: "#FFD60A",
    icon: <Sparkles size={20} />,
    description: "Eine Dankbarkeitsmeditation, die deinen Blick auf das Positive lenkt und nachweislich Wohlbefinden und Resilienz stärkt.",
    steps: [
      "Schließe die Augen und atme tief ein.",
      "Denke an drei Dinge, für die du heute dankbar bist.",
      "Lass das Gefühl der Dankbarkeit in deiner Brust wachsen.",
      "Erinnere dich an einen Menschen, der dein Leben bereichert.",
      "Sende ihm innerlich Dankbarkeit und Liebe.",
      "Öffne die Augen mit einem Gefühl der Fülle.",
    ],
    breathPattern: { inhale: 4, hold: 2, exhale: 4, pause: 2 },
    gradient: "linear-gradient(135deg, #FFD60A 0%, #FF9500 100%)",
    darkGradient: "linear-gradient(135deg, #FFD60A 0%, #FF9F0A 100%)",
  },
];

// ── Hilfsfunktionen ────────────────────────────────────────────

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function useWindowWidth() {
  const [w, setW] = useState(typeof window !== "undefined" ? window.innerWidth : 1200);
  useEffect(() => {
    const handler = () => setW(window.innerWidth);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);
  return w;
}

// ── Meditations-Player ─────────────────────────────────────────

function MeditationPlayer({
  meditation,
  isDark,
  onBack,
  onComplete,
}: {
  meditation: Meditation;
  isDark: boolean;
  onBack: () => void;
  onComplete: () => void;
}) {
  const [timeLeft, setTimeLeft] = useState(meditation.duration);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [breathPhase, setBreathPhase] = useState(0); // 0=inhale, 1=hold, 2=exhale, 3=pause
  const [breathTime, setBreathTime] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const breathIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // ── Web Audio API: Klangschale / Gong ────────────────────────────────────────────
  const playBowl = useCallback((type: "start" | "end") => {
    if (!soundEnabled) return;
    try {
      if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
        audioCtxRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume();

      const now = ctx.currentTime;
      // Klangschale: mehrere Sinustöne für Oberton-Effekt
      const frequencies = type === "start"
        ? [432, 648, 864]   // Grundton + Quinte + Oktave (sanfter Beginn)
        : [528, 792, 1056];  // Etwas höher für Abschluss

      frequencies.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        const panner = ctx.createStereoPanner();

        osc.connect(gainNode);
        gainNode.connect(panner);
        panner.connect(ctx.destination);

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);
        // Leichtes Vibrato für Klangschalen-Effekt
        osc.frequency.linearRampToValueAtTime(freq * 1.002, now + 0.1);
        osc.frequency.linearRampToValueAtTime(freq, now + 0.3);

        const volume = type === "start" ? 0.18 - i * 0.04 : 0.22 - i * 0.05;
        const duration = type === "start" ? 3.5 : 5.0;

        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(volume, now + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration);

        panner.pan.value = (i - 1) * 0.3; // leichte Stereobreite

        osc.start(now);
        osc.stop(now + duration);
      });
    } catch (e) {
      // Web Audio API nicht verfügbar
    }
  }, [soundEnabled]);
  const windowWidth = useWindowWidth();
  const isMobile = windowWidth < 768;

  const textPrimary = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "rgba(235,235,245,0.5)" : "#8E8E93";
  const cardBg = isDark ? "#1C1C1E" : "#FFFFFF";
  const borderColor = isDark ? "rgba(84,84,88,0.65)" : "rgba(0,0,0,0.08)";

  const gradient = isDark ? meditation.darkGradient : meditation.gradient;
  const progress = 1 - timeLeft / meditation.duration;
  const circleSize = isMobile ? 220 : 260;
  const radius = isMobile ? 90 : 110;
  const circumference = 2 * Math.PI * radius;

  const bp = meditation.breathPattern;
  const BREATH_PHASES = bp ? [
    { label: "Einatmen", duration: bp.inhale, color: "#34C759" },
    { label: "Halten", duration: bp.hold, color: "#FF9500" },
    { label: "Ausatmen", duration: bp.exhale, color: "#5AC8FA" },
    { label: "Pause", duration: bp.pause, color: "#AF52DE" },
  ] : [];

  const currentBreathPhase = BREATH_PHASES[breathPhase];

  // Klang beim Start der Meditation
  useEffect(() => {
    if (isRunning) {
      playBowl("start");
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning]);

  // Haupt-Timer
  useEffect(() => {
    if (isRunning && !isFinished) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setIsRunning(false);
            setIsFinished(true);
            playBowl("end");
            return 0;
          }
          // Schritt-Fortschritt
          const elapsed = meditation.duration - prev + 1;
          const stepDuration = meditation.duration / meditation.steps.length;
          setCurrentStep(Math.min(Math.floor(elapsed / stepDuration), meditation.steps.length - 1));
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isRunning, isFinished, meditation.duration, meditation.steps.length]);

  // Atem-Timer
  useEffect(() => {
    if (isRunning && !isFinished && BREATH_PHASES.length > 0) {
      breathIntervalRef.current = setInterval(() => {
        setBreathTime(prev => {
          const dur = BREATH_PHASES[breathPhase]?.duration ?? 4;
          if (prev >= dur - 1) {
            setBreathPhase(p => (p + 1) % BREATH_PHASES.length);
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (breathIntervalRef.current) clearInterval(breathIntervalRef.current);
    }
    return () => { if (breathIntervalRef.current) clearInterval(breathIntervalRef.current); };
  }, [isRunning, isFinished, breathPhase, BREATH_PHASES.length]);

  const handleReset = () => {
    setTimeLeft(meditation.duration);
    setIsRunning(false);
    setIsFinished(false);
    setCurrentStep(0);
    setBreathPhase(0);
    setBreathTime(0);
  };

  // Sound-Toggle Button-Rendering
  const SoundButton = () => (
    <button
      onClick={() => setSoundEnabled(s => !s)}
      title={soundEnabled ? "Klang deaktivieren" : "Klang aktivieren"}
      style={{
        width: 44, height: 44, borderRadius: "50%",
        background: soundEnabled
          ? (isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.08)")
          : (isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)"),
        border: `0.5px solid ${isDark ? "rgba(84,84,88,0.65)" : "rgba(0,0,0,0.08)"}`,
        color: soundEnabled ? meditation.categoryColor : (isDark ? "rgba(255,255,255,0.25)" : "rgba(0,0,0,0.25)"),
        cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 18,
        position: "relative",
      }}
    >
      {soundEnabled ? "🔔" : "🔕"}
    </button>
  );

  const scaleValue = currentBreathPhase?.label === "Einatmen" ? 1.12 : currentBreathPhase?.label === "Ausatmen" ? 0.88 : 1;

  return (
    <div>
      {/* Player-Kreis */}
      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <div style={{ position: "relative", width: circleSize, height: circleSize, margin: "0 auto" }}>
          {/* Hintergrund-Glow */}
          <div style={{
            position: "absolute", inset: -20, borderRadius: "50%",
            background: meditation.categoryColor + "20",
            filter: "blur(20px)",
            opacity: isRunning ? 1 : 0.3,
            transition: "opacity 0.5s ease",
          }} />
          <svg width={circleSize} height={circleSize} style={{ position: "absolute", inset: 0, transform: "rotate(-90deg)" }}>
            <circle cx={circleSize / 2} cy={circleSize / 2} r={radius} fill="none" stroke={isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)"} strokeWidth={10} />
            <motion.circle
              cx={circleSize / 2} cy={circleSize / 2} r={radius}
              fill="none"
              stroke={meditation.categoryColor}
              strokeWidth={10}
              strokeLinecap="round"
              strokeDasharray={circumference}
              animate={{ strokeDashoffset: circumference * (1 - progress) }}
              transition={{ duration: 0.8, ease: "linear" }}
            />
          </svg>
          <motion.div
            animate={{ scale: isRunning && currentBreathPhase ? scaleValue : 1 }}
            transition={{ duration: (currentBreathPhase?.duration ?? 4) * 0.9, ease: "easeInOut" }}
            style={{
              position: "absolute", inset: 0, display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center",
            }}
          >
            <div style={{
              width: circleSize * 0.6, height: circleSize * 0.6, borderRadius: "50%",
              background: isRunning
                ? (currentBreathPhase?.color ?? meditation.categoryColor) + "25"
                : meditation.categoryColor + "20",
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
              transition: "background 0.5s ease",
            }}>
              {isFinished ? (
                <CheckCircle2 size={40} color="#34C759" />
              ) : (
                <>
                  <div style={{ color: isRunning ? (currentBreathPhase?.color ?? meditation.categoryColor) : meditation.categoryColor, marginBottom: 4 }}>
                    {meditation.icon}
                  </div>
                  <div style={{ fontSize: isMobile ? 28 : 34, fontWeight: 700, color: textPrimary, letterSpacing: "-0.02em" }}>
                    {formatTime(timeLeft)}
                  </div>
                  {isRunning && currentBreathPhase && (
                    <motion.div
                      key={currentBreathPhase.label}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      style={{ fontSize: 12, color: currentBreathPhase.color, fontWeight: 600, marginTop: 4 }}
                    >
                      {currentBreathPhase.label}
                    </motion.div>
                  )}
                </>
              )}
            </div>
          </motion.div>
        </div>

        {/* Status */}
        <div style={{ marginTop: 16, marginBottom: 20 }}>
          <div style={{ fontSize: 18, fontWeight: 700, color: isFinished ? "#34C759" : textPrimary, marginBottom: 4 }}>
            {isFinished ? "Meditation abgeschlossen ✓" : isRunning ? "Läuft…" : "Bereit zur Meditation"}
          </div>
          <div style={{ fontSize: 14, color: textSecondary }}>
            {isFinished
              ? `${Math.round(meditation.duration / 60)} Minuten ${meditation.title}`
              : `${Math.round(meditation.duration / 60)} Min · ${meditation.category}`
            }
          </div>
        </div>

        {/* Steuerung */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16 }}>
          <button
            onClick={handleReset}
            style={{
              width: 44, height: 44, borderRadius: "50%",
              background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
              border: `0.5px solid ${borderColor}`,
              color: textSecondary, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >
            <RotateCcw size={16} />
          </button>
          <motion.button
            whileTap={{ scale: 0.93 }}
            onClick={() => { if (isFinished) { onComplete(); } else { setIsRunning(r => !r); } }}
            style={{
              width: 72, height: 72, borderRadius: "50%",
              background: isFinished ? "linear-gradient(135deg, #34C759, #30D158)" : gradient,
              border: "none", color: "white", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: `0 6px 24px ${meditation.categoryColor}50`,
            }}
          >
            {isFinished ? <CheckCircle2 size={28} /> : isRunning ? <Pause size={28} /> : <Play size={28} />}
          </motion.button>
          <SoundButton />
        </div>
      </div>

      {/* Aktueller Schritt */}
      {!isFinished && (
        <div style={{
          background: cardBg, borderRadius: 18, padding: "18px 22px",
          boxShadow: isDark ? "0 2px 12px rgba(0,0,0,0.4), 0 0 0 0.5px rgba(84,84,88,0.65)" : "0 2px 8px rgba(0,0,0,0.06), 0 0 0 0.5px rgba(0,0,0,0.04)",
          borderLeft: `3px solid ${meditation.categoryColor}`,
          marginBottom: 16, transition: "background 0.3s ease",
        }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: meditation.categoryColor, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>
            Schritt {currentStep + 1} von {meditation.steps.length}
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              style={{ fontSize: 15, color: textPrimary, lineHeight: 1.65 }}
            >
              {meditation.steps[currentStep]}
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {/* Alle Schritte */}
      <div style={{ background: cardBg, borderRadius: 18, padding: "18px 22px", boxShadow: isDark ? "0 2px 12px rgba(0,0,0,0.4), 0 0 0 0.5px rgba(84,84,88,0.65)" : "0 2px 8px rgba(0,0,0,0.06), 0 0 0 0.5px rgba(0,0,0,0.04)", transition: "background 0.3s ease" }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: textSecondary, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 14 }}>Anleitung</div>
        {meditation.steps.map((step, i) => (
          <div key={i} style={{ display: "flex", gap: 12, marginBottom: i < meditation.steps.length - 1 ? 14 : 0 }}>
            <div style={{
              width: 22, height: 22, borderRadius: "50%", flexShrink: 0,
              background: i < currentStep || isFinished
                ? "#34C759"
                : i === currentStep && isRunning
                  ? meditation.categoryColor
                  : isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)",
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "background 0.4s ease",
            }}>
              {(i < currentStep || isFinished) ? (
                <CheckCircle2 size={12} color="white" />
              ) : (
                <span style={{ fontSize: 11, fontWeight: 700, color: i === currentStep && isRunning ? "white" : textSecondary }}>{i + 1}</span>
              )}
            </div>
            <div style={{ fontSize: 14, color: i === currentStep && isRunning ? textPrimary : i < currentStep || isFinished ? "#34C759" : textSecondary, lineHeight: 1.5, paddingTop: 2, transition: "color 0.3s ease" }}>
              {step}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Haupt-Komponente ───────────────────────────────────────────

export default function MeditationPage() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { accent } = useThemeColor();
  const accentColor = isDark ? accent.dark : accent.light;
  const [, navigate] = useLocation();
  const windowWidth = useWindowWidth();
  const isMobile = windowWidth < 768;
  const [activeNav, setActiveNav] = useState("meditation");

  const [selectedMeditation, setSelectedMeditation] = useState<Meditation | null>(null);
  
  // ── Persistenz: Abgeschlossene Meditationen im localStorage speichern ────────
  const COMPLETED_KEY = "meditation_completed";
  const loadCompleted = (): Set<string> => {
    try {
      const saved = localStorage.getItem(COMPLETED_KEY);
      if (saved) return new Set(JSON.parse(saved));
    } catch {}
    return new Set();
  };
  const [completedIds, setCompletedIds] = useState<Set<string>>(loadCompleted);
  const [filterCategory, setFilterCategory] = useState<string>("Alle");

  const bgGradient = isDark
    ? "linear-gradient(160deg, #1C1C1E 0%, #1A1028 50%, #1C1C1E 100%)"
    : "linear-gradient(160deg, #F8F5FF 0%, #F0EBFF 50%, #FDFBFF 100%)";

  const cardBg = isDark ? "#1C1C1E" : "#FFFFFF";
  const textPrimary = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "rgba(235,235,245,0.5)" : "#8E8E93";
  const borderColor = isDark ? "rgba(84,84,88,0.65)" : "rgba(0,0,0,0.08)";

  const categories = ["Alle", ...Array.from(new Set(MEDITATIONS.map(m => m.category)))];
  const filtered = filterCategory === "Alle" ? MEDITATIONS : MEDITATIONS.filter(m => m.category === filterCategory);

  const handleComplete = () => {
    if (selectedMeditation) {
      setCompletedIds(prev => {
        const next = new Set(Array.from(prev));
        next.add(selectedMeditation.id);
        localStorage.setItem(COMPLETED_KEY, JSON.stringify(Array.from(next)));
        return next;
      });
      setSelectedMeditation(null);
    }
  };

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
            onClick={() => selectedMeditation ? setSelectedMeditation(null) : navigate("/")}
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
              background: "linear-gradient(135deg, #5856D6, #AF52DE)",
              display: "flex", alignItems: "center", justifyContent: "center", color: "white",
            }}>
              <Moon size={18} />
            </div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 700, color: textPrimary, letterSpacing: "-0.02em" }}>
                {selectedMeditation ? selectedMeditation.title : "Meditation"}
              </div>
              <div style={{ fontSize: 12, color: textSecondary }}>
                {selectedMeditation ? selectedMeditation.subtitle : `${completedIds.size} von ${MEDITATIONS.length} abgeschlossen`}
              </div>
            </div>
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          {/* LISTE */}
          {!selectedMeditation && (
            <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {/* Stats */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 24 }}>
                {[
                  { label: "Abgeschlossen", value: completedIds.size, color: "#34C759", icon: <CheckCircle2 size={16} /> },
                  { label: "Verfügbar", value: MEDITATIONS.length, color: "#5856D6", icon: <Moon size={16} /> },
                  { label: "Minuten gesamt", value: MEDITATIONS.reduce((a, m) => a + m.duration / 60, 0), color: "#FF9500", icon: <Clock size={16} /> },
                ].map(stat => (
                  <div key={stat.label} style={{
                    background: cardBg, borderRadius: 16, padding: "14px 16px",
                    boxShadow: isDark ? "0 1px 6px rgba(0,0,0,0.35), 0 0 0 0.5px rgba(84,84,88,0.65)" : "0 1px 4px rgba(0,0,0,0.05), 0 0 0 0.5px rgba(0,0,0,0.04)",
                    transition: "background 0.3s ease",
                  }}>
                    <div style={{ color: stat.color, marginBottom: 6 }}>{stat.icon}</div>
                    <div style={{ fontSize: 22, fontWeight: 700, color: stat.color, letterSpacing: "-0.02em" }}>{stat.value}</div>
                    <div style={{ fontSize: 11, color: textSecondary, marginTop: 2 }}>{stat.label}</div>
                  </div>
                ))}
              </div>

              {/* Kategorie-Filter */}
              <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4, marginBottom: 20 }}>
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setFilterCategory(cat)}
                    style={{
                      padding: "6px 14px", borderRadius: 980, border: "none", cursor: "pointer",
                      background: filterCategory === cat ? "linear-gradient(135deg, #5856D6, #AF52DE)" : (isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)"),
                      color: filterCategory === cat ? "white" : textSecondary,
                      fontSize: 13, fontWeight: 500, whiteSpace: "nowrap",
                      boxShadow: filterCategory === cat ? "0 2px 10px rgba(88,86,214,0.35)" : "none",
                      transition: "all 0.2s ease",
                      fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Meditations-Kacheln */}
              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(2, 1fr)", gap: 14 }}>
                {filtered.map((med, i) => {
                  const isCompleted = completedIds.has(med.id);
                  const gradient = isDark ? med.darkGradient : med.gradient;
                  return (
                    <motion.div
                      key={med.id}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06 }}
                      onClick={() => setSelectedMeditation(med)}
                      style={{
                        background: cardBg, borderRadius: 20, overflow: "hidden", cursor: "pointer",
                        boxShadow: isDark ? "0 2px 12px rgba(0,0,0,0.4), 0 0 0 0.5px rgba(84,84,88,0.65)" : "0 2px 8px rgba(0,0,0,0.06), 0 0 0 0.5px rgba(0,0,0,0.04)",
                        transition: "transform 0.2s ease, box-shadow 0.2s ease, background 0.3s ease",
                      }}
                      whileHover={{ y: -2, boxShadow: isDark ? "0 6px 24px rgba(0,0,0,0.5)" : "0 6px 20px rgba(0,0,0,0.1)" }}
                    >
                      {/* Gradient-Header */}
                      <div style={{ background: gradient, padding: "20px 20px 16px", position: "relative" }}>
                        <div style={{ position: "absolute", inset: 0, opacity: 0.1, backgroundImage: "radial-gradient(circle at 80% 20%, white 0%, transparent 50%)" }} />
                        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
                          <div style={{ color: "white" }}>{med.icon}</div>
                          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                            {isCompleted && (
                              <div style={{ background: "rgba(255,255,255,0.25)", borderRadius: 980, padding: "3px 8px", display: "flex", alignItems: "center", gap: 4 }}>
                                <CheckCircle2 size={11} color="white" />
                                <span style={{ fontSize: 11, color: "white", fontWeight: 600 }}>Erledigt</span>
                              </div>
                            )}
                            <div style={{ background: "rgba(255,255,255,0.2)", borderRadius: 980, padding: "3px 8px", display: "flex", alignItems: "center", gap: 4 }}>
                              <Clock size={11} color="white" />
                              <span style={{ fontSize: 11, color: "white", fontWeight: 600 }}>{Math.round(med.duration / 60)} Min</span>
                            </div>
                          </div>
                        </div>
                        <div style={{ fontSize: 18, fontWeight: 700, color: "white", marginTop: 12, letterSpacing: "-0.01em" }}>{med.title}</div>
                        <div style={{ fontSize: 13, color: "rgba(255,255,255,0.8)", marginTop: 3 }}>{med.subtitle}</div>
                      </div>
                      {/* Body */}
                      <div style={{ padding: "14px 20px 18px" }}>
                        <div style={{ fontSize: 13, color: textSecondary, lineHeight: 1.55, marginBottom: 12 }}>
                          {med.description}
                        </div>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                          <div style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "4px 10px", borderRadius: 980, background: `${med.categoryColor}15`, border: `0.5px solid ${med.categoryColor}30` }}>
                            <span style={{ fontSize: 11, fontWeight: 600, color: med.categoryColor }}>{med.category}</span>
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: 5, color: med.categoryColor, fontSize: 13, fontWeight: 600 }}>
                            <Play size={14} /> Starten
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* PLAYER */}
          {selectedMeditation && (
            <motion.div key="player" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <MeditationPlayer
                meditation={selectedMeditation}
                isDark={isDark}
                onBack={() => setSelectedMeditation(null)}
                onComplete={handleComplete}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
