/**
 * PronoiaGeneratorPage – Pronoia-Generator
 * Design: Goldene Karten mit Flip-Animation, warme Töne, mystisch-ruhige Atmosphäre
 * Pronoia = Die Überzeugung, dass das Universum für einen arbeitet
 *
 * Flow:
 * 1. Nutzer beschreibt eine Krise / ein Problem
 * 2. "Pronoia-Modus aktivieren" → drei goldene Karten erscheinen verdeckt
 * 3. Jede Karte zeigt per Flip-Animation ein Reframing-Szenario
 * 4. Nutzer kann jede Karte "annehmen" (grün) oder "ablehnen" (grau)
 * 5. Angenommene Karten werden als Erkenntnisse gespeichert
 */

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import {
  ChevronLeft, Sparkles, Check, X, RotateCcw,
  Star, Lightbulb, Heart, Compass, RefreshCw, BookOpen,
} from "lucide-react";
import AppleSidebar from "@/components/AppleSidebar";
import { useBreakpoint } from "@/hooks/useBreakpoint";

// ─── Types ────────────────────────────────────────────────────────────────────

interface PronoiaCard {
  id: number;
  title: string;
  scenario: string;
  question: string;
  icon: React.ReactNode;
  colorDark: string;
  colorLight: string;
}

type CardState = "hidden" | "revealed" | "accepted" | "rejected";

// ─── Pronoia Scenarios ────────────────────────────────────────────────────────

const PRONOIA_TEMPLATES: Array<{
  titleTemplate: string;
  scenarioTemplate: string;
  questionTemplate: string;
  icon: React.ReactNode;
  colorDark: string;  // used in dark mode (bright yellow ok)
  colorLight: string; // used in light mode (must have contrast on white)
}> = [
  {
    titleTemplate: "Die Umleitung",
    scenarioTemplate: "Was, wenn diese Situation dich von einem Weg abbringt, der nicht wirklich deiner war – und dich auf den lenkt, der es ist? Manchmal schließt das Universum eine Tür, weil dahinter nur ein Zimmer war, das dir nicht gehört. Die Energie, die du hier verlierst, wird anderswo freigesetzt – für etwas, das noch größer ist als das, was du gerade loslässt.",
    questionTemplate: "Welche neue Richtung könnte sich auftun, wenn du aufhörst, gegen diese Wand zu drücken?",
    icon: <Compass size={22} />,
    colorDark: "#FFD60A",
    colorLight: "#B45309",  // amber-700: readable on white
  },
  {
    titleTemplate: "Die Stärkungs-Schule",
    scenarioTemplate: "Jede Krise ist eine Meisterklasse, die du dir selbst eingeschrieben hast – bevor du dich erinnerst, warum. Die Fähigkeit, die du gerade entwickelst, indem du durch das hindurchgehst, wird genau die sein, die du brauchst, um das zu erschaffen, was du wirklich willst. Dein zukünftiges Ich schaut auf diesen Moment zurück und sagt: 'Das war der Wendepunkt.'",
    questionTemplate: "Welche Stärke oder Fähigkeit entwickelst du gerade, ohne es zu merken?",
    icon: <Star size={22} />,
    colorDark: "#FF9F0A",
    colorLight: "#C2410C",  // orange-700: readable on white
  },
  {
    titleTemplate: "Die Schutz-Geste",
    scenarioTemplate: "Manchmal ist ein 'Nein' des Lebens das größte 'Ja' für dich. Was, wenn diese Situation dich vor etwas bewahrt, das du noch nicht sehen kannst? Das Universum hat eine längere Zeitlinie als dein Verstand – und es kennt alle Variablen. Vertrauen bedeutet nicht, blind zu sein. Es bedeutet, zu wissen: Ich bin nicht allein in diesem Prozess.",
    questionTemplate: "Wofür könnte dich diese Situation schützen, das du noch nicht siehst?",
    icon: <Heart size={22} />,
    colorDark: "#FF375F",
    colorLight: "#BE123C",  // rose-700: readable on white
  },
];

// ─── Saved Insights ──────────────────────────────────────────────────────────

