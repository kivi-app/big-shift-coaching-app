/* ============================================================
   DESIGN: "Frosted Light / Midnight Pro" – VisionQuest Page
   Geführter Selbstreflexions-Prozess in 7 Schritten
   Warme Orange/Gold-Akzente, tiefe Introspektion
   ============================================================ */

import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import {
  ChevronLeft, ChevronRight, Compass, Sparkles,
  Heart, Star, Zap, Eye, Target, CheckCircle2, RotateCcw,
} from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import AppleSidebar from "@/components/AppleSidebar";
import { useLocation } from "wouter";

// ── Fragen-Struktur ────────────────────────────────────────────

interface Question {
  id: string;
  phase: string;
  phaseIcon: React.ReactNode;
  phaseColor: string;
  title: string;
  subtitle: string;
  prompt: string;
  placeholder: string;
  hint?: string;
  type: "textarea" | "choice" | "scale";
  choices?: string[];
  minLabel?: string;
  maxLabel?: string;
}

const QUESTIONS: Question[] = [
  {
    id: "q1",
    phase: "Rückblick",
    phaseIcon: <Eye size={18} />,
    phaseColor: "#FF9500",
    title: "Deine Höhepunkte",
    subtitle: "Schau auf dein bisheriges Leben zurück",
    prompt: "Welche drei Momente in deinem Leben haben dich am meisten erfüllt und lebendig gefühlt? Was war daran besonders?",
    placeholder: "Beschreibe diese Momente so lebendig wie möglich – was hast du getan, gefühlt, erlebt?",
    hint: "Lass dich nicht von Logik leiten. Vertrau deinem Bauchgefühl.",
    type: "textarea",
  },
  {
    id: "q2",
    phase: "Stärken",
    phaseIcon: <Star size={18} />,
    phaseColor: "#FFD60A",
    title: "Deine natürlichen Talente",
    subtitle: "Was fällt dir leicht, was anderen schwerfällt?",
    prompt: "Wofür loben dich andere immer wieder – auch wenn du es selbst für selbstverständlich hältst? Welche Fähigkeiten kommen dir mühelos?",
    placeholder: "Denke an Komplimente, die du oft bekommst, oder Dinge, die du intuitiv gut kannst…",
    hint: "Oft sind unsere größten Talente die Dinge, die wir für normal halten.",
    type: "textarea",
  },
  {
    id: "q3",
    phase: "Werte",
    phaseIcon: <Heart size={18} />,
    phaseColor: "#FF2D55",
    title: "Was dir wirklich wichtig ist",
    subtitle: "Deine Kernwerte als Kompass",
    prompt: "Welche Werte sind für dich nicht verhandelbar? Was müsste in deinem Leben vorhanden sein, damit du sagst: 'Das ist ein gutes Leben'?",
    placeholder: "Freiheit, Familie, Wachstum, Kreativität, Sicherheit, Abenteuer… Was resoniert?",
    type: "textarea",
  },
  {
    id: "q4",
    phase: "Vision",
    phaseIcon: <Compass size={18} />,
    phaseColor: "#FF9500",
    title: "Dein ideales Leben in 5 Jahren",
    subtitle: "Lass dich träumen – ohne Einschränkungen",
    prompt: "Stell dir vor, alle Hindernisse sind verschwunden. Du lebst genau das Leben, das du dir wünschst. Wie sieht ein typischer Tag für dich aus?",
    placeholder: "Wo wachst du auf? Was machst du? Mit wem bist du? Wie fühlst du dich?",
    hint: "Schreibe im Präsens, als ob es bereits Realität wäre.",
    type: "textarea",
  },
  {
    id: "q5",
    phase: "Beitrag",
    phaseIcon: <Sparkles size={18} />,
    phaseColor: "#BF5AF2",
    title: "Dein Beitrag zur Welt",
    subtitle: "Wofür möchtest du in Erinnerung bleiben?",
    prompt: "Welches Problem in der Welt bewegt dich so sehr, dass du es lösen möchtest? Welchen Unterschied möchtest du im Leben anderer Menschen machen?",
    placeholder: "Denke an die Momente, in denen du wirklich etwas bewirkt hast…",
    type: "textarea",
  },
  {
    id: "q6",
    phase: "Ausrichtung",
    phaseIcon: <Target size={18} />,
    phaseColor: "#34C759",
    title: "Wie nah bist du deiner Berufung?",
    subtitle: "Eine ehrliche Einschätzung",
    prompt: "Wie sehr lebst du heute schon deine Berufung? Auf einer Skala von 1 (gar nicht) bis 10 (vollständig).",
    placeholder: "",
    type: "scale",
    minLabel: "Noch weit entfernt",
    maxLabel: "Vollständig gelebt",
  },
  {
    id: "q7",
    phase: "Nächster Schritt",
    phaseIcon: <Zap size={18} />,
    phaseColor: "#FF9500",
    title: "Dein erster konkreter Schritt",
    subtitle: "Von der Vision zur Aktion",
    prompt: "Was ist der eine konkrete Schritt, den du in den nächsten 7 Tagen unternehmen könntest, um deiner Berufung näher zu kommen?",
    placeholder: "Sei so konkret wie möglich: Was genau, wann, mit wem?",
    hint: "Der beste Plan ist der, den du tatsächlich umsetzt.",
    type: "textarea",
  },
];

