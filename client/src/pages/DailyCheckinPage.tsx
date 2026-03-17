/**
 * DailyCheckinPage – Täglicher Micro-Check-in (30–90 Sekunden)
 * Design: Apple iOS 18 – minimalistisch, fokussiert, kein Ablenkung
 *
 * Ablauf:
 *   Schritt 1 – Stimmungsrad: Wo stehe ich heute? (Dramaland ↔ Erfolgsreich)
 *   Schritt 2 – KI-Frage: Kontextbezogene Reflexionsfrage (basierend auf letztem Eintrag)
 *   Schritt 3 – Micro-Step: Eine kleine Handlung für den Tag
 *   Abschluss – Bestätigung + Weiterleitung
 */

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import { Check, ChevronRight, Home, RefreshCw, Sparkles, ArrowRight, TrendingUp } from "lucide-react";
import AppleSidebar from "@/components/AppleSidebar";
import MoodChart from "@/components/MoodChart";
import { toast } from "sonner";

// ─── Types & Constants ────────────────────────────────────────────────────────

interface CheckinRecord {
  date: string; // ISO date string (YYYY-MM-DD)
  moodScore: number; // 1–10 (1=tief im Dramaland, 10=voll im Erfolgsreich)
  moodLabel: string;
  kiQuestion: string;
  kiAnswer: string;
  microStep: string;
  completedAt: string; // ISO datetime
}

const STORAGE_KEY_CHECKIN = "daily_checkin_v1";
const STORAGE_KEY_JOURNAL = "ai_journal_v1";

// Mood-Positionen auf dem Spektrum Dramaland ↔ Erfolgsreich
const MOOD_POSITIONS = [
  { score: 1, label: "Tief im Dramaland", emoji: "🌑", color: "#FF3B30", description: "Alles fühlt sich schwer an" },
  { score: 2, label: "Im Schatten", emoji: "🌘", color: "#FF6B6B", description: "Viele Zweifel, wenig Energie" },
  { score: 3, label: "Kämpfend", emoji: "🌗", color: "#FF9500", description: "Es kostet Kraft, aber ich bin dabei" },
  { score: 4, label: "Schwankend", emoji: "🌖", color: "#FFCC00", description: "Zwischen den Welten" },
  { score: 5, label: "Neutral", emoji: "🌕", color: "#8E8E93", description: "Weder hier noch dort" },
  { score: 6, label: "Aufwachend", emoji: "🌔", color: "#5AC8FA", description: "Ich spüre etwas Neues" },
  { score: 7, label: "Im Fluss", emoji: "🌓", color: "#34C759", description: "Es läuft, ich vertraue" },
  { score: 8, label: "Wachsend", emoji: "🌒", color: "#30D158", description: "Ich spüre meine Kraft" },
  { score: 9, label: "Im Erfolgsreich", emoji: "🌑", color: "#007AFF", description: "Klar, verbunden, lebendig" },
  { score: 10, label: "Voll präsent", emoji: "☀️", color: "#FFD60A", description: "Ich bin ganz ich selbst" },
];

// KI-Fragen basierend auf Stimmung und letztem Tagebucheintrag
const KI_QUESTIONS_BY_MOOD: Record<string, string[]> = {
  low: [
    "Was bräuchtest du heute, um einen einzigen kleinen Schritt aus dem Schatten zu machen?",
    "Welcher Gedanke macht es dir gerade am schwersten – und was steckt wirklich dahinter?",
    "Wenn das Leben dir heute etwas zeigen möchte, was könnte das sein?",
    "Was wäre die kleinste mögliche Handlung, die dir heute etwas Erleichterung bringt?",
  ],
  mid: [
    "Was möchtest du heute bewusst wählen – statt nur zu reagieren?",
    "Welcher Aspekt deines Lebens verdient heute mehr Aufmerksamkeit?",
    "Was würde dein zukünftiges Ich dir heute raten?",
    "Wo kannst du heute Vertrauen üben, statt zu kontrollieren?",
  ],
  high: [
    "Wie kannst du diese Energie heute für etwas Bedeutsames nutzen?",
    "Was möchtest du mit dieser Kraft heute erschaffen oder stärken?",
    "Wen könntest du heute mit deiner Präsenz bereichern?",
    "Welches Projekt oder welche Beziehung verdient heute deine volle Aufmerksamkeit?",
  ],
};

