/**
 * LebensRueckblickPage – Geführter Lebens-Rückblick
 * Lebensphasen, Wendepunkte, Lektionen, Zukunftsvision.
 */
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import { Home, ChevronRight, Check, Plus, Trash2, RotateCcw } from "lucide-react";
import AppleSidebar from "@/components/AppleSidebar";

const LIFE_CHAPTERS = [
  { id: "childhood", emoji: "🌱", label: "Kindheit & Jugend", years: "0–18", color: "#34C759" },
  { id: "young_adult", emoji: "🌿", label: "Junges Erwachsenenalter", years: "18–30", color: "#007AFF" },
  { id: "adult", emoji: "🌳", label: "Erwachsenenalter", years: "30–50", color: "#FF9500" },
  { id: "mature", emoji: "🍂", label: "Reife", years: "50+", color: "#FF3B30" },
];

const REFLECTION_QUESTIONS = [
  { id: "peak", emoji: "⛰️", question: "Was war der bedeutsamste Höhepunkt deines Lebens bis jetzt?" },
  { id: "lesson", emoji: "📖", question: "Was ist die wichtigste Lektion, die du gelernt hast?" },
  { id: "turning", emoji: "🔄", question: "Welcher Wendepunkt hat dein Leben am stärksten verändert?" },
  { id: "proud", emoji: "🏆", question: "Worauf bist du am meisten stolz?" },
  { id: "regret", emoji: "🕰️", question: "Was würdest du deinem jüngeren Ich raten?" },
  { id: "future", emoji: "🌟", question: "Wie soll dein Leben in 10 Jahren aussehen?" },
];

interface ChapterNote {
  chapterId: string;
  highlights: string[];
  challenges: string[];
}

