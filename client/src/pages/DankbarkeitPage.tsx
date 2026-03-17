/**
 * DankbarkeitPage – Tägliches Dankbarkeits-Ritual
 * 3 gezielte Fragen, animiertes Notizbuch, Archiv mit Stimmungsverlauf.
 */
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import { Home, ChevronRight, Check, BookOpen, RotateCcw, Sparkles } from "lucide-react";
import AppleSidebar from "@/components/AppleSidebar";

const QUESTIONS = [
  { id: "surprise", emoji: "✨", label: "Überraschung", question: "Was hat dich heute überrascht – auch eine Kleinigkeit zählt?" },
  { id: "moment", emoji: "🌿", label: "Stiller Moment", question: "Welcher Moment war unscheinbar, aber irgendwie gut?" },
  { id: "person", emoji: "🤝", label: "Dankbarkeit für jemanden", question: "Was hat jemand anderes heute für dich getan – bewusst oder unbewusst?" },
];

interface DankEntry {
  date: string;
  answers: { question: string; answer: string }[];
  completedAt: string;
}

const STORAGE_KEY = "dankbarkeit_v1";

function loadEntries(): DankEntry[] {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); } catch { return []; }
}

function saveEntry(entry: DankEntry) {
  const entries = loadEntries();
  localStorage.setItem(STORAGE_KEY, JSON.stringify([entry, ...entries].slice(0, 90)));
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("de-DE", { weekday: "short", day: "numeric", month: "short" });
}

