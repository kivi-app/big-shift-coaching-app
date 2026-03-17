/**
 * KonfliktAufloesungPage – 3-Phasen Konflikt-Auflösung
 * Verstehen (eigener Anteil), Empathie (andere Perspektive), Lösung (erster Schritt)
 */
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import { Home, ChevronRight, Check, RotateCcw } from "lucide-react";
import AppleSidebar from "@/components/AppleSidebar";

const PHASES_CONFIG = [
  {
    id: "understand",
    emoji: "🔍",
    label: "Verstehen",
    color: "#FF9500",
    desc: "Dein Anteil am Konflikt",
    questions: [
      "Beschreibe den Konflikt in 2–3 Sätzen. Was ist passiert?",
      "Was hast du zu diesem Konflikt beigetragen – auch wenn es nur 10% war?",
      "Welches Bedürfnis von dir wurde nicht erfüllt?",
    ],
  },
  {
    id: "empathy",
    emoji: "❤️",
    label: "Empathie",
    color: "#FF3B30",
    desc: "Die andere Perspektive",
    questions: [
      "Was könnte die andere Person gefühlt haben?",
      "Welches Bedürfnis der anderen Person wurde möglicherweise nicht erfüllt?",
      "Was könnte ihr Verhalten aus ihrer Sicht verständlich machen?",
    ],
  },
  {
    id: "solution",
    emoji: "🌱",
    label: "Lösung",
    color: "#34C759",
    desc: "Der erste Schritt",
    questions: [
      "Was wäre ein konkreter erster Schritt zur Lösung?",
      "Was könntest du der anderen Person sagen – ehrlich und respektvoll?",
      "Was bist du bereit, loszulassen oder zu verändern?",
    ],
  },
];

