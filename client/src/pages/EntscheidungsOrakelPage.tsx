/**
 * EntscheidungsOrakelPage – 3-Perspektiven Entscheidungshilfe
 * Verstand (Pro/Contra), Bauchgefühl (Körperreaktion), Zukunfts-Ich (5-Jahres-Blick)
 */
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import { Home, ChevronRight, Plus, Trash2, Check, RotateCcw } from "lucide-react";
import AppleSidebar from "@/components/AppleSidebar";

const PERSPECTIVES = [
  { id: "mind", emoji: "🧠", label: "Der Verstand", color: "#007AFF", desc: "Fakten, Argumente, Logik" },
  { id: "gut", emoji: "🫀", label: "Das Bauchgefühl", color: "#FF3B30", desc: "Körperreaktion, Intuition" },
  { id: "future", emoji: "🔭", label: "Das Zukunfts-Ich", color: "#34C759", desc: "In 5 Jahren – wie fühlt sich das an?" },
];

const BODY_REACTIONS = [
  { label: "Erleichterung", emoji: "😮‍💨", value: 2 },
  { label: "Aufregung", emoji: "⚡", value: 2 },
  { label: "Freude", emoji: "😊", value: 2 },
  { label: "Neutral", emoji: "😐", value: 0 },
  { label: "Unbehagen", emoji: "😟", value: -1 },
  { label: "Angst", emoji: "😨", value: -2 },
  { label: "Widerstand", emoji: "🚫", value: -2 },
];

interface ProsConsItem { text: string; id: number }