// Micro-Steps nach Stimmung
const MICRO_STEPS_BY_MOOD: Record<string, string[]> = {
  low: [
    "Trinke ein Glas Wasser bewusst und langsam – nur das.",
    "Schreibe einen einzigen Satz auf, der wahr ist und gut tut.",
    "Gehe 5 Minuten an die frische Luft, ohne Handy.",
    "Ruf eine Person an, bei der du dich sicher fühlst.",
    "Lege eine Hand auf dein Herz und atme dreimal tief durch.",
  ],
  mid: [
    "Schreibe heute Abend drei Dinge auf, die gut gelaufen sind.",
    "Erledige eine Aufgabe, die du schon länger vor dir herschiebst.",
    "Nimm dir 10 Minuten für etwas, das dir Freude macht.",
    "Sende einer Person eine kurze Nachricht der Wertschätzung.",
    "Plane einen kleinen Moment der Stille in deinen Tag ein.",
  ],
  high: [
    "Setze heute einen konkreten Schritt in Richtung deines größten Ziels.",
    "Teile deine Energie mit jemandem, der sie gerade braucht.",
    "Schreibe deine wichtigste Erkenntnis dieser Woche auf.",
    "Beginne etwas, das du schon lange beginnen wolltest.",
    "Feiere einen Erfolg – auch einen kleinen.",
  ],
};

function loadCheckins(): CheckinRecord[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY_CHECKIN) || "[]");
  } catch {
    return [];
  }
}

function saveCheckin(record: CheckinRecord) {
  const existing = loadCheckins();
  // Replace today's if exists
  const today = new Date().toISOString().split("T")[0];
  const filtered = existing.filter((r) => r.date !== today);
  localStorage.setItem(STORAGE_KEY_CHECKIN, JSON.stringify([record, ...filtered]));
}

function getTodayCheckin(): CheckinRecord | null {
  const today = new Date().toISOString().split("T")[0];
  return loadCheckins().find((r) => r.date === today) || null;
}

function getLastJournalEntry(): { content: string; beliefs: string[] } | null {
  try {
    const entries = JSON.parse(localStorage.getItem(STORAGE_KEY_JOURNAL) || "[]");
    if (entries.length === 0) return null;
    return { content: entries[0].content || "", beliefs: entries[0].beliefs || [] };
  } catch {
    return null;
  }
}

function getContextualQuestion(moodScore: number, lastEntry: { content: string; beliefs: string[] } | null): string {
  const pool =
    moodScore <= 3
      ? KI_QUESTIONS_BY_MOOD.low
      : moodScore <= 6
      ? KI_QUESTIONS_BY_MOOD.mid
      : KI_QUESTIONS_BY_MOOD.high;

  // If there's a recent belief pattern, use a tailored question
  if (lastEntry?.beliefs && lastEntry.beliefs.length > 0) {
    const belief = lastEntry.beliefs[0];
    return `Du hast zuletzt über „${belief}" nachgedacht – wie zeigt sich das heute in deinem Alltag?`;
  }

  return pool[Math.floor(Math.random() * pool.length)];
}

function getRandomMicroStep(moodScore: number): string {
  const pool =
    moodScore <= 3
      ? MICRO_STEPS_BY_MOOD.low
      : moodScore <= 6
      ? MICRO_STEPS_BY_MOOD.mid
      : MICRO_STEPS_BY_MOOD.high;
  return pool[Math.floor(Math.random() * pool.length)];
}

// ─── Main Component ────────────────────────────────────────────────────────────

