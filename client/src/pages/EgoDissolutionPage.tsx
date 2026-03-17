/**
 * EgoDissolutionPage – Ego-Dissolution Protokoll
 * Destabilisierende Zen-Koan-Fragen → KI gibt tiefe Reflexionen → Kern-Selbst-Synthese
 * Inspiriert von Non-Duality, Transpersonaler Psychologie und Psychedelik-Therapie-Protokollen
 */
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import { Home, ChevronRight, RotateCcw, Loader2, Send } from "lucide-react";
import AppleSidebar from "@/components/AppleSidebar";

const KOANS = [
  {
    id: "name",
    question: "Wer wärst du, wenn du deinen Namen vergessen hättest?",
    subtext: "Nicht dein Name, nicht deine Rolle – was bleibt?",
    depth: 1,
  },
  {
    id: "roles",
    question: "Leg alle deine Rollen ab. Sohn/Tochter, Partner/in, Beruf, Nationalität. Was ist noch da?",
    subtext: "Stell dir vor, du ziehst sie wie Kleidungsstücke aus.",
    depth: 2,
  },
  {
    id: "story",
    question: "Wenn die Geschichte deines Lebens ein Lügner wäre – was würde dann stimmen?",
    subtext: "Nicht um deine Geschichte zu entwerten. Sondern um zu sehen, was darunter liegt.",
    depth: 3,
  },
  {
    id: "observer",
    question: "Wer beobachtet gerade deine Gedanken? Und wer beobachtet den Beobachter?",
    subtext: "Geh so tief wie möglich. Es gibt keine falsche Antwort.",
    depth: 4,
  },
  {
    id: "fear",
    question: "Was würde passieren, wenn du aufhörst, dich selbst zu schützen?",
    subtext: "Nicht physisch – sondern das Selbstbild, das du verteidigst.",
    depth: 5,
  },
  {
    id: "death",
    question: "Wenn du morgen stirbst – welcher Teil von dir stirbt, und welcher nicht?",
    subtext: "Keine religiöse Antwort nötig. Was fühlt sich unvergänglich an?",
    depth: 6,
  },
  {
    id: "silence",
    question: "Was existiert in dem Moment, bevor ein Gedanke entsteht?",
    subtext: "Halte inne. Atme. Dann antworte.",
    depth: 7,
  },
  {
    id: "core",
    question: "Wenn du alles wärst, was du liebst – und nichts von dem, was du fürchtest – wer wärst du dann?",
    subtext: "Dein Kern-Selbst jenseits aller Konditionierungen.",
    depth: 8,
  },
];

interface QA {
  question: string;
  answer: string;
  reflection: string;
  questionId: string;
}

