/**
 * StaerkenAktivierungPage – Stärken entdecken und aktivieren
 * 24 VIA-Charakterstärken, Top-5 identifizieren, Aktivierungsplan erstellen.
 */
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import { Home, Check, RotateCcw, Star, ChevronRight } from "lucide-react";
import AppleSidebar from "@/components/AppleSidebar";

const STRENGTHS = [
  { id: "creativity", emoji: "🎨", label: "Kreativität", desc: "Neue Ideen entwickeln, originell denken" },
  { id: "curiosity", emoji: "🔍", label: "Neugier", desc: "Offen für neue Erfahrungen und Wissen" },
  { id: "judgment", emoji: "⚖️", label: "Urteilsvermögen", desc: "Dinge von allen Seiten betrachten" },
  { id: "love_learning", emoji: "📚", label: "Lernfreude", desc: "Begeisterung fürs Lernen und Entdecken" },
  { id: "perspective", emoji: "🔭", label: "Weisheit", desc: "Anderen helfen, die Welt zu verstehen" },
  { id: "bravery", emoji: "🦁", label: "Mut", desc: "Herausforderungen trotz Angst begegnen" },
  { id: "perseverance", emoji: "💪", label: "Ausdauer", desc: "Aufgaben trotz Hindernissen abschließen" },
  { id: "honesty", emoji: "🪞", label: "Ehrlichkeit", desc: "Authentisch und transparent sein" },
  { id: "zest", emoji: "⚡", label: "Lebensfreude", desc: "Mit Energie und Begeisterung leben" },
  { id: "love", emoji: "❤️", label: "Liebe", desc: "Tiefe gegenseitige Verbindungen schätzen" },
  { id: "kindness", emoji: "🤲", label: "Freundlichkeit", desc: "Anderen helfen und fürsorglich sein" },
  { id: "social_intel", emoji: "🎭", label: "Soziale Intelligenz", desc: "Gefühle und Motive anderer verstehen" },
  { id: "teamwork", emoji: "🤝", label: "Teamgeist", desc: "Als Teil einer Gruppe arbeiten" },
  { id: "fairness", emoji: "🏛️", label: "Fairness", desc: "Alle Menschen gleich behandeln" },
  { id: "leadership", emoji: "🧭", label: "Führungsstärke", desc: "Gruppen organisieren und motivieren" },
  { id: "forgiveness", emoji: "🕊️", label: "Vergebung", desc: "Fehler vergeben und loslassen" },
  { id: "humility", emoji: "🌿", label: "Bescheidenheit", desc: "Eigene Leistungen nicht übertreiben" },
  { id: "prudence", emoji: "🎯", label: "Besonnenheit", desc: "Überlegt handeln, Risiken abwägen" },
  { id: "self_regulation", emoji: "🧘", label: "Selbstregulation", desc: "Gefühle und Verhalten kontrollieren" },
  { id: "beauty", emoji: "🌸", label: "Schönheitssinn", desc: "Schönheit und Exzellenz wahrnehmen" },
  { id: "gratitude", emoji: "🙏", label: "Dankbarkeit", desc: "Gutes im Leben erkennen und schätzen" },
  { id: "hope", emoji: "🌟", label: "Hoffnung", desc: "Positiv in die Zukunft schauen" },
  { id: "humor", emoji: "😄", label: "Humor", desc: "Lachen und Leichtigkeit ins Leben bringen" },
  { id: "spirituality", emoji: "✨", label: "Spiritualität", desc: "Sinn und Verbindung zu etwas Größerem" },
];

const ACTIVATION_QUESTIONS = [
  "Wie kannst du diese Stärke diese Woche in einer neuen Situation einsetzen?",
  "Wann hast du diese Stärke zuletzt wirklich gelebt? Was war das Ergebnis?",
  "Wie könntest du diese Stärke für andere einsetzen?",
];

