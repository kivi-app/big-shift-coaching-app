/**
 * MorgenIntentionPage – Tägliche Morgen-Intention
 * Eine Intention setzen, KI hilft sie zu schärfen, Leitstern den ganzen Tag.
 */
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import { Home, ChevronRight, Check, Star, RotateCcw, BookOpen } from "lucide-react";
import AppleSidebar from "@/components/AppleSidebar";

const INTENTION_PROMPTS = [
  "Was möchte ich heute bewusst wählen – statt nur zu reagieren?",
  "Welche Qualität möchte ich heute verkörpern?",
  "Was ist das Eine, das heute wirklich zählt?",
  "Wie möchte ich mich heute fühlen – und was kann ich dafür tun?",
  "Wem möchte ich heute etwas Gutes tun?",
];

const SHARPENING_TIPS = [
  { trigger: (s: string) => s.length < 15, tip: "Deine Intention ist noch sehr kurz. Kannst du sie konkreter formulieren?" },
  { trigger: (s: string) => s.split(" ").length > 20, tip: "Das ist sehr viel. Was ist der Kern davon – in einem Satz?" },
  { trigger: (s: string) => s.toLowerCase().includes("alles") || s.toLowerCase().includes("mehr"), tip: "'Alles' und 'mehr' sind schwer zu greifen. Was genau meinst du damit?" },
  { trigger: (s: string) => !s.includes("ich") && !s.includes("mein"), tip: "Gut! Mach es noch pers\u00f6nlicher - beginne mit 'Ich...'" },
];

interface IntentionEntry {
  date: string;
  intention: string;
  evening?: string;
  completedAt: string;
}

const STORAGE_KEY = "morgen_intention_v1";

function loadEntries(): IntentionEntry[] {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); } catch { return []; }
}

function saveEntry(entry: IntentionEntry) {
  const entries = loadEntries().filter(e => e.date !== entry.date);
  localStorage.setItem(STORAGE_KEY, JSON.stringify([entry, ...entries].slice(0, 90)));
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" });
}