export default function EgoDissolutionPage() {
  const [, navigate] = useLocation();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { accent } = useThemeColor();
  const accentColor = isDark ? accent.dark : accent.light;

  const bg = isDark ? "#000000" : "#0A0A0A";
  const cardBg = isDark ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.08)";
  const cardBgSolid = isDark ? "#1C1C1E" : "#1A1A1A";
  const text = "#FFFFFF";
  const textSecondary = "rgba(255,255,255,0.45)";
  const border = "rgba(255,255,255,0.1)";

  const [phase, setPhase] = useState<"intro" | "koan" | "reflecting" | "synthesis" | "result">("intro");
  const [currentKoan, setCurrentKoan] = useState(0);
  const [answer, setAnswer] = useState("");
  const [qas, setQas] = useState<QA[]>([]);
  const [synthesis, setSynthesis] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [breathPhase, setBreathPhase] = useState<"in" | "hold" | "out">("in");

  const koan = KOANS[currentKoan];
  const progress = (currentKoan / KOANS.length) * 100;

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) return;
    setPhase("reflecting");
    setLoading(true);
    try {
      const res = await fetch("/api/ego-dissolution/reflexion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: koan.question, answer, questionIndex: currentKoan }),
      });
      const data = await res.json();
      const newQA: QA = {
        question: koan.question,
        answer,
        reflection: data.reflection || "",
        questionId: koan.id,
      };
      const updatedQas = [...qas, newQA];
      setQas(updatedQas);
      setAnswer("");

      if (currentKoan < KOANS.length - 1) {
        setTimeout(() => {
          setCurrentKoan(k => k + 1);
          setPhase("koan");
        }, 4000);
      } else {
        setTimeout(() => generateSynthesis(updatedQas), 4000);
      }
    } catch {
      setError("Verbindungsfehler.");
      setPhase("koan");
    } finally {
      setLoading(false);
    }
  };

  const generateSynthesis = async (allQas: QA[]) => {
    setPhase("synthesis");
    setLoading(true);
    try {
      const answers = allQas.reduce((acc, qa) => ({ ...acc, [qa.questionId]: { question: qa.question, answer: qa.answer } }), {});
      const res = await fetch("/api/ego-dissolution/synthese", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const data = await res.json();
      setSynthesis(data.synthesis || "");
      setPhase("result");
    } catch {
      setError("Verbindungsfehler.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setCurrentKoan(0); setAnswer(""); setQas([]); setSynthesis(""); setError("");
    setPhase("intro");
  };

  // Depth-based color
  const depthColor = `hsl(${260 + (koan?.depth || 1) * 10}, 70%, 65%)`;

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
                <h1 className="text-lg font-bold" style={{ color: text }}>Ego-Dissolution</h1>
                <p className="text-xs" style={{ color: textSecondary }}>Transpersonales Protokoll · 8 Koans</p>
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
              <motion.div key="intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="text-center py-8">
                  <motion.div
                    className="w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center"
                    style={{ background: "radial-gradient(circle, rgba(175,82,222,0.3) 0%, rgba(94,92,230,0.1) 70%, transparent 100%)" }}
                    animate={{ scale: [1, 1.1, 1], opacity: [0.7, 1, 0.7] }}
                    transition={{ duration: 4, repeat: Infinity }}
                  >
                    <span className="text-4xl">◎</span>
                  </motion.div>
                  <h2 className="text-2xl font-bold mb-3" style={{ color: text }}>Wer bist du wirklich?</h2>
                  <p className="text-sm leading-relaxed" style={{ color: textSecondary }}>
                    Dieses Protokoll ist kein Coaching. Es ist eine Reise jenseits deiner Geschichte, deiner Rollen und deines Selbstbildes. 8 Fragen, die dein Ego destabilisieren – um dein Kern-Selbst zu enthüllen.
                  </p>
                </div>

                <div className="rounded-2xl p-5 space-y-3" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: textSecondary }}>Hinweis</p>
                  <p className="text-sm leading-relaxed" style={{ color: text }}>
                    Diese Übung kann ungewohnte Gefühle auslösen – ein Gefühl von Weite, Stille oder kurzer Desorientierung. Das ist normal und ein Zeichen, dass du tiefer gehst als gewöhnlich.
                  </p>
                  <p className="text-xs" style={{ color: textSecondary }}>Empfohlen: Ruhige Umgebung, 20–30 Minuten Zeit.</p>
                </div>

                <button
                  onClick={() => setPhase("koan")}
                  className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2"
                  style={{ background: "linear-gradient(135deg, #AF52DE, #5E5CE6)" }}
                >
                  ◎ Protokoll beginnen
                </button>
              </motion.div>
            )}

            {/* ── KOAN ── */}
            {phase === "koan" && (
              <motion.div key={`koan-${currentKoan}`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">
                {/* Depth Progress */}
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.1)" }}>
                    <motion.div className="h-full rounded-full" style={{ background: depthColor }} animate={{ width: `${progress}%` }} />
                  </div>
                  <span className="text-xs" style={{ color: textSecondary }}>Tiefe {koan.depth}/8</span>
                </div>

                {/* Koan */}
                <div className="text-center py-8 space-y-4">
                  <motion.div
                    className="w-16 h-16 rounded-full mx-auto flex items-center justify-center"
                    style={{ background: `radial-gradient(circle, ${depthColor}30, transparent)`, border: `1px solid ${depthColor}40` }}
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    <span className="text-2xl font-bold" style={{ color: depthColor }}>{koan.depth}</span>
                  </motion.div>
                  <h2 className="text-xl font-bold leading-relaxed" style={{ color: text }}>
                    {koan.question}
                  </h2>
                  <p className="text-sm italic" style={{ color: textSecondary }}>{koan.subtext}</p>
                </div>

                {/* Answer */}
                <div className="rounded-2xl p-5" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <textarea
                    placeholder="Lass die Antwort kommen. Keine Zensur, kein Nachdenken – nur das, was sich zeigt..."
                    value={answer}
                    onChange={e => setAnswer(e.target.value)}
                    rows={5}
                    className="w-full resize-none outline-none bg-transparent text-sm leading-relaxed"
                    style={{ color: text, caretColor: depthColor }}
                    autoFocus
                  />
                </div>

                {error && <p className="text-sm text-center" style={{ color: "#FF3B30" }}>{error}</p>}

                <button
                  onClick={handleSubmitAnswer}
                  disabled={!answer.trim() || loading}
                  className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-40"
                  style={{ background: `linear-gradient(135deg, ${depthColor}80, ${depthColor}40)`, border: `1px solid ${depthColor}60` }}
                >
                  {loading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                  {currentKoan === KOANS.length - 1 ? "Letzte Antwort senden" : "Antwort senden"}
                </button>
              </motion.div>
            )}

            {/* ── REFLECTING ── */}
            {phase === "reflecting" && (
              <motion.div key="reflecting" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                {/* Last QA */}
                {qas.length > 0 && (
                  <div className="space-y-4">
                    <div className="rounded-2xl p-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
                      <p className="text-xs mb-2" style={{ color: textSecondary }}>Deine Antwort</p>
                      <p className="text-sm italic" style={{ color: text }}>"{qas[qas.length - 1].answer}"</p>
                    </div>

                    {loading ? (
                      <div className="text-center py-8 space-y-3">
                        <motion.div
                          className="w-12 h-12 rounded-full mx-auto"
                          style={{ background: "radial-gradient(circle, rgba(175,82,222,0.4), transparent)" }}
                          animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        />
                        <p className="text-sm" style={{ color: textSecondary }}>Der Meister reflektiert...</p>
                      </div>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="rounded-2xl p-5"
                        style={{ background: "rgba(175,82,222,0.1)", border: "1px solid rgba(175,82,222,0.25)" }}
                      >
                        <p className="text-xs font-semibold mb-2" style={{ color: "#BF5AF2" }}>◎ Reflexion</p>
                        <p className="text-sm leading-relaxed" style={{ color: text }}>{qas[qas.length - 1].reflection}</p>
                      </motion.div>
                    )}

                    {!loading && currentKoan < KOANS.length - 1 && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1 }}
                        className="text-center"
                      >
                        <p className="text-xs" style={{ color: textSecondary }}>Nächste Frage erscheint gleich...</p>
                        <div className="flex justify-center gap-1 mt-2">
                          {[0, 1, 2].map(i => (
                            <motion.div
                              key={i}
                              className="w-1.5 h-1.5 rounded-full"
                              style={{ background: "#BF5AF2" }}
                              animate={{ opacity: [0.3, 1, 0.3] }}
                              transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.3 }}
                            />
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </div>
                )}
              </motion.div>
            )}

            {/* ── SYNTHESIS LOADING ── */}
            {phase === "synthesis" && (
              <motion.div key="synthesis" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20 space-y-6">
                <motion.div
                  className="w-32 h-32 rounded-full mx-auto flex items-center justify-center"
                  style={{ background: "radial-gradient(circle, rgba(175,82,222,0.3) 0%, rgba(94,92,230,0.1) 70%, transparent 100%)" }}
                  animate={{ scale: [1, 1.15, 1], rotate: [0, 180, 360] }}
                  transition={{ duration: 6, repeat: Infinity }}
                >
                  <span className="text-5xl">◎</span>
                </motion.div>
                <div>
                  <p className="text-lg font-bold mb-2" style={{ color: text }}>Das Kern-Selbst wird sichtbar...</p>
                  <p className="text-sm" style={{ color: textSecondary }}>8 Antworten werden zur Essenz destilliert</p>
                </div>
                <Loader2 size={28} className="animate-spin mx-auto" style={{ color: "#BF5AF2" }} />
              </motion.div>
            )}

            {/* ── RESULT ── */}
            {phase === "result" && (
              <motion.div key="result" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                <div className="text-center py-4">
                  <motion.div
                    className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center"
                    style={{ background: "radial-gradient(circle, rgba(175,82,222,0.4), rgba(94,92,230,0.2))", border: "1px solid rgba(175,82,222,0.4)" }}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", damping: 10 }}
                  >
                    <span className="text-3xl">◎</span>
                  </motion.div>
                  <h2 className="text-xl font-bold" style={{ color: text }}>Dein Kern-Selbst</h2>
                  <p className="text-xs mt-1" style={{ color: textSecondary }}>Jenseits aller Rollen und Geschichten</p>
                </div>

                {/* Synthesis */}
                <div
                  className="rounded-2xl p-6"
                  style={{ background: "rgba(175,82,222,0.08)", border: "1px solid rgba(175,82,222,0.2)" }}
                >
                  <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: text, fontFamily: "Georgia, serif", lineHeight: 1.9 }}>
                    {synthesis}
                  </p>
                </div>

                {/* Journey Summary */}
                <div className="rounded-2xl p-5 space-y-3" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: textSecondary }}>Deine Reise durch 8 Tiefen</p>
                  {qas.map((qa, i) => (
                    <div key={i} className="py-2" style={{ borderBottom: i < qas.length - 1 ? `1px solid ${border}` : "none" }}>
                      <p className="text-xs font-medium mb-1" style={{ color: textSecondary }}>Tiefe {i + 1}</p>
                      <p className="text-xs italic" style={{ color: text }}>"{qa.answer.length > 80 ? qa.answer.slice(0, 80) + "..." : qa.answer}"</p>
                    </div>
                  ))}
                </div>

                <div className="flex gap-3">
                  <button onClick={reset} className="flex-1 py-3 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2" style={{ background: cardBg, border: `1px solid ${border}`, color: textSecondary }}>
                    <RotateCcw size={15} /> Neue Reise
                  </button>
                  <button onClick={() => navigate("/")} className="flex-1 py-3 rounded-2xl text-sm font-semibold text-white flex items-center justify-center gap-2" style={{ background: "linear-gradient(135deg, #AF52DE, #5E5CE6)" }}>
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
