/**
 * ZeitreiseBriefPage – Brief vom 80-jährigen Ich
 * User beantwortet 6 Fragen → KI schreibt personalisierten Brief vom Zukunfts-Ich
 */
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import { Home, ChevronRight, ChevronLeft, RotateCcw, Loader2, Mail, Download } from "lucide-react";
import AppleSidebar from "@/components/AppleSidebar";

const QUESTIONS = [
  {
    id: "name",
    question: "Wie heißt du?",
    placeholder: "Dein Vorname",
    hint: "So werde ich dich in deinem Brief ansprechen.",
    rows: 1,
  },
  {
    id: "currentStruggle",
    question: "Was ist deine größte Herausforderung gerade?",
    placeholder: "Was beschäftigt dich am meisten in diesem Moment deines Lebens?",
    hint: "Dein 80-jähriges Ich kennt die Antwort darauf.",
    rows: 3,
  },
  {
    id: "biggestFear",
    question: "Was ist deine größte Angst?",
    placeholder: "Was fürchtest du am meisten – für dich, dein Leben, deine Zukunft?",
    hint: "Keine Zensur. Dein älteres Ich hat diese Angst überwunden oder damit Frieden geschlossen.",
    rows: 3,
  },
  {
    id: "biggestDream",
    question: "Was ist dein größter Traum?",
    placeholder: "Was möchtest du in deinem Leben erschaffen, erleben oder sein?",
    hint: "Das, wofür dein Herz brennt.",
    rows: 3,
  },
  {
    id: "whatMatters",
    question: "Was ist dir im Leben am wichtigsten?",
    placeholder: "Was würde fehlen, wenn es nicht mehr da wäre? Was gibt deinem Leben Sinn?",
    hint: "Beziehungen, Werte, Erfahrungen – was auch immer.",
    rows: 3,
  },
  {
    id: "messageToSelf",
    question: "Was möchtest du deinem 80-jährigen Ich mitteilen?",
    placeholder: "Eine Frage, eine Bitte, eine Hoffnung – was auch immer du deinem zukünftigen Selbst sagen möchtest.",
    hint: "Dein älteres Ich wird darauf antworten.",
    rows: 3,
  },
];