export default function MorgenIntentionPage() {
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

  const [phase, setPhase] = useState<"intro" | "set" | "sharpen" | "star" | "evening" | "archive">("intro");
  const [intention, setIntention] = useState("");
  const [promptIdx] = useState(() => Math.floor(Math.random() * INTENTION_PROMPTS.length));
  const [eveningReflection, setEveningReflection] = useState("");
  const [entries, setEntries] = useState<IntentionEntry[]>([]);
  const todayStr = new Date().toISOString().split("T")[0];
  const todayEntry = entries.find(e => e.date === todayStr);

  useEffect(() => { setEntries(loadEntries()); }, []);

  const tip = SHARPENING_TIPS.find(t => t.trigger(intention));

  const handleSetIntention = () => {
    if (!intention.trim()) return;
    setPhase("sharpen");
  };

  const handleConfirm = () => {
    const entry: IntentionEntry = { date: todayStr, intention: intention.trim(), completedAt: new Date().toISOString() };
    saveEntry(entry);
    setEntries(loadEntries());
    setPhase("star");
  };

  const handleEvening = () => {
    const entry = loadEntries().find(e => e.date === todayStr);
    if (entry) {
      saveEntry({ ...entry, evening: eveningReflection });
      setEntries(loadEntries());
    }
    navigate("/");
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
                <h1 className="text-lg font-bold" style={{ color: text }}>Morgen-Intention</h1>
                <p className="text-xs" style={{ color: textSecondary }}>3–4 Minuten · Fokus & Produktivität</p>
              </div>
            </div>
            <button onClick={() => setPhase("archive")} className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full" style={{ background: cardBg, border: `1px solid ${border}`, color: textSecondary }}>
              <BookOpen size={12} /> Verlauf
            </button>
          </div>

          <AnimatePresence mode="wait">

            {/* ── INTRO ── */}
            {phase === "intro" && (
              <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="text-center py-6">
                  <motion.div
                    className="text-7xl mb-4 inline-block"
                    animate={{ scale: [1, 1.05, 1], rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 4, repeat: Infinity }}
                  >
                    ⭐
                  </motion.div>
                  <h2 className="text-2xl font-bold mb-3" style={{ color: text }}>Guten Morgen</h2>
                  <p className="text-sm leading-relaxed" style={{ color: textSecondary }}>
                    {todayEntry
                      ? `Deine heutige Intention: „${todayEntry.intention}"`
                      : "Was ist das Eine, das heute wirklich zählt? Setze deine Intention – sie wird dein Leitstern für den Tag."}
                  </p>
                </div>

                {todayEntry && (
                  <div className="rounded-2xl p-5 text-center" style={{ background: `${accentColor}12`, border: `2px solid ${accentColor}40` }}>
                    <Star size={20} className="mx-auto mb-2" style={{ color: accentColor }} />
                    <p className="text-base font-bold" style={{ color: text }}>{todayEntry.intention}</p>
                    {!todayEntry.evening && (
                      <button onClick={() => setPhase("evening")} className="mt-3 text-xs font-medium" style={{ color: accentColor }}>
                        Abend-Reflexion hinzufügen →
                      </button>
                    )}
                    {todayEntry.evening && (
                      <p className="mt-2 text-xs" style={{ color: textSecondary }}>Abends: {todayEntry.evening}</p>
                    )}
                  </div>
                )}

                <button
                  onClick={() => { setIntention(""); setPhase("set"); }}
                  className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2"
                  style={{ background: accentColor }}
                >
                  {todayEntry ? <><RotateCcw size={16} /> Neue Intention</> : <><Star size={16} /> Intention setzen</>}
                </button>
              </motion.div>
            )}

            {/* ── SET ── */}
            {phase === "set" && (
              <motion.div key="set" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-5">
                <div className="rounded-2xl p-5 space-y-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <p className="text-sm font-medium italic" style={{ color: textSecondary }}>
                    „{INTENTION_PROMPTS[promptIdx]}"
                  </p>
                  <textarea
                    placeholder="Meine Intention für heute ist..."
                    value={intention}
                    onChange={e => setIntention(e.target.value)}
                    rows={4}
                    className="w-full resize-none outline-none bg-transparent text-base font-medium leading-relaxed"
                    style={{ color: text, caretColor: accentColor, borderTop: `1px solid ${border}`, paddingTop: "1rem" }}
                    autoFocus
                  />
                </div>
                <button
                  onClick={handleSetIntention}
                  disabled={!intention.trim()}
                  className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-40"
                  style={{ background: accentColor }}
                >
                  Intention schärfen <ChevronRight size={18} />
                </button>
              </motion.div>
            )}

            {/* ── SHARPEN ── */}
            {phase === "sharpen" && (
              <motion.div key="sharpen" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-5">
                <div className="text-center">
                  <span className="text-3xl">🔍</span>
                  <h2 className="text-lg font-bold mt-2" style={{ color: text }}>Deine Intention</h2>
                </div>

                <div className="rounded-2xl p-5" style={{ background: `${accentColor}12`, border: `2px solid ${accentColor}40` }}>
                  <p className="text-base font-bold text-center" style={{ color: text }}>„{intention}"</p>
                </div>

                {tip && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-2xl p-4"
                    style={{ background: cardBg, border: `1px solid ${border}` }}
                  >
                    <p className="text-xs font-semibold mb-1" style={{ color: accentColor }}>💡 Coaching-Tipp</p>
                    <p className="text-sm" style={{ color: text }}>{tip.tip}</p>
                    <textarea
                      placeholder="Überarbeitete Intention..."
                      value={intention}
                      onChange={e => setIntention(e.target.value)}
                      rows={2}
                      className="w-full resize-none outline-none bg-transparent text-sm mt-3"
                      style={{ color: text, borderTop: `1px solid ${border}`, paddingTop: "0.75rem", caretColor: accentColor }}
                    />
                  </motion.div>
                )}

                {!tip && (
                  <div className="rounded-2xl p-4 text-center" style={{ background: cardBg, border: `1px solid ${border}` }}>
                    <p className="text-sm" style={{ color: textSecondary }}>✅ Deine Intention klingt klar und fokussiert.</p>
                  </div>
                )}

                <button onClick={handleConfirm} className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2" style={{ background: accentColor }}>
                  <Star size={18} /> Als Leitstern setzen
                </button>
              </motion.div>
            )}

            {/* ── STAR ── */}
            {phase === "star" && (
              <motion.div key="star" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
                <div className="text-center py-8">
                  <motion.div
                    className="text-7xl mb-4 inline-block"
                    animate={{ scale: [1, 1.3, 1], rotate: [0, 180, 360] }}
                    transition={{ duration: 1.5 }}
                  >
                    ⭐
                  </motion.div>
                  <h2 className="text-2xl font-bold mb-2" style={{ color: text }}>Dein Leitstern leuchtet</h2>
                  <p className="text-sm" style={{ color: textSecondary }}>Diese Intention begleitet dich durch den Tag.</p>
                </div>

                <div className="rounded-2xl p-6 text-center" style={{ background: `${accentColor}12`, border: `2px solid ${accentColor}40` }}>
                  <p className="text-lg font-bold" style={{ color: text }}>„{intention}"</p>
                </div>

                <p className="text-xs text-center" style={{ color: textSecondary }}>
                  Komm heute Abend zurück, um zu reflektieren, wie du deine Intention gelebt hast.
                </p>

                <button onClick={() => navigate("/")} className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2" style={{ background: accentColor }}>
                  <Check size={18} /> In den Tag starten
                </button>
              </motion.div>
            )}

            {/* ── EVENING ── */}
            {phase === "evening" && (
              <motion.div key="evening" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
                <div className="text-center">
                  <span className="text-4xl">🌙</span>
                  <h2 className="text-xl font-bold mt-2" style={{ color: text }}>Abend-Reflexion</h2>
                  <p className="text-sm mt-1" style={{ color: textSecondary }}>Deine Intention war: „{todayEntry?.intention}"</p>
                </div>
                <div className="rounded-2xl p-5" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <p className="text-sm font-medium mb-3" style={{ color: textSecondary }}>Wie hast du deine Intention heute gelebt?</p>
                  <textarea
                    placeholder="Kurze Reflexion..."
                    value={eveningReflection}
                    onChange={e => setEveningReflection(e.target.value)}
                    rows={4}
                    className="w-full resize-none outline-none bg-transparent text-sm"
                    style={{ color: text, caretColor: accentColor }}
                    autoFocus
                  />
                </div>
                <button onClick={handleEvening} className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2" style={{ background: accentColor }}>
                  <Check size={18} /> Tag abschließen
                </button>
              </motion.div>
            )}

            {/* ── ARCHIVE ── */}
            {phase === "archive" && (
              <motion.div key="archive" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold" style={{ color: text }}>Intentionen-Verlauf</h2>
                  <button onClick={() => setPhase("intro")} className="text-xs" style={{ color: accentColor }}>← Zurück</button>
                </div>
                {entries.length === 0 ? (
                  <div className="text-center py-12" style={{ color: textSecondary }}>
                    <div className="text-4xl mb-3">⭐</div>
                    <p className="text-sm">Noch keine Intentionen gesetzt.</p>
                  </div>
                ) : (
                  entries.map((e, i) => (
                    <div key={i} className="rounded-2xl p-4 space-y-2" style={{ background: cardBg, border: `1px solid ${border}` }}>
                      <p className="text-xs font-semibold" style={{ color: accentColor }}>{formatDate(e.date)}</p>
                      <p className="text-sm font-bold" style={{ color: text }}>„{e.intention}"</p>
                      {e.evening && <p className="text-xs" style={{ color: textSecondary }}>🌙 {e.evening}</p>}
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
