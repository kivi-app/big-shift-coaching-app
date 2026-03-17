/**
 * InnererRatPage – Dein persönlicher Innerer Rat
 * User gibt Problem ein → KI schlägt 5 Persönlichkeiten vor (3 Experten + 2 ungewöhnliche)
 * → User wählt eine aus → KI gibt Rat in der Stimme dieser Person
 */
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import { Home, ChevronRight, RotateCcw, Loader2, Users, MessageSquare, Sparkles } from "lucide-react";
import AppleSidebar from "@/components/AppleSidebar";

interface Personality {
  name: string;
  title: string;
  era: string;
  type: "expert" | "unusual";
  why: string;
  perspective: string;
  emoji: string;
}

export default function InnererRatPage() {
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

  const [phase, setPhase] = useState<"input" | "choosing" | "selected" | "advice" | "question">("input");
  const [problem, setProblem] = useState("");
  const [personalities, setPersonalities] = useState<Personality[]>([]);
  const [selected, setSelected] = useState<Personality | null>(null);
  const [advice, setAdvice] = useState("");
  const [question, setQuestion] = useState("");
  const [followupAdvice, setFollowupAdvice] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchPersonalities = async () => {
    if (!problem.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/innerer-rat/persoenlichkeiten", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ problem }),
      });
      const data = await res.json();
      setPersonalities(data.personalities || []);
      setPhase("choosing");
    } catch {
      setError("Verbindungsfehler. Bitte versuche es erneut.");
    } finally {
      setLoading(false);
    }
  };

  const fetchAdvice = async (person: Personality, q?: string) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/innerer-rat/rat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ problem, person, question: q }),
      });
      const data = await res.json();
      if (q) {
        setFollowupAdvice(data.advice || "");
        setPhase("question");
      } else {
        setAdvice(data.advice || "");
        setPhase("advice");
      }
    } catch {
      setError("Verbindungsfehler. Bitte versuche es erneut.");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPerson = (p: Personality) => {
    setSelected(p);
    setPhase("selected");
    fetchAdvice(p);
  };

  const handleAskQuestion = () => {
    if (!question.trim() || !selected) return;
    fetchAdvice(selected, question);
  };

  const reset = () => {
    setProblem(""); setPersonalities([]); setSelected(null);
    setAdvice(""); setQuestion(""); setFollowupAdvice(""); setError("");
    setPhase("input");
  };

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: bg }}>
      <AppleSidebar />
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto px-4 py-8 pb-24">

          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <button onClick={() => navigate("/")} className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: cardBg, border: `1px solid ${border}` }}>
                <Home size={16} style={{ color: textSecondary }} />
              </button>
              <div>
                <h1 className="text-lg font-bold" style={{ color: text }}>Innerer Rat</h1>
                <p className="text-xs" style={{ color: textSecondary }}>5 Weisheitsträger · KI-gestützt</p>
              </div>
            </div>
            {phase !== "input" && (
              <button onClick={reset} className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full" style={{ background: cardBg, border: `1px solid ${border}`, color: textSecondary }}>
                <RotateCcw size={12} /> Neu starten
              </button>
            )}
          </div>

          <AnimatePresence mode="wait">

            {/* ── PHASE: INPUT ── */}
            {phase === "input" && (
              <motion.div key="input" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="text-center py-6">
                  <motion.div
                    className="text-6xl mb-4 inline-block"
                    animate={{ rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 6, repeat: Infinity }}
                  >
                    🏛️
                  </motion.div>
                  <h2 className="text-2xl font-bold mb-3" style={{ color: text }}>Dein innerer Rat</h2>
                  <p className="text-sm leading-relaxed max-w-md mx-auto" style={{ color: textSecondary }}>
                    Beschreibe dein Problem oder deine Herausforderung. Die KI wählt 5 weise Persönlichkeiten aus – 3 Experten mit direkter Nähe zu deinem Thema und 2 überraschende Stimmen aus anderen Welten.
                  </p>
                </div>

                <div className="rounded-2xl p-5 space-y-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: textSecondary }}>
                    Dein Problem oder deine Herausforderung
                  </label>
                  <textarea
                    placeholder="z.B. Ich stehe vor einer wichtigen Karriereentscheidung und weiß nicht, ob ich meinen sicheren Job aufgeben soll um mein eigenes Unternehmen zu gründen..."
                    value={problem}
                    onChange={e => setProblem(e.target.value)}
                    rows={5}
                    className="w-full resize-none outline-none bg-transparent text-sm leading-relaxed"
                    style={{ color: text, caretColor: accentColor, borderTop: `1px solid ${border}`, paddingTop: "1rem" }}
                    autoFocus
                  />
                  <div className="text-right text-xs" style={{ color: textSecondary }}>{problem.length} Zeichen</div>
                </div>

                {error && <p className="text-sm text-center" style={{ color: "#FF3B30" }}>{error}</p>}

                <button
                  onClick={fetchPersonalities}
                  disabled={!problem.trim() || loading}
                  className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-40"
                  style={{ background: accentColor }}
                >
                  {loading ? <><Loader2 size={18} className="animate-spin" /> Rat wird zusammengestellt...</> : <><Users size={18} /> Meinen Rat zusammenstellen</>}
                </button>
              </motion.div>
            )}

            {/* ── PHASE: CHOOSING ── */}
            {phase === "choosing" && (
              <motion.div key="choosing" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-5">
                <div className="text-center mb-6">
                  <h2 className="text-xl font-bold mb-2" style={{ color: text }}>Dein innerer Rat ist versammelt</h2>
                  <p className="text-sm" style={{ color: textSecondary }}>Wähle eine Stimme, die du zuerst hören möchtest</p>
                </div>

                {/* Problem-Zusammenfassung */}
                <div className="rounded-2xl p-4" style={{ background: `${accentColor}12`, border: `1px solid ${accentColor}30` }}>
                  <p className="text-xs font-semibold mb-1" style={{ color: accentColor }}>Dein Thema</p>
                  <p className="text-sm" style={{ color: text }}>{problem.length > 120 ? problem.slice(0, 120) + "..." : problem}</p>
                </div>

                {/* Experten */}
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: textSecondary }}>
                    🎯 Experten mit direkter Nähe zum Thema
                  </div>
                  <div className="space-y-3">
                    {personalities.filter(p => p.type === "expert").map((p, i) => (
                      <PersonCard key={i} person={p} onSelect={handleSelectPerson} isDark={isDark} cardBg={cardBg} text={text} textSecondary={textSecondary} border={border} accentColor={accentColor} />
                    ))}
                  </div>
                </div>

                {/* Ungewöhnliche */}
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: textSecondary }}>
                    ✨ Ungewöhnliche Wahl – Überraschende Perspektiven
                  </div>
                  <div className="space-y-3">
                    {personalities.filter(p => p.type === "unusual").map((p, i) => (
                      <PersonCard key={i} person={p} onSelect={handleSelectPerson} isDark={isDark} cardBg={cardBg} text={text} textSecondary={textSecondary} border={border} accentColor={accentColor} unusual />
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── PHASE: SELECTED / LOADING ── */}
            {phase === "selected" && (
              <motion.div key="selected" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-16 space-y-4">
                <motion.div
                  className="text-6xl inline-block"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  {selected?.emoji}
                </motion.div>
                <p className="text-lg font-bold" style={{ color: text }}>{selected?.name} denkt nach...</p>
                <p className="text-sm" style={{ color: textSecondary }}>Die Weisheit von {selected?.era} wird für dich destilliert</p>
                <Loader2 size={24} className="animate-spin mx-auto mt-4" style={{ color: accentColor }} />
              </motion.div>
            )}

            {/* ── PHASE: ADVICE ── */}
            {phase === "advice" && selected && (
              <motion.div key="advice" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-5">
                {/* Person-Header */}
                <div className="flex items-center gap-4 p-4 rounded-2xl" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <div className="text-4xl">{selected.emoji}</div>
                  <div>
                    <p className="font-bold" style={{ color: text }}>{selected.name}</p>
                    <p className="text-xs" style={{ color: textSecondary }}>{selected.title} · {selected.era}</p>
                  </div>
                </div>

                {/* Rat */}
                <div className="rounded-2xl p-5" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <div className="flex items-center gap-2 mb-3">
                    <MessageSquare size={14} style={{ color: accentColor }} />
                    <span className="text-xs font-semibold" style={{ color: accentColor }}>Rat von {selected.name}</span>
                  </div>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: text }}>{advice}</p>
                </div>

                {/* Frage stellen */}
                <div className="rounded-2xl p-5 space-y-3" style={{ background: cardBg2, border: `1px solid ${border}` }}>
                  <p className="text-xs font-semibold" style={{ color: textSecondary }}>Hast du eine konkrete Frage an {selected.name.split(" ")[0]}?</p>
                  <textarea
                    placeholder={`Was würdest du ${selected.name.split(" ")[0]} fragen?`}
                    value={question}
                    onChange={e => setQuestion(e.target.value)}
                    rows={2}
                    className="w-full resize-none outline-none bg-transparent text-sm"
                    style={{ color: text, caretColor: accentColor }}
                  />
                  <button
                    onClick={handleAskQuestion}
                    disabled={!question.trim() || loading}
                    className="w-full py-3 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-40"
                    style={{ background: accentColor }}
                  >
                    {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                    Frage stellen
                  </button>
                </div>

                {/* Andere Stimme wählen */}
                <button
                  onClick={() => setPhase("choosing")}
                  className="w-full py-3 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2"
                  style={{ background: cardBg, border: `1px solid ${border}`, color: textSecondary }}
                >
                  <Users size={16} /> Andere Stimme wählen
                </button>
              </motion.div>
            )}

            {/* ── PHASE: QUESTION FOLLOWUP ── */}
            {phase === "question" && selected && (
              <motion.div key="question" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-5">
                <div className="flex items-center gap-4 p-4 rounded-2xl" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <div className="text-4xl">{selected.emoji}</div>
                  <div>
                    <p className="font-bold" style={{ color: text }}>{selected.name}</p>
                    <p className="text-xs" style={{ color: textSecondary }}>antwortet auf deine Frage</p>
                  </div>
                </div>

                <div className="rounded-2xl p-4" style={{ background: `${accentColor}10`, border: `1px solid ${accentColor}25` }}>
                  <p className="text-xs font-semibold mb-1" style={{ color: accentColor }}>Deine Frage</p>
                  <p className="text-sm italic" style={{ color: text }}>"{question}"</p>
                </div>

                <div className="rounded-2xl p-5" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: text }}>{followupAdvice}</p>
                </div>

                <div className="flex gap-3">
                  <button onClick={() => setPhase("advice")} className="flex-1 py-3 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2" style={{ background: cardBg, border: `1px solid ${border}`, color: textSecondary }}>
                    <ChevronRight size={15} className="rotate-180" /> Zurück
                  </button>
                  <button onClick={() => setPhase("choosing")} className="flex-1 py-3 rounded-2xl text-sm font-semibold text-white flex items-center justify-center gap-2" style={{ background: accentColor }}>
                    <Users size={15} /> Andere Stimme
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

function PersonCard({ person, onSelect, isDark, cardBg, text, textSecondary, border, accentColor, unusual }: {
  person: Personality;
  onSelect: (p: Personality) => void;
  isDark: boolean;
  cardBg: string;
  text: string;
  textSecondary: string;
  border: string;
  accentColor: string;
  unusual?: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onSelect(person)}
      style={{
        background: hovered ? (isDark ? "#2C2C2E" : "#F8F8F8") : cardBg,
        border: `1px solid ${hovered ? accentColor + "60" : border}`,
        borderRadius: 16,
        padding: "16px",
        cursor: "pointer",
        transition: "all 0.2s ease",
        transform: hovered ? "translateX(4px)" : "translateX(0)",
      }}
    >
      <div className="flex items-start gap-3">
        <div className="text-3xl flex-shrink-0">{person.emoji}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-bold text-sm" style={{ color: text }}>{person.name}</span>
            {unusual && (
              <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: `${accentColor}20`, color: accentColor }}>
                Überraschend
              </span>
            )}
          </div>
          <p className="text-xs mb-2" style={{ color: textSecondary }}>{person.title} · {person.era}</p>
          <p className="text-xs italic leading-relaxed" style={{ color: textSecondary }}>"{person.perspective}"</p>
          <p className="text-xs mt-2 font-medium" style={{ color: accentColor }}>→ {person.why}</p>
        </div>
        <ChevronRight size={16} style={{ color: textSecondary, flexShrink: 0, marginTop: 2, opacity: hovered ? 1 : 0.4 }} />
      </div>
    </motion.div>
  );
}
