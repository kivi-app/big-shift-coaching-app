/* ============================================================
   DESIGN: "Frosted Light / Midnight Pro" – Onboarding Sheet
   Apple-style bottom sheet: slides up from bottom, spring anim
   Drag handle at top, backdrop blur overlay
   4-step flow: Akzentfarbe → Willkommen → Persönlichkeit → Ziel → Fertig
   Persists choice to localStorage ("onboarding_complete")
   ============================================================ */

import { motion, AnimatePresence, useMotionValue, useTransform } from "framer-motion";
import { useState, useEffect } from "react";

function useIsMobile() {
  const [m, setM] = useState(typeof window !== "undefined" ? window.innerWidth < 768 : false);
  useEffect(() => {
    const h = () => setM(window.innerWidth < 768);
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, []);
  return m;
}
import {
  Star, Heart, TrendingUp, Brain, Eye, Sparkles,
  Zap, ChevronRight, CheckCircle2, X
} from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor, ACCENT_COLORS, AccentColorKey } from "@/contexts/ThemeColorContext";

// ── Personality options ───────────────────────────────────────

const personalities = [
  {
    id: "visionaer",
    label: "Der Visionär",
    description: "Du denkst groß, siehst das Gesamtbild und inspirierst andere.",
    icon: <Star size={22} />,
    gradientLight: "linear-gradient(135deg, #007AFF 0%, #5856D6 100%)",
    gradientDark: "linear-gradient(135deg, #0A84FF 0%, #5E5CE6 100%)",
    colorLight: "#007AFF",
    colorDark: "#0A84FF",
    coach: "Big Shift Coach",
  },
  {
    id: "verbinder",
    label: "Der Verbinder",
    description: "Beziehungen sind deine Stärke. Du bringst Menschen zusammen.",
    icon: <Heart size={22} />,
    gradientLight: "linear-gradient(135deg, #FF2D55 0%, #FF9500 100%)",
    gradientDark: "linear-gradient(135deg, #FF375F 0%, #FF9F0A 100%)",
    colorLight: "#FF2D55",
    colorDark: "#FF375F",
    coach: "Beziehungen",
  },
  {
    id: "macher",
    label: "Der Macher",
    description: "Du handelst entschlossen, setzt Ziele und erreichst sie.",
    icon: <TrendingUp size={22} />,
    gradientLight: "linear-gradient(135deg, #34C759 0%, #00C7BE 100%)",
    gradientDark: "linear-gradient(135deg, #30D158 0%, #5AC8FA 100%)",
    colorLight: "#34C759",
    colorDark: "#30D158",
    coach: "Business Mindset",
  },
  {
    id: "denker",
    label: "Der Denker",
    description: "Du analysierst tief, hinterfragst Überzeugungen und wächst innerlich.",
    icon: <Brain size={22} />,
    gradientLight: "linear-gradient(135deg, #AF52DE 0%, #5856D6 100%)",
    gradientDark: "linear-gradient(135deg, #BF5AF2 0%, #5E5CE6 100%)",
    colorLight: "#AF52DE",
    colorDark: "#BF5AF2",
    coach: "Mentalico",
  },
  {
    id: "entdecker",
    label: "Der Entdecker",
    description: "Du suchst neue Perspektiven, liebst das Unbekannte und wächst durch Erfahrungen.",
    icon: <Eye size={22} />,
    gradientLight: "linear-gradient(135deg, #FF9500 0%, #FFCC00 100%)",
    gradientDark: "linear-gradient(135deg, #FF9F0A 0%, #FFD60A 100%)",
    colorLight: "#FF9500",
    colorDark: "#FF9F0A",
    coach: "Orakel",
  },
  {
    id: "kreative",
    label: "Der Kreative",
    description: "Du siehst Verbindungen, wo andere keine sehen. Intuition ist dein Kompass.",
    icon: <Sparkles size={22} />,
    gradientLight: "linear-gradient(135deg, #5AC8FA 0%, #007AFF 100%)",
    gradientDark: "linear-gradient(135deg, #64D2FF 0%, #0A84FF 100%)",
    colorLight: "#5AC8FA",
    colorDark: "#64D2FF",
    coach: "Synergetica",
  },
];

