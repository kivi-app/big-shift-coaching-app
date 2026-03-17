/**
 * SchattenDialogPage – Schatten-Dialog
 * Design: Dunkles, intimes Interface (schwarzer Hintergrund, warme Kerzen-Töne)
 * Klar vom hellen Alltags-Modus unterschieden – immer dunkel, unabhängig vom Theme
 *
 * Flow:
 * 1. Nutzer benennt eine Eigenschaft, die ihn an anderen stört
 * 2. Geführter 5-Schritte-Prozess zur Schattenarbeit:
 *    - Schritt 1: Eigenschaft benennen
 *    - Schritt 2: Situation beschreiben
 *    - Schritt 3: Spiegel-Erkenntnis (Projektion erkennen)
 *    - Schritt 4: Eigene Verbindung zur Eigenschaft
 *    - Schritt 5: Energie transformieren
 * 3. Abschluss: Erkenntnisse speichern
 */

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import {
  ChevronLeft, Flame, Eye, Heart, Zap, Check,
  RotateCcw, BookOpen, ChevronRight,
} from "lucide-react";
import AppleSidebar from "@/components/AppleSidebar";

// ─── Types ────────────────────────────────────────────────────────────────────

interface ShadowSession {
  id: string;
  date: string;
  trait: string;
  situation: string;
  mirrorInsight: string;
  ownConnection: string;
  transformation: string;
}

// ─── Steps Config ─────────────────────────────────────────────────────────────

const STEPS = [
  {
    id: 1,
    icon: <Eye size={20} />,
    title: "Der Spiegel",
    subtitle: "Welche Eigenschaft stört dich?",
    description: "Benenne eine Eigenschaft, die dich an anderen Menschen stört, aufregt oder abstößt. Sei ehrlich – es gibt keine falsche Antwort.",
    placeholder: "z.B. Arroganz, Faulheit, Unehrlichkeit, Egoismus...",
    fieldKey: "trait" as const,
    hint: "Das Unbehagen, das du spürst, ist ein Wegweiser. Es zeigt dir etwas Wichtiges über dich selbst.",
  },
  {
    id: 2,
    icon: <Flame size={20} />,
    title: "Die Szene",
    subtitle: "Wann ist dir das aufgefallen?",
    description: "Beschreibe eine konkrete Situation, in der dich diese Eigenschaft bei jemandem gestört hat. Je spezifischer, desto tiefer die Erkenntnis.",
    placeholder: "Beschreibe die Situation so konkret wie möglich...",
    fieldKey: "situation" as const,
    hint: "Emotionale Reaktionen sind immer persönlich. Was dich nicht berührt, existiert für dich nicht.",
  },
  {
    id: 3,
    icon: <Eye size={20} />,
    title: "Der Spiegel-Moment",
    subtitle: "Was zeigt dir dieser Spiegel?",
    description: "Jede Eigenschaft, die uns an anderen stört, ist ein Spiegel für einen verdrängten Teil von uns selbst. Wie könnte diese Eigenschaft auch in dir vorhanden sein – vielleicht in einer anderen Form?",
    placeholder: "Wie könnte diese Eigenschaft auch in dir vorhanden sein?",
    fieldKey: "mirrorInsight" as const,
    hint: "Das ist der schwierigste Schritt. Atme. Es geht nicht darum, dich zu verurteilen – sondern zu verstehen.",
  },
  {
    id: 4,
    icon: <Heart size={20} />,
    title: "Die Verbindung",
    subtitle: "Wann hast du das selbst erlebt?",
    description: "Erinnere dich an eine Situation, in der du selbst so gehandelt hast – oder in der du dir gewünscht hättest, so handeln zu können. Wann war diese Energie in dir lebendig?",
    placeholder: "Wann hast du diese Eigenschaft selbst gezeigt oder dir gewünscht, sie zu zeigen?",
    fieldKey: "ownConnection" as const,
    hint: "Schattenanteile sind keine Fehler – sie sind unterdrückte Energien, die nach Ausdruck suchen.",
  },
  {
    id: 5,
    icon: <Zap size={20} />,
    title: "Die Transformation",
    subtitle: "Wie kannst du diese Energie nutzen?",
    description: "Jeder Schattenanteil trägt eine Gabe in sich. Die Energie hinter der Eigenschaft, die dich stört, kann konstruktiv genutzt werden. Wie könntest du diese Energie in deinem Leben positiv einsetzen?",
    placeholder: "Wie kannst du diese Energie konstruktiv für dich nutzen?",
    fieldKey: "transformation" as const,
    hint: "Schattenarbeit ist nicht Selbstkritik – es ist Selbstintegration. Du wirst vollständiger.",
  },
];