export default function ZeitreiseBriefPage() {
  const [, navigate] = useLocation();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { accent } = useThemeColor();
  const accentColor = isDark ? accent.dark : accent.light;

  const bg = isDark ? "#000000" : "#F5F5F3";
  const cardBg = isDark ? "#1C1C1E" : "#FFFFFF";
  const text = isDark ? "#FFFFFF" : "#1C1C1E";
  const textSecondary = isDark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.45)";
  const border = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)";

  const [phase, setPhase] = useState<"intro" | "questions" | "generating" | "letter">("intro");
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [letter, setLetter] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const currentQuestion = QUESTIONS[currentQ];
  const currentAnswer = answers[currentQuestion?.id] || "";
  const progress = ((currentQ) / QUESTIONS.length) * 100;

  const handleNext = () => {
    if (!currentAnswer.trim()) return;
    if (currentQ < QUESTIONS.length - 1) {
      setCurrentQ(q => q + 1);
    } else {
      generateLetter();
    }
  };

  const handleBack = () => {
    if (currentQ > 0) setCurrentQ(q => q - 1);
  };

  const generateLetter = async () => {
    setPhase("generating");
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/zeitreise-brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const data = await res.json();
      setLetter(data.letter || "");
      setPhase("letter");
    } catch {
      setError("Verbindungsfehler. Bitte versuche es erneut.");
      setPhase("questions");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setAnswers({}); setCurrentQ(0); setLetter(""); setError("");
    setPhase("intro");
  };

  const copyLetter = () => {
    navigator.clipboard.writeText(letter);
  };

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: bg }}>
      <AppleSidebar />
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-lg mx-auto px-4 py-8 pb-24">

          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <button onClick={() => navigate("/")} className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: cardBg, border: `1px solid ${border}` }}>
                <Home size={16} style={{ color: textSecondary }} />
              </button>
              <div>
                <h1 className="text-lg font-bold" style={{ color: text }}>Zeitreise-Brief</h1>
                <p className="text-xs" style={{ color: textSecondary }}>Brief vom 80-jährigen Ich · KI-generiert</p>
              </div>
            </div>
            {phase !== "intro" && (
              <button onClick={reset} className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full" style={{ background: cardBg, border: `1px solid ${border}`, color: textSecondary }}>
                <RotateCcw size={12} /> Neu
              </button>
            )}
          </div>

          <AnimatePresence mode="wait">

            {/* ── INTRO ── */}
            {phase === "intro" && (
              <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="text-center py-8">
                  <motion.div
                    className="text-7xl mb-4 inline-block"
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 4, repeat: Infinity }}
                  >
                    ✉️
                  </motion.div>
                  <h2 className="text-2xl font-bold mb-3" style={{ color: text }}>Ein Brief aus der Zukunft</h2>
                  <p className="text-sm leading-relaxed" style={{ color: textSecondary }}>
                    Stell dir vor, du bist 80 Jahre alt. Du hast ein volles Leben gelebt – mit Höhen und Tiefen, Fehlern und Weisheit. Jetzt schreibst du einen Brief an dich heute.
                  </p>
                </div>

                <div className="rounded-2xl p-5 space-y-3" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  {[
                    { icon: "📝", text: "6 kurze Fragen über dein Leben heute" },
                    { icon: "🤖", text: "KI schreibt deinen persönlichen Brief" },
                    { icon: "💌", text: "Worte, die dich vielleicht berühren werden" },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <span className="text-xl">{item.icon}</span>
                      <span className="text-sm" style={{ color: text }}>{item.text}</span>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => setPhase("questions")}
                  className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2"
                  style={{ background: accentColor }}
                >
                  <Mail size={18} /> Brief empfangen
                </button>
              </motion.div>
            )}

            {/* ── QUESTIONS ── */}
            {phase === "questions" && (
              <motion.div key={`q-${currentQ}`} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-5">
                {/* Progress */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs" style={{ color: textSecondary }}>
                    <span>Frage {currentQ + 1} von {QUESTIONS.length}</span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)" }}>
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: accentColor }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.4 }}
                    />
                  </div>
                </div>

                {/* Question Card */}
                <div className="rounded-2xl p-5 space-y-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <h2 className="text-lg font-bold" style={{ color: text }}>{currentQuestion.question}</h2>
                  <p className="text-xs italic" style={{ color: textSecondary }}>{currentQuestion.hint}</p>
                  <textarea
                    placeholder={currentQuestion.placeholder}
                    value={currentAnswer}
                    onChange={e => setAnswers(a => ({ ...a, [currentQuestion.id]: e.target.value }))}
                    rows={currentQuestion.rows}
                    className="w-full resize-none outline-none bg-transparent text-sm leading-relaxed"
                    style={{ color: text, caretColor: accentColor, borderTop: `1px solid ${border}`, paddingTop: "1rem" }}
                    autoFocus
                  />
                </div>

                {error && <p className="text-sm text-center" style={{ color: "#FF3B30" }}>{error}</p>}

                <div className="flex gap-3">
                  {currentQ > 0 && (
                    <button onClick={handleBack} className="py-4 px-5 rounded-2xl font-semibold flex items-center gap-2" style={{ background: cardBg, border: `1px solid ${border}`, color: textSecondary }}>
                      <ChevronLeft size={18} />
                    </button>
                  )}
                  <button
                    onClick={handleNext}
                    disabled={!currentAnswer.trim()}
                    className="flex-1 py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-40"
                    style={{ background: accentColor }}
                  >
                    {currentQ === QUESTIONS.length - 1 ? (
                      <><Mail size={18} /> Brief schreiben lassen</>
                    ) : (
                      <>Weiter <ChevronRight size={18} /></>
                    )}
                  </button>
                </div>
              </motion.div>
            )}

            {/* ── GENERATING ── */}
            {phase === "generating" && (
              <motion.div key="generating" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20 space-y-6">
                <motion.div
                  className="text-6xl inline-block"
                  animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.05, 1] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  ✉️
                </motion.div>
                <div>
                  <p className="text-lg font-bold mb-2" style={{ color: text }}>Dein 80-jähriges Ich schreibt...</p>
                  <p className="text-sm" style={{ color: textSecondary }}>Ein Leben voller Erfahrungen wird destilliert</p>
                </div>
                <Loader2 size={28} className="animate-spin mx-auto" style={{ color: accentColor }} />
              </motion.div>
            )}

            {/* ── LETTER ── */}
            {phase === "letter" && (
              <motion.div key="letter" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
                <div className="text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", damping: 12 }}
                    className="text-5xl mb-3 inline-block"
                  >
                    💌
                  </motion.div>
                  <h2 className="text-xl font-bold" style={{ color: text }}>Dein Brief ist angekommen</h2>
                  <p className="text-xs mt-1" style={{ color: textSecondary }}>Von deinem 80-jährigen Ich</p>
                </div>

                {/* Letter */}
                <div
                  className="rounded-2xl p-6"
                  style={{
                    background: isDark ? "#1C1C1E" : "#FEFDF8",
                    border: `1px solid ${isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)"}`,
                    boxShadow: isDark ? "none" : "0 4px 24px rgba(0,0,0,0.06)",
                  }}
                >
                  <p
                    className="text-sm leading-relaxed whitespace-pre-wrap"
                    style={{
                      color: text,
                      fontFamily: "Georgia, 'Times New Roman', serif",
                      lineHeight: 1.8,
                    }}
                  >
                    {letter}
                  </p>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={copyLetter}
                    className="flex-1 py-3 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2"
                    style={{ background: cardBg, border: `1px solid ${border}`, color: textSecondary }}
                  >
                    <Download size={15} /> Kopieren
                  </button>
                  <button
                    onClick={reset}
                    className="flex-1 py-3 rounded-2xl text-sm font-semibold text-white flex items-center justify-center gap-2"
                    style={{ background: accentColor }}
                  >
                    <RotateCcw size={15} /> Neuer Brief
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
