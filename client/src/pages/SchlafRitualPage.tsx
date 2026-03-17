/**
 * SchlafRitualPage – Abendliches Schlaf-Ritual
 * Tag abschließen, loslassen, würdigen, Atemführung zum Einschlafen.
 */
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import { Home, ChevronRight, Check, Moon } from "lucide-react";
import AppleSidebar from "@/components/AppleSidebar";

const RELEASE_PROMPTS = [
  "Eine Sorge, die du heute Nacht loslassen möchtest",
  "Etwas Unerledigtes, das warten kann bis morgen",
  "Ein Konflikt oder Missverständnis, den du heute erlebt hast",
];

const HONOR_PROMPTS = [
  "Etwas, das du heute geleistet oder versucht hast",
  "Ein Moment, der gut war – auch wenn er klein war",
  "Etwas, wofür du heute dankbar bist",
];

const BREATH_PHASES = [
  { label: "Einatmen", duration: 4, scale: 1.4 },
  { label: "Halten", duration: 4, scale: 1.4 },
  { label: "Ausatmen", duration: 6, scale: 1.0 },
  { label: "Pause", duration: 2, scale: 1.0 },
];

export default function SchlafRitualPage() {
  const [, navigate] = useLocation();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { accent } = useThemeColor();
  const accentColor = isDark ? accent.dark : accent.light;

  // Night mode colors
  const bg = "#0D0D1A";
  const cardBg = isDark ? "#1A1A2E" : "#1A1A2E";
  const text = "#E8E8F0";
  const textSecondary = "rgba(232,232,240,0.5)";
  const border = "rgba(232,232,240,0.1)";
  const nightAccent = "#7C6EF0";

  const [phase, setPhase] = useState<"intro" | "release" | "honor" | "breath" | "done">("intro");
  const [releaseIdx, setReleaseIdx] = useState(0);
  const [honorIdx, setHonorIdx] = useState(0);
  const [releases, setReleases] = useState<string[]>(["", "", ""]);
  const [honors, setHonors] = useState<string[]>(["", "", ""]);
  const [breathPhaseIdx, setBreathPhaseIdx] = useState(0);
  const [breathCount, setBreathCount] = useState(0);
  const [breathRunning, setBreathRunning] = useState(false);
  const breathTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentBreath = BREATH_PHASES[breathPhaseIdx];

  useEffect(() => {
    if (!breathRunning) return;
    breathTimer.current = setTimeout(() => {
      const next = (breathPhaseIdx + 1) % BREATH_PHASES.length;
      if (next === 0) setBreathCount(c => c + 1);
      setBreathPhaseIdx(next);
    }, currentBreath.duration * 1000);
    return () => { if (breathTimer.current) clearTimeout(breathTimer.current); };
  }, [breathRunning, breathPhaseIdx]);

  const handleReleaseNext = () => {
    if (releaseIdx < RELEASE_PROMPTS.length - 1) setReleaseIdx(i => i + 1);
    else setPhase("honor");
  };

  const handleHonorNext = () => {
    if (honorIdx < HONOR_PROMPTS.length - 1) setHonorIdx(i => i + 1);
    else setPhase("breath");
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
              <h1 className="text-lg font-bold" style={{ color: text }}>Schlaf-Ritual</h1>
              <p className="text-xs" style={{ color: textSecondary }}>5–8 Minuten · Regeneration</p>
            </div>
          </div>

          <AnimatePresence mode="wait">

            {/* ── INTRO ── */}
            {phase === "intro" && (
              <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="text-center py-6">
                  <motion.div
                    className="text-7xl mb-4 inline-block"
                    animate={{ opacity: [0.6, 1, 0.6] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    🌙
                  </motion.div>
                  {/* Stars */}
                  <div className="relative h-8 mb-4">
                    {[...Array(8)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="absolute w-1 h-1 rounded-full bg-white"
                        style={{ left: `${10 + i * 11}%`, top: `${Math.random() * 100}%` }}
                        animate={{ opacity: [0.2, 1, 0.2] }}
                        transition={{ duration: 2 + Math.random() * 2, repeat: Infinity, delay: Math.random() * 2 }}
                      />
                    ))}
                  </div>
                  <h2 className="text-2xl font-bold mb-3" style={{ color: text }}>Gute Nacht</h2>
                  <p className="text-sm leading-relaxed" style={{ color: textSecondary }}>
                    Bevor du schläfst: Lass den Tag los. Würdige, was war. Atme dich in die Nacht.
                  </p>
                </div>
                <div className="space-y-3">
                  {[
                    { emoji: "🍃", label: "Loslassen", desc: "3 Dinge abgeben" },
                    { emoji: "✨", label: "Würdigen", desc: "3 Dinge anerkennen" },
                    { emoji: "💨", label: "Atemführung", desc: "4-4-6-2 Rhythmus" },
                  ].map((s, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: cardBg, border: `1px solid ${border}` }}>
                      <span className="text-xl">{s.emoji}</span>
                      <div>
                        <p className="text-sm font-bold" style={{ color: text }}>{s.label}</p>
                        <p className="text-xs" style={{ color: textSecondary }}>{s.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <button onClick={() => setPhase("release")} className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2" style={{ background: nightAccent }}>
                  <Moon size={18} /> Ritual beginnen
                </button>
              </motion.div>
            )}

            {/* ── RELEASE ── */}
            {phase === "release" && (
              <motion.div key={`release-${releaseIdx}`} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-6">
                <div className="text-center">
                  <span className="text-4xl">🍃</span>
                  <h2 className="text-xl font-bold mt-2" style={{ color: text }}>Loslassen</h2>
                  <p className="text-xs mt-1" style={{ color: textSecondary }}>{releaseIdx + 1} von {RELEASE_PROMPTS.length}</p>
                </div>
                <div className="rounded-2xl p-5 space-y-3" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <p className="text-sm font-medium" style={{ color: textSecondary }}>{RELEASE_PROMPTS[releaseIdx]}</p>
                  <textarea
                    placeholder="Schreibe es auf – und lass es los..."
                    value={releases[releaseIdx]}
                    onChange={e => {
                      const n = [...releases]; n[releaseIdx] = e.target.value; setReleases(n);
                    }}
                    rows={3}
                    className="w-full resize-none outline-none bg-transparent text-sm"
                    style={{ color: text, caretColor: nightAccent, borderTop: `1px solid ${border}`, paddingTop: "0.75rem" }}
                    autoFocus
                  />
                </div>
                <button onClick={handleReleaseNext} className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2" style={{ background: nightAccent }}>
                  {releaseIdx < RELEASE_PROMPTS.length - 1 ? <><ChevronRight size={18} /> Weiter</> : <><Check size={18} /> Losgelassen ✓</>}
                </button>
              </motion.div>
            )}

            {/* ── HONOR ── */}
            {phase === "honor" && (
              <motion.div key={`honor-${honorIdx}`} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-6">
                <div className="text-center">
                  <span className="text-4xl">✨</span>
                  <h2 className="text-xl font-bold mt-2" style={{ color: text }}>Würdigen</h2>
                  <p className="text-xs mt-1" style={{ color: textSecondary }}>{honorIdx + 1} von {HONOR_PROMPTS.length}</p>
                </div>
                <div className="rounded-2xl p-5 space-y-3" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <p className="text-sm font-medium" style={{ color: textSecondary }}>{HONOR_PROMPTS[honorIdx]}</p>
                  <textarea
                    placeholder="Erkenne es an..."
                    value={honors[honorIdx]}
                    onChange={e => {
                      const n = [...honors]; n[honorIdx] = e.target.value; setHonors(n);
                    }}
                    rows={3}
                    className="w-full resize-none outline-none bg-transparent text-sm"
                    style={{ color: text, caretColor: nightAccent, borderTop: `1px solid ${border}`, paddingTop: "0.75rem" }}
                    autoFocus
                  />
                </div>
                <button onClick={handleHonorNext} className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2" style={{ background: nightAccent }}>
                  {honorIdx < HONOR_PROMPTS.length - 1 ? <><ChevronRight size={18} /> Weiter</> : <><Check size={18} /> Gewürdigt ✓</>}
                </button>
              </motion.div>
            )}

            {/* ── BREATH ── */}
            {phase === "breath" && (
              <motion.div key="breath" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="text-center">
                  <h2 className="text-xl font-bold" style={{ color: text }}>Atemführung</h2>
                  <p className="text-xs mt-1" style={{ color: textSecondary }}>4-4-6-2 · {breathCount} Zyklen</p>
                </div>

                {/* Breath orb */}
                <div className="flex justify-center py-4">
                  <div className="relative w-48 h-48 flex items-center justify-center">
                    <motion.div
                      className="absolute inset-0 rounded-full"
                      style={{ background: `radial-gradient(circle, ${nightAccent}40 0%, ${nightAccent}10 60%, transparent 100%)` }}
                      animate={{ scale: breathRunning ? currentBreath.scale : 1, opacity: breathRunning ? [0.5, 0.8, 0.5] : 0.3 }}
                      transition={{ duration: breathRunning ? currentBreath.duration : 0.5, ease: "easeInOut" }}
                    />
                    <motion.div
                      className="w-32 h-32 rounded-full flex items-center justify-center"
                      style={{ background: `radial-gradient(circle, ${nightAccent}60 0%, ${nightAccent}20 100%)`, boxShadow: `0 0 40px ${nightAccent}40` }}
                      animate={{ scale: breathRunning ? currentBreath.scale : 1 }}
                      transition={{ duration: breathRunning ? currentBreath.duration : 0.5, ease: "easeInOut" }}
                    >
                      <div className="text-center">
                        <p className="text-sm font-bold text-white">{breathRunning ? currentBreath.label : "Bereit"}</p>
                        {breathRunning && <p className="text-xs text-white opacity-70">{currentBreath.duration}s</p>}
                      </div>
                    </motion.div>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 text-center">
                  {BREATH_PHASES.map((p, i) => (
                    <div key={i} className="rounded-xl p-2" style={{ background: breathPhaseIdx === i && breathRunning ? `${nightAccent}30` : cardBg, border: `1px solid ${breathPhaseIdx === i && breathRunning ? nightAccent : border}` }}>
                      <p className="text-xs font-bold" style={{ color: breathPhaseIdx === i && breathRunning ? nightAccent : textSecondary }}>{p.label}</p>
                      <p className="text-xs" style={{ color: textSecondary }}>{p.duration}s</p>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => setBreathRunning(!breathRunning)}
                  className="w-full py-4 rounded-2xl text-base font-semibold text-white"
                  style={{ background: nightAccent }}
                >
                  {breathRunning ? "⏸ Pause" : breathCount > 0 ? "▶ Fortsetzen" : "▶ Atemübung starten"}
                </button>

                <button onClick={() => setPhase("done")} className="w-full py-3 rounded-2xl text-sm font-semibold" style={{ background: "transparent", border: `1px solid ${border}`, color: textSecondary }}>
                  Ritual abschließen →
                </button>
              </motion.div>
            )}

            {/* ── DONE ── */}
            {phase === "done" && (
              <motion.div key="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
                <div className="text-center py-8">
                  <motion.div
                    className="text-7xl mb-4 inline-block"
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 4, repeat: Infinity }}
                  >
                    🌙
                  </motion.div>
                  <h2 className="text-2xl font-bold mb-2" style={{ color: text }}>Gute Nacht</h2>
                  <p className="text-sm" style={{ color: textSecondary }}>Du hast den Tag würdevoll abgeschlossen. Schlaf gut.</p>
                </div>

                <div className="rounded-2xl p-5 space-y-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <div>
                    <p className="text-xs font-semibold mb-2" style={{ color: nightAccent }}>🍃 Losgelassen</p>
                    {releases.filter(Boolean).map((r, i) => <p key={i} className="text-sm" style={{ color: textSecondary }}>• {r}</p>)}
                  </div>
                  <div>
                    <p className="text-xs font-semibold mb-2" style={{ color: nightAccent }}>✨ Gewürdigt</p>
                    {honors.filter(Boolean).map((h, i) => <p key={i} className="text-sm" style={{ color: text }}>• {h}</p>)}
                  </div>
                </div>

                <button onClick={() => navigate("/")} className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2" style={{ background: nightAccent }}>
                  <Moon size={18} /> Schlafen gehen
                </button>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