export default function LebensRueckblickPage() {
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

  const [phase, setPhase] = useState<"intro" | "timeline" | "reflection" | "vision" | "done">("intro");
  const [chapterIdx, setChapterIdx] = useState(0);
  const [chapterNotes, setChapterNotes] = useState<ChapterNote[]>(
    LIFE_CHAPTERS.map(c => ({ chapterId: c.id, highlights: [], challenges: [] }))
  );
  const [newHighlight, setNewHighlight] = useState("");
  const [newChallenge, setNewChallenge] = useState("");
  const [reflectionIdx, setReflectionIdx] = useState(0);
  const [reflectionAnswers, setReflectionAnswers] = useState<string[]>(new Array(REFLECTION_QUESTIONS.length).fill(""));
  const [vision, setVision] = useState("");

  const currentChapter = LIFE_CHAPTERS[chapterIdx];
  const currentNote = chapterNotes[chapterIdx];

  const addItem = (type: "highlights" | "challenges", val: string) => {
    if (!val.trim()) return;
    setChapterNotes(prev => prev.map((n, i) =>
      i === chapterIdx ? { ...n, [type]: [...n[type], val.trim()] } : n
    ));
    if (type === "highlights") setNewHighlight("");
    else setNewChallenge("");
  };

  const removeItem = (type: "highlights" | "challenges", idx: number) => {
    setChapterNotes(prev => prev.map((n, i) =>
      i === chapterIdx ? { ...n, [type]: n[type].filter((_, j) => j !== idx) } : n
    ));
  };

  const currentReflection = REFLECTION_QUESTIONS[reflectionIdx];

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
              <h1 className="text-lg font-bold" style={{ color: text }}>Lebens-Rückblick</h1>
              <p className="text-xs" style={{ color: textSecondary }}>20–30 Minuten · Sinn & Perspektive</p>
            </div>
          </div>

          <AnimatePresence mode="wait">

            {/* ── INTRO ── */}
            {phase === "intro" && (
              <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="text-center py-4">
                  {/* Life timeline animation */}
                  <div className="flex justify-center items-center gap-2 mb-6">
                    {LIFE_CHAPTERS.map((c, i) => (
                      <motion.div
                        key={c.id}
                        className="flex flex-col items-center gap-1"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.15 }}
                      >
                        <div className="text-2xl">{c.emoji}</div>
                        {i < LIFE_CHAPTERS.length - 1 && (
                          <div className="w-8 h-0.5 absolute" style={{ background: c.color, transform: `translateX(${i * 48 + 24}px)` }} />
                        )}
                      </motion.div>
                    ))}
                  </div>
                  <h2 className="text-2xl font-bold mb-3" style={{ color: text }}>Deine Lebensgeschichte</h2>
                  <p className="text-sm leading-relaxed" style={{ color: textSecondary }}>
                    Ein tiefer Blick auf dein Leben: Was hat dich geformt? Was hast du gelernt? Wohin geht die Reise?
                  </p>
                </div>

                <div className="space-y-2">
                  {[
                    { emoji: "🗺️", text: "Lebensphasen durchgehen (Highlights & Herausforderungen)" },
                    { emoji: "💡", text: "6 tiefe Reflexionsfragen beantworten" },
                    { emoji: "🌟", text: "Zukunftsvision formulieren" },
                  ].map((s, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: cardBg, border: `1px solid ${border}` }}>
                      <span className="text-xl">{s.emoji}</span>
                      <span className="text-sm" style={{ color: text }}>{s.text}</span>
                    </div>
                  ))}
                </div>

                <button onClick={() => setPhase("timeline")} className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2" style={{ background: accentColor }}>
                  Reise beginnen <ChevronRight size={18} />
                </button>
              </motion.div>
            )}

            {/* ── TIMELINE ── */}
            {phase === "timeline" && (
              <motion.div key={`chapter-${chapterIdx}`} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-5">
                {/* Chapter tabs */}
                <div className="flex gap-1 overflow-x-auto pb-1">
                  {LIFE_CHAPTERS.map((c, i) => (
                    <button
                      key={c.id}
                      onClick={() => setChapterIdx(i)}
                      className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all"
                      style={{
                        background: i === chapterIdx ? c.color : (isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)"),
                        color: i === chapterIdx ? "white" : textSecondary,
                      }}
                    >
                      {c.emoji} {c.label}
                    </button>
                  ))}
                </div>

                <div className="rounded-2xl p-5 space-y-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{currentChapter.emoji}</span>
                    <div>
                      <h2 className="text-lg font-bold" style={{ color: text }}>{currentChapter.label}</h2>
                      <p className="text-xs" style={{ color: textSecondary }}>Alter {currentChapter.years}</p>
                    </div>
                  </div>

                  {/* Highlights */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold" style={{ color: "#34C759" }}>✨ Highlights & Höhepunkte</p>
                    {currentNote.highlights.map((h, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm" style={{ color: text }}>
                        <span className="text-green-500">•</span>
                        <span className="flex-1">{h}</span>
                        <button onClick={() => removeItem("highlights", i)}><Trash2 size={12} style={{ color: textSecondary }} /></button>
                      </div>
                    ))}
                    <div className="flex gap-2">
                      <input
                        placeholder="Highlight hinzufügen..."
                        value={newHighlight}
                        onChange={e => setNewHighlight(e.target.value)}
                        onKeyDown={e => e.key === "Enter" && addItem("highlights", newHighlight)}
                        className="flex-1 text-xs px-3 py-2 rounded-xl outline-none"
                        style={{ background: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)", color: text, border: `1px solid ${border}` }}
                      />
                      <button onClick={() => addItem("highlights", newHighlight)} className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "#34C75920" }}>
                        <Plus size={14} style={{ color: "#34C759" }} />
                      </button>
                    </div>
                  </div>

                  {/* Challenges */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold" style={{ color: "#FF9500" }}>⚡ Herausforderungen & Lektionen</p>
                    {currentNote.challenges.map((c, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm" style={{ color: text }}>
                        <span className="text-orange-500">•</span>
                        <span className="flex-1">{c}</span>
                        <button onClick={() => removeItem("challenges", i)}><Trash2 size={12} style={{ color: textSecondary }} /></button>
                      </div>
                    ))}
                    <div className="flex gap-2">
                      <input
                        placeholder="Herausforderung hinzufügen..."
                        value={newChallenge}
                        onChange={e => setNewChallenge(e.target.value)}
                        onKeyDown={e => e.key === "Enter" && addItem("challenges", newChallenge)}
                        className="flex-1 text-xs px-3 py-2 rounded-xl outline-none"
                        style={{ background: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)", color: text, border: `1px solid ${border}` }}
                      />
                      <button onClick={() => addItem("challenges", newChallenge)} className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "#FF950020" }}>
                        <Plus size={14} style={{ color: "#FF9500" }} />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  {chapterIdx > 0 && (
                    <button onClick={() => setChapterIdx(i => i - 1)} className="flex-1 py-3 rounded-2xl text-sm font-semibold" style={{ background: cardBg, border: `1px solid ${border}`, color: text }}>
                      ← Zurück
                    </button>
                  )}
                  <button
                    onClick={() => {
                      if (chapterIdx < LIFE_CHAPTERS.length - 1) setChapterIdx(i => i + 1);
                      else setPhase("reflection");
                    }}
                    className="flex-1 py-3 rounded-2xl text-sm font-semibold text-white"
                    style={{ background: currentChapter.color }}
                  >
                    {chapterIdx < LIFE_CHAPTERS.length - 1 ? "Nächste Phase →" : "Zur Reflexion →"}
                  </button>
                </div>
              </motion.div>
            )}

            {/* ── REFLECTION ── */}
            {phase === "reflection" && (
              <motion.div key={`reflection-${reflectionIdx}`} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-5">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs" style={{ color: textSecondary }}>
                    <span>Reflexion {reflectionIdx + 1} von {REFLECTION_QUESTIONS.length}</span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)" }}>
                    <motion.div className="h-full rounded-full" style={{ background: accentColor }} animate={{ width: `${((reflectionIdx + 1) / REFLECTION_QUESTIONS.length) * 100}%` }} />
                  </div>
                </div>

                <div className="rounded-2xl p-6 space-y-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <div className="text-center">
                    <motion.div className="text-4xl mb-3" animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity }}>
                      {currentReflection.emoji}
                    </motion.div>
                  </div>
                  <p className="text-base font-medium text-center" style={{ color: text }}>{currentReflection.question}</p>
                  <textarea
                    placeholder="Nimm dir Zeit für diese Frage..."
                    value={reflectionAnswers[reflectionIdx]}
                    onChange={e => {
                      const n = [...reflectionAnswers];
                      n[reflectionIdx] = e.target.value;
                      setReflectionAnswers(n);
                    }}
                    rows={5}
                    className="w-full resize-none outline-none bg-transparent text-sm"
                    style={{ color: text, borderTop: `1px solid ${border}`, paddingTop: "1rem", caretColor: accentColor }}
                    autoFocus
                  />
                </div>

                <button
                  onClick={() => {
                    if (reflectionIdx < REFLECTION_QUESTIONS.length - 1) setReflectionIdx(i => i + 1);
                    else setPhase("vision");
                  }}
                  className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2"
                  style={{ background: accentColor }}
                >
                  {reflectionIdx < REFLECTION_QUESTIONS.length - 1 ? <><ChevronRight size={18} /> Weiter</> : <><ChevronRight size={18} /> Zur Zukunftsvision</>}
                </button>
              </motion.div>
            )}

            {/* ── VISION ── */}
            {phase === "vision" && (
              <motion.div key="vision" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-5">
                <div className="text-center">
                  <span className="text-4xl">🌟</span>
                  <h2 className="text-xl font-bold mt-2" style={{ color: text }}>Deine Zukunftsvision</h2>
                  <p className="text-sm mt-1" style={{ color: textSecondary }}>Basierend auf allem, was du erkundet hast: Wie soll dein Leben aussehen?</p>
                </div>
                <div className="rounded-2xl p-5" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <textarea
                    placeholder="Schreibe deine Vision in der Gegenwart: Ich lebe in... Ich tue... Ich fühle... Ich bin..."
                    value={vision}
                    onChange={e => setVision(e.target.value)}
                    rows={8}
                    className="w-full resize-none outline-none bg-transparent text-sm leading-relaxed"
                    style={{ color: text, caretColor: accentColor }}
                    autoFocus
                  />
                </div>
                <button
                  onClick={() => setPhase("done")}
                  className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2"
                  style={{ background: accentColor }}
                >
                  <Check size={18} /> Rückblick abschließen
                </button>
              </motion.div>
            )}

            {/* ── DONE ── */}
            {phase === "done" && (
              <motion.div key="done" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
                <div className="text-center py-4">
                  <motion.div className="text-5xl mb-3" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 1 }}>🌳</motion.div>
                  <h2 className="text-2xl font-bold mb-2" style={{ color: text }}>Deine Lebensgeschichte</h2>
                  <p className="text-sm" style={{ color: textSecondary }}>Du hast dein Leben aus der Vogelperspektive betrachtet.</p>
                </div>

                {/* Timeline summary */}
                <div className="space-y-3">
                  {LIFE_CHAPTERS.map((c, i) => {
                    const note = chapterNotes[i];
                    if (note.highlights.length === 0 && note.challenges.length === 0) return null;
                    return (
                      <div key={c.id} className="rounded-2xl p-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
                        <div className="flex items-center gap-2 mb-2">
                          <span>{c.emoji}</span>
                          <span className="text-sm font-bold" style={{ color: c.color }}>{c.label}</span>
                        </div>
                        {note.highlights.map((h, j) => <p key={j} className="text-xs" style={{ color: text }}>✨ {h}</p>)}
                        {note.challenges.map((ch, j) => <p key={j} className="text-xs" style={{ color: textSecondary }}>⚡ {ch}</p>)}
                      </div>
                    );
                  })}
                </div>

                {/* Key reflections */}
                <div className="rounded-2xl p-4 space-y-3" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <p className="text-xs font-semibold" style={{ color: accentColor }}>Deine Erkenntnisse</p>
                  {REFLECTION_QUESTIONS.map((q, i) => (
                    reflectionAnswers[i] && (
                      <div key={i} className="pl-3" style={{ borderLeft: `2px solid ${accentColor}40` }}>
                        <p className="text-xs" style={{ color: textSecondary }}>{q.emoji} {q.question}</p>
                        <p className="text-sm mt-0.5" style={{ color: text }}>{reflectionAnswers[i]}</p>
                      </div>
                    )
                  ))}
                </div>

                {vision && (
                  <div className="rounded-2xl p-4" style={{ background: `${accentColor}10`, border: `1px solid ${accentColor}30` }}>
                    <p className="text-xs font-semibold mb-2" style={{ color: accentColor }}>🌟 Deine Zukunftsvision</p>
                    <p className="text-sm" style={{ color: text }}>{vision}</p>
                  </div>
                )}

                <div className="flex gap-3">
                  <button onClick={() => { setPhase("intro"); setChapterIdx(0); setChapterNotes(LIFE_CHAPTERS.map(c => ({ chapterId: c.id, highlights: [], challenges: [] }))); setReflectionIdx(0); setReflectionAnswers(new Array(REFLECTION_QUESTIONS.length).fill("")); setVision(""); }} className="flex-1 py-3 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2" style={{ background: cardBg, border: `1px solid ${border}`, color: text }}>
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