export default function EntscheidungsOrakelPage() {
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

  const [phase, setPhase] = useState<"intro" | "decision" | "mind" | "gut" | "future" | "result">("intro");
  const [decisionText, setDecisionText] = useState("");
  const [optionA, setOptionA] = useState("");
  const [optionB, setOptionB] = useState("");
  const [prosA, setProsA] = useState<ProsConsItem[]>([]);
  const [consA, setConsA] = useState<ProsConsItem[]>([]);
  const [prosB, setProsB] = useState<ProsConsItem[]>([]);
  const [consB, setConsB] = useState<ProsConsItem[]>([]);
  const [newPro, setNewPro] = useState("");
  const [newCon, setNewCon] = useState("");
  const [gutA, setGutA] = useState<string>("");
  const [gutB, setGutB] = useState<string>("");
  const [futureA, setFutureA] = useState("");
  const [futureB, setFutureB] = useState("");
  let counter = 0;

  const addItem = (list: ProsConsItem[], setter: (v: ProsConsItem[]) => void, val: string) => {
    if (!val.trim()) return;
    setter([...list, { text: val.trim(), id: Date.now() + counter++ }]);
  };

  const removeItem = (list: ProsConsItem[], setter: (v: ProsConsItem[]) => void, id: number) => {
    setter(list.filter(i => i.id !== id));
  };

  // Score calculation
  const mindScoreA = prosA.length - consA.length;
  const mindScoreB = prosB.length - consB.length;
  const gutScoreA = BODY_REACTIONS.find(r => r.label === gutA)?.value ?? 0;
  const gutScoreB = BODY_REACTIONS.find(r => r.label === gutB)?.value ?? 0;
  const futureScoreA = futureA.length > 20 ? 1 : 0;
  const futureScoreB = futureB.length > 20 ? 1 : 0;
  const totalA = mindScoreA + gutScoreA + futureScoreA;
  const totalB = mindScoreB + gutScoreB + futureScoreB;
  const winner: "A" | "B" | "tie" = totalA > totalB ? "A" : totalB > totalA ? "B" : "tie";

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
              <h1 className="text-lg font-bold" style={{ color: text }}>Entscheidungs-Orakel</h1>
              <p className="text-xs" style={{ color: textSecondary }}>5–8 Minuten · Entscheidungsfindung</p>
            </div>
          </div>

          <AnimatePresence mode="wait">

            {/* ── INTRO ── */}
            {phase === "intro" && (
              <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="text-center py-4">
                  <motion.div className="text-6xl mb-4" animate={{ rotate: [0, 5, -5, 0] }} transition={{ duration: 3, repeat: Infinity }}>🔮</motion.div>
                  <h2 className="text-2xl font-bold mb-3" style={{ color: text }}>Das Orakel der 3 Perspektiven</h2>
                  <p className="text-sm leading-relaxed" style={{ color: textSecondary }}>
                    Jede schwierige Entscheidung hat drei Stimmen: den Verstand, das Bauchgefühl und das Zukunfts-Ich. Wir hören alle drei an.
                  </p>
                </div>
                <div className="space-y-3">
                  {PERSPECTIVES.map(p => (
                    <div key={p.id} className="flex items-center gap-3 p-4 rounded-2xl" style={{ background: cardBg, border: `1px solid ${border}` }}>
                      <span className="text-2xl">{p.emoji}</span>
                      <div>
                        <p className="text-sm font-bold" style={{ color: text }}>{p.label}</p>
                        <p className="text-xs" style={{ color: textSecondary }}>{p.desc}</p>
                      </div>
                      <div className="ml-auto w-3 h-3 rounded-full" style={{ background: p.color }} />
                    </div>
                  ))}
                </div>
                <button onClick={() => setPhase("decision")} className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2" style={{ background: accentColor }}>
                  Entscheidung eingeben <ChevronRight size={18} />
                </button>
              </motion.div>
            )}

            {/* ── DECISION INPUT ── */}
            {phase === "decision" && (
              <motion.div key="decision" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-5">
                <h2 className="text-xl font-bold" style={{ color: text }}>Welche Entscheidung steht an?</h2>
                <div className="rounded-2xl p-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <textarea
                    placeholder="z.B. Soll ich den Job wechseln?"
                    value={decisionText}
                    onChange={e => setDecisionText(e.target.value)}
                    rows={3}
                    className="w-full resize-none outline-none bg-transparent text-sm"
                    style={{ color: text, caretColor: accentColor }}
                    autoFocus
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold" style={{ color: textSecondary }}>Option A</label>
                    <input
                      placeholder="z.B. Ja, wechseln"
                      value={optionA}
                      onChange={e => setOptionA(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl outline-none text-sm"
                      style={{ background: cardBg, border: `1px solid ${border}`, color: text }}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold" style={{ color: textSecondary }}>Option B</label>
                    <input
                      placeholder="z.B. Nein, bleiben"
                      value={optionB}
                      onChange={e => setOptionB(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl outline-none text-sm"
                      style={{ background: cardBg, border: `1px solid ${border}`, color: text }}
                    />
                  </div>
                </div>
                <button
                  onClick={() => setPhase("mind")}
                  disabled={!decisionText.trim() || !optionA.trim() || !optionB.trim()}
                  className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-40"
                  style={{ background: accentColor }}
                >
                  🧠 Verstand befragen <ChevronRight size={18} />
                </button>
              </motion.div>
            )}

            {/* ── MIND ── */}
            {phase === "mind" && (
              <motion.div key="mind" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-5">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🧠</span>
                  <div>
                    <h2 className="text-lg font-bold" style={{ color: text }}>Der Verstand spricht</h2>
                    <p className="text-xs" style={{ color: textSecondary }}>Pro & Contra für jede Option</p>
                  </div>
                </div>
                {[{ label: optionA, pros: prosA, cons: consA, setPros: setProsA, setCons: setConsA },
                  { label: optionB, pros: prosB, cons: consB, setPros: setProsB, setCons: setConsB }].map((opt, oi) => (
                  <div key={oi} className="rounded-2xl p-4 space-y-3" style={{ background: cardBg, border: `1px solid ${border}` }}>
                    <p className="text-sm font-bold" style={{ color: text }}>Option {oi === 0 ? "A" : "B"}: {opt.label}</p>
                    <div className="grid grid-cols-2 gap-3">
                      {[{ label: "Pro ✅", list: opt.pros, setList: opt.setPros, isPos: true },
                        { label: "Contra ❌", list: opt.cons, setList: opt.setCons, isPos: false }].map((side, si) => (
                        <div key={si} className="space-y-2">
                          <p className="text-xs font-semibold" style={{ color: textSecondary }}>{side.label}</p>
                          {side.list.map(item => (
                            <div key={item.id} className="flex items-center gap-1 text-xs" style={{ color: text }}>
                              <span className="flex-1">{item.text}</span>
                              <button onClick={() => removeItem(side.list, side.setList, item.id)}><Trash2 size={10} style={{ color: textSecondary }} /></button>
                            </div>
                          ))}
                          <div className="flex gap-1">
                            <input
                              placeholder="Hinzufügen..."
                              className="flex-1 text-xs px-2 py-1 rounded-lg outline-none"
                              style={{ background: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)", color: text, border: `1px solid ${border}` }}
                              onKeyDown={e => {
                                if (e.key === "Enter") {
                                  addItem(side.list, side.setList, (e.target as HTMLInputElement).value);
                                  (e.target as HTMLInputElement).value = "";
                                }
                              }}
                            />
                            <button
                              className="w-6 h-6 rounded-lg flex items-center justify-center"
                              style={{ background: `${accentColor}20` }}
                              onClick={e => {
                                const input = (e.currentTarget.previousSibling as HTMLInputElement);
                                addItem(side.list, side.setList, input.value);
                                input.value = "";
                              }}
                            >
                              <Plus size={10} style={{ color: accentColor }} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
                <button onClick={() => setPhase("gut")} className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2" style={{ background: accentColor }}>
                  🫀 Bauchgefühl befragen <ChevronRight size={18} />
                </button>
              </motion.div>
            )}

            {/* ── GUT ── */}
            {phase === "gut" && (
              <motion.div key="gut" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-5">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🫀</span>
                  <div>
                    <h2 className="text-lg font-bold" style={{ color: text }}>Das Bauchgefühl spricht</h2>
                    <p className="text-xs" style={{ color: textSecondary }}>Schließe die Augen. Stell dir jede Option vor. Was spürst du?</p>
                  </div>
                </div>
                {[{ label: optionA, val: gutA, setVal: setGutA }, { label: optionB, val: gutB, setVal: setGutB }].map((opt, oi) => (
                  <div key={oi} className="rounded-2xl p-4 space-y-3" style={{ background: cardBg, border: `1px solid ${border}` }}>
                    <p className="text-sm font-bold" style={{ color: text }}>Option {oi === 0 ? "A" : "B"}: {opt.label}</p>
                    <p className="text-xs italic" style={{ color: textSecondary }}>Du entscheidest dich für „{opt.label}". Was passiert in deinem Körper?</p>
                    <div className="flex flex-wrap gap-2">
                      {BODY_REACTIONS.map(r => (
                        <button
                          key={r.label}
                          onClick={() => opt.setVal(r.label === opt.val ? "" : r.label)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all"
                          style={{
                            background: opt.val === r.label ? accentColor : (isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)"),
                            color: opt.val === r.label ? "white" : text,
                            border: `1px solid ${opt.val === r.label ? accentColor : border}`,
                          }}
                        >
                          {r.emoji} {r.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
                <button onClick={() => setPhase("future")} className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2" style={{ background: accentColor }}>
                  🔭 Zukunfts-Ich befragen <ChevronRight size={18} />
                </button>
              </motion.div>
            )}

            {/* ── FUTURE ── */}
            {phase === "future" && (
              <motion.div key="future" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-5">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🔭</span>
                  <div>
                    <h2 className="text-lg font-bold" style={{ color: text }}>Das Zukunfts-Ich spricht</h2>
                    <p className="text-xs" style={{ color: textSecondary }}>Stell dir vor: Es ist 5 Jahre später. Wie fühlt sich jede Wahl an?</p>
                  </div>
                </div>
                {[{ label: optionA, val: futureA, setVal: setFutureA }, { label: optionB, val: futureB, setVal: setFutureB }].map((opt, oi) => (
                  <div key={oi} className="rounded-2xl p-4 space-y-2" style={{ background: cardBg, border: `1px solid ${border}` }}>
                    <p className="text-sm font-bold" style={{ color: text }}>Option {oi === 0 ? "A" : "B"}: {opt.label}</p>
                    <p className="text-xs italic" style={{ color: textSecondary }}>Du hast dich für „{opt.label}" entschieden. Wie sieht dein Leben in 5 Jahren aus?</p>
                    <textarea
                      placeholder="Beschreibe kurz, was du siehst..."
                      value={opt.val}
                      onChange={e => opt.setVal(e.target.value)}
                      rows={3}
                      className="w-full resize-none outline-none bg-transparent text-sm"
                      style={{ color: text, borderTop: `1px solid ${border}`, paddingTop: "0.75rem", caretColor: accentColor }}
                    />
                  </div>
                ))}
                <button onClick={() => setPhase("result")} className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2" style={{ background: accentColor }}>
                  <Check size={18} /> Orakel befragen
                </button>
              </motion.div>
            )}

            {/* ── RESULT ── */}
            {phase === "result" && (
              <motion.div key="result" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
                <div className="text-center py-4">
                  <motion.div className="text-5xl mb-3" animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 1, repeat: 2 }}>🔮</motion.div>
                  <h2 className="text-xl font-bold mb-1" style={{ color: text }}>Das Orakel hat gesprochen</h2>
                  <p className="text-xs" style={{ color: textSecondary }}>Entscheidung: {decisionText}</p>
                </div>

                {/* Score cards */}
                <div className="grid grid-cols-2 gap-4">
                  {[{ label: optionA, name: "A", total: totalA, mind: mindScoreA, gut: gutA, future: futureA },
                    { label: optionB, name: "B", total: totalB, mind: mindScoreB, gut: gutB, future: futureB }].map((opt, i) => {
                    const isWinner = (opt.name === "A" && winner === "A") || (opt.name === "B" && winner === "B");
                    return (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.2 }}
                        className="rounded-2xl p-4 space-y-3"
                        style={{ background: isWinner ? `${accentColor}15` : cardBg, border: `2px solid ${isWinner ? accentColor : border}` }}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold" style={{ color: text }}>Option {opt.name}</span>
                          {isWinner && (winner as string) !== "tie" && <span className="text-xs px-2 py-0.5 rounded-full text-white" style={{ background: accentColor }}>Tendenz</span>}
                        </div>
                        <p className="text-xs font-semibold" style={{ color: textSecondary }}>{opt.label}</p>
                        <div className="space-y-1 text-xs" style={{ color: textSecondary }}>
                          <div className="flex justify-between"><span>🧠 Verstand</span><span style={{ color: opt.mind > 0 ? "#34C759" : opt.mind < 0 ? "#FF3B30" : textSecondary }}>{opt.mind > 0 ? "+" : ""}{opt.mind}</span></div>
                          <div className="flex justify-between"><span>🫀 Bauchgefühl</span><span style={{ color: opt.gut ? (BODY_REACTIONS.find(r => r.label === opt.gut)?.value ?? 0) > 0 ? "#34C759" : "#FF3B30" : textSecondary }}>{opt.gut || "–"}</span></div>
                          <div className="flex justify-between"><span>🔭 Zukunft</span><span style={{ color: opt.future ? "#34C759" : textSecondary }}>{opt.future ? "Positiv" : "–"}</span></div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {winner === "tie" && (
                  <div className="rounded-2xl p-4 text-center" style={{ background: cardBg, border: `1px solid ${border}` }}>
                    <p className="text-sm" style={{ color: text }}>⚖️ Beide Optionen sind gleichwertig. Vertraue deinem Herzen.</p>
                  </div>
                )}

                <div className="rounded-2xl p-4" style={{ background: `${accentColor}10`, border: `1px solid ${accentColor}30` }}>
                  <p className="text-xs leading-relaxed" style={{ color: text }}>
                    💡 Das Orakel zeigt Tendenzen – die Entscheidung liegt bei dir. Welche Stimme klingt am wahrsten?
                  </p>
                </div>

                <div className="flex gap-3">
                  <button onClick={() => { setPhase("intro"); setDecisionText(""); setOptionA(""); setOptionB(""); setProsA([]); setConsA([]); setProsB([]); setConsB([]); setGutA(""); setGutB(""); setFutureA(""); setFutureB(""); }} className="flex-1 py-3 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2" style={{ background: cardBg, border: `1px solid ${border}`, color: text }}>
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
