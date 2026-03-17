/**
 * GlaubenssatzPage – Glaubenssatz-Dekonstruktor
 * Limitierenden Glaubenssatz eingeben → KI analysiert Ursprung, dekonstruiert ihn
 * und erstellt einen 21-Tage-Aktivierungsplan mit neuem Glaubenssatz
 */
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import { Home, ChevronRight, ChevronLeft, RotateCcw, Loader2, Zap, Check } from "lucide-react";
import AppleSidebar from "@/components/AppleSidebar";

interface Analysis {
  origin_insight: string;
  pattern: string;
  reframe: string;
  reframe_explanation: string;
  daily_affirmation: string;
  week1: string[];
  week2: string[];
  week3: string[];
  somatic_practice: string;
}

const EXCAVATION_STEPS = [
  {
    id: "belief",
    title: "Der Glaubenssatz",
    question: "Was ist dein limitierender Glaubenssatz?",
    placeholder: 'z.B. "Ich bin nicht gut genug", "Ich verdiene keinen Erfolg", "Ich bin zu sensibel"...',
    hint: "Formuliere ihn so, wie er sich in deinem Kopf anfühlt – direkt, roh, unzensiert.",
    rows: 2,
  },
  {
    id: "origin",
    title: "Der Ursprung",
    question: "Woher könnte dieser Glaubenssatz kommen?",
    placeholder: "Welches Erlebnis, welche Person oder welche Situation hat ihn möglicherweise geprägt?",
    hint: "Kein Vorwurf an andere – nur neugierige Erkundung. Was fällt dir spontan ein?",
    rows: 3,
  },
  {
    id: "evidence",
    title: "Die Beweise",
    question: "Welche Beweise hast du für diesen Glaubenssatz gesammelt?",
    placeholder: "Welche Erlebnisse scheinst du immer wieder zu erleben, die ihn bestätigen?",
    hint: "Unser Gehirn sucht aktiv nach Bestätigung. Welche Situationen nutzt du als Beweis?",
    rows: 3,
  },
  {
    id: "cost",
    title: "Der Preis",
    question: "Was kostet dich dieser Glaubenssatz?",
    placeholder: "Was hast du deswegen nicht getan, nicht gewagt, nicht erreicht? Was hat er dir genommen?",
    hint: "Sei ehrlich. Der Schmerz darüber ist der Treibstoff für Veränderung.",
    rows: 3,
  },
];