export default function KonfliktAufloesungPage() {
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

  const [phase, setPhase] = useState<"intro" | "work" | "done">("intro");
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [allAnswers, setAllAnswers] = useState<string[][]>([["","",""],["","",""],["","",""]]);
  const [currentAnswer, setCurrentAnswer] = useState("");

  const currentPhase = PHASES_CONFIG[phaseIdx];
  const currentQuestion = currentPhase.questions[questionIdx];

  const totalSteps = PHASES_CONFIG.reduce((acc, p) => acc + p.questions.length, 0);
  const completedSteps = phaseIdx * 3 + questionIdx;
  const progress = (completedSteps / totalSteps) * 100;

  const handleNext = () => {
    const newAnswers = allAnswers.map((pa, pi) =>
      pa.map((qa: string, qi: number) => (pi === phaseIdx && qi === questionIdx) ? currentAnswer : qa)
    );
    setAllAnswers(newAnswers);
    setCurrentAnswer("");

    if (questionIdx < currentPhase.questions.length - 1) {
      setQuestionIdx(i => i + 1);
    } else if (phaseIdx < PHASES_CONFIG.length - 1) {
      setPhaseIdx(i => i + 1);
      setQuestionIdx(0);
    } else {
      setPhase("done");
    }
  };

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
              <h1 className="text-lg font-bold" style={{ color: text }}>Konflikt-Auflösung</h1>
              <p className="text-xs" style={{ color: textSecondary }}>10–15 Minuten · Beziehungen</p>
            </div>
          </div>

          <AnimatePresence mode="wait">

            {/* ── INTRO ── */}
            {phase === "intro" && (
              <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="text-center py-4">
                  <div className="flex justify-center mb-4">
                    <motion.div
                      className="relative w-32 h-16 flex items-center justify-center"
                    >
                      <motion.div
                        className="w-12 h-12 rounded-full flex items-center justify-center text-xl"
                        style={{ background: `${PHASES_CONFIG[0].color}20`, border: `2px solid ${PHASES_CONFIG[0].color}` }}
                        animate={{ x: [-20, -10] }}
                        transition={{ duration: 2, repeat: Infinity, repeatType: "reverse" }}
                      >
                        😤
                      </motion.div>
                      <motion.div
                        className="w-12 h-12 rounded-full flex items-center justify-center text-xl"
                        style={{ background: `${PHASES_CONFIG[2].color}20`, border: `2px solid ${PHASES_CONFIG[2].color}` }}
                        animate={{ x: [20, 10] }}
                        transition={{ duration: 2, repeat: Infinity, repeatType: "reverse" }}
                      >
                        😔
                      </motion.div>
                    </motion.div>
                  </div>
                  <h2 className="text-2xl font-bold mb-3" style={{ color: text }}>Konflikt auflösen</h2>
                  <p className="text-sm leading-relaxed" style={{ color: textSecondary }}>
                    Kein Urteil, keine Schuldzuweisung. Nur drei Schritte: Verstehen, Empathie, Lösung.
                  </p>
                </div>

                <div className="space-y-3">
                  {PHASES_CONFIG.map((p, i) => (
                    <div key={i} className="flex items-center gap-4 p-4 rounded-2xl" style={{ background: cardBg, border: `1px solid ${border}` }}>
                      <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl" style={{ background: `${p.color}15` }}>
                        {p.emoji}
                      </div>
                      <div>
                        <p className="text-sm font-bold" style={{ color: text }}>{p.label}</p>
                        <p className="text-xs" style={{ color: textSecondary }}>{p.desc}</p>
                      </div>
                      <div className="ml-auto w-2 h-8 rounded-full" style={{ background: p.color }} />
                    </div>
                  ))}
                </div>

                <button onClick={() => setPhase("work")} className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2" style={{ background: accentColor }}>
                  Konflikt beschreiben <ChevronRight size={18} />
                </button>
              </motion.div>
            )}

            {/* ── WORK ── */}
            {phase === "work" && (
              <motion.div key={`${phaseIdx}-${questionIdx}`} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-5">
                {/* Progress */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs" style={{ color: textSecondary }}>
                    <span>{Math.round(progress)}% abgeschlossen</span>
                    <span>Schritt {completedSteps + 1} von {totalSteps}</span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)" }}>
                    <motion.div className="h-full rounded-full" style={{ background: currentPhase.color }} animate={{ width: `${progress}%` }} />
                  </div>
                </div>

                {/* Phase indicator */}
                <div className="flex gap-2">
                  {PHASES_CONFIG.map((p, i) => (
                    <div
                      key={i}
                      className="flex-1 py-2 rounded-xl text-center text-xs font-semibold transition-all"
                      style={{
                        background: i === phaseIdx ? `${p.color}20` : (isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)"),
                        color: i === phaseIdx ? p.color : textSecondary,
                        border: `1px solid ${i === phaseIdx ? p.color : border}`,
                      }}
                    >
                      {p.emoji} {p.label}
                    </div>
                  ))}
                </div>

                {/* Question */}
                <div className="rounded-2xl p-5 space-y-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{currentPhase.emoji}</span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: `${currentPhase.color}20`, color: currentPhase.color }}>
                      {currentPhase.label} · Frage {questionIdx + 1}
                    </span>
                  </div>
                  <p className="text-base font-medium" style={{ color: text }}>{currentQuestion}</p>
                  <textarea
                    placeholder="Deine Antwort..."
                    value={currentAnswer}
                    onChange={e => setCurrentAnswer(e.target.value)}
                    rows={4}
                    className="w-full resize-none outline-none bg-transparent text-sm"
                    style={{ color: text, borderTop: `1px solid ${border}`, paddingTop: "1rem", caretColor: currentPhase.color }}
                    autoFocus
                  />
                </div>

                <button
                  onClick={handleNext}
                  className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2"
                  style={{ background: currentPhase.color }}
                >
                  {phaseIdx === PHASES_CONFIG.length - 1 && questionIdx === currentPhase.questions.length - 1
                    ? <><Check size={18} /> Abschließen</>
                    : <><ChevronRight size={18} /> Weiter</>}
                </button>
              </motion.div>
            )}

            {/* ── DONE ── */}
            {phase === "done" && (
              <motion.div key="done" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
                <div className="text-center py-4">
                  <motion.div
                    className="flex justify-center mb-4"
                  >
                    <div className="w-16 h-16 rounded-full flex items-center justify-center text-3xl" style={{ background: `${PHASES_CONFIG[2].color}20` }}>
                      🌱
                    </div>
                  </motion.div>
                  <h2 className="text-2xl font-bold mb-2" style={{ color: text }}>Gut gemacht</h2>
                  <p className="text-sm" style={{ color: textSecondary }}>Du hast den Konflikt aus drei Perspektiven betrachtet.</p>
                </div>

                {PHASES_CONFIG.map((p, pi) => (
                  <div key={pi} className="rounded-2xl p-4 space-y-3" style={{ background: cardBg, border: `1px solid ${border}` }}>
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{p.emoji}</span>
                      <span className="text-sm font-bold" style={{ color: p.color }}>{p.label}</span>
                    </div>
                    {p.questions.map((q, qi) => (
                      allAnswers[pi][qi] && (
                        <div key={qi} className="pl-3" style={{ borderLeft: `2px solid ${p.color}40` }}>
                          <p className="text-xs" style={{ color: textSecondary }}>{q}</p>
                          <p className="text-sm mt-0.5" style={{ color: text }}>{allAnswers[pi][qi]}</p>
                        </div>
                      )
                    ))}
                  </div>
                ))}

                <div className="rounded-2xl p-4" style={{ background: `${PHASES_CONFIG[2].color}10`, border: `1px solid ${PHASES_CONFIG[2].color}30` }}>
                  <p className="text-xs" style={{ color: text }}>
                    💡 Der erste Schritt ist der wichtigste. Was kannst du noch heute tun?
                  </p>
                </div>

                <div className="flex gap-3">
                  <button onClick={() => { setPhase("intro"); setPhaseIdx(0); setQuestionIdx(0); setAllAnswers([["","",""],["","",""],["","",""]]); setCurrentAnswer(""); }} className="flex-1 py-3 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2" style={{ background: cardBg, border: `1px solid ${border}`, color: text }}>
                    <RotateCcw size={15} /> Neu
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
