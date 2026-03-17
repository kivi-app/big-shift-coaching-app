/**
 * VisualisierungsReisePage – Geführte mentale Visualisierung
 * Situation wählen, alle Sinne aktivieren, Erfolg mental erleben.
 */
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import { Home, ChevronRight, Check, Play, Pause, RotateCcw } from "lucide-react";
import AppleSidebar from "@/components/AppleSidebar";

const SITUATIONS = [
  { id: "presentation", emoji: "🎤", label: "Präsentation", desc: "Vor Publikum sprechen" },
  { id: "conversation", emoji: "💬", label: "Schwieriges Gespräch", desc: "Konflikt oder heikles Thema" },
  { id: "exam", emoji: "📝", label: "Prüfung / Test", desc: "Leistungssituation meistern" },
  { id: "interview", emoji: "🤝", label: "Bewerbungsgespräch", desc: "Sich von der besten Seite zeigen" },
  { id: "sport", emoji: "🏃", label: "Sportliche Leistung", desc: "Wettkampf oder Training" },
  { id: "custom", emoji: "✨", label: "Eigene Situation", desc: "Etwas anderes" },
];

interface SenseQuestion {
  sense: string;
  emoji: string;
  question: string;
}

const SENSE_QUESTIONS: SenseQuestion[] = [
  { sense: "Sehen", emoji: "👁️", question: "Was siehst du um dich herum? Beschreibe den Raum, die Menschen, das Licht." },
  { sense: "Hören", emoji: "👂", question: "Was hörst du? Stimmen, Geräusche, Stille? Wie klingt deine eigene Stimme?" },
  { sense: "Fühlen", emoji: "🤲", question: "Was spürst du im Körper? Wo sitzt die Energie? Wie fühlt sich Erfolg an?" },
  { sense: "Erfolg", emoji: "🏆", question: "Du hast es geschafft. Was passiert? Wie reagieren die anderen? Was sagst du dir selbst?" },
];