export default function GlaubenssatzPage() {
  const [, navigate] = useLocation();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { accent } = useThemeColor();
  const accentColor = isDark ? accent.dark : accent.light;

  const bg = isDark ? "#000000" : "#F5F5F3";
  const cardBg = isDark ? "#1C1C1E" : "#FFFFFF";
  const cardBg2 = isDark ? "#2C2C2E" : "#F2F2F7";
  const text = isDark ? "#FFFFFF" : "#1C1C1E";
  const textSecondary = isDark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.45)";
  const border = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)";

  const [phase, setPhase] = useState<"intro" | "excavate" | "generating" | "result" | "plan">("intro");
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeWeek, setActiveWeek] = useState(1);

  const step = EXCAVATION_STEPS[currentStep];
  const currentAnswer = answers[step?.id] || "";
  const progress = ((currentStep) / EXCAVATION_STEPS.length) * 100;

  const handleNext = () => {
    if (!currentAnswer.trim()) return;
    if (currentStep < EXCAVATION_STEPS.length - 1) {
      setCurrentStep(s => s + 1);
    } else {
      analyzeBeliefs();
    }
  };

  const analyzeBeliefs = async () => {
    setPhase("generating");
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/glaubenssatz/analyse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(answers),
      });
      const data = await res.json();
      setAnalysis(data.analysis);
      setPhase("result");
    } catch {
      setError("Verbindungsfehler. Bitte versuche es erneut.");
      setPhase("excavate");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setAnswers({}); setCurrentStep(0); setAnalysis(null); setError("");
    setPhase("intro");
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
                <h1 className="text-lg font-bold" style={{ color: text }}>Glaubenssatz-Dekonstruktor</h1>
                <p className="text-xs" style={{ color: textSecondary }}>CBT + NLP + 21-Tage-Plan · KI-gestützt</p>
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
                <div className="text-center py-6">
                  <motion.div
                    className="text-6xl mb-4 inline-block"
                    animate={{ scale: [1, 1.08, 1], rotate: [0, -5, 5, 0] }}
                    transition={{ duration: 5, repeat: Infinity }}
                  >
                    🔬
                  </motion.div>
                  <h2 className="text-2xl font-bold mb-3" style={{ color: text }}>Belief Archaeology</h2>
                  <p className="text-sm leading-relaxed" style={{ color: textSecondary }}>
                    Limitierende Glaubenssätze sind keine Wahrheiten – sie sind Überzeugungen, die sich irgendwann als Schutz gebildet haben. Wir graben sie aus, verstehen sie, und ersetzen sie durch neue neuronale Pfade.
                  </p>
                </div>

                <div className="rounded-2xl p-5 space-y-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: textSecondary }}>Was dich erwartet</p>
                  {[
                    { step: "1", label: "Ausgrabung", desc: "4 Fragen zur Archäologie deines Glaubenssatzes" },
                    { step: "2", label: "Analyse", desc: "KI dekonstruiert Ursprung, Muster und Kosten" },
                    { step: "3", label: "Reframing", desc: "Neuer, ermächtigender Glaubenssatz wird formuliert" },
                    { step: "4", label: "21-Tage-Plan", desc: "Konkrete tägliche Mikroaktionen zur Verankerung" },
                  ].map((item) => (
                    <div key={item.step} className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold text-white" style={{ background: accentColor }}>
                        {item.step}
                      </div>
                      <div>
                        <p className="text-sm font-semibold" style={{ color: text }}>{item.label}</p>
                        <p className="text-xs" style={{ color: textSecondary }}>{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => setPhase("excavate")}
                  className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2"
                  style={{ background: accentColor }}
                >
                  <Zap size={18} /> Ausgrabung beginnen
                </button>
              </motion.div>
            )}

            {/* ── EXCAVATE ── */}
            {phase === "excavate" && (
              <motion.div key={`step-${currentStep}`} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-5">
                {/* Progress */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs" style={{ color: textSecondary }}>
                    <span>Schicht {currentStep + 1} von {EXCAVATION_STEPS.length}</span>
                    <span className="font-semibold" style={{ color: accentColor }}>{step.title}</span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)" }}>
                    <motion.div className="h-full rounded-full" style={{ background: accentColor }} animate={{ width: `${progress}%` }} transition={{ duration: 0.4 }} />
                  </div>
                </div>

                <div className="rounded-2xl p-5 space-y-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <h2 className="text-lg font-bold" style={{ color: text }}>{step.question}</h2>
                  <p className="text-xs italic" style={{ color: textSecondary }}>{step.hint}</p>
                  <textarea
                    placeholder={step.placeholder}
                    value={currentAnswer}
                    onChange={e => setAnswers(a => ({ ...a, [step.id]: e.target.value }))}
                    rows={step.rows}
                    className="w-full resize-none outline-none bg-transparent text-sm leading-relaxed"
                    style={{ color: text, caretColor: accentColor, borderTop: `1px solid ${border}`, paddingTop: "1rem" }}
                    autoFocus
                  />
                </div>

                {error && <p className="text-sm text-center" style={{ color: "#FF3B30" }}>{error}</p>}

                <div className="flex gap-3">
                  {currentStep > 0 && (
                    <button onClick={() => setCurrentStep(s => s - 1)} className="py-4 px-5 rounded-2xl font-semibold" style={{ background: cardBg, border: `1px solid ${border}`, color: textSecondary }}>
                      <ChevronLeft size={18} />
                    </button>
                  )}
                  <button
                    onClick={handleNext}
                    disabled={!currentAnswer.trim()}
                    className="flex-1 py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-40"
                    style={{ background: accentColor }}
                  >
                    {currentStep === EXCAVATION_STEPS.length - 1 ? (
                      <><Zap size={18} /> Analysieren & Transformieren</>
                    ) : (
                      <>Nächste Schicht <ChevronRight size={18} /></>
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
                  animate={{ scale: [1, 1.1, 1], rotate: [0, 180, 360] }}
                  transition={{ duration: 4, repeat: Infinity }}
                >
                  🔬
                </motion.div>
                <div>
                  <p className="text-lg font-bold mb-2" style={{ color: text }}>Analyse läuft...</p>
                  <p className="text-sm" style={{ color: textSecondary }}>CBT, NLP und Neuroplastizität werden kombiniert</p>
                </div>
                <Loader2 size={28} className="animate-spin mx-auto" style={{ color: accentColor }} />
              </motion.div>
            )}

            {/* ── RESULT ── */}
            {phase === "result" && analysis && (
              <motion.div key="result" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
                {/* Alter Glaubenssatz */}
                <div className="rounded-2xl p-4" style={{ background: "rgba(255,59,48,0.1)", border: "1px solid rgba(255,59,48,0.25)" }}>
                  <p className="text-xs font-semibold mb-1" style={{ color: "#FF3B30" }}>Alter Glaubenssatz</p>
                  <p className="text-sm font-bold line-through" style={{ color: text }}>{answers.belief}</p>
                </div>

                {/* Einsicht */}
                <div className="rounded-2xl p-5" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <p className="text-xs font-semibold mb-2" style={{ color: textSecondary }}>🔍 Ursprungs-Einsicht</p>
                  <p className="text-sm leading-relaxed" style={{ color: text }}>{analysis.origin_insight}</p>
                  <div className="mt-3 pt-3" style={{ borderTop: `1px solid ${border}` }}>
                    <p className="text-xs font-semibold mb-1" style={{ color: textSecondary }}>Das Muster dahinter</p>
                    <p className="text-sm italic" style={{ color: textSecondary }}>{analysis.pattern}</p>
                  </div>
                </div>

                {/* Neuer Glaubenssatz */}
                <motion.div
                  initial={{ scale: 0.95 }}
                  animate={{ scale: 1 }}
                  className="rounded-2xl p-5 text-center"
                  style={{ background: `${accentColor}15`, border: `2px solid ${accentColor}50` }}
                >
                  <p className="text-xs font-semibold mb-2" style={{ color: accentColor }}>✨ Dein neuer Glaubenssatz</p>
                  <p className="text-lg font-bold" style={{ color: text }}>"{analysis.reframe}"</p>
                  <p className="text-xs mt-2 leading-relaxed" style={{ color: textSecondary }}>{analysis.reframe_explanation}</p>
                </motion.div>

                {/* Tägliche Affirmation */}
                <div className="rounded-2xl p-4 text-center" style={{ background: cardBg2, border: `1px solid ${border}` }}>
                  <p className="text-xs font-semibold mb-2" style={{ color: textSecondary }}>🌅 Tägliche Affirmation</p>
                  <p className="text-base font-bold italic" style={{ color: text }}>"{analysis.daily_affirmation}"</p>
                </div>

                {/* Körperübung */}
                <div className="rounded-2xl p-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <p className="text-xs font-semibold mb-2" style={{ color: textSecondary }}>🧘 Somatische Verankerungsübung</p>
                  <p className="text-sm leading-relaxed" style={{ color: text }}>{analysis.somatic_practice}</p>
                </div>

                <button
                  onClick={() => setPhase("plan")}
                  className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2"
                  style={{ background: accentColor }}
                >
                  <ChevronRight size={18} /> 21-Tage-Plan ansehen
                </button>
              </motion.div>
            )}

            {/* ── 21-TAGE-PLAN ── */}
            {phase === "plan" && analysis && (
              <motion.div key="plan" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
                <div className="text-center">
                  <h2 className="text-xl font-bold" style={{ color: text }}>Dein 21-Tage-Aktivierungsplan</h2>
                  <p className="text-xs mt-1" style={{ color: textSecondary }}>21 Tage um neue neuronale Pfade zu verankern</p>
                </div>

                {/* Affirmation Reminder */}
                <div className="rounded-2xl p-4 text-center" style={{ background: `${accentColor}12`, border: `1px solid ${accentColor}30` }}>
                  <p className="text-xs mb-1" style={{ color: accentColor }}>Täglich wiederholen</p>
                  <p className="text-sm font-bold italic" style={{ color: text }}>"{analysis.daily_affirmation}"</p>
                </div>

                {/* Week Tabs */}
                <div className="flex gap-2">
                  {[1, 2, 3].map(w => (
                    <button
                      key={w}
                      onClick={() => setActiveWeek(w)}
                      className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all"
                      style={{
                        background: activeWeek === w ? accentColor : cardBg,
                        color: activeWeek === w ? "white" : textSecondary,
                        border: `1px solid ${activeWeek === w ? accentColor : border}`,
                      }}
                    >
                      Woche {w}
                    </button>
                  ))}
                </div>

                {/* Week Content */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeWeek}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="space-y-3"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: textSecondary }}>
                      {activeWeek === 1 ? "Tage 1–7: Bewusstsein schärfen" : activeWeek === 2 ? "Tage 8–14: Neue Muster etablieren" : "Tage 15–21: Tief verankern"}
                    </p>
                    {(activeWeek === 1 ? analysis.week1 : activeWeek === 2 ? analysis.week2 : analysis.week3).map((action, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="flex items-start gap-3 p-4 rounded-2xl"
                        style={{ background: cardBg, border: `1px solid ${border}` }}
                      >
                        <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: `${accentColor}20` }}>
                          <Check size={12} style={{ color: accentColor }} />
                        </div>
                        <p className="text-sm leading-relaxed" style={{ color: text }}>{action}</p>
                      </motion.div>
                    ))}
                  </motion.div>
                </AnimatePresence>

                <div className="flex gap-3">
                  <button onClick={() => setPhase("result")} className="flex-1 py-3 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2" style={{ background: cardBg, border: `1px solid ${border}`, color: textSecondary }}>
                    <ChevronLeft size={15} /> Analyse
                  </button>
                  <button onClick={reset} className="flex-1 py-3 rounded-2xl text-sm font-semibold text-white flex items-center justify-center gap-2" style={{ background: accentColor }}>
                    <RotateCcw size={15} /> Neuer Glaubenssatz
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