const goals = [
  { id: "klarheit", label: "Mehr Klarheit", icon: <Eye size={18} />, desc: "Wissen, was ich wirklich will" },
  { id: "beziehungen", label: "Bessere Beziehungen", icon: <Heart size={18} />, desc: "Tiefer verbinden" },
  { id: "erfolg", label: "Beruflicher Erfolg", icon: <TrendingUp size={18} />, desc: "Ziele erreichen" },
  { id: "innere-ruhe", label: "Innere Ruhe", icon: <Sparkles size={18} />, desc: "Stress reduzieren" },
  { id: "wachstum", label: "Persönliches Wachstum", icon: <Zap size={18} />, desc: "Mein Potenzial entfalten" },
  { id: "transformation", label: "Tiefe Transformation", icon: <Star size={18} />, desc: "Grundlegend verändern" },
];

// ── Step indicators ───────────────────────────────────────────

function StepDots({ current, total, accentColor }: { current: number; total: number; accentColor: string }) {
  return (
    <div style={{ display: "flex", gap: 6, justifyContent: "center", marginBottom: 24 }}>
      {Array.from({ length: total }).map((_, i) => (
        <motion.div
          key={i}
          animate={{ width: i === current ? 20 : 6, background: i === current ? accentColor : i < current ? accentColor : "rgba(128,128,128,0.3)" }}
          transition={{ duration: 0.3 }}
          style={{ height: 6, borderRadius: 3 }}
        />
      ))}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────

interface OnboardingSheetProps {
  onComplete: (personality: string, goal: string) => void;
  onDismiss: () => void;
}

export default function OnboardingSheet({ onComplete, onDismiss }: OnboardingSheetProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const isMobile = useIsMobile();
  const [step, setStep] = useState(0); // 0=color, 1=welcome, 2=personality, 3=goal, 4=done
  const [selectedPersonality, setSelectedPersonality] = useState<string | null>(null);
  const [selectedGoal, setSelectedGoal] = useState<string | null>(null);

  const { accent: themeAccent, accentKey, setAccentKey } = useThemeColor();
  const accentColor = isDark ? themeAccent.dark : themeAccent.light;
  const sheetBg = isDark ? "#1C1C1E" : "#FFFFFF";
  const overlayBg = isDark ? "rgba(0,0,0,0.7)" : "rgba(0,0,0,0.4)";
  const cardBg = isDark ? "#2C2C2E" : "#F2F2F7";
  const selectedBorderColor = accentColor;
  const textPrimary = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "rgba(235,235,245,0.6)" : "#3C3C43";
  const textTertiary = isDark ? "rgba(235,235,245,0.3)" : "#8E8E93";
  const separatorColor = isDark ? "rgba(84,84,88,0.65)" : "rgba(0,0,0,0.08)";

  const handlePersonalitySelect = (id: string) => {
    setSelectedPersonality(id);
  };

  const handleGoalSelect = (id: string) => {
    setSelectedGoal(id);
  };

  const handleNext = () => {
    if (step === 3 && selectedGoal) {
      setStep(4);
    } else if (step < 4) {
      setStep(step + 1);
    }
  };

  const handleFinish = () => {
    onComplete(selectedPersonality || "visionaer", selectedGoal || "klarheit");
  };

  const handleColorSelect = (key: AccentColorKey) => {
    setAccentKey(key);
  };

  const selectedP = personalities.find(p => p.id === selectedPersonality);
  const selectedG = goals.find(g => g.id === selectedGoal);

  const canProceed =
    step === 0 ||
    step === 1 ||
    (step === 2 && selectedPersonality !== null) ||
    (step === 3 && selectedGoal !== null) ||
    step === 4;

  return (
    <AnimatePresence>
      {/* Backdrop */}
      <motion.div
        key="backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        style={{
          position: "fixed", inset: 0, zIndex: 100,
          background: overlayBg,
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
        }}
        onClick={step === 0 ? onDismiss : undefined}
      />

      {/* Sheet – centered modal on desktop, bottom sheet on mobile */}
      <motion.div
        key="sheet"
        initial={isMobile ? { opacity: 0, y: "100%" } : { opacity: 0, scale: 0.94, y: 20 }}
        animate={isMobile ? { opacity: 1, y: 0 } : { opacity: 1, scale: 1, y: 0 }}
        exit={isMobile ? { opacity: 0, y: "100%" } : { opacity: 0, scale: 0.94, y: 20 }}
        transition={{ type: "spring", damping: 28, stiffness: 320, mass: 0.7 }}
        style={isMobile ? {
          position: "fixed",
          bottom: 0, left: 0, right: 0,
          zIndex: 101,
          background: sheetBg,
          borderRadius: "24px 24px 0 0",
          width: "100%",
          maxHeight: "92vh",
          overflowY: "auto",
          boxShadow: isDark
            ? "0 -8px 40px rgba(0,0,0,0.7)"
            : "0 -8px 40px rgba(0,0,0,0.12)",
          transition: "background 0.3s ease",
        } : {
          position: "fixed",
          top: "50%", left: "50%",
          transform: "translate(-50%, -50%)",
          zIndex: 101,
          background: sheetBg,
          borderRadius: 24,
          width: "min(560px, 92vw)",
          maxHeight: "88vh",
          overflowY: "auto",
          boxShadow: isDark
            ? "0 24px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.06)"
            : "0 24px 80px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.06)",
          transition: "background 0.3s ease",
        }}
      >
        {/* Top spacing instead of drag handle */}
        <div style={{ height: 8 }} />

        {/* Close button */}
        <button
          onClick={onDismiss}
          style={{
            position: "absolute", top: 16, right: 16,
            width: 30, height: 30, borderRadius: "50%",
            background: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)",
            border: "none", display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer", color: textTertiary,
          }}
        >
          <X size={16} />
        </button>

        <div style={{ padding: "8px 24px 40px" }}>
          <StepDots current={step} total={5} accentColor={accentColor} />

          <AnimatePresence mode="wait">
            {/* ── Step 0: Color ── */}
            {step === 0 && (
              <motion.div
                key="step-color"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.3 }}
              >
                <div style={{ paddingTop: 8, paddingBottom: 16 }}>
                  <div style={{ textAlign: "center", marginBottom: 24 }}>
                    <div style={{ fontSize: 22, fontWeight: 700, color: textPrimary, letterSpacing: "-0.02em", marginBottom: 8 }}>
                      Wähle deine Farbe
                    </div>
                    <div style={{ fontSize: 14, color: textSecondary, lineHeight: 1.5 }}>
                      Diese Farbe begleitet dich durch die gesamte App.
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
                    {ACCENT_COLORS.map((color) => {
                      const isSelected = accentKey === color.key;
                      const swatch = isDark ? color.dark : color.light;
                      return (
                        <motion.button
                          key={color.key}
                          whileTap={{ scale: 0.92 }}
                          onClick={() => handleColorSelect(color.key)}
                          style={{
                            display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
                            padding: "14px 8px", borderRadius: 16,
                            background: isSelected
                              ? isDark ? `${swatch}22` : `${swatch}14`
                              : isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)",
                            border: isSelected ? `2px solid ${swatch}` : `2px solid transparent`,
                            cursor: "pointer",
                            transition: "all 0.2s ease",
                            boxShadow: isSelected ? `0 4px 12px ${swatch}40` : "none",
                          }}
                        >
                          <div style={{
                            width: 36, height: 36, borderRadius: "50%",
                            background: swatch,
                            boxShadow: isSelected ? `0 4px 12px ${swatch}60` : `0 2px 6px ${swatch}30`,
                            display: "flex", alignItems: "center", justifyContent: "center",
                          }}>
                            {isSelected && (
                              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                <path d="M3 8l3.5 3.5L13 4.5" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            )}
                          </div>
                          <span style={{ fontSize: 12, fontWeight: isSelected ? 600 : 400, color: isSelected ? swatch : textSecondary }}>
                            {color.label}
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>

                  <div style={{
                    marginTop: 20, padding: "12px 16px", borderRadius: 12,
                    background: isDark ? `${accentColor}18` : `${accentColor}10`,
                    border: `1px solid ${accentColor}30`,
                    display: "flex", alignItems: "center", gap: 10,
                  }}>
                    <div style={{ width: 20, height: 20, borderRadius: "50%", background: accentColor, flexShrink: 0 }} />
                    <span style={{ fontSize: 13, color: textSecondary }}>
                      Ausgewählt: <strong style={{ color: accentColor }}>{themeAccent.label}</strong> – du kannst die Farbe jederzeit in den Einstellungen ändern.
                    </span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── Step 1: Welcome ── */}
            {step === 1 && (
              <motion.div
                key="step0"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.3 }}
              >
                <div style={{ textAlign: "center", paddingTop: 8, paddingBottom: 16 }}>
                  <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.15, type: "spring", stiffness: 200 }}
                    style={{
                      width: 80, height: 80, borderRadius: 22, margin: "0 auto 20px",
                      background: `linear-gradient(135deg, ${accentColor} 0%, ${accentColor}99 100%)`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      boxShadow: `0 8px 24px ${accentColor}40`,
                    }}
                  >
                    <Brain size={38} color="white" />
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 }}
                  >
                    <div style={{ fontSize: 26, fontWeight: 700, color: textPrimary, letterSpacing: "-0.02em", marginBottom: 10 }}>
                      Willkommen bei<br />AI Coaching
                    </div>
                    <div style={{ fontSize: 15, color: textSecondary, lineHeight: 1.55, maxWidth: 320, margin: "0 auto" }}>
                      Dein persönlicher KI-Coach passt sich dir an. Lass uns in 2 Minuten herausfinden, welcher Coaching-Stil am besten zu dir passt.
                    </div>
                  </motion.div>

                  {/* Feature pills */}
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 24, flexWrap: "wrap" }}
                  >
                    {["Personalisiert", "KI-gestützt", "Jederzeit verfügbar"].map((label) => (
                      <span
                        key={label}
                        style={{
                          padding: "6px 14px", borderRadius: 980,
                          background: isDark ? `${accentColor}26` : `${accentColor}14`,
                          color: accentColor, fontSize: 13, fontWeight: 500,
                          border: `0.5px solid ${accentColor}4d`,
                        }}
                      >
                        {label}
                      </span>
                    ))}
                  </motion.div>
                </div>
              </motion.div>
            )}

            {/* ── Step 2: Personality ── */}
            {step === 2 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.3 }}
              >
                <div style={{ marginBottom: 20 }}>
                  <div style={{ fontSize: 22, fontWeight: 700, color: textPrimary, letterSpacing: "-0.02em", marginBottom: 6 }}>
                    Welcher Typ bist du?
                  </div>
                  <div style={{ fontSize: 14, color: textSecondary }}>
                    Wähle den Persönlichkeitstyp, der am besten zu dir passt.
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  {personalities.map((p, i) => {
                    const isSelected = selectedPersonality === p.id;
                    const gradient = isDark ? p.gradientDark : p.gradientLight;
                    const color = isDark ? p.colorDark : p.colorLight;

                    return (
                      <motion.div
                        key={p.id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.06 }}
                        onClick={() => handlePersonalitySelect(p.id)}
                        style={{
                          padding: "14px",
                          borderRadius: 16,
                          background: isSelected ? (isDark ? `${accentColor}1f` : `${accentColor}0f`) : cardBg,
                          border: `1.5px solid ${isSelected ? selectedBorderColor : "transparent"}`,
                          cursor: "pointer",
                          transition: "all 0.2s ease",
                          position: "relative",
                        }}
                      >
                        {isSelected && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            style={{ position: "absolute", top: 10, right: 10 }}
                          >
                            <CheckCircle2 size={16} color={accentColor} />
                          </motion.div>
                        )}
                        <div style={{
                          width: 40, height: 40, borderRadius: 11, background: gradient,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          color: "white", marginBottom: 10,
                          boxShadow: isSelected ? `0 4px 12px ${color}40` : "none",
                        }}>
                          {p.icon}
                        </div>
                        <div style={{ fontSize: 14, fontWeight: 600, color: isSelected ? color : textPrimary, marginBottom: 3 }}>
                          {p.label}
                        </div>
                        <div style={{ fontSize: 12, color: textTertiary, lineHeight: 1.4 }}>
                          {p.description}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* ── Step 3: Goal ── */}
            {step === 3 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.3 }}
              >
                <div style={{ marginBottom: 20 }}>
                  <div style={{ fontSize: 22, fontWeight: 700, color: textPrimary, letterSpacing: "-0.02em", marginBottom: 6 }}>
                    Was ist dein Ziel?
                  </div>
                  <div style={{ fontSize: 14, color: textSecondary }}>
                    Wähle das Thema, das dich gerade am meisten beschäftigt.
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {goals.map((g, i) => {
                    const isSelected = selectedGoal === g.id;
                    return (
                      <motion.div
                        key={g.id}
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.07 }}
                        onClick={() => handleGoalSelect(g.id)}
                        style={{
                          display: "flex", alignItems: "center", gap: 14,
                          padding: "14px 16px",
                          borderRadius: 14,
                          background: isSelected ? (isDark ? `${accentColor}1f` : `${accentColor}0f`) : cardBg,
                          border: `1.5px solid ${isSelected ? selectedBorderColor : "transparent"}`,
                          cursor: "pointer",
                          transition: "all 0.2s ease",
                        }}
                      >
                        <div style={{
                          width: 36, height: 36, borderRadius: 10,
                          background: isSelected
                            ? `linear-gradient(135deg, ${accentColor} 0%, ${accentColor}cc 100%)`
                            : isDark ? "#3A3A3C" : "#E5E5EA",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          color: isSelected ? "white" : textSecondary,
                          flexShrink: 0,
                          transition: "all 0.2s ease",
                        }}>
                          {g.icon}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 15, fontWeight: 500, color: isSelected ? accentColor : textPrimary }}>
                            {g.label}
                          </div>
                          <div style={{ fontSize: 12, color: textTertiary }}>{g.desc}</div>
                        </div>
                        {isSelected && (
                          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                            <CheckCircle2 size={18} color={accentColor} />
                          </motion.div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* ── Step 4: Done ── */}
            {step === 4 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
                style={{ textAlign: "center", paddingTop: 8, paddingBottom: 8 }}
              >
                <motion.div
                  initial={{ scale: 0, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.1 }}
                  style={{
                    width: 80, height: 80, borderRadius: "50%", margin: "0 auto 20px",
                    background: `linear-gradient(135deg, ${isDark ? "#30D158" : "#34C759"} 0%, ${isDark ? "#5AC8FA" : "#00C7BE"} 100%)`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    boxShadow: `0 8px 24px ${isDark ? "rgba(48,209,88,0.4)" : "rgba(52,199,89,0.3)"}`,
                  }}
                >
                  <CheckCircle2 size={40} color="white" />
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                  <div style={{ fontSize: 24, fontWeight: 700, color: textPrimary, letterSpacing: "-0.02em", marginBottom: 10 }}>
                    Perfekt, {selectedP?.label.split(" ")[1]}!
                  </div>
                  <div style={{ fontSize: 15, color: textSecondary, lineHeight: 1.55, maxWidth: 300, margin: "0 auto 24px" }}>
                    Dein Profil ist bereit. Ich empfehle dir den <strong style={{ color: textPrimary }}>{selectedP?.coach}</strong> als deinen ersten Coach.
                  </div>
                </motion.div>

                {/* Summary card */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.45 }}
                  style={{
                    background: cardBg, borderRadius: 16, padding: "16px",
                    marginBottom: 24, textAlign: "left",
                    border: `0.5px solid ${separatorColor}`,
                  }}
                >
                  <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 12 }}>
                    <div style={{
                      width: 40, height: 40, borderRadius: 11,
                      background: isDark ? selectedP?.gradientDark : selectedP?.gradientLight,
                      display: "flex", alignItems: "center", justifyContent: "center", color: "white",
                    }}>
                      {selectedP?.icon}
                    </div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: textPrimary }}>{selectedP?.label}</div>
                      <div style={{ fontSize: 12, color: textTertiary }}>Dein Persönlichkeitstyp</div>
                    </div>
                  </div>
                  <div style={{ height: 0.5, background: separatorColor, marginBottom: 12 }} />
                  <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    <div style={{
                      width: 40, height: 40, borderRadius: 11,
                      background: `linear-gradient(135deg, ${accentColor} 0%, ${accentColor}cc 100%)`,
                      display: "flex", alignItems: "center", justifyContent: "center", color: "white",
                    }}
                    >
                      {selectedG?.icon}</div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: textPrimary }}>{selectedG?.label}</div>
                      <div style={{ fontSize: 12, color: textTertiary }}>Dein Hauptziel</div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* CTA Button */}
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={step === 4 ? handleFinish : handleNext}
            disabled={!canProceed}
            style={{
              width: "100%",
              padding: "16px",
              borderRadius: 14,
              background: canProceed
                ? `linear-gradient(135deg, ${accentColor} 0%, ${accentColor}cc 100%)`
                : isDark ? "#2C2C2E" : "#E5E5EA",
              border: "none",
              color: canProceed ? "white" : textTertiary,
              fontSize: 16,
              fontWeight: 600,
              cursor: canProceed ? "pointer" : "default",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              marginTop: 20,
              boxShadow: canProceed ? `0 4px 16px ${accentColor}40` : "none",
              transition: "all 0.2s ease",
              fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
            }}
          >
            {step === 4 ? "Coaching starten" : step === 0 ? "Weiter" : step === 1 ? "Los geht's" : "Weiter"}
            {step < 4 && <ChevronRight size={18} />}
          </motion.button>

          {step > 0 && step < 4 && (
            <button
              onClick={() => setStep(step - 1)}
              style={{
                width: "100%", marginTop: 10, padding: "12px",
                background: "none", border: "none",
                color: textTertiary, fontSize: 15, cursor: "pointer",
                fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
              }}
            >
              Zurück
            </button>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