// ─── Saved Sessions ───────────────────────────────────────────────────────────

function loadSessions(): ShadowSession[] {
  try { return JSON.parse(localStorage.getItem("shadow_sessions_v1") || "[]"); } catch { return []; }
}

function saveSession(session: ShadowSession) {
  const sessions = loadSessions();
  sessions.unshift(session);
  localStorage.setItem("shadow_sessions_v1", JSON.stringify(sessions.slice(0, 20)));
}

// ─── Candle Animation ─────────────────────────────────────────────────────────

function CandleFlame() {
  return (
    <motion.div
      animate={{
        scaleX: [1, 1.08, 0.95, 1.05, 1],
        scaleY: [1, 0.97, 1.04, 0.98, 1],
        rotate: [-2, 2, -1, 3, -2],
      }}
      transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
      style={{
        width: 12, height: 20,
        background: "radial-gradient(ellipse at 50% 80%, #FF9500 0%, #FF6B00 40%, #FF3B00 80%, transparent 100%)",
        borderRadius: "50% 50% 20% 20%",
        filter: "blur(0.5px)",
        transformOrigin: "bottom center",
      }}
    />
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function SchattenDialogPage() {
  const [, navigate] = useLocation();

  const [phase, setPhase] = useState<"intro" | "process" | "done">("intro");
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState({
    trait: "",
    situation: "",
    mirrorInsight: "",
    ownConnection: "",
    transformation: "",
  });
  const [savedSessions, setSavedSessions] = useState(loadSessions);
  const [showHistory, setShowHistory] = useState(false);

  const step = STEPS[currentStep];
  const currentAnswer = answers[step?.fieldKey];
  const canProceed = currentAnswer?.trim().length >= 10;

  const handleNext = useCallback(() => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep((s) => s + 1);
    } else {
      // Save session
      const session: ShadowSession = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        ...answers,
      };
      saveSession(session);
      setSavedSessions(loadSessions());
      setPhase("done");
    }
  }, [currentStep, answers]);

  const handleBack = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep((s) => s - 1);
    } else {
      setPhase("intro");
    }
  }, [currentStep]);

  const handleReset = () => {
    setPhase("intro");
    setCurrentStep(0);
    setAnswers({ trait: "", situation: "", mirrorInsight: "", ownConnection: "", transformation: "" });
  };

  // Always dark design
  const bg = "var(--app-bg)";
  const cardBg = "#0F0F1A";
  const warmBg = "#12100A";
  const textPrimary = "#F5EDD8";
  const textSecondary = "rgba(245,237,216,0.5)";
  const amber = "#FF9500";
  const amberDim = "#FF6B00";
  const border = "rgba(255,149,0,0.12)";
  const divider = "rgba(255,149,0,0.08)";

  const progress = ((currentStep + 1) / STEPS.length) * 100;

  return (
    <div style={{
      display: "flex", minHeight: "100vh",
      background: bg,
      fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif",
    }}>
      <AppleSidebar />

      <main style={{
        flex: 1, minWidth: 0,
        marginLeft: 260,
        overflowY: "auto", height: "100vh",
        background: `radial-gradient(ellipse at 50% 0%, rgba(255,149,0,0.06) 0%, transparent 60%), ${bg}`,
      }}>
        {/* Header */}
        <div style={{
          position: "sticky", top: 0, zIndex: 10,
          background: "rgba(8,8,16,0.95)",
          backdropFilter: "blur(20px)",
          borderBottom: `1px solid ${border}`,
          padding: "14px 24px",
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              onClick={() => navigate("/")}
              style={{
                display: "flex", alignItems: "center", gap: 4,
                fontSize: 14, color: amber, background: "none", border: "none", cursor: "pointer",
                fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
              }}
            >
              <ChevronLeft size={16} /> Zurück
            </button>
            <div>
              <h1 style={{ fontSize: 18, fontWeight: 700, color: textPrimary, margin: 0, letterSpacing: "-0.02em" }}>
                Schatten-Dialog
              </h1>
              <p style={{ fontSize: 12, color: textSecondary, margin: 0 }}>
                Tiefenarbeit · Schattenintegration
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowHistory(!showHistory)}
            style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "8px 14px", borderRadius: 980,
              background: "rgba(255,149,0,0.1)",
              color: amber, border: `1px solid ${amber}20`,
              cursor: "pointer", fontSize: 13,
              fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
            }}
          >
            <BookOpen size={13} /> Archiv ({savedSessions.length})
          </button>
        </div>

        <div style={{ padding: "32px 24px", maxWidth: 700, margin: "0 auto" }}>

          {/* History */}
          <AnimatePresence>
            {showHistory && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                style={{ overflow: "hidden", marginBottom: 24 }}
              >
                <div style={{
                  borderRadius: 20, border: `1px solid ${border}`,
                  background: cardBg, padding: 20,
                }}>
                  <p style={{ fontSize: 14, fontWeight: 600, color: amber, marginBottom: 12 }}>
                    🕯 Schatten-Archiv
                  </p>
                  {savedSessions.length === 0 ? (
                    <p style={{ fontSize: 13, color: textSecondary }}>
                      Noch keine abgeschlossenen Schatten-Dialoge.
                    </p>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                      {savedSessions.map((s) => (
                        <div key={s.id} style={{
                          padding: "12px 14px", borderRadius: 12,
                          background: "rgba(255,149,0,0.05)",
                          borderLeft: `3px solid ${amber}`,
                        }}>
                          <p style={{ fontSize: 11, color: textSecondary, marginBottom: 4 }}>
                            {new Date(s.date).toLocaleDateString("de-DE", { day: "numeric", month: "short", year: "numeric" })}
                          </p>
                          <p style={{ fontSize: 13, color: amber, fontWeight: 600, marginBottom: 4 }}>
                            Eigenschaft: {s.trait}
                          </p>
                          <p style={{ fontSize: 12, color: textSecondary, margin: 0, lineHeight: 1.5 }}>
                            Transformation: {s.transformation.slice(0, 100)}{s.transformation.length > 100 ? "…" : ""}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Intro */}
          {phase === "intro" && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {/* Candle hero */}
              <div style={{
                borderRadius: 28,
                background: `linear-gradient(160deg, ${cardBg} 0%, ${warmBg} 100%)`,
                border: `1px solid ${border}`,
                padding: "48px 32px",
                textAlign: "center",
                marginBottom: 24,
                position: "relative",
                overflow: "hidden",
              }}>
                {/* Ambient glow */}
                <div style={{
                  position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)",
                  width: 200, height: 200,
                  background: `radial-gradient(circle, ${amber}15 0%, transparent 70%)`,
                  pointerEvents: "none",
                }} />

                {/* Candle */}
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 28 }}>
                  <CandleFlame />
                  <div style={{
                    width: 16, height: 48,
                    background: "linear-gradient(180deg, #F5EDD8 0%, #E8D5A8 100%)",
                    borderRadius: "2px 2px 0 0",
                    boxShadow: `0 0 20px ${amber}30`,
                  }} />
                  <div style={{
                    width: 24, height: 8,
                    background: "#2A2010",
                    borderRadius: "0 0 4px 4px",
                  }} />
                </div>

                <h2 style={{
                  fontSize: 26, fontWeight: 800, color: textPrimary,
                  letterSpacing: "-0.02em", marginBottom: 14,
                }}>
                  Willkommen im Schattenreich
                </h2>
                <p style={{ fontSize: 15, color: textSecondary, lineHeight: 1.7, maxWidth: 440, margin: "0 auto 28px" }}>
                  Was uns an anderen stört, ist oft ein Spiegel für Teile von uns selbst, die wir noch nicht integriert haben. 
                  Dieser Dialog führt dich durch einen tiefen Prozess der Selbsterkenntnis.
                </p>

                {/* Principles */}
                <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 32, textAlign: "left" }}>
                  {[
                    { icon: "🕯", text: "Dieser Raum ist sicher und vertraulich" },
                    { icon: "👁", text: "Es gibt keine falschen Antworten" },
                    { icon: "🌑", text: "Schattenarbeit ist Selbstliebe, keine Selbstkritik" },
                    { icon: "⚡", text: "Jeder Schattenanteil trägt eine Gabe in sich" },
                  ].map((p) => (
                    <div key={p.text} style={{
                      display: "flex", alignItems: "center", gap: 12,
                      padding: "10px 14px", borderRadius: 12,
                      background: "rgba(255,149,0,0.06)",
                      border: `1px solid ${border}`,
                    }}>
                      <span style={{ fontSize: 16 }}>{p.icon}</span>
                      <span style={{ fontSize: 13, color: textPrimary }}>{p.text}</span>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => setPhase("process")}
                  style={{
                    display: "inline-flex", alignItems: "center", gap: 10,
                    padding: "14px 28px", borderRadius: 980,
                    background: `linear-gradient(135deg, ${amber} 0%, ${amberDim} 100%)`,
                    color: "#000000", border: "none", cursor: "pointer",
                    fontSize: 15, fontWeight: 700,
                    fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                    boxShadow: `0 6px 20px ${amber}44`,
                  }}
                >
                  <Flame size={16} /> Schatten-Dialog beginnen
                </button>
              </div>
            </motion.div>
          )}

          {/* Process */}
          {phase === "process" && (
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.35 }}
            >
              {/* Progress */}
              <div style={{ marginBottom: 24 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <span style={{ fontSize: 12, color: textSecondary }}>
                    Schritt {currentStep + 1} von {STEPS.length}
                  </span>
                  <span style={{ fontSize: 12, color: amber }}>
                    {Math.round(progress)}%
                  </span>
                </div>
                <div style={{ height: 3, borderRadius: 2, background: "rgba(255,149,0,0.15)" }}>
                  <motion.div
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.4 }}
                    style={{ height: "100%", borderRadius: 2, background: `linear-gradient(90deg, ${amberDim}, ${amber})` }}
                  />
                </div>
                {/* Step dots */}
                <div style={{ display: "flex", gap: 8, marginTop: 10, justifyContent: "center" }}>
                  {STEPS.map((s, i) => (
                    <div key={i} style={{
                      width: i === currentStep ? 24 : 8,
                      height: 8, borderRadius: 4,
                      background: i <= currentStep ? amber : "rgba(255,149,0,0.2)",
                      transition: "all 0.3s ease",
                    }} />
                  ))}
                </div>
              </div>

              {/* Step card */}
              <div style={{
                borderRadius: 24,
                background: `linear-gradient(160deg, ${cardBg} 0%, ${warmBg} 100%)`,
                border: `1px solid ${border}`,
                overflow: "hidden",
                marginBottom: 16,
              }}>
                {/* Step header */}
                <div style={{
                  padding: "20px 24px 16px",
                  borderBottom: `1px solid ${divider}`,
                  display: "flex", alignItems: "center", gap: 12,
                }}>
                  <div className="app-icon-box" style={{
                    width: 40, height: 40, borderRadius: 12,
                    background: `linear-gradient(135deg, ${amber} 0%, ${amberDim} 100%)`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: "#000",
                    boxShadow: `0 4px 12px ${amber}44`,
                  }}>
                    {step.icon}
                  </div>
                  <div>
                    <p style={{ fontSize: 11, color: amber, fontWeight: 600, margin: 0, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                      {step.title}
                    </p>
                    <p style={{ fontSize: 16, fontWeight: 700, color: textPrimary, margin: 0 }}>
                      {step.subtitle}
                    </p>
                  </div>
                </div>

                {/* Description */}
                <div style={{ padding: "16px 24px 0" }}>
                  <p style={{ fontSize: 14, color: textSecondary, lineHeight: 1.7, marginBottom: 16 }}>
                    {step.description}
                  </p>

                  {/* Show previous answers as context */}
                  {currentStep > 0 && answers.trait && (
                    <div style={{
                      padding: "10px 14px", borderRadius: 10,
                      background: "rgba(255,149,0,0.06)",
                      border: `1px solid ${border}`,
                      marginBottom: 16,
                    }}>
                      <p style={{ fontSize: 11, color: amber, fontWeight: 600, marginBottom: 4 }}>
                        Deine Eigenschaft
                      </p>
                      <p style={{ fontSize: 13, color: textPrimary, margin: 0 }}>
                        {answers.trait}
                      </p>
                    </div>
                  )}

                  {/* Textarea */}
                  <textarea
                    value={currentAnswer}
                    onChange={(e) => setAnswers((prev) => ({ ...prev, [step.fieldKey]: e.target.value }))}
                    placeholder={step.placeholder}
                    style={{
                      width: "100%", minHeight: 120,
                      background: "rgba(255,149,0,0.04)",
                      border: `1px solid ${border}`,
                      borderRadius: 12,
                      padding: "14px 16px",
                      fontSize: 15, lineHeight: 1.6,
                      color: textPrimary,
                      resize: "none", outline: "none",
                      fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                      boxSizing: "border-box",
                      transition: "border-color 0.2s ease",
                    }}
                    onFocus={(e) => e.target.style.borderColor = `${amber}40`}
                    onBlur={(e) => e.target.style.borderColor = border}
                  />
                </div>

                {/* Hint */}
                <div style={{ padding: "12px 24px 20px" }}>
                  <p style={{ fontSize: 12, color: `${amber}80`, fontStyle: "italic", margin: 0, lineHeight: 1.5 }}>
                    🕯 {step.hint}
                  </p>
                </div>
              </div>

              {/* Navigation */}
              <div style={{ display: "flex", gap: 10 }}>
                <button
                  onClick={handleBack}
                  style={{
                    flex: 0, padding: "12px 20px", borderRadius: 980,
                    background: "rgba(255,149,0,0.08)",
                    color: amber, border: `1px solid ${border}`,
                    cursor: "pointer", fontSize: 14, fontWeight: 600,
                    display: "flex", alignItems: "center", gap: 6,
                    fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                  }}
                >
                  <ChevronLeft size={16} /> Zurück
                </button>
                <button
                  onClick={handleNext}
                  disabled={!canProceed}
                  style={{
                    flex: 1, padding: "12px 20px", borderRadius: 980,
                    background: canProceed
                      ? `linear-gradient(135deg, ${amber} 0%, ${amberDim} 100%)`
                      : "rgba(255,149,0,0.1)",
                    color: canProceed ? "#000000" : `${amber}40`,
                    border: "none", cursor: canProceed ? "pointer" : "not-allowed",
                    fontSize: 14, fontWeight: 700,
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                    fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                    boxShadow: canProceed ? `0 4px 16px ${amber}44` : "none",
                    transition: "all 0.2s ease",
                  }}
                >
                  {currentStep === STEPS.length - 1 ? (
                    <><Check size={16} /> Abschließen</>
                  ) : (
                    <>Weiter <ChevronRight size={16} /></>
                  )}
                </button>
              </div>
            </motion.div>
          )}

          {/* Done */}
          {phase === "done" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
            >
              <div style={{
                borderRadius: 28,
                background: `linear-gradient(160deg, ${cardBg} 0%, ${warmBg} 100%)`,
                border: `1px solid ${border}`,
                padding: "40px 32px",
                textAlign: "center",
                marginBottom: 20,
              }}>
                {/* Candle */}
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 24 }}>
                  <CandleFlame />
                  <div style={{
                    width: 16, height: 48,
                    background: "linear-gradient(180deg, #F5EDD8 0%, #E8D5A8 100%)",
                    borderRadius: "2px 2px 0 0",
                    boxShadow: `0 0 20px ${amber}30`,
                  }} />
                  <div style={{ width: 24, height: 8, background: "#2A2010", borderRadius: "0 0 4px 4px" }} />
                </div>

                <h2 style={{ fontSize: 24, fontWeight: 800, color: textPrimary, letterSpacing: "-0.02em", marginBottom: 12 }}>
                  Schattenarbeit abgeschlossen
                </h2>
                <p style={{ fontSize: 15, color: textSecondary, lineHeight: 1.7, maxWidth: 440, margin: "0 auto 28px" }}>
                  Du hast einen wichtigen Teil von dir integriert. Diese Arbeit verändert dich – nicht sofort, aber tief und dauerhaft.
                </p>

                {/* Summary */}
                <div style={{ textAlign: "left", marginBottom: 28 }}>
                  {[
                    { label: "Eigenschaft", value: answers.trait, icon: "👁" },
                    { label: "Spiegel-Erkenntnis", value: answers.mirrorInsight, icon: "🌑" },
                    { label: "Transformation", value: answers.transformation, icon: "⚡" },
                  ].map((item) => (
                    <div key={item.label} style={{
                      padding: "12px 16px", borderRadius: 12,
                      background: "rgba(255,149,0,0.06)",
                      border: `1px solid ${border}`,
                      marginBottom: 10,
                    }}>
                      <p style={{ fontSize: 11, color: amber, fontWeight: 600, marginBottom: 4 }}>
                        {item.icon} {item.label}
                      </p>
                      <p style={{ fontSize: 13, color: textPrimary, margin: 0, lineHeight: 1.5 }}>
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Quote */}
                <div style={{
                  padding: "16px 20px", borderRadius: 16,
                  background: `linear-gradient(135deg, ${amber}12 0%, ${amber}06 100%)`,
                  border: `1px solid ${amber}20`,
                  marginBottom: 24,
                }}>
                  <p style={{ fontSize: 14, fontStyle: "italic", color: textPrimary, lineHeight: 1.6, margin: 0 }}>
                    „Das Licht, das du in dir selbst entzündest, erhellt auch den Weg für andere."
                  </p>
                  <p style={{ fontSize: 12, color: amber, margin: "8px 0 0" }}>— C.G. Jung (adaptiert)</p>
                </div>

                <button
                  onClick={handleReset}
                  style={{
                    display: "inline-flex", alignItems: "center", gap: 8,
                    padding: "12px 24px", borderRadius: 980,
                    background: `linear-gradient(135deg, ${amber} 0%, ${amberDim} 100%)`,
                    color: "#000000", border: "none", cursor: "pointer",
                    fontSize: 14, fontWeight: 700,
                    fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                    boxShadow: `0 4px 16px ${amber}44`,
                  }}
                >
                  <RotateCcw size={14} /> Neuen Dialog beginnen
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
}