function loadInsights(): Array<{ date: string; crisis: string; title: string; scenario: string }> {
  try {
    return JSON.parse(localStorage.getItem("pronoia_insights_v1") || "[]");
  } catch { return []; }
}

function saveInsight(crisis: string, title: string, scenario: string) {
  const insights = loadInsights();
  insights.unshift({ date: new Date().toISOString(), crisis, title, scenario });
  localStorage.setItem("pronoia_insights_v1", JSON.stringify(insights.slice(0, 20)));
}

// ─── Flip Card ────────────────────────────────────────────────────────────────

function FlipCard({
  card,
  state,
  onReveal,
  onAccept,
  onReject,
  isDark,
  delay,
}: {
  card: PronoiaCard;
  state: CardState;
  onReveal: () => void;
  onAccept: () => void;
  onReject: () => void;
  isDark: boolean;
  delay: number;
}) {
  const isRevealed = state === "revealed" || state === "accepted" || state === "rejected";
  const isAccepted = state === "accepted";
  const isRejected = state === "rejected";

  // Use dark/light color variants for proper contrast
  const cardColor = isDark ? card.colorDark : card.colorLight;
  // For backgrounds/glows we always use the vivid dark variant (opacity handles contrast)
  const cardColorVivid = card.colorDark;

  const borderColor = isAccepted ? "#34C759" : isRejected ? "rgba(255,255,255,0.1)" : cardColor;
  const bgGradient = isAccepted
    ? "linear-gradient(135deg, rgba(52,199,89,0.12) 0%, rgba(52,199,89,0.04) 100%)"
    : isRejected
    ? "linear-gradient(135deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.01) 100%)"
    : `linear-gradient(135deg, ${cardColorVivid}18 0%, ${cardColorVivid}06 100%)`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: "easeOut" }}
      style={{ perspective: 1000 }}
    >
      <motion.div
        animate={{ rotateY: isRevealed ? 0 : 180 }}
        transition={{ duration: 0.6, ease: "easeInOut" }}
        style={{ transformStyle: "preserve-3d", position: "relative", minHeight: 280 }}
      >
        {/* Back (hidden state) */}
        <div
          onClick={!isRevealed ? onReveal : undefined}
          style={{
            position: "absolute", inset: 0,
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
            borderRadius: 20,
            border: `1px solid ${cardColorVivid}40`,
            background: `linear-gradient(135deg, ${cardColorVivid}15 0%, ${cardColorVivid}05 100%)`,
            display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center",
            gap: 16, cursor: "pointer",
            padding: 24,
          }}
        >
          <div
            className="app-icon-box"
            style={{
              width: 56, height: 56, borderRadius: 16,
              background: `linear-gradient(135deg, ${cardColorVivid} 0%, ${cardColorVivid}aa 100%)`,
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "white",
              boxShadow: `0 8px 24px ${cardColorVivid}44`,
            }}
          >
            {card.icon}
          </div>
          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: 16, fontWeight: 700, color: cardColor, marginBottom: 6 }}>
              {card.title}
            </p>
            <p style={{ fontSize: 13, color: isDark ? "rgba(235,235,245,0.4)" : "rgba(60,60,67,0.5)", margin: 0 }}>
              Tippe zum Aufdecken
            </p>
          </div>
          {/* Decorative dots */}
          <div style={{ display: "flex", gap: 6 }}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: `${cardColorVivid}60` }} />
            ))}
          </div>
        </div>

        {/* Front (revealed state) */}
        <div
          style={{
            backfaceVisibility: "hidden",
            borderRadius: 20,
            border: `1px solid ${borderColor}40`,
            background: bgGradient,
            padding: 24,
            minHeight: 280,
            opacity: isRejected ? 0.5 : 1,
            transition: "opacity 0.3s ease",
          }}
        >
          {/* Header */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
            <div
              className="app-icon-box"
              style={{
                width: 40, height: 40, borderRadius: 12,
                background: isAccepted
                  ? "linear-gradient(135deg, #34C759 0%, #30D158 100%)"
                  : `linear-gradient(135deg, ${cardColorVivid} 0%, ${cardColorVivid}aa 100%)`,
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "white", flexShrink: 0,
                boxShadow: isAccepted ? "0 4px 12px rgba(52,199,89,0.4)" : `0 4px 12px ${cardColorVivid}44`,
              }}
            >
              {isAccepted ? <Check size={18} /> : card.icon}
            </div>
            <div>
              <p style={{ fontSize: 15, fontWeight: 700, color: isAccepted ? "#34C759" : cardColor, margin: 0 }}>
                {card.title}
              </p>
              {isAccepted && (
                <p style={{ fontSize: 11, color: "#34C759", margin: 0, opacity: 0.8 }}>Angenommen ✓</p>
              )}
              {isRejected && (
                <p style={{ fontSize: 11, color: isDark ? "rgba(235,235,245,0.4)" : "#8E8E93", margin: 0 }}>Abgelehnt</p>
              )}
            </div>
          </div>

          {/* Scenario text */}
          <p style={{
            fontSize: 14, lineHeight: 1.7,
            color: isDark ? "rgba(235,235,245,0.85)" : "rgba(30,30,30,0.85)",
            marginBottom: 16, margin: "0 0 16px",
          }}>
            {card.scenario}
          </p>

          {/* Question */}
          <div
            style={{
              padding: "12px 14px",
              borderRadius: 12,
              background: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)",
              borderLeft: `3px solid ${cardColorVivid}`,
              marginBottom: 16,
            }}
          >
            <p style={{ fontSize: 13, fontStyle: "italic", color: cardColor, margin: 0, lineHeight: 1.5 }}>
              💭 {card.question}
            </p>
          </div>

          {/* Action buttons */}
          {state === "revealed" && (
            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={onAccept}
                style={{
                  flex: 1, padding: "10px 0", borderRadius: 12,
                  background: "rgba(52,199,89,0.15)", color: "#34C759",
                  border: "1px solid rgba(52,199,89,0.3)",
                  fontSize: 13, fontWeight: 600, cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                  fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                }}
              >
                <Check size={14} /> Annehmen
              </button>
              <button
                onClick={onReject}
                style={{
                  flex: 1, padding: "10px 0", borderRadius: 12,
                  background: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)",
                  color: isDark ? "rgba(235,235,245,0.5)" : "#8E8E93",
                  border: `1px solid ${isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"}`,
                  fontSize: 13, fontWeight: 600, cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                  fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                }}
              >
                <X size={14} /> Ablehnen
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function PronoiaGeneratorPage() {
  const [, navigate] = useLocation();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { accent } = useThemeColor();
  const { sidebarOffset } = useBreakpoint();
  const accentColor = isDark ? accent.dark : accent.light;

  const [crisis, setCrisis] = useState(() => {
    // Kontext aus dem Tagebuch (Dramaland-Detektor → Pronoia-Modus)
    const ctx = localStorage.getItem("pronoia_context");
    if (ctx) {
      localStorage.removeItem("pronoia_context"); // einmalig verwenden
      return ctx.slice(0, 500); // max 500 Zeichen
    }
    return "";
  });
  const [phase, setPhase] = useState<"input" | "cards" | "done">("input");
  const [cardStates, setCardStates] = useState<CardState[]>(["hidden", "hidden", "hidden"]);
  const [savedInsights, setSavedInsights] = useState(loadInsights);
  const [showHistory, setShowHistory] = useState(false);

  const cards: PronoiaCard[] = PRONOIA_TEMPLATES.map((t, i) => ({
    id: i,
    title: t.titleTemplate,
    scenario: t.scenarioTemplate,
    question: t.questionTemplate,
    icon: t.icon,
    colorDark: t.colorDark,
    colorLight: t.colorLight,
  }));

  const handleActivate = useCallback(() => {
    if (crisis.trim().length < 10) return;
    setPhase("cards");
    setCardStates(["hidden", "hidden", "hidden"]);
  }, [crisis]);

  const handleReveal = useCallback((i: number) => {
    setCardStates((prev) => {
      const next = [...prev];
      next[i] = "revealed";
      return next;
    });
  }, []);

  const handleAccept = useCallback((i: number) => {
    setCardStates((prev) => {
      const next = [...prev];
      next[i] = "accepted";
      return next;
    });
    saveInsight(crisis, cards[i].title, cards[i].scenario);
    setSavedInsights(loadInsights());
  }, [crisis, cards]);

  const handleReject = useCallback((i: number) => {
    setCardStates((prev) => {
      const next = [...prev];
      next[i] = "rejected";
      return next;
    });
  }, []);

  const handleReset = () => {
    setCrisis("");
    setPhase("input");
    setCardStates(["hidden", "hidden", "hidden"]);
  };

  const acceptedCount = cardStates.filter((s) => s === "accepted").length;
  const allDecided = cardStates.every((s) => s === "accepted" || s === "rejected");

  // Colors
  const bg = "var(--app-bg)";
  const cardBg = isDark ? "#1C1C1E" : "#FFFFFF";
  const textPrimary = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "rgba(235,235,245,0.5)" : "#8E8E93";
  const border = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.1)";
  // Gold: bright yellow only in dark mode; use orange in light mode for text contrast
  const gold = "#FFD60A";
  const goldText = isDark ? "#FFD60A" : "#B8860B"; // dark goldenrod for light mode text

  return (
    <div style={{
      display: "flex", minHeight: "100vh",
      background: bg,
      fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif",
    }}>
      <AppleSidebar />

      <main style={{
        flex: 1, minWidth: 0,
        marginLeft: sidebarOffset,
        overflowY: "auto", height: "100vh",
      }}>
        {/* Header */}
        <div style={{
          position: "sticky", top: 0, zIndex: 10,
          background: isDark ? "rgba(0,0,0,0.9)" : "rgba(242,242,247,0.9)",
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
                fontSize: 14, color: goldText, background: "none", border: "none", cursor: "pointer",
                fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
              }}
            >
              <ChevronLeft size={16} /> Zurück
            </button>
            <div>
              <h1 style={{ fontSize: 18, fontWeight: 700, color: textPrimary, margin: 0, letterSpacing: "-0.02em" }}>
                Pronoia-Generator
              </h1>
              <p style={{ fontSize: 12, color: textSecondary, margin: 0 }}>
                Das Universum arbeitet für dich
              </p>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {phase === "cards" && (
              <button
                onClick={handleReset}
                style={{
                  display: "flex", alignItems: "center", gap: 6,
                  padding: "8px 14px", borderRadius: 980,
                  background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
                  color: textSecondary, border: "none", cursor: "pointer",
                  fontSize: 13, fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                }}
              >
                <RotateCcw size={13} /> Neu
              </button>
            )}
            <button
              onClick={() => setShowHistory(!showHistory)}
              style={{
                display: "flex", alignItems: "center", gap: 6,
                padding: "8px 14px", borderRadius: 980,
                background: isDark ? "rgba(255,214,10,0.15)" : "rgba(255,214,10,0.12)",
                color: goldText, border: "none", cursor: "pointer",
                fontSize: 13, fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
              }}
            >
              <BookOpen size={13} /> Erkenntnisse ({savedInsights.length})
            </button>
          </div>
        </div>

        <div style={{ padding: "32px 24px", maxWidth: 780, margin: "0 auto" }}>

          {/* History Panel */}
          <AnimatePresence>
            {showHistory && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                style={{ overflow: "hidden", marginBottom: 24 }}
              >
                <div style={{
                  borderRadius: 20, border: `1px solid ${gold}30`,
                  background: isDark ? `${gold}08` : `${gold}06`,
                  padding: 20,
                }}>
                  <p style={{ fontSize: 14, fontWeight: 600, color: goldText, marginBottom: 12 }}>
                    ✨ Gespeicherte Pronoia-Erkenntnisse
                  </p>
                  {savedInsights.length === 0 ? (
                    <p style={{ fontSize: 13, color: textSecondary }}>
                      Noch keine Erkenntnisse angenommen. Aktiviere den Pronoia-Modus und nimm eine Karte an.
                    </p>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                      {savedInsights.map((ins, i) => (
                        <div key={i} style={{
                          padding: "12px 14px", borderRadius: 12,
                          background: isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)",
                          borderLeft: `3px solid ${gold}`,
                        }}>
                          <p style={{ fontSize: 11, color: textSecondary, marginBottom: 4 }}>
                            {new Date(ins.date).toLocaleDateString("de-DE", { day: "numeric", month: "short", year: "numeric" })}
                            {" · "}<strong style={{ color: goldText }}>{ins.title}</strong>
                          </p>
                          <p style={{ fontSize: 12, color: isDark ? "rgba(235,235,245,0.6)" : "rgba(60,60,67,0.7)", margin: "0 0 6px" }}>
                            Krise: {ins.crisis.slice(0, 80)}{ins.crisis.length > 80 ? "…" : ""}
                          </p>
                          <p style={{ fontSize: 12, color: textPrimary, margin: 0, lineHeight: 1.5 }}>
                            {ins.scenario.slice(0, 120)}…
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Phase: Input */}
          {phase === "input" && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              {/* Hero */}
              <div style={{
                borderRadius: 24,
                background: `linear-gradient(135deg, ${gold}18 0%, ${gold}06 100%)`,
                border: `1px solid ${gold}30`,
                padding: "32px 28px",
                marginBottom: 28,
                textAlign: "center",
              }}>
                <div className="app-icon-box" style={{
                  width: 64, height: 64, borderRadius: 20,
                  background: `linear-gradient(135deg, ${gold} 0%, #FF9F0A 100%)`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  margin: "0 auto 16px",
                  boxShadow: `0 8px 24px ${gold}44`,
                }}>
                  <Sparkles size={28} style={{ color: "white" }} />
                </div>
                <h2 style={{ fontSize: 22, fontWeight: 800, color: textPrimary, letterSpacing: "-0.02em", marginBottom: 10 }}>
                  Was beschäftigt dich gerade?
                </h2>
                <p style={{ fontSize: 15, color: textSecondary, lineHeight: 1.6, maxWidth: 480, margin: "0 auto" }}>
                  Beschreibe eine Situation, die sich wie eine Krise, ein Rückschlag oder ein Problem anfühlt. 
                  Der Pronoia-Generator entwirft drei Szenarien, wie diese Situation langfristig zu deinem Wachstum beitragen könnte.
                </p>
              </div>

              {/* Input */}
              <div style={{
                borderRadius: 20, background: cardBg,
                border: `1px solid ${border}`,
                overflow: "hidden", marginBottom: 20,
              }}>
                <textarea
                  value={crisis}
                  onChange={(e) => setCrisis(e.target.value)}
                  placeholder="Beschreibe deine Situation... Was fühlt sich gerade wie ein Rückschlag an?"
                  style={{
                    width: "100%", minHeight: 140,
                    background: "transparent", border: "none", outline: "none",
                    padding: "20px 20px 0",
                    fontSize: 15, lineHeight: 1.6,
                    color: textPrimary,
                    resize: "none",
                    fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                    boxSizing: "border-box",
                  }}
                />
                <div style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "12px 20px 16px",
                }}>
                  <span style={{ fontSize: 12, color: textSecondary }}>
                    {crisis.length} Zeichen {crisis.length < 10 && crisis.length > 0 ? "· Bitte mehr beschreiben" : ""}
                  </span>
                  <button
                    onClick={handleActivate}
                    disabled={crisis.trim().length < 10}
                    style={{
                      display: "flex", alignItems: "center", gap: 8,
                      padding: "10px 20px", borderRadius: 980,
                      background: crisis.trim().length >= 10
                        ? `linear-gradient(135deg, ${gold} 0%, #FF9F0A 100%)`
                        : isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
                      color: crisis.trim().length >= 10 ? "#000000" : textSecondary,
                      border: "none", cursor: crisis.trim().length >= 10 ? "pointer" : "not-allowed",
                      fontSize: 14, fontWeight: 700,
                      fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                      transition: "all 0.2s ease",
                      boxShadow: crisis.trim().length >= 10 ? `0 4px 16px ${gold}44` : "none",
                    }}
                  >
                    <Sparkles size={15} />
                    Pronoia-Modus aktivieren
                  </button>
                </div>
              </div>

              {/* Examples */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {[
                  "Ich habe meinen Job verloren",
                  "Eine Beziehung ist gescheitert",
                  "Mein Projekt ist gescheitert",
                  "Ich fühle mich feststeckend",
                  "Ich wurde abgelehnt",
                ].map((example) => (
                  <button
                    key={example}
                    onClick={() => setCrisis(example)}
                    style={{
                      padding: "7px 14px", borderRadius: 980,
                      background: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)",
                      color: textSecondary,
                      border: `1px solid ${isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)"}`,
                      fontSize: 12, cursor: "pointer",
                      fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                    }}
                  >
                    {example}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Phase: Cards */}
          {phase === "cards" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4 }}
            >
              {/* Crisis summary */}
              <div style={{
                borderRadius: 16,
                background: isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)",
                border: `1px solid ${border}`,
                padding: "14px 18px",
                marginBottom: 24,
                display: "flex", alignItems: "flex-start", gap: 10,
              }}>
                <Lightbulb size={16} style={{ color: goldText, flexShrink: 0, marginTop: 2 }} />
                <div>
                  <p style={{ fontSize: 11, color: goldText, fontWeight: 600, marginBottom: 3 }}>
                    Deine Situation
                  </p>
                  <p style={{ fontSize: 13, color: textPrimary, margin: 0, lineHeight: 1.5 }}>
                    {crisis}
                  </p>
                </div>
              </div>

              {/* Instruction */}
              <p style={{ fontSize: 14, color: textSecondary, marginBottom: 20, textAlign: "center" }}>
                Tippe auf eine Karte, um das Pronoia-Szenario aufzudecken ✨
              </p>

              {/* Cards grid */}
              <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 24 }}>
                {cards.map((card, i) => (
                  <FlipCard
                    key={card.id}
                    card={card}
                    state={cardStates[i]}
                    onReveal={() => handleReveal(i)}
                    onAccept={() => handleAccept(i)}
                    onReject={() => handleReject(i)}
                    isDark={isDark}
                    delay={i * 0.1}
                  />
                ))}
              </div>

              {/* Summary when all decided */}
              <AnimatePresence>
                {allDecided && (
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    style={{
                      borderRadius: 20,
                      background: acceptedCount > 0
                        ? `linear-gradient(135deg, ${gold}18 0%, ${gold}06 100%)`
                        : isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)",
                      border: `1px solid ${acceptedCount > 0 ? gold + "30" : border}`,
                      padding: "24px 20px",
                      textAlign: "center",
                    }}
                  >
                    {acceptedCount > 0 ? (
                      <>
                        <div style={{ fontSize: 32, marginBottom: 8 }}>✨</div>
                        <p style={{ fontSize: 17, fontWeight: 700, color: goldText, marginBottom: 8 }}>
                          {acceptedCount} Pronoia-{acceptedCount === 1 ? "Perspektive" : "Perspektiven"} angenommen
                        </p>
                        <p style={{ fontSize: 14, color: textSecondary, marginBottom: 20, lineHeight: 1.5 }}>
                          Diese Erkenntnisse wurden in deinem Pronoia-Archiv gespeichert. 
                          Das Universum hat eine längere Zeitlinie als dein Verstand.
                        </p>
                      </>
                    ) : (
                      <>
                        <p style={{ fontSize: 16, fontWeight: 600, color: textPrimary, marginBottom: 8 }}>
                          Keine Perspektive passt gerade?
                        </p>
                        <p style={{ fontSize: 13, color: textSecondary, marginBottom: 20 }}>
                          Das ist in Ordnung. Manchmal braucht Pronoia Zeit. Versuche es morgen nochmal.
                        </p>
                      </>
                    )}
                    <button
                      onClick={handleReset}
                      style={{
                        display: "inline-flex", alignItems: "center", gap: 8,
                        padding: "12px 24px", borderRadius: 980,
                        background: `linear-gradient(135deg, ${gold} 0%, #FF9F0A 100%)`,
                        color: "#000000", border: "none", cursor: "pointer",
                        fontSize: 14, fontWeight: 700,
                        fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                        boxShadow: `0 4px 16px ${gold}44`,
                      }}
                    >
                      <RefreshCw size={14} /> Neue Situation eingeben
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
}