export default function VisualisierungsReisePage() {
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

  const [phase, setPhase] = useState<"intro" | "situation" | "custom" | "prepare" | "journey" | "done">("intro");
  const [selectedSituation, setSelectedSituation] = useState<typeof SITUATIONS[0] | null>(null);
  const [customSituation, setCustomSituation] = useState("");
  const [senseIdx, setSenseIdx] = useState(0);
  const [answers, setAnswers] = useState<string[]>(["", "", "", ""]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [prepSeconds, setPrepSeconds] = useState(30);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isPlaying && prepSeconds > 0) {
      timerRef.current = setInterval(() => setPrepSeconds(s => s - 1), 1000);
    } else if (prepSeconds === 0) {
      setPhase("journey");
      setIsPlaying(false);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isPlaying, prepSeconds]);

  const currentSense = SENSE_QUESTIONS[senseIdx];
  const situationLabel = selectedSituation?.id === "custom" ? customSituation : selectedSituation?.label;

  const handleNextSense = () => {
    if (senseIdx < SENSE_QUESTIONS.length - 1) {
      setSenseIdx(i => i + 1);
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
              <h1 className="text-lg font-bold" style={{ color: text }}>Visualisierungs-Reise</h1>
              <p className="text-xs" style={{ color: textSecondary }}>8–12 Minuten · Mentales Training</p>
            </div>
          </div>

          <AnimatePresence mode="wait">

            {/* ── INTRO ── */}
            {phase === "intro" && (
              <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="text-center py-4">
                  <motion.div
                    className="text-7xl mb-4 inline-block"
                    animate={{ scale: [1, 1.08, 1] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    🎬
                  </motion.div>
                  <h2 className="text-2xl font-bold mb-3" style={{ color: text }}>Mentales Kino</h2>
                  <p className="text-sm leading-relaxed" style={{ color: textSecondary }}>
                    Spitzensportler nutzen Visualisierung seit Jahrzehnten. Dein Gehirn kann nicht zwischen realer und lebhaft vorgestellter Erfahrung unterscheiden. Erlebe deinen Erfolg – bevor er passiert.
                  </p>
                </div>
                <div className="space-y-3">
                  {[
                    { emoji: "🎯", text: "Wähle eine bevorstehende Situation" },
                    { emoji: "🧘", text: "Bereite dich mit einer kurzen Pause vor" },
                    { emoji: "🎬", text: "Aktiviere alle Sinne in der Vorstellung" },
                    { emoji: "🏆", text: "Erlebe deinen Erfolg vollständig" },
                  ].map((step, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: cardBg, border: `1px solid ${border}` }}>
                      <span className="text-xl">{step.emoji}</span>
                      <span className="text-sm" style={{ color: text }}>{step.text}</span>
                    </div>
                  ))}
                </div>
                <button onClick={() => setPhase("situation")} className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2" style={{ background: accentColor }}>
                  Situation wählen <ChevronRight size={18} />
                </button>
              </motion.div>
            )}

            {/* ── SITUATION ── */}
            {phase === "situation" && (
              <motion.div key="situation" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-5">
                <h2 className="text-xl font-bold" style={{ color: text }}>Welche Situation möchtest du visualisieren?</h2>
                <div className="grid grid-cols-2 gap-3">
                  {SITUATIONS.map(s => (
                    <motion.button
                      key={s.id}
                      onClick={() => {
                        setSelectedSituation(s);
                        if (s.id === "custom") setPhase("custom");
                        else setPhase("prepare");
                      }}
                      className="rounded-2xl p-4 text-left space-y-1"
                      style={{ background: cardBg, border: `2px solid ${selectedSituation?.id === s.id ? accentColor : border}` }}
                      whileTap={{ scale: 0.97 }}
                    >
                      <div className="text-2xl">{s.emoji}</div>
                      <div className="text-sm font-bold" style={{ color: text }}>{s.label}</div>
                      <div className="text-xs" style={{ color: textSecondary }}>{s.desc}</div>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* ── CUSTOM ── */}
            {phase === "custom" && (
              <motion.div key="custom" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-5">
                <h2 className="text-xl font-bold" style={{ color: text }}>Beschreibe deine Situation</h2>
                <div className="rounded-2xl p-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <textarea
                    placeholder="z.B. Das wichtige Gespräch mit meinem Chef über meine Gehaltserhöhung..."
                    value={customSituation}
                    onChange={e => setCustomSituation(e.target.value)}
                    rows={4}
                    className="w-full resize-none outline-none bg-transparent text-sm"
                    style={{ color: text, caretColor: accentColor }}
                    autoFocus
                  />
                </div>
                <button
                  onClick={() => setPhase("prepare")}
                  disabled={!customSituation.trim()}
                  className="w-full py-4 rounded-2xl text-base font-semibold text-white disabled:opacity-40"
                  style={{ background: accentColor }}
                >
                  Weiter →
                </button>
              </motion.div>
            )}

            {/* ── PREPARE ── */}
            {phase === "prepare" && (
              <motion.div key="prepare" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="text-center py-4">
                  <h2 className="text-xl font-bold mb-2" style={{ color: text }}>Vorbereitung</h2>
                  <p className="text-sm" style={{ color: textSecondary }}>Situation: <strong style={{ color: text }}>{situationLabel}</strong></p>
                </div>

                <div className="rounded-2xl p-6 text-center space-y-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <p className="text-sm" style={{ color: textSecondary }}>Setze dich bequem hin. Schließe die Augen für 30 Sekunden. Atme tief ein und aus.</p>

                  {/* Countdown */}
                  <div className="relative w-24 h-24 mx-auto">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="45" fill="none" stroke={isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)"} strokeWidth="8" />
                      <motion.circle
                        cx="50" cy="50" r="45"
                        fill="none"
                        stroke={accentColor}
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={`${2 * Math.PI * 45}`}
                        strokeDashoffset={`${2 * Math.PI * 45 * (1 - (30 - prepSeconds) / 30)}`}
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-2xl font-bold" style={{ color: text }}>{prepSeconds}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="flex items-center gap-2 mx-auto px-6 py-3 rounded-full text-sm font-semibold text-white"
                    style={{ background: accentColor }}
                  >
                    {isPlaying ? <><Pause size={16} /> Pause</> : <><Play size={16} /> {prepSeconds < 30 ? "Fortsetzen" : "Starten"}</>}
                  </button>
                </div>

                <button onClick={() => setPhase("journey")} className="w-full py-3 rounded-2xl text-sm font-semibold" style={{ background: cardBg, border: `1px solid ${border}`, color: textSecondary }}>
                  Überspringen → Direkt zur Visualisierung
                </button>
              </motion.div>
            )}

            {/* ── JOURNEY ── */}
            {phase === "journey" && (
              <motion.div key={`sense-${senseIdx}`} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-6">
                {/* Progress */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs" style={{ color: textSecondary }}>
                    <span>Sinn {senseIdx + 1} von {SENSE_QUESTIONS.length}</span>
                    <span>{currentSense.sense}</span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)" }}>
                    <motion.div className="h-full rounded-full" style={{ background: accentColor }} animate={{ width: `${((senseIdx + 1) / SENSE_QUESTIONS.length) * 100}%` }} />
                  </div>
                </div>

                <div className="rounded-2xl p-6 space-y-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <div className="text-center">
                    <motion.div
                      className="text-5xl mb-3"
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      {currentSense.emoji}
                    </motion.div>
                    <span className="text-xs font-semibold px-3 py-1 rounded-full" style={{ background: `${accentColor}18`, color: accentColor }}>
                      {currentSense.sense}
                    </span>
                  </div>
                  <p className="text-base font-medium text-center" style={{ color: text }}>
                    {currentSense.question.replace("Situation", situationLabel || "Situation")}
                  </p>
                  <textarea
                    placeholder="Beschreibe was du wahrnimmst..."
                    value={answers[senseIdx]}
                    onChange={e => {
                      const newAnswers = [...answers];
                      newAnswers[senseIdx] = e.target.value;
                      setAnswers(newAnswers);
                    }}
                    rows={4}
                    className="w-full resize-none outline-none bg-transparent text-sm"
                    style={{ color: text, borderTop: `1px solid ${border}`, paddingTop: "1rem", caretColor: accentColor }}
                    autoFocus
                  />
                </div>

                <button onClick={handleNextSense} className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2" style={{ background: accentColor }}>
                  {senseIdx < SENSE_QUESTIONS.length - 1 ? <><ChevronRight size={18} /> Weiter</> : <><Check size={18} /> Abschließen</>}
                </button>
              </motion.div>
            )}

            {/* ── DONE ── */}
            {phase === "done" && (
              <motion.div key="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
                <div className="text-center py-6">
                  <motion.div
                    className="text-6xl mb-4 inline-block"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1 }}
                  >
                    🏆
                  </motion.div>
                  <h2 className="text-2xl font-bold mb-2" style={{ color: text }}>Visualisierung abgeschlossen</h2>
                  <p className="text-sm" style={{ color: textSecondary }}>Du hast deinen Erfolg mental bereits erlebt. Dein Gehirn ist vorbereitet.</p>
                </div>

                <div className="space-y-3">
                  {SENSE_QUESTIONS.map((q, i) => (
                    answers[i] && (
                      <div key={i} className="rounded-2xl p-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
                        <div className="flex items-center gap-2 mb-1">
                          <span>{q.emoji}</span>
                          <span className="text-xs font-semibold" style={{ color: accentColor }}>{q.sense}</span>
                        </div>
                        <p className="text-sm" style={{ color: text }}>{answers[i]}</p>
                      </div>
                    )
                  ))}
                </div>

                <div className="rounded-2xl p-4" style={{ background: `${accentColor}10`, border: `1px solid ${accentColor}30` }}>
                  <p className="text-xs" style={{ color: text }}>
                    💡 Wiederhole diese Visualisierung täglich bis zur echten Situation. Je lebhafter, desto wirksamer.
                  </p>
                </div>

                <div className="flex gap-3">
                  <button onClick={() => { setPhase("intro"); setSenseIdx(0); setAnswers(["", "", "", ""]); setPrepSeconds(30); }} className="flex-1 py-3 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2" style={{ background: cardBg, border: `1px solid ${border}`, color: text }}>
                    <RotateCcw size={15} /> Wiederholen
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