export default function StaerkenAktivierungPage() {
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

  const [phase, setPhase] = useState<"intro" | "select" | "activate" | "done">("intro");
  const [selected, setSelected] = useState<string[]>([]);
  const [activateIdx, setActivateIdx] = useState(0);
  const [activationAnswers, setActivationAnswers] = useState<{ strength: string; answers: string[] }[]>([]);
  const [currentAnswers, setCurrentAnswers] = useState<string[]>(["", "", ""]);
  const [questionIdx, setQuestionIdx] = useState(0);

  const toggleStrength = (id: string) => {
    if (selected.includes(id)) {
      setSelected(prev => prev.filter(s => s !== id));
    } else if (selected.length < 5) {
      setSelected(prev => [...prev, id]);
    }
  };

  const currentStrength = STRENGTHS.find(s => s.id === selected[activateIdx]);

  const handleNextQuestion = () => {
    if (questionIdx < ACTIVATION_QUESTIONS.length - 1) {
      setQuestionIdx(i => i + 1);
    } else {
      // Save current strength activation
      const newActivation = {
        strength: selected[activateIdx],
        answers: [...currentAnswers],
      };
      const newActivations = [...activationAnswers, newActivation];
      setActivationAnswers(newActivations);
      setCurrentAnswers(["", "", ""]);
      setQuestionIdx(0);

      if (activateIdx < selected.length - 1) {
        setActivateIdx(i => i + 1);
      } else {
        setPhase("done");
      }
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
              <h1 className="text-lg font-bold" style={{ color: text }}>Stärken-Aktivierung</h1>
              <p className="text-xs" style={{ color: textSecondary }}>10–15 Minuten · Positive Psychologie</p>
            </div>
          </div>

          <AnimatePresence mode="wait">

            {/* ── INTRO ── */}
            {phase === "intro" && (
              <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="text-center py-4">
                  <motion.div
                    className="text-6xl mb-4 inline-block"
                    animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    💎
                  </motion.div>
                  <h2 className="text-2xl font-bold mb-3" style={{ color: text }}>Deine Stärken kennen</h2>
                  <p className="text-sm leading-relaxed" style={{ color: textSecondary }}>
                    Basierend auf dem VIA-Charakterstärken-Modell. Wähle deine Top-5 Stärken und erstelle einen konkreten Aktivierungsplan.
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {STRENGTHS.slice(0, 6).map(s => (
                    <div key={s.id} className="rounded-xl p-3 text-center" style={{ background: cardBg, border: `1px solid ${border}` }}>
                      <div className="text-2xl mb-1">{s.emoji}</div>
                      <p className="text-xs font-semibold" style={{ color: text }}>{s.label}</p>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-center" style={{ color: textSecondary }}>... und 18 weitere Stärken</p>
                <button onClick={() => setPhase("select")} className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2" style={{ background: accentColor }}>
                  <Star size={18} /> Top-5 Stärken wählen
                </button>
              </motion.div>
            )}

            {/* ── SELECT ── */}
            {phase === "select" && (
              <motion.div key="select" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold" style={{ color: text }}>Wähle deine Top-5</h2>
                  <span className="text-sm font-bold" style={{ color: selected.length === 5 ? accentColor : textSecondary }}>
                    {selected.length}/5
                  </span>
                </div>
                <p className="text-sm" style={{ color: textSecondary }}>Welche Stärken fühlen sich am echtesten an – nicht was du solltest, sondern was du bist?</p>

                <div className="grid grid-cols-2 gap-2">
                  {STRENGTHS.map(s => {
                    const isSelected = selected.includes(s.id);
                    const isDisabled = !isSelected && selected.length >= 5;
                    return (
                      <motion.button
                        key={s.id}
                        onClick={() => !isDisabled && toggleStrength(s.id)}
                        className="rounded-xl p-3 text-left flex items-center gap-2 transition-all"
                        style={{
                          background: isSelected ? `${accentColor}15` : cardBg,
                          border: `2px solid ${isSelected ? accentColor : border}`,
                          opacity: isDisabled ? 0.4 : 1,
                        }}
                        whileTap={!isDisabled ? { scale: 0.97 } : {}}
                      >
                        <span className="text-xl">{s.emoji}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold truncate" style={{ color: isSelected ? accentColor : text }}>{s.label}</p>
                          <p className="text-xs truncate" style={{ color: textSecondary }}>{s.desc}</p>
                        </div>
                        {isSelected && <Check size={14} style={{ color: accentColor, flexShrink: 0 }} />}
                      </motion.button>
                    );
                  })}
                </div>

                {selected.length === 5 && (
                  <motion.button
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    onClick={() => setPhase("activate")}
                    className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2"
                    style={{ background: accentColor }}
                  >
                    <ChevronRight size={18} /> Stärken aktivieren
                  </motion.button>
                )}
              </motion.div>
            )}

            {/* ── ACTIVATE ── */}
            {phase === "activate" && currentStrength && (
              <motion.div key={`activate-${activateIdx}-${questionIdx}`} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-5">
                {/* Progress */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs" style={{ color: textSecondary }}>
                    <span>Stärke {activateIdx + 1} von {selected.length}</span>
                    <span>Frage {questionIdx + 1} von {ACTIVATION_QUESTIONS.length}</span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)" }}>
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: accentColor }}
                      animate={{ width: `${((activateIdx * 3 + questionIdx + 1) / (selected.length * 3)) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Strength card */}
                <div className="rounded-2xl p-5 text-center" style={{ background: `${accentColor}12`, border: `2px solid ${accentColor}40` }}>
                  <div className="text-4xl mb-2">{currentStrength.emoji}</div>
                  <h2 className="text-xl font-bold" style={{ color: text }}>{currentStrength.label}</h2>
                  <p className="text-sm mt-1" style={{ color: textSecondary }}>{currentStrength.desc}</p>
                </div>

                {/* Question */}
                <div className="rounded-2xl p-5 space-y-3" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <p className="text-sm font-medium" style={{ color: text }}>{ACTIVATION_QUESTIONS[questionIdx]}</p>
                  <textarea
                    placeholder="Deine Antwort..."
                    value={currentAnswers[questionIdx]}
                    onChange={e => {
                      const n = [...currentAnswers];
                      n[questionIdx] = e.target.value;
                      setCurrentAnswers(n);
                    }}
                    rows={3}
                    className="w-full resize-none outline-none bg-transparent text-sm"
                    style={{ color: text, borderTop: `1px solid ${border}`, paddingTop: "0.75rem", caretColor: accentColor }}
                    autoFocus
                  />
                </div>

                <button onClick={handleNextQuestion} className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2" style={{ background: accentColor }}>
                  {activateIdx === selected.length - 1 && questionIdx === ACTIVATION_QUESTIONS.length - 1
                    ? <><Check size={18} /> Aktivierungsplan fertig</>
                    : <><ChevronRight size={18} /> Weiter</>}
                </button>
              </motion.div>
            )}

            {/* ── DONE ── */}
            {phase === "done" && (
              <motion.div key="done" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
                <div className="text-center py-4">
                  <motion.div className="text-5xl mb-3" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 0.8 }}>💎</motion.div>
                  <h2 className="text-2xl font-bold mb-2" style={{ color: text }}>Dein Stärken-Profil</h2>
                  <p className="text-sm" style={{ color: textSecondary }}>Du hast 5 Kernstärken identifiziert und aktiviert.</p>
                </div>

                <div className="flex flex-wrap gap-2 justify-center">
                  {selected.map(id => {
                    const s = STRENGTHS.find(x => x.id === id)!;
                    return (
                      <div key={id} className="flex items-center gap-2 px-3 py-2 rounded-full" style={{ background: `${accentColor}15`, border: `1px solid ${accentColor}40` }}>
                        <span>{s.emoji}</span>
                        <span className="text-sm font-semibold" style={{ color: accentColor }}>{s.label}</span>
                      </div>
                    );
                  })}
                </div>

                {activationAnswers.map((act, i) => {
                  const s = STRENGTHS.find(x => x.id === act.strength)!;
                  return (
                    <div key={i} className="rounded-2xl p-4 space-y-2" style={{ background: cardBg, border: `1px solid ${border}` }}>
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{s.emoji}</span>
                        <span className="text-sm font-bold" style={{ color: text }}>{s.label}</span>
                      </div>
                      {act.answers.map((a, j) => (
                        a && (
                          <div key={j} className="pl-3" style={{ borderLeft: `2px solid ${accentColor}40` }}>
                            <p className="text-xs" style={{ color: textSecondary }}>{ACTIVATION_QUESTIONS[j]}</p>
                            <p className="text-sm mt-0.5" style={{ color: text }}>{a}</p>
                          </div>
                        )
                      ))}
                    </div>
                  );
                })}

                <div className="flex gap-3">
                  <button onClick={() => { setPhase("intro"); setSelected([]); setActivateIdx(0); setActivationAnswers([]); setCurrentAnswers(["","",""]); setQuestionIdx(0); }} className="flex-1 py-3 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2" style={{ background: cardBg, border: `1px solid ${border}`, color: text }}>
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