export default function DankbarkeitPage() {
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

  const [phase, setPhase] = useState<"intro" | "ritual" | "done" | "archive">("intro");
  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState<string[]>(["", "", ""]);
  const [entries, setEntries] = useState<DankEntry[]>([]);

  useEffect(() => { setEntries(loadEntries()); }, []);

  const currentQ = QUESTIONS[stepIdx];
  const todayStr = new Date().toISOString().split("T")[0];
  const alreadyDoneToday = entries.some(e => e.date === todayStr);

  const handleNext = () => {
    if (stepIdx < QUESTIONS.length - 1) {
      setStepIdx(i => i + 1);
    } else {
      const entry: DankEntry = {
        date: todayStr,
        answers: QUESTIONS.map((q, i) => ({ question: q.question, answer: answers[i] })),
        completedAt: new Date().toISOString(),
      };
      saveEntry(entry);
      setEntries(loadEntries());
      setPhase("done");
    }
  };

  const progress = ((stepIdx) / QUESTIONS.length) * 100;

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
                <h1 className="text-lg font-bold" style={{ color: text }}>Dankbarkeits-Ritual</h1>
                <p className="text-xs" style={{ color: textSecondary }}>3–4 Minuten · Positive Psychologie</p>
              </div>
            </div>
            <button onClick={() => setPhase(phase === "archive" ? "intro" : "archive")} className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full" style={{ background: cardBg, border: `1px solid ${border}`, color: textSecondary }}>
              <BookOpen size={12} /> Archiv ({entries.length})
            </button>
          </div>

          <AnimatePresence mode="wait">

            {/* ── INTRO ── */}
            {phase === "intro" && (
              <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="text-center py-6">
                  {/* Animated notebook */}
                  <motion.div
                    className="text-7xl mb-4 inline-block"
                    animate={{ rotateY: [0, 10, -10, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  >
                    📔
                  </motion.div>
                  <h2 className="text-2xl font-bold mb-3" style={{ color: text }}>
                    {alreadyDoneToday ? "Heute bereits erledigt 🌟" : "Guten Abend"}
                  </h2>
                  <p className="text-sm leading-relaxed" style={{ color: textSecondary }}>
                    {alreadyDoneToday
                      ? "Du hast dein Ritual heute bereits abgeschlossen. Schau ins Archiv oder mach es nochmal."
                      : "Drei Fragen. Drei Minuten. Ein kleines Ritual, das dein Gehirn umprogrammiert – hin zu mehr Dankbarkeit und Freude."}
                  </p>
                </div>

                {alreadyDoneToday && entries[0] && (
                  <div className="rounded-2xl p-4 space-y-3" style={{ background: cardBg, border: `1px solid ${border}` }}>
                    <p className="text-xs font-semibold" style={{ color: textSecondary }}>Heute notiert:</p>
                    {entries[0].answers.map((a, i) => (
                      <div key={i} className="flex gap-2">
                        <span className="text-base">{QUESTIONS[i].emoji}</span>
                        <p className="text-sm" style={{ color: text }}>{a.answer || "–"}</p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex gap-3">
                  {alreadyDoneToday && (
                    <button onClick={() => setPhase("archive")} className="flex-1 py-3 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2" style={{ background: cardBg, border: `1px solid ${border}`, color: text }}>
                      <BookOpen size={15} /> Archiv
                    </button>
                  )}
                  <button
                    onClick={() => { setStepIdx(0); setAnswers(["", "", ""]); setPhase("ritual"); }}
                    className="flex-1 py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2"
                    style={{ background: accentColor }}
                  >
                    {alreadyDoneToday ? <><RotateCcw size={16} /> Nochmal</> : <><Sparkles size={16} /> Ritual starten</>}
                  </button>
                </div>
              </motion.div>
            )}

            {/* ── RITUAL ── */}
            {phase === "ritual" && (
              <motion.div key={`step-${stepIdx}`} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-6">
                {/* Progress */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs" style={{ color: textSecondary }}>
                    <span>Frage {stepIdx + 1} von {QUESTIONS.length}</span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)" }}>
                    <motion.div className="h-full rounded-full" style={{ background: accentColor }} animate={{ width: `${progress}%` }} />
                  </div>
                </div>

                {/* Question card */}
                <div className="rounded-2xl p-6 space-y-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <div className="text-center">
                    <motion.div
                      className="text-5xl mb-3"
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      {currentQ.emoji}
                    </motion.div>
                    <span className="text-xs font-semibold px-3 py-1 rounded-full" style={{ background: `${accentColor}18`, color: accentColor }}>
                      {currentQ.label}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-center leading-snug" style={{ color: text }}>
                    {currentQ.question}
                  </h2>
                  <textarea
                    placeholder="Schreibe frei – auch ein Satz reicht..."
                    value={answers[stepIdx]}
                    onChange={e => {
                      const newAnswers = [...answers];
                      newAnswers[stepIdx] = e.target.value;
                      setAnswers(newAnswers);
                    }}
                    rows={4}
                    className="w-full resize-none outline-none bg-transparent text-sm leading-relaxed"
                    style={{ color: text, borderTop: `1px solid ${border}`, paddingTop: "1rem", caretColor: accentColor }}
                    autoFocus
                  />
                </div>

                <button
                  onClick={handleNext}
                  className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2"
                  style={{ background: accentColor }}
                >
                  {stepIdx < QUESTIONS.length - 1 ? (
                    <><ChevronRight size={18} /> Weiter</>
                  ) : (
                    <><Check size={18} /> Abschließen</>
                  )}
                </button>
              </motion.div>
            )}

            {/* ── DONE ── */}
            {phase === "done" && (
              <motion.div key="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
                <div className="text-center py-8">
                  <motion.div
                    className="text-6xl mb-4 inline-block"
                    animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.2, 1] }}
                    transition={{ duration: 0.8 }}
                  >
                    🌟
                  </motion.div>
                  <h2 className="text-2xl font-bold mb-2" style={{ color: text }}>Wunderschön.</h2>
                  <p className="text-sm" style={{ color: textSecondary }}>Du hast heute drei Momente der Dankbarkeit festgehalten.</p>
                </div>

                <div className="rounded-2xl p-5 space-y-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  {QUESTIONS.map((q, i) => (
                    <div key={i} className="flex gap-3">
                      <span className="text-xl">{q.emoji}</span>
                      <div>
                        <p className="text-xs font-semibold mb-0.5" style={{ color: textSecondary }}>{q.label}</p>
                        <p className="text-sm" style={{ color: text }}>{answers[i] || "–"}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex gap-3">
                  <button onClick={() => setPhase("archive")} className="flex-1 py-3 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2" style={{ background: cardBg, border: `1px solid ${border}`, color: text }}>
                    <BookOpen size={15} /> Archiv
                  </button>
                  <button onClick={() => navigate("/")} className="flex-1 py-3 rounded-2xl text-sm font-semibold text-white flex items-center justify-center gap-2" style={{ background: accentColor }}>
                    <Home size={15} /> Fertig
                  </button>
                </div>
              </motion.div>
            )}

            {/* ── ARCHIVE ── */}
            {phase === "archive" && (
              <motion.div key="archive" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-lg font-bold" style={{ color: text }}>Dankbarkeits-Archiv</h2>
                  <button onClick={() => setPhase("intro")} className="text-xs" style={{ color: accentColor }}>← Zurück</button>
                </div>
                {entries.length === 0 ? (
                  <div className="text-center py-12" style={{ color: textSecondary }}>
                    <div className="text-4xl mb-3">📭</div>
                    <p className="text-sm">Noch keine Einträge.</p>
                  </div>
                ) : (
                  entries.map((e, i) => (
                    <div key={i} className="rounded-2xl p-4 space-y-3" style={{ background: cardBg, border: `1px solid ${border}` }}>
                      <p className="text-xs font-semibold" style={{ color: accentColor }}>{formatDate(e.date)}</p>
                      {e.answers.map((a, j) => (
                        <div key={j} className="flex gap-2">
                          <span className="text-sm">{QUESTIONS[j]?.emoji}</span>
                          <p className="text-sm" style={{ color: text }}>{a.answer || "–"}</p>
                        </div>
                      ))}
                    </div>
                  ))
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