// ── Hilfsfunktionen ────────────────────────────────────────────

function useWindowWidth() {
  const [w, setW] = useState(typeof window !== "undefined" ? window.innerWidth : 1200);
  return w;
}

// ── Haupt-Komponente ───────────────────────────────────────────

export default function VisionQuestPage() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { accent } = useThemeColor();
  const accentColor = isDark ? accent.dark : accent.light;
  const [, navigate] = useLocation();
  const windowWidth = useWindowWidth();
  const isMobile = windowWidth < 768;

  // ── Persistenz: Fortschritt im localStorage speichern ──────────────────────
  const STORAGE_KEY = "visionquest_progress";

  const loadProgress = (): { step: number; answers: Record<string, string | number> } => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return { step: 0, answers: {} };
  };

  const saved = loadProgress();
  const [step, setStep] = useState(saved.step);
  const [answers, setAnswers] = useState<Record<string, string | number>>(saved.answers);
  const [showResumeHint, setShowResumeHint] = useState(saved.step > 0 && saved.step < 8);

  // Fortschritt bei jeder Änderung speichern
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ step, answers }));
  }, [step, answers]);
  const [activeNav, setActiveNav] = useState("visionquest");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const bgGradient = isDark
    ? "linear-gradient(160deg, #1C1C1E 0%, #2C1810 50%, #1C1C1E 100%)"
    : "linear-gradient(160deg, #FFF8F0 0%, #FFF3E0 50%, #FFFBF5 100%)";

  const cardBg = isDark ? "#1C1C1E" : "#FFFFFF";
  const textPrimary = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "rgba(235,235,245,0.5)" : "#8E8E93";
  const borderColor = isDark ? "rgba(84,84,88,0.65)" : "rgba(0,0,0,0.08)";

  const totalSteps = QUESTIONS.length;
  const isIntro = step === 0;
  const isResult = step === totalSteps + 1;
  const currentQ = !isIntro && !isResult ? QUESTIONS[step - 1] : null;
  const progress = isResult ? 1 : step / (totalSteps + 1);

  const handleNext = () => {
    if (step <= totalSteps) setStep(s => s + 1);
  };

  const handleBack = () => {
    if (step > 0) setStep(s => s - 1);
  };

  const handleAnswer = (value: string | number) => {
    if (currentQ) {
      setAnswers(prev => ({ ...prev, [currentQ.id]: value }));
    }
  };

  const currentAnswer = currentQ ? (answers[currentQ.id] ?? "") : "";
  const canProceed = isIntro || isResult || (
    currentQ?.type === "scale"
      ? typeof currentAnswer === "number"
      : String(currentAnswer).trim().length > 0
  );

  const handleReset = () => {
    setStep(0);
    setAnswers({});
    setShowResumeHint(false);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: bgGradient, transition: "background 0.3s ease" }}>
      <AppleSidebar activeId={activeNav} onSelect={setActiveNav} />

      <main style={{ flex: 1, overflowY: "auto", padding: isMobile ? "72px 16px 40px" : "32px 40px", minWidth: 0 }}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 32 }}
        >
          <button
            onClick={() => navigate("/")}
            style={{
              background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
              border: "none", borderRadius: 10, padding: "8px 10px",
              cursor: "pointer", color: textPrimary, display: "flex", alignItems: "center",
            }}
          >
            <ChevronLeft size={18} />
          </button>
          <div className="app-icon-box" style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div className="app-icon-box" style={{
              width: 36, height: 36, borderRadius: 10,
              background: "linear-gradient(135deg, #FF9500, #FF6B00)",
              display: "flex", alignItems: "center", justifyContent: "center", color: "white",
            }}>
              <Compass size={18} />
            </div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 700, color: textPrimary, letterSpacing: "-0.02em" }}>VisionQuest</div>
              <div style={{ fontSize: 12, color: textSecondary }}>Finde deine Berufung</div>
            </div>
          </div>
        </motion.div>

        {/* Progress Bar */}
        {!isIntro && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ marginBottom: 28 }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ fontSize: 12, color: textSecondary }}>
                {isResult ? "Abgeschlossen" : `Schritt ${step} von ${totalSteps}`}
              </span>
              <span style={{ fontSize: 12, color: "#FF9500", fontWeight: 600 }}>
                {Math.round(progress * 100)}%
              </span>
            </div>
            <div style={{
              height: 4, borderRadius: 2,
              background: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)",
            }}>
              <motion.div
                animate={{ width: `${progress * 100}%` }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                style={{
                  height: "100%", borderRadius: 2,
                  background: "linear-gradient(90deg, #FF9500, #FF6B00)",
                }}
              />
            </div>
            {/* Phase-Dots */}
            <div style={{ display: "flex", gap: 6, marginTop: 10, flexWrap: "wrap" }}>
              {QUESTIONS.map((q, i) => (
                <div
                  key={q.id}
                  style={{
                    display: "flex", alignItems: "center", gap: 4,
                    padding: "3px 8px", borderRadius: 980,
                    background: step > i + 1
                      ? "rgba(52,199,89,0.15)"
                      : step === i + 1
                        ? "rgba(255,149,0,0.15)"
                        : (isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)"),
                    border: `0.5px solid ${step > i + 1 ? "rgba(52,199,89,0.3)" : step === i + 1 ? "rgba(255,149,0,0.3)" : borderColor}`,
                    transition: "all 0.3s ease",
                  }}
                >
                  <span style={{ color: step > i + 1 ? "#34C759" : step === i + 1 ? "#FF9500" : textSecondary, display: "flex" }}>
                    {step > i + 1 ? <CheckCircle2 size={11} /> : q.phaseIcon}
                  </span>
                  {!isMobile && (
                    <span style={{ fontSize: 11, fontWeight: 500, color: step > i + 1 ? "#34C759" : step === i + 1 ? "#FF9500" : textSecondary }}>
                      {q.phase}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Content */}
        <AnimatePresence mode="wait">
          {isIntro && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
            >
              {/* Hero */}
              <div style={{
                borderRadius: 24, overflow: "hidden", marginBottom: 24,
                background: "linear-gradient(135deg, #FF9500 0%, #FF6B00 50%, #FF3B00 100%)",
                padding: isMobile ? "32px 24px" : "48px 48px",
                position: "relative",
              }}>
                <div style={{
                  position: "absolute", inset: 0, opacity: 0.08,
                  backgroundImage: "radial-gradient(circle at 20% 50%, white 0%, transparent 50%), radial-gradient(circle at 80% 20%, white 0%, transparent 40%)",
                }} />
                <div style={{ position: "relative" }}>
                  <div style={{
                    width: 64, height: 64, borderRadius: 18,
                    background: "rgba(255,255,255,0.2)", backdropFilter: "blur(10px)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    marginBottom: 20, color: "white",
                  }}>
                    <Compass size={32} />
                  </div>
                  <div style={{ fontSize: isMobile ? 28 : 36, fontWeight: 800, color: "white", letterSpacing: "-0.03em", marginBottom: 12, lineHeight: 1.1 }}>
                    Entdecke deine<br />Berufung
                  </div>
                  <div style={{ fontSize: 16, color: "rgba(255,255,255,0.8)", lineHeight: 1.6, maxWidth: 480 }}>
                    VisionQuest führt dich durch 7 tiefe Fragen zur Selbstreflexion – von deinen Stärken und Werten bis zur konkreten Vision deines idealen Lebens.
                  </div>
                </div>
              </div>

              {/* Info-Kacheln */}
              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)", gap: 12, marginBottom: 24 }}>
                {[
                  { icon: "⏱", label: "15–20 Minuten", desc: "Nimm dir Zeit für Tiefe" },
                  { icon: "🤫", label: "Nur für dich", desc: "Alles bleibt lokal gespeichert" },
                  { icon: "✨", label: "7 Fragen", desc: "Von Rückblick bis Aktion" },
                ].map(item => (
                  <div key={item.label} style={{
                    background: cardBg, borderRadius: 16, padding: "16px 20px",
                    boxShadow: isDark ? "0 1px 6px rgba(0,0,0,0.35), 0 0 0 0.5px rgba(84,84,88,0.65)" : "0 1px 4px rgba(0,0,0,0.05), 0 0 0 0.5px rgba(0,0,0,0.04)",
                    transition: "background 0.3s ease",
                  }}>
                    <div style={{ fontSize: 24, marginBottom: 6 }}>{item.icon}</div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: textPrimary, marginBottom: 2 }}>{item.label}</div>
                    <div style={{ fontSize: 12, color: textSecondary }}>{item.desc}</div>
                  </div>
                ))}
              </div>

              {/* Resume-Banner: Fortgesetzter Prozess */}
              {showResumeHint && (
                <div style={{
                  background: isDark ? "rgba(255,149,0,0.12)" : "rgba(255,149,0,0.08)",
                  border: "1px solid rgba(255,149,0,0.3)",
                  borderRadius: 14, padding: "14px 18px",
                  marginBottom: 16,
                  display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12,
                }}>
                  <div>
                    <div style={{ color: "#FF9500", fontWeight: 600, fontSize: 14, marginBottom: 2 }}>
                      🔄 Fortschritt gefunden – Schritt {saved.step} von {totalSteps}
                    </div>
                    <div style={{ color: textSecondary, fontSize: 13 }}>
                      Du kannst dort weitermachen, wo du aufgehört hast.
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                    <button
                      onClick={handleReset}
                      style={{ background: "transparent", border: `1px solid ${borderColor}`, borderRadius: 8, padding: "6px 12px", color: textSecondary, fontSize: 12, cursor: "pointer" }}
                    >
                      Neu starten
                    </button>
                    <button
                      onClick={() => { setShowResumeHint(false); }}
                      style={{ background: "#FF9500", border: "none", borderRadius: 8, padding: "6px 12px", color: "white", fontSize: 12, fontWeight: 600, cursor: "pointer" }}
                    >
                      Fortsetzen ›
                    </button>
                  </div>
                </div>
              )}

              <button
                onClick={handleNext}
                style={{
                  width: "100%", padding: "16px 24px", borderRadius: 14,
                  background: "linear-gradient(135deg, #FF9500, #FF6B00)",
                  border: "none", color: "white", fontSize: 17, fontWeight: 600,
                  cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  boxShadow: "0 4px 20px rgba(255,149,0,0.4)",
                  fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                }}
              >
                {showResumeHint ? "Neu beginnen" : "VisionQuest starten"} <ChevronRight size={18} />
              </button>
            </motion.div>
          )}

          {currentQ && (
            <motion.div
              key={currentQ.id}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
            >
              <div style={{
                background: cardBg, borderRadius: 24, padding: isMobile ? "24px 20px" : "36px 40px",
                boxShadow: isDark ? "0 4px 24px rgba(0,0,0,0.5), 0 0 0 0.5px rgba(84,84,88,0.65)" : "0 4px 24px rgba(0,0,0,0.06), 0 0 0 0.5px rgba(0,0,0,0.04)",
                marginBottom: 16, transition: "background 0.3s ease",
              }}>
                {/* Phase-Badge */}
                <div style={{
                  display: "inline-flex", alignItems: "center", gap: 6,
                  padding: "5px 12px", borderRadius: 980,
                  background: `${currentQ.phaseColor}20`,
                  border: `0.5px solid ${currentQ.phaseColor}40`,
                  marginBottom: 20,
                }}>
                  <span style={{ color: currentQ.phaseColor, display: "flex" }}>{currentQ.phaseIcon}</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: currentQ.phaseColor }}>{currentQ.phase}</span>
                </div>

                <div style={{ fontSize: isMobile ? 22 : 28, fontWeight: 700, color: textPrimary, letterSpacing: "-0.02em", marginBottom: 8, lineHeight: 1.2 }}>
                  {currentQ.title}
                </div>
                <div style={{ fontSize: 15, color: textSecondary, marginBottom: 28, lineHeight: 1.5 }}>
                  {currentQ.subtitle}
                </div>

                {/* Frage */}
                <div style={{
                  padding: "16px 20px", borderRadius: 14,
                  background: isDark ? "rgba(255,149,0,0.08)" : "rgba(255,149,0,0.06)",
                  border: `0.5px solid rgba(255,149,0,0.25)`,
                  borderLeft: "3px solid #FF9500",
                  marginBottom: 24,
                }}>
                  <div style={{ fontSize: 15, color: textPrimary, lineHeight: 1.65, fontStyle: "italic" }}>
                    {currentQ.prompt}
                  </div>
                </div>

                {/* Input */}
                {currentQ.type === "textarea" && (
                  <textarea
                    ref={textareaRef}
                    value={String(currentAnswer)}
                    onChange={e => handleAnswer(e.target.value)}
                    placeholder={currentQ.placeholder}
                    rows={6}
                    style={{
                      width: "100%", borderRadius: 12, padding: "14px 16px",
                      background: isDark ? "rgba(255,255,255,0.05)" : "#F9F9F9",
                      border: `1px solid ${borderColor}`,
                      color: textPrimary, fontSize: 15, lineHeight: 1.65,
                      resize: "vertical", outline: "none",
                      fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                      transition: "border-color 0.2s ease",
                      boxSizing: "border-box",
                    }}
                    onFocus={e => { e.target.style.borderColor = "#FF9500"; }}
                    onBlur={e => { e.target.style.borderColor = borderColor; }}
                  />
                )}

                {currentQ.type === "scale" && (
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
                      <span style={{ fontSize: 12, color: textSecondary }}>{currentQ.minLabel}</span>
                      <span style={{ fontSize: 12, color: textSecondary }}>{currentQ.maxLabel}</span>
                    </div>
                    <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
                      {[1,2,3,4,5,6,7,8,9,10].map(n => (
                        <motion.button
                          key={n}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleAnswer(n)}
                          style={{
                            width: isMobile ? 44 : 52, height: isMobile ? 44 : 52,
                            borderRadius: 12, border: "none", cursor: "pointer",
                            background: currentAnswer === n
                              ? "linear-gradient(135deg, #FF9500, #FF6B00)"
                              : isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
                            color: currentAnswer === n ? "white" : textPrimary,
                            fontSize: 17, fontWeight: 600,
                            transition: "all 0.2s ease",
                            boxShadow: currentAnswer === n ? "0 4px 14px rgba(255,149,0,0.4)" : "none",
                            fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                          }}
                        >
                          {n}
                        </motion.button>
                      ))}
                    </div>
                    {typeof currentAnswer === "number" && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        style={{ textAlign: "center", marginTop: 16, fontSize: 14, color: "#FF9500", fontWeight: 500 }}
                      >
                        {currentAnswer <= 3 && "Du stehst noch am Anfang – das ist ein mutiger erster Schritt."}
                        {currentAnswer >= 4 && currentAnswer <= 6 && "Du bist auf dem Weg – es gibt noch Raum zum Wachsen."}
                        {currentAnswer >= 7 && currentAnswer <= 8 && "Du lebst deine Berufung schon zu einem guten Teil."}
                        {currentAnswer >= 9 && "Beeindruckend – du lebst sehr authentisch."}
                      </motion.div>
                    )}
                  </div>
                )}

                {currentQ.hint && (
                  <div style={{ marginTop: 12, display: "flex", alignItems: "flex-start", gap: 8 }}>
                    <Sparkles size={14} style={{ color: "#FF9500", flexShrink: 0, marginTop: 2 }} />
                    <span style={{ fontSize: 13, color: textSecondary, fontStyle: "italic" }}>{currentQ.hint}</span>
                  </div>
                )}
              </div>

              {/* Navigation */}
              <div style={{ display: "flex", gap: 12 }}>
                <button
                  onClick={handleBack}
                  style={{
                    flex: 1, padding: "14px 20px", borderRadius: 12,
                    background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
                    border: `0.5px solid ${borderColor}`,
                    color: textPrimary, fontSize: 15, fontWeight: 500, cursor: "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                    fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                  }}
                >
                  <ChevronLeft size={16} /> Zurück
                </button>
                <button
                  onClick={handleNext}
                  disabled={!canProceed}
                  style={{
                    flex: 2, padding: "14px 20px", borderRadius: 12,
                    background: canProceed ? "linear-gradient(135deg, #FF9500, #FF6B00)" : (isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)"),
                    border: "none",
                    color: canProceed ? "white" : textSecondary,
                    fontSize: 15, fontWeight: 600, cursor: canProceed ? "pointer" : "not-allowed",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                    boxShadow: canProceed ? "0 4px 16px rgba(255,149,0,0.35)" : "none",
                    transition: "all 0.25s ease",
                    fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                  }}
                >
                  {step === totalSteps ? "Abschließen" : "Weiter"} <ChevronRight size={16} />
                </button>
              </div>
            </motion.div>
          )}

          {isResult && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
            >
              {/* Erfolgs-Header */}
              <div style={{
                borderRadius: 24, padding: isMobile ? "32px 24px" : "48px 48px",
                background: "linear-gradient(135deg, #FF9500 0%, #FF6B00 60%, #BF5AF2 100%)",
                marginBottom: 24, textAlign: "center", position: "relative", overflow: "hidden",
              }}>
                <div style={{ position: "absolute", inset: 0, opacity: 0.1, backgroundImage: "radial-gradient(circle at 30% 70%, white 0%, transparent 50%)" }} />
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                  style={{
                    width: 72, height: 72, borderRadius: "50%",
                    background: "rgba(255,255,255,0.25)", backdropFilter: "blur(10px)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    margin: "0 auto 20px", color: "white",
                  }}
                >
                  <CheckCircle2 size={36} />
                </motion.div>
                <div style={{ fontSize: isMobile ? 26 : 32, fontWeight: 800, color: "white", letterSpacing: "-0.02em", marginBottom: 10 }}>
                  VisionQuest abgeschlossen!
                </div>
                <div style={{ fontSize: 16, color: "rgba(255,255,255,0.8)", lineHeight: 1.6 }}>
                  Du hast 7 tiefe Fragen beantwortet und wichtige Erkenntnisse über dich gewonnen.
                </div>
              </div>

              {/* Antworten-Zusammenfassung */}
              <div style={{ marginBottom: 24 }}>
                <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: textSecondary, marginBottom: 14 }}>
                  Deine Reflexionen
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {QUESTIONS.map((q, i) => {
                    const ans = answers[q.id];
                    if (!ans) return null;
                    return (
                      <motion.div
                        key={q.id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.07 }}
                        style={{
                          background: cardBg, borderRadius: 16, padding: "16px 20px",
                          boxShadow: isDark ? "0 1px 6px rgba(0,0,0,0.35), 0 0 0 0.5px rgba(84,84,88,0.65)" : "0 1px 4px rgba(0,0,0,0.05), 0 0 0 0.5px rgba(0,0,0,0.04)",
                          borderLeft: `3px solid ${q.phaseColor}`,
                          transition: "background 0.3s ease",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                          <span style={{ color: q.phaseColor, display: "flex" }}>{q.phaseIcon}</span>
                          <span style={{ fontSize: 12, fontWeight: 600, color: q.phaseColor }}>{q.phase}</span>
                          <span style={{ fontSize: 12, color: textSecondary, marginLeft: 4 }}>· {q.title}</span>
                        </div>
                        <div style={{ fontSize: 14, color: textPrimary, lineHeight: 1.6 }}>
                          {q.type === "scale"
                            ? `${ans}/10 – ${Number(ans) <= 3 ? "Noch am Anfang" : Number(ans) <= 6 ? "Auf dem Weg" : Number(ans) <= 8 ? "Gut ausgerichtet" : "Vollständig gelebt"}`
                            : String(ans)
                          }
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* Aktions-Buttons */}
              <div style={{ display: "flex", gap: 12, flexDirection: isMobile ? "column" : "row" }}>
                <button
                  onClick={handleReset}
                  style={{
                    flex: 1, padding: "14px 20px", borderRadius: 12,
                    background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
                    border: `0.5px solid ${borderColor}`,
                    color: textPrimary, fontSize: 15, fontWeight: 500, cursor: "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                    fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                  }}
                >
                  <RotateCcw size={15} /> Neu starten
                </button>
                <button
                  onClick={() => navigate("/")}
                  style={{
                    flex: 2, padding: "14px 20px", borderRadius: 12,
                    background: "linear-gradient(135deg, #FF9500, #FF6B00)",
                    border: "none", color: "white", fontSize: 15, fontWeight: 600, cursor: "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                    boxShadow: "0 4px 16px rgba(255,149,0,0.35)",
                    fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                  }}
                >
                  Zur Startseite <ChevronRight size={16} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