export default function DailyCheckinPage() {
  const [, navigate] = useLocation();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { accent } = useThemeColor();
  const accentColor = isDark ? accent.dark : accent.light;

  // Check if already done today
  const [alreadyDone, setAlreadyDone] = useState<CheckinRecord | null>(null);
  const [step, setStep] = useState<1 | 2 | 3 | "done">(1);
  const [moodScore, setMoodScore] = useState(5);
  const [kiQuestion, setKiQuestion] = useState("");
  const [kiAnswer, setKiAnswer] = useState("");
  const [microStep, setMicroStep] = useState("");
  const [isAnimating, setIsAnimating] = useState(false);

  // Colors
  const bg = "var(--app-bg)";
  const cardBg = isDark ? "#1C1C1E" : "#FFFFFF";
  const text = isDark ? "#F5F5F7" : "#1D1D1F";
  const textSecondary = isDark ? "#AEAEB2" : "#6D6D72";
  const border = isDark ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.06)";

  useEffect(() => {
    const done = getTodayCheckin();
    if (done) setAlreadyDone(done);
    const lastEntry = getLastJournalEntry();
    const q = getContextualQuestion(moodScore, lastEntry);
    setKiQuestion(q);
    setMicroStep(getRandomMicroStep(moodScore));
  }, []);

  const moodData = MOOD_POSITIONS.find((m) => m.score === moodScore) || MOOD_POSITIONS[4];

  const handleMoodSelect = useCallback((score: number) => {
    setMoodScore(score);
    const lastEntry = getLastJournalEntry();
    setKiQuestion(getContextualQuestion(score, lastEntry));
    setMicroStep(getRandomMicroStep(score));
  }, []);

  const handleNext = useCallback(() => {
    if (step === 1) {
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    } else if (step === 3) {
      // Save and complete
      const record: CheckinRecord = {
        date: new Date().toISOString().split("T")[0],
        moodScore,
        moodLabel: moodData.label,
        kiQuestion,
        kiAnswer,
        microStep,
        completedAt: new Date().toISOString(),
      };
      saveCheckin(record);
      setAlreadyDone(record);
      setStep("done");
      toast.success("Check-in abgeschlossen ✓");
    }
  }, [step, moodScore, moodData, kiQuestion, kiAnswer, microStep]);

  const handleRefreshMicroStep = useCallback(() => {
    setMicroStep(getRandomMicroStep(moodScore));
  }, [moodScore]);

  // ─── Already done view ────────────────────────────────────────────────────────
  if (alreadyDone && step !== "done") {
    return (
      <div className="flex h-screen overflow-hidden" style={{ background: bg, fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif" }}>
        <AppleSidebar />
        <div className="flex-1 flex flex-col items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md text-center"
          >
            <div
              className="w-20 h-20 rounded-3xl mx-auto mb-6 flex items-center justify-center text-4xl"
              style={{ background: `${accentColor}18` }}
            >
              ✅
            </div>
            <h1 className="text-2xl font-bold mb-2" style={{ color: text }}>
              Check-in erledigt
            </h1>
            <p className="text-sm mb-6" style={{ color: textSecondary }}>
              Du hast deinen täglichen Check-in heute bereits abgeschlossen. Bis morgen!
            </p>

            {/* Summary card */}
            <div
              className="rounded-2xl p-5 text-left mb-6 space-y-3"
              style={{ background: cardBg, border: `1px solid ${border}` }}
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{MOOD_POSITIONS.find((m) => m.score === alreadyDone.moodScore)?.emoji}</span>
                <div>
                  <p className="text-xs font-semibold" style={{ color: textSecondary }}>Stimmung heute</p>
                  <p className="font-semibold" style={{ color: text }}>{alreadyDone.moodLabel}</p>
                </div>
              </div>
              {alreadyDone.kiAnswer && (
                <div>
                  <p className="text-xs font-semibold mb-1" style={{ color: textSecondary }}>Deine Reflexion</p>
                  <p className="text-sm italic" style={{ color: text }}>„{alreadyDone.kiAnswer}"</p>
                </div>
              )}
              <div>
                <p className="text-xs font-semibold mb-1" style={{ color: textSecondary }}>Dein Micro-Step</p>
                <p className="text-sm" style={{ color: text }}>{alreadyDone.microStep}</p>
              </div>
            </div>

            {/* Mood Chart */}
            <div
              className="rounded-2xl p-4 mb-6"
              style={{ background: cardBg, border: `1px solid ${border}` }}
            >
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp size={14} style={{ color: accentColor }} />
                <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: accentColor }}>
                  Stimmungsverlauf · 14 Tage
                </p>
              </div>
              <MoodChart records={loadCheckins()} height={140} />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => navigate("/")}
                className="flex-1 py-3 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2"
                style={{ background: isDark ? "#2C2C2E" : "#E5E5EA", color: text }}
              >
                <Home size={15} />
                Startseite
              </button>
              <button
                onClick={() => navigate("/ai-journal")}
                className="flex-1 py-3 rounded-2xl text-sm font-semibold text-white flex items-center justify-center gap-2"
                style={{ background: accentColor }}
              >
                <Sparkles size={15} />
                KI-Tagebuch
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // ─── Done view ────────────────────────────────────────────────────────────────
  if (step === "done") {
    return (
      <div className="flex h-screen overflow-hidden" style={{ background: bg, fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif" }}>
        <AppleSidebar />
        <div className="flex-1 flex flex-col items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="w-full max-w-md text-center"
          >
            {/* Success animation */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.1 }}
              className="w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center"
              style={{ background: `${accentColor}18`, border: `2px solid ${accentColor}44` }}
            >
              <Check size={40} style={{ color: accentColor }} strokeWidth={2.5} />
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <h1 className="text-3xl font-bold mb-2" style={{ color: text }}>
                Gut gemacht!
              </h1>
              <p className="text-base mb-2" style={{ color: textSecondary }}>
                Dein Check-in ist abgeschlossen.
              </p>
              <p className="text-sm mb-8" style={{ color: textSecondary }}>
                Stimmung: <span className="font-semibold" style={{ color: moodData.color }}>{moodData.emoji} {moodData.label}</span>
              </p>
            </motion.div>

            {/* Micro-Step reminder */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="rounded-2xl p-4 mb-6 text-left"
              style={{ background: cardBg, border: `1px solid ${accentColor}33` }}
            >
              <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: accentColor }}>
                Dein Micro-Step für heute
              </p>
              <p className="text-sm leading-relaxed" style={{ color: text }}>{microStep}</p>
            </motion.div>

            {/* Mood Chart in Done view */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="rounded-2xl p-4 mb-4"
              style={{ background: cardBg, border: `1px solid ${border}` }}
            >
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp size={14} style={{ color: accentColor }} />
                <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: accentColor }}>
                  Stimmungsverlauf · 14 Tage
                </p>
              </div>
              <MoodChart records={loadCheckins()} height={130} />
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="flex gap-3"
            >
              <button
                onClick={() => navigate("/")}
                className="flex-1 py-3 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2"
                style={{ background: isDark ? "#2C2C2E" : "#E5E5EA", color: text }}
              >
                <Home size={15} />
                Startseite
              </button>
              <button
                onClick={() => navigate("/ai-journal")}
                className="flex-1 py-3 rounded-2xl text-sm font-semibold text-white flex items-center justify-center gap-2"
                style={{ background: accentColor }}
              >
                <Sparkles size={15} />
                Tagebuch öffnen
              </button>
            </motion.div>
          </motion.div>
        </div>
      </div>
    );
  }

  // ─── Step view ────────────────────────────────────────────────────────────────
  const totalSteps = 3;
  const progress = (step as number) / totalSteps;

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
          <div>
            <h1 className="text-xl font-bold" style={{ color: text }}>Tages-Check-in</h1>
            <p className="text-xs" style={{ color: textSecondary }}>
              {new Date().toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" })}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium" style={{ color: textSecondary }}>
              {step} / {totalSteps}
            </span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-1 flex-shrink-0" style={{ background: isDark ? "#2C2C2E" : "#E5E5EA" }}>
          <motion.div
            className="h-full"
            style={{ background: accentColor }}
            animate={{ width: `${progress * 100}%` }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          />
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto flex flex-col items-center justify-center p-6">
          <div className="w-full max-w-lg">
            <AnimatePresence mode="wait">

              {/* ── STEP 1: Stimmungsrad ── */}
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  className="space-y-6"
                >
                  <div className="text-center">
                    <motion.div
                      key={moodScore}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="text-6xl mb-3"
                    >
                      {moodData.emoji}
                    </motion.div>
                    <h2 className="text-2xl font-bold mb-1" style={{ color: text }}>
                      Wie geht es dir gerade?
                    </h2>
                    <p className="text-sm" style={{ color: textSecondary }}>
                      Wähle deinen aktuellen Bewusstseinszustand
                    </p>
                  </div>

                  {/* Mood slider */}
                  <div
                    className="rounded-2xl p-5"
                    style={{ background: cardBg, border: `1px solid ${border}` }}
                  >
                    {/* Selected mood display */}
                    <div className="text-center mb-5">
                      <motion.p
                        key={moodScore}
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-lg font-bold mb-0.5"
                        style={{ color: moodData.color }}
                      >
                        {moodData.label}
                      </motion.p>
                      <motion.p
                        key={`desc-${moodScore}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-sm"
                        style={{ color: textSecondary }}
                      >
                        {moodData.description}
                      </motion.p>
                    </div>

                    {/* Spectrum buttons */}
                    <div className="grid grid-cols-5 gap-2 mb-4">
                      {MOOD_POSITIONS.map((mood) => (
                        <button
                          key={mood.score}
                          onClick={() => handleMoodSelect(mood.score)}
                          className="flex flex-col items-center gap-1 py-2 px-1 rounded-xl transition-all"
                          style={{
                            background: moodScore === mood.score ? `${mood.color}22` : (isDark ? "#2C2C2E" : "#F2F2F7"),
                            border: `2px solid ${moodScore === mood.score ? mood.color : "transparent"}`,
                            transform: moodScore === mood.score ? "scale(1.05)" : "scale(1)",
                          }}
                        >
                          <span className="text-xl">{mood.emoji}</span>
                          <span className="text-xs font-medium leading-tight text-center" style={{ color: moodScore === mood.score ? mood.color : textSecondary }}>
                            {mood.score}
                          </span>
                        </button>
                      ))}
                    </div>

                    {/* Spectrum labels */}
                    <div className="flex justify-between">
                      <span className="text-xs font-medium" style={{ color: "#FF3B30" }}>Dramaland</span>
                      <span className="text-xs font-medium" style={{ color: isDark ? "#30D158" : "#34C759" }}>Erfolgsreich</span>
                    </div>
                  </div>

                  <button
                    onClick={handleNext}
                    className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2"
                    style={{ background: accentColor }}
                  >
                    Weiter
                    <ChevronRight size={18} />
                  </button>
                </motion.div>
              )}

              {/* ── STEP 2: KI-Frage ── */}
              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  className="space-y-6"
                >
                  <div className="text-center">
                    <div className="text-5xl mb-3">🔮</div>
                    <h2 className="text-2xl font-bold mb-1" style={{ color: text }}>
                      Eine Frage für dich
                    </h2>
                    <p className="text-sm" style={{ color: textSecondary }}>
                      Nimm dir 30 Sekunden und antworte ehrlich
                    </p>
                  </div>

                  {/* Question card */}
                  <div
                    className="rounded-2xl p-5"
                    style={{
                      background: cardBg,
                      border: `1px solid ${accentColor}33`,
                      boxShadow: `0 0 0 1px ${accentColor}15, 0 4px 20px rgba(0,0,0,0.06)`,
                    }}
                  >
                    <div className="flex items-start gap-2 mb-4">
                      <Sparkles size={16} style={{ color: accentColor, flexShrink: 0, marginTop: 2 }} />
                      <p className="text-base font-semibold leading-relaxed" style={{ color: text }}>
                        {kiQuestion}
                      </p>
                    </div>

                    <textarea
                      placeholder="Schreibe frei – es gibt keine falsche Antwort..."
                      value={kiAnswer}
                      onChange={(e) => setKiAnswer(e.target.value)}
                      className="w-full min-h-28 resize-none outline-none bg-transparent text-sm leading-relaxed"
                      style={{
                        color: text,
                        caretColor: accentColor,
                        borderTop: `1px solid ${isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)"}`,
                        paddingTop: "1rem",
                      }}
                    />
                  </div>

                  <button
                    onClick={handleNext}
                    className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2"
                    style={{ background: accentColor }}
                  >
                    {kiAnswer.trim() ? "Weiter" : "Überspringen"}
                    <ChevronRight size={18} />
                  </button>
                </motion.div>
              )}

              {/* ── STEP 3: Micro-Step ── */}
              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  className="space-y-6"
                >
                  <div className="text-center">
                    <div className="text-5xl mb-3">⚡</div>
                    <h2 className="text-2xl font-bold mb-1" style={{ color: text }}>
                      Dein Micro-Step
                    </h2>
                    <p className="text-sm" style={{ color: textSecondary }}>
                      Eine kleine Handlung, die den Unterschied macht
                    </p>
                  </div>

                  {/* Micro-Step card */}
                  <div
                    className="rounded-2xl p-5"
                    style={{ background: cardBg, border: `1px solid ${border}` }}
                  >
                    <div className="flex items-start gap-3 mb-4">
                      <div
                        className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: `${accentColor}18` }}
                      >
                        <ArrowRight size={14} style={{ color: accentColor }} />
                      </div>
                      <motion.p
                        key={microStep}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-base font-semibold leading-relaxed"
                        style={{ color: text }}
                      >
                        {microStep}
                      </motion.p>
                    </div>

                    <button
                      onClick={handleRefreshMicroStep}
                      className="flex items-center gap-1.5 text-xs font-medium hover:opacity-70 transition-opacity"
                      style={{ color: textSecondary }}
                    >
                      <RefreshCw size={12} />
                      Anderen Vorschlag
                    </button>
                  </div>

                  {/* Mood summary */}
                  <div
                    className="rounded-2xl p-4 flex items-center gap-3"
                    style={{ background: isDark ? "#2C2C2E" : "#F2F2F7" }}
                  >
                    <span className="text-2xl">{moodData.emoji}</span>
                    <div>
                      <p className="text-xs font-semibold" style={{ color: textSecondary }}>Deine Stimmung heute</p>
                      <p className="text-sm font-bold" style={{ color: moodData.color }}>{moodData.label}</p>
                    </div>
                    <div className="ml-auto">
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold"
                        style={{ background: `${moodData.color}22`, color: moodData.color }}
                      >
                        {moodScore}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleNext}
                    className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2"
                    style={{ background: accentColor }}
                  >
                    <Check size={18} />
                    Check-in abschließen
                  </button>
                </motion.div>
              )}

            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
