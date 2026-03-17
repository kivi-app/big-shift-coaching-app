/* ============================================================
   DESIGN: "Frosted Light / Midnight Pro" – Dashboard
   Dark: #000000 bg, #1C1C1E cards, #2C2C2E elevated
   Light: #F2F2F7 bg, #FFFFFF cards
   Coach cards use SVG illustrations (no external images)
   → fully transparent bg, works in both light and dark mode
   ============================================================ */

import { motion, AnimatePresence } from "framer-motion";
import MiniWheelChart from "@/components/MiniWheelChart";
import {
  Heart,
  Sparkles,
  Eye,
  TrendingUp,
  Star,
  Zap,
  ChevronRight,
  MessageCircle,
  Target,
  BookOpen,
  ArrowRight,
  Brain,
  Compass,
  Wind,
  RefreshCw,
  Moon,
  Flame,
  Newspaper,
  MessageSquare,
} from "lucide-react";
import React, { useState, useEffect } from "react";

function useWindowWidth() {
  const [w, setW] = useState(typeof window !== "undefined" ? window.innerWidth : 1200);
  useEffect(() => {
    const h = () => setW(window.innerWidth);
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, []);
  return w;
}
import { useLocation } from "wouter";
import AppleSidebar from "@/components/AppleSidebar";
import CoachIllustration from "@/components/CoachIllustration";
import OnboardingSheet from "@/components/OnboardingSheet";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import { useBgColor } from "@/contexts/BgColorContext";

// ── Data ──────────────────────────────────────────────────────

const coaches = [
  {
    id: "big-shift",
    name: "Big Shift Coach",
    subtitle: "Der Chef unter den Coaches",
    description: "Dein persönlicher KI-Coach für tiefgreifende Veränderungen.",
    icon: <Star size={22} />,
    gradient: "linear-gradient(135deg, #007AFF 0%, #5856D6 100%)",
    darkGradient: "linear-gradient(135deg, #0A84FF 0%, #5E5CE6 100%)",
    accentLight: "#007AFF",
    accentDark: "#0A84FF",
  },
  {
    id: "beziehungen",
    name: "Beziehungen",
    subtitle: "Ein Coach fürs Zwischenmenschliche",
    description: "Verbessere deine Beziehungen und zwischenmenschliche Verbindungen.",
    icon: <Heart size={22} />,
    gradient: "linear-gradient(135deg, #FF2D55 0%, #FF9500 100%)",
    darkGradient: "linear-gradient(135deg, #FF375F 0%, #FF9F0A 100%)",
    accentLight: "#FF2D55",
    accentDark: "#FF375F",
  },
  {
    id: "business",
    name: "Business Mindset",
    subtitle: "Ein Upgrade für Dein Business Mindset",
    description: "Entwickle ein unschlagbares Mindset für deinen Erfolg.",
    icon: <TrendingUp size={22} />,
    gradient: "linear-gradient(135deg, #34C759 0%, #00C7BE 100%)",
    darkGradient: "linear-gradient(135deg, #30D158 0%, #5AC8FA 100%)",
    accentLight: "#34C759",
    accentDark: "#30D158",
  },
];

const tools = [
  {
    id: "emotional",
    name: "Emotional",
    subtitle: "Emotionen liebevoll besänftigen",
    icon: <Heart size={20} />,
    gradient: "linear-gradient(135deg, #FF2D55, #FF6B6B)",
    darkGradient: "linear-gradient(135deg, #FF375F, #FF6B6B)",
  },
  {
    id: "mentalico",
    name: "Mentalico",
    subtitle: "Begrenzende Gedanken transformieren",
    icon: <Brain size={20} />,
    gradient: "linear-gradient(135deg, #AF52DE, #5856D6)",
    darkGradient: "linear-gradient(135deg, #BF5AF2, #5E5CE6)",
  },
  {
    id: "orakel",
    name: "Orakel",
    subtitle: "Neue Perspektiven durch Tarot gewinnen",
    icon: <Eye size={20} />,
    gradient: "linear-gradient(135deg, #FF9500, #FFCC00)",
    darkGradient: "linear-gradient(135deg, #FF9F0A, #FFD60A)",
  },
  {
    id: "synergetica",
    name: "Synergetica",
    subtitle: "Den Synergetica Prozess durchführen",
    icon: <Sparkles size={20} />,
    gradient: "linear-gradient(135deg, #5AC8FA, #007AFF)",
    darkGradient: "linear-gradient(135deg, #64D2FF, #0A84FF)",
  },
  {
    id: "deep-dive",
    name: "Deep Dive 21",
    subtitle: "21 Tage intensives Coaching-Programm",
    icon: <Zap size={20} />,
    gradient: "linear-gradient(135deg, #5856D6, #AF52DE)",
    darkGradient: "linear-gradient(135deg, #5E5CE6, #BF5AF2)",
  },
];

const quickActions = [
  { label: "Ziele setzen", icon: <Target size={16} />, colorLight: "#FF9500", colorDark: "#FF9F0A" },
  { label: "Tagebuch", icon: <BookOpen size={16} />, colorLight: "#34C759", colorDark: "#30D158" },
  { label: "Chat starten", icon: <MessageCircle size={16} />, colorLight: null, colorDark: null },
];

// ── Fade-up animation variant ─────────────────────────────────

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.07, duration: 0.4 },
  }),
};

// ── Coach Card ────────────────────────────────────────────────

function CoachCard({ coach, index, isDark, isSimpel }: { coach: typeof coaches[0]; index: number; isDark: boolean; isSimpel?: boolean }) {
  const [, navigate] = useLocation();
  const [hovered, setHovered] = useState(false);
  const gradient = isDark ? coach.darkGradient : coach.gradient;
  const accent = isDark ? coach.accentDark : coach.accentLight;

  // Illustration background: subtle gradient tint, no white
  const illustrationBg = isDark
    ? `linear-gradient(160deg, ${accent}18 0%, transparent 100%)`
    : `linear-gradient(160deg, ${accent}10 0%, transparent 100%)`;

  return (
    <motion.div
      custom={index}
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      style={{
        background: isDark ? "#1C1C1E" : "#FFFFFF",
        borderRadius: 20,
        overflow: "hidden",
        boxShadow: isDark
          ? hovered
            ? "0 12px 32px rgba(0,0,0,0.6), 0 0 0 0.5px rgba(84,84,88,0.65)"
            : "0 2px 12px rgba(0,0,0,0.4), 0 0 0 0.5px rgba(84,84,88,0.65)"
          : hovered
            ? "0 12px 32px rgba(0,0,0,0.12), 0 0 0 0.5px rgba(0,0,0,0.04)"
            : "0 2px 8px rgba(0,0,0,0.06), 0 0 0 0.5px rgba(0,0,0,0.04)",
        transform: hovered ? "translateY(-3px)" : "translateY(0)",
        transition: "all 0.3s cubic-bezier(0.34,1.56,0.64,1), background 0.3s ease",
        cursor: "pointer",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => navigate(`/chat/${coach.id}`)}
    >
      {/* Top accent bar */}
      <div style={{ height: 3, background: gradient, flexShrink: 0 }} />

      <div style={{ padding: "18px 18px 14px" }}>
        {/* Header row */}
        <div className="flex items-start justify-between" style={{ marginBottom: 14 }}>
          <div>
            <div style={{
              fontSize: 17, fontWeight: 600,
              color: isDark ? "#FFFFFF" : "#000000",
              letterSpacing: "-0.01em", marginBottom: 2,
            }}>
              {coach.name}
            </div>
            <div style={{ fontSize: 13, color: isDark ? "rgba(235,235,245,0.5)" : "#8E8E93" }}>
              {coach.subtitle}
            </div>
          </div>
          <div className="app-icon-box" style={{
            width: 44, height: 44, borderRadius: 12, background: isSimpel ? "#0a0a0a" : gradient,
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "white", flexShrink: 0,
            boxShadow: isSimpel ? "none" : (hovered ? `0 4px 12px ${accent}50` : "none"),
            transition: "box-shadow 0.3s ease",
          }}>
            {coach.icon}
          </div>
        </div>

        {/* Illustration area – transparent bg, SVG fills it */}
        <div style={{
          height: 130,
          borderRadius: 14,
          overflow: "hidden",
          background: illustrationBg,
          marginBottom: 14,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "8px",
        }}>
          <CoachIllustration coachId={coach.id} isDark={isDark} />
        </div>

        {/* Footer row */}
        <div className="flex items-center justify-between">
          <span style={{ fontSize: 13, color: isDark ? "rgba(235,235,245,0.4)" : "#8E8E93" }}>
            {coach.description.slice(0, 40)}…
          </span>
          <div style={{
            display: "flex", alignItems: "center", gap: 3,
            color: accent, fontSize: 13, fontWeight: 500,
          }}>
            Starten <ChevronRight size={14} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ── Tool Card ─────────────────────────────────────────────────

function ToolCard({ tool, index, isDark, isSimpel }: { tool: typeof tools[0]; index: number; isDark: boolean; isSimpel?: boolean }) {
  const [, navigate] = useLocation();
  const [hovered, setHovered] = useState(false);
  const gradient = isDark ? tool.darkGradient : tool.gradient;

  return (
    <motion.div
      custom={index + 3}
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      style={{
        background: isDark ? "#1C1C1E" : "#FFFFFF",
        borderRadius: 16,
        padding: "16px",
        boxShadow: isDark
          ? hovered ? "0 8px 20px rgba(0,0,0,0.5), 0 0 0 0.5px rgba(84,84,88,0.65)" : "0 1px 6px rgba(0,0,0,0.35), 0 0 0 0.5px rgba(84,84,88,0.65)"
          : hovered ? "0 8px 20px rgba(0,0,0,0.1), 0 0 0 0.5px rgba(0,0,0,0.04)" : "0 1px 4px rgba(0,0,0,0.05), 0 0 0 0.5px rgba(0,0,0,0.04)",
        transform: hovered ? "translateY(-2px)" : "translateY(0)",
        transition: "all 0.25s cubic-bezier(0.34,1.56,0.64,1), background 0.3s ease",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        gap: 14,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => navigate(`/chat/${tool.id}`)}
    >
      <div className="app-icon-box" style={{
        width: 44, height: 44, borderRadius: 12, background: isSimpel ? "#0a0a0a" : gradient,
        display: "flex", alignItems: "center", justifyContent: "center",
        color: "white", flexShrink: 0,
      }}>
        {tool.icon}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 15, fontWeight: 600, color: isDark ? "#FFFFFF" : "#000000", marginBottom: 2 }}>
          {tool.name}
        </div>
        <div style={{ fontSize: 13, color: isDark ? "rgba(235,235,245,0.4)" : "#8E8E93", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {tool.subtitle}
        </div>
      </div>
      <ChevronRight size={16} style={{ color: isDark ? "rgba(235,235,245,0.2)" : "#C7C7CC", flexShrink: 0 }} />
    </motion.div>
  );
}

// ── Main Page ─────────────────────────────────────────────────

export default function Home() {
  const [activeNav, setActiveNav] = useState("start");
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Live goal stats from localStorage
  const [goalStats, setGoalStats] = useState({ active: 0, done: 0 });

  const refreshGoalStats = () => {
    try {
      const raw = localStorage.getItem("coaching_goals");
      const goals: { status: string }[] = raw ? JSON.parse(raw) : [];
      setGoalStats({
        active: goals.filter((g) => g.status === "aktiv").length,
        done: goals.filter((g) => g.status === "erledigt").length,
      });
    } catch { /* ignore */ }
  };

  // Show onboarding on first visit
  useEffect(() => {
    refreshGoalStats();
    const handler = () => refreshGoalStats();
    window.addEventListener("storage", handler);
    window.addEventListener("goals_updated", handler);

    const done = localStorage.getItem("onboarding_complete");
    if (!done) {
      const t = setTimeout(() => setShowOnboarding(true), 600);
      return () => { clearTimeout(t); window.removeEventListener("storage", handler); window.removeEventListener("goals_updated", handler); };
    }
    return () => { window.removeEventListener("storage", handler); window.removeEventListener("goals_updated", handler); };
  }, []);

  const handleOnboardingComplete = (personality: string, goal: string) => {
    localStorage.setItem("onboarding_complete", "true");
    localStorage.setItem("user_personality", personality);
    localStorage.setItem("user_goal", goal);
    setShowOnboarding(false);
  };

  const handleOnboardingDismiss = () => {
    setShowOnboarding(false);
  };

  const getHour = () => new Date().getHours();
  const greeting = getHour() < 12 ? "Guten Morgen" : getHour() < 18 ? "Hallo" : "Guten Abend";

  // Check-in Status
  const [checkinDone, setCheckinDone] = React.useState(false);
  React.useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    try {
      const records = JSON.parse(localStorage.getItem("daily_checkin_v1") || "[]");
      setCheckinDone(records.some((r: { date: string }) => r.date === today));
    } catch { setCheckinDone(false); }
  }, []);

  const bgGradient = isDark
    ? "linear-gradient(160deg, #000000 0%, #0D0D0F 50%, #000000 100%)"
    : "linear-gradient(160deg, #EEF5FF 0%, #F8F8FF 40%, #F2F2F7 100%)";

  const { bgKey } = useBgColor();
  const isSimpel = bgKey === "schwarzweiss";

  const { accent } = useThemeColor();
  const accentColor = isDark ? accent.dark : accent.light;
  const accentBgColor = isDark ? accent.darkBg : accent.lightBg;
  const accentBorderColor = isDark ? `${accent.dark}4D` : `${accent.light}33`;
  const windowWidth = useWindowWidth();
  const isMobile = windowWidth < 768;
  const isTablet = windowWidth >= 768 && windowWidth < 1024;

  // Responsive values
  const mainPadding = isMobile ? "72px 16px 24px" : isTablet ? "24px 20px" : "32px 40px";
  const coachCols = isMobile ? "1fr" : "repeat(3, 1fr)";
  const toolCols = isMobile ? "1fr" : "repeat(2, 1fr)";
  const statCols = isMobile ? "repeat(3, 1fr)" : "repeat(3, 1fr)";
  const heroPadding = isMobile ? "20px 20px" : "28px 32px";
  const heroHeight = isMobile ? "auto" : 180;
  const heroFontSize = isMobile ? 18 : 22;

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--app-bg)", transition: "background 0.3s ease" }}>
      <AppleSidebar activeId={activeNav} onSelect={setActiveNav} />

      <main style={{ flex: 1, overflowY: "auto", padding: mainPadding, minWidth: 0 }}>
        {/* Top bar */}
        <div style={{ marginBottom: isMobile ? 20 : 32, display: "flex", alignItems: isMobile ? "flex-start" : "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <div style={{ fontSize: isMobile ? 22 : 28, fontWeight: 700, color: isDark ? "#FFFFFF" : "#000000", letterSpacing: "-0.02em" }}>
              {greeting}, Martin 👋
            </div>
            <div style={{ fontSize: 14, color: isDark ? "rgba(235,235,245,0.5)" : "#8E8E93", marginTop: 2 }}>
              Womit möchtest du heute arbeiten?
            </div>
          </motion.div>

          {!isMobile && (
            <motion.div
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="flex items-center gap-2"
            >
              {quickActions.map((action) => {
                const color = (isDark ? action.colorDark : action.colorLight) ?? accentColor;
                return (
                  <button
                    key={action.label}
                    style={{
                      display: "flex", alignItems: "center", gap: 6,
                      padding: "8px 14px", borderRadius: 980,
                      background: isDark ? "rgba(255,255,255,0.08)" : "white",
                      border: `0.5px solid ${isDark ? "rgba(84,84,88,0.65)" : "rgba(0,0,0,0.08)"}`,
                      fontSize: 13, fontWeight: 500, color,
                      cursor: "pointer",
                      boxShadow: isDark ? "0 1px 4px rgba(0,0,0,0.3)" : "0 1px 3px rgba(0,0,0,0.06)",
                      transition: "all 0.2s ease",
                      fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                    }}
                  >
                    {action.icon}
                    {action.label}
                  </button>
                );
              })}
              <div className="app-icon-box" style={{
                width: 36, height: 36, borderRadius: "50%",
                background: isSimpel ? "#0a0a0a" : `linear-gradient(135deg, ${accentColor} 0%, ${accentColor}cc 100%)`,
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "white", fontSize: 14, fontWeight: 600, marginLeft: 8,
                boxShadow: isSimpel ? "none" : `0 2px 8px ${accentColor}55`,
              }}>M</div>
            </motion.div>
          )}
        </div>

        {/* Daily Check-in Banner – nur wenn noch nicht erledigt */}
        <AnimatePresence>
          {!checkinDone && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.4, delay: 0.15 }}
              style={{
                borderRadius: isMobile ? 16 : 20,
                marginBottom: isMobile ? 16 : 24,
                padding: isMobile ? "16px 18px" : "18px 24px",
                background: isDark
                  ? `linear-gradient(135deg, ${accentColor}22 0%, ${accentColor}0A 100%)`
                  : `linear-gradient(135deg, ${accentColor}12 0%, ${accentColor}06 100%)`,
                border: `1px solid ${accentColor}33`,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                cursor: "pointer",
              }}
              onClick={() => { window.location.href = "/checkin"; }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div className="app-icon-box" style={{
                  width: 44, height: 44, borderRadius: 12,
                  background: isSimpel ? "#0a0a0a" : `linear-gradient(135deg, ${accentColor} 0%, ${accentColor}cc 100%)`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 22, flexShrink: 0,
                  boxShadow: isSimpel ? "none" : `0 4px 12px ${accentColor}44`,
                }}>☀️</div>
                <div>
                  <div style={{ fontSize: isMobile ? 14 : 15, fontWeight: 700, color: isDark ? "#FFFFFF" : "#000000", marginBottom: 2 }}>
                    Tages-Check-in
                  </div>
                  <div style={{ fontSize: 12, color: isDark ? "rgba(235,235,245,0.5)" : "#8E8E93" }}>
                    Wie geht es dir heute? · 60 Sekunden
                  </div>
                </div>
              </div>
              <div style={{
                display: "flex", alignItems: "center", gap: 4,
                padding: "8px 16px", borderRadius: 980,
                background: accentColor, color: "white",
                fontSize: 13, fontWeight: 600,
                flexShrink: 0,
                fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
              }}>
                Starten <ArrowRight size={13} style={{ marginLeft: 2 }} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Wochenrückblick-Karte */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          style={{
            borderRadius: isMobile ? 16 : 20,
            marginBottom: isMobile ? 16 : 24,
            padding: isMobile ? "14px 18px" : "16px 22px",
            background: isDark ? "rgba(255,149,0,0.1)" : "rgba(255,149,0,0.07)",
            border: "1px solid rgba(255,149,0,0.25)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            cursor: "pointer",
          }}
          onClick={() => { window.location.href = "/weekly-summary"; }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div className="app-icon-box" style={{
              width: 36, height: 36, borderRadius: 10,
              background: isSimpel ? "#0a0a0a" : "linear-gradient(135deg, #FF9500 0%, #FF6B00 100%)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 18, flexShrink: 0,
            }}>📊</div>
            <div>
              <div style={{ fontSize: isMobile ? 13 : 14, fontWeight: 700, color: isDark ? "#FFFFFF" : "#000000", marginBottom: 1 }}>
                Wochenrückblick
              </div>
              <div style={{ fontSize: 11, color: isDark ? "rgba(235,235,245,0.5)" : "#8E8E93" }}>
                Deine Woche auf einen Blick
              </div>
            </div>
          </div>
          <ChevronRight size={16} style={{ color: "#FF9500", flexShrink: 0 }} />
        </motion.div>

        {/* Hero Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
            style={{
              borderRadius: isMobile ? 18 : 24, overflow: "hidden", marginBottom: isMobile ? 20 : 32,
              position: "relative", height: heroHeight,
            background: `linear-gradient(135deg, ${accentColor} 0%, ${accentColor}cc 60%, ${accentColor}88 100%)`,
            cursor: "pointer",
            transition: "background 0.3s ease",
          }}
        >
          {/* Subtle noise texture overlay */}
          <div style={{
            position: "absolute", inset: 0,
            backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E\")",
            backgroundSize: "200px 200px",
            opacity: 0.6,
          }} />

          <div style={{ position: "relative", padding: heroPadding, height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: isMobile ? 16 : 0 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "rgba(255,255,255,0.7)", marginBottom: 6 }}>
                Empfohlen für dich
              </div>
              <div style={{ fontSize: heroFontSize, fontWeight: 700, color: "white", letterSpacing: "-0.02em", maxWidth: 400 }}>
                Bereit für einen Chat?
              </div>
            </div>
            <button
              onClick={() => {
                const done = localStorage.getItem("onboarding_complete");
                if (!done) setShowOnboarding(true);
              }}
              style={{
                alignSelf: "flex-start", display: "flex", alignItems: "center", gap: 6,
                padding: "9px 18px", borderRadius: 980,
                background: "white", color: accentColor,
                fontSize: 14, fontWeight: 600, border: "none", cursor: "pointer",
                fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
              }}
            >
              Jetzt starten <ArrowRight size={14} />
            </button>
          </div>
        </motion.div>

        {/* Coaches */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: isDark ? "rgba(235,235,245,0.3)" : "#8E8E93", marginBottom: 14 }}>
            Coaches
          </div>
          <div style={{ display: "grid", gridTemplateColumns: coachCols, gap: isMobile ? 12 : 16 }}>
            {coaches.map((coach, i) => (
              <CoachCard key={coach.id} coach={coach} index={i} isDark={isDark} isSimpel={isSimpel} />
            ))}
          </div>
        </div>

        {/* Tools */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: isDark ? "rgba(235,235,245,0.3)" : "#8E8E93", marginBottom: 14 }}>
            Tools
          </div>
          <div style={{ display: "grid", gridTemplateColumns: toolCols, gap: 10 }}>
            {tools.map((tool, i) => (
              <ToolCard key={tool.id} tool={tool} index={i} isDark={isDark} isSimpel={isSimpel} />
            ))}
          </div>
        </div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.4 }}
          style={{ display: "grid", gridTemplateColumns: statCols, gap: isMobile ? 8 : 12, marginBottom: 32 }}
        >
          {[
            { label: "Sessions", value: "12", sub: "diesen Monat", colorLight: null, colorDark: null },
            { label: "Ziele", value: String(goalStats.active), sub: `${goalStats.done} erledigt`, colorLight: "#34C759", colorDark: "#30D158" },
            { label: "Streak", value: "7", sub: "Tage in Folge", colorLight: "#FF9500", colorDark: "#FF9F0A" },
          ].map((stat) => (
            <div
              key={stat.label}
              style={{
                background: isDark ? "#1C1C1E" : "white",
                borderRadius: 16, padding: "16px 20px",
                boxShadow: isDark
                  ? "0 1px 6px rgba(0,0,0,0.35), 0 0 0 0.5px rgba(84,84,88,0.65)"
                  : "0 1px 4px rgba(0,0,0,0.05), 0 0 0 0.5px rgba(0,0,0,0.04)",
                transition: "background 0.3s ease",
              }}
            >
              <div style={{ fontSize: isMobile ? 22 : 28, fontWeight: 700, color: (isDark ? stat.colorDark : stat.colorLight) ?? accentColor, letterSpacing: "-0.02em", lineHeight: 1, marginBottom: 4 }}>
                {stat.value}
              </div>
              <div style={{ fontSize: isMobile ? 13 : 15, fontWeight: 500, color: isDark ? "#FFFFFF" : "#000000" }}>{stat.label}</div>
              {!isMobile && <div style={{ fontSize: 12, color: isDark ? "rgba(235,235,245,0.4)" : "#8E8E93" }}>{stat.sub}</div>}
            </div>
          ))}
        </motion.div>

        {/* Feature Kacheln */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.4 }}
          style={{ marginBottom: 32 }}
        >
          <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: isDark ? "rgba(235,235,245,0.3)" : "#8E8E93", marginBottom: 14 }}>
            Spezial-Programme
          </div>
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4, 1fr)", gap: isMobile ? 10 : 14 }}>
            {[
              {
                id: "visionquest",
                title: "VisionQuest",
                subtitle: "Finde deine Berufung",
                icon: <Compass size={22} />,
                gradient: isDark
                  ? "linear-gradient(135deg, #FF9F0A 0%, #FF6B00 100%)"
                  : "linear-gradient(135deg, #FF9500 0%, #FF5500 100%)",
                bgGlow: isDark ? "rgba(255,159,10,0.18)" : "rgba(255,149,0,0.1)",
                tag: "Neu",
              },
              {
                id: "emotional-reset",
                title: "Emotional Reset",
                subtitle: "Emotionen meistern",
                icon: <Wind size={22} />,
                gradient: isDark
                  ? "linear-gradient(135deg, #FF375F 0%, #AF52DE 100%)"
                  : "linear-gradient(135deg, #FF2D55 0%, #AF52DE 100%)",
                bgGlow: isDark ? "rgba(255,55,95,0.18)" : "rgba(255,45,85,0.1)",
                tag: "",
              },
              {
                id: "gedankenkarussell",
                title: "Gedankenstopp",
                subtitle: "Raus aus dem Karussell",
                icon: <RefreshCw size={22} />,
                gradient: isDark
                  ? "linear-gradient(135deg, #64D2FF 0%, #5E5CE6 100%)"
                  : "linear-gradient(135deg, #5AC8FA 0%, #5856D6 100%)",
                bgGlow: isDark ? "rgba(100,210,255,0.18)" : "rgba(90,200,250,0.1)",
                tag: "",
              },
              {
                id: "meditation",
                title: "Meditation",
                subtitle: "Innere Stille finden",
                icon: <Moon size={22} />,
                gradient: isDark
                  ? "linear-gradient(135deg, #BF5AF2 0%, #5E5CE6 100%)"
                  : "linear-gradient(135deg, #AF52DE 0%, #5856D6 100%)",
                bgGlow: isDark ? "rgba(191,90,242,0.18)" : "rgba(175,82,222,0.1)",
                tag: "Bald",
              },
            ].map((feature, i) => {
              const [hovered, setHovered] = useState(false);
              return (
                <motion.div
                  key={feature.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 + i * 0.08 }}
                  onMouseEnter={() => setHovered(true)}
                  onMouseLeave={() => setHovered(false)}
                  onClick={() => {
                    if (feature.id === "visionquest") {
                      window.location.href = "/visionquest";
                    } else if (feature.id === "emotional-reset") {
                      window.location.href = "/emotional-reset";
                    } else if (feature.id === "gedankenkarussell") {
                      window.location.href = "/gedankenstopp";
                    } else if (feature.id === "meditation") {
                      window.location.href = "/meditation";
                    }
                  }}
                  style={{
                    background: isDark ? "#1C1C1E" : "white",
                    borderRadius: 18,
                    padding: isMobile ? "16px 14px" : "20px 18px",
                    boxShadow: hovered
                      ? (isDark ? `0 12px 28px rgba(0,0,0,0.5), 0 0 0 0.5px rgba(84,84,88,0.65)` : `0 12px 28px rgba(0,0,0,0.1), 0 0 0 0.5px rgba(0,0,0,0.04)`)
                      : (isDark ? "0 1px 6px rgba(0,0,0,0.35), 0 0 0 0.5px rgba(84,84,88,0.65)" : "0 1px 4px rgba(0,0,0,0.05), 0 0 0 0.5px rgba(0,0,0,0.04)"),
                    transform: hovered ? "translateY(-3px)" : "translateY(0)",
                    transition: "all 0.25s cubic-bezier(0.34,1.56,0.64,1), background 0.3s ease",
                    cursor: "pointer",
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  {/* Glow bg */}
                  <div style={{
                    position: "absolute", inset: 0,
                    background: feature.bgGlow,
                    opacity: hovered ? 1 : 0,
                    transition: "opacity 0.3s ease",
                    borderRadius: 18,
                  }} />
                  {/* Tag */}
                  {feature.tag && (
                    <div style={{
                      position: "absolute", top: 10, right: 10,
                      background: feature.gradient,
                      color: "white", fontSize: 10, fontWeight: 700,
                      padding: "3px 8px", borderRadius: 980,
                      letterSpacing: "0.04em",
                    }}>
                      {feature.tag}
                    </div>
                  )}
                  {/* Icon */}
                  <div className="app-icon-box" style={{
                    width: isMobile ? 44 : 52, height: isMobile ? 44 : 52,
                    borderRadius: 14, background: isSimpel ? "#0a0a0a" : feature.gradient,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: "white", marginBottom: 12,
                    boxShadow: isSimpel ? "none" : `0 4px 14px ${feature.bgGlow}`,
                    position: "relative",
                  }}>
                    {feature.icon}
                  </div>
                  {/* Text */}
                  <div style={{ position: "relative" }}>
                    <div style={{ fontSize: isMobile ? 13 : 15, fontWeight: 700, color: isDark ? "#FFFFFF" : "#000000", marginBottom: 3, letterSpacing: "-0.01em" }}>
                      {feature.title}
                    </div>
                    <div style={{ fontSize: isMobile ? 11 : 12, color: isDark ? "rgba(235,235,245,0.45)" : "#8E8E93", lineHeight: 1.3 }}>
                      {feature.subtitle}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Tiefenfeatures */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65, duration: 0.4 }}
          style={{ marginBottom: 32 }}
        >
          <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: isDark ? "rgba(235,235,245,0.3)" : "#8E8E93", marginBottom: 14 }}>
            Tiefenarbeit
          </div>
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4, 1fr)", gap: isMobile ? 10 : 14 }}>
            {[
              {
                id: "pronoia",
                title: "Pronoia",
                subtitle: "Krise als Chance",
                icon: <Sparkles size={22} />,
                gradient: "linear-gradient(135deg, #FFD60A 0%, #FF9500 100%)",
                bgGlow: isDark ? "rgba(255,214,10,0.18)" : "rgba(255,214,10,0.1)",
                href: "/pronoia",
              },
              {
                id: "future-self",
                title: "Zukunfts-Ich",
                subtitle: "Führung aus der Zukunft",
                icon: <MessageSquare size={22} />,
                gradient: "linear-gradient(135deg, #FF9500 0%, #FF6B00 100%)",
                bgGlow: isDark ? "rgba(255,149,0,0.18)" : "rgba(255,149,0,0.1)",
                href: "/future-self",
              },
              {
                id: "weekly-reflection",
                title: "Wochenreflexion",
                subtitle: "Deine Woche in 5 Erkenntnissen",
                icon: <Newspaper size={22} />,
                gradient: "linear-gradient(135deg, #5AC8FA 0%, #5E5CE6 100%)",
                bgGlow: isDark ? "rgba(90,200,250,0.18)" : "rgba(90,200,250,0.1)",
                href: "/weekly-reflection",
              },
            ].map((feature, i) => {
              const [hovered, setHovered] = useState(false);
              return (
                <motion.div
                  key={feature.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.65 + i * 0.08 }}
                  onMouseEnter={() => setHovered(true)}
                  onMouseLeave={() => setHovered(false)}
                  onClick={() => { window.location.href = feature.href; }}
                  style={{
                    background: isDark ? "#1C1C1E" : "white",
                    borderRadius: 18,
                    padding: isMobile ? "16px 14px" : "20px 18px",
                    boxShadow: hovered
                      ? (isDark ? `0 12px 28px rgba(0,0,0,0.5), 0 0 0 0.5px rgba(84,84,88,0.65)` : `0 12px 28px rgba(0,0,0,0.1), 0 0 0 0.5px rgba(0,0,0,0.04)`)
                      : (isDark ? "0 1px 6px rgba(0,0,0,0.35), 0 0 0 0.5px rgba(84,84,88,0.65)" : "0 1px 4px rgba(0,0,0,0.05), 0 0 0 0.5px rgba(0,0,0,0.04)"),
                    transform: hovered ? "translateY(-3px)" : "translateY(0)",
                    transition: "all 0.25s cubic-bezier(0.34,1.56,0.64,1), background 0.3s ease",
                    cursor: "pointer",
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  <div style={{
                    position: "absolute", inset: 0,
                    background: feature.bgGlow,
                    opacity: hovered ? 1 : 0,
                    transition: "opacity 0.3s ease",
                    borderRadius: 18,
                  }} />
                  <div className="app-icon-box" style={{
                    width: isMobile ? 44 : 52, height: isMobile ? 44 : 52,
                    borderRadius: 14, background: isSimpel ? "#0a0a0a" : feature.gradient,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: "white", marginBottom: 12,
                    boxShadow: isSimpel ? "none" : `0 4px 14px ${feature.bgGlow}`,
                    position: "relative",
                  }}>
                    {feature.icon}
                  </div>
                  <div style={{ position: "relative" }}>
                    <div style={{ fontSize: isMobile ? 13 : 15, fontWeight: 700, color: isDark ? "#FFFFFF" : "#000000", marginBottom: 3, letterSpacing: "-0.01em" }}>
                      {feature.title}
                    </div>
                    <div style={{ fontSize: isMobile ? 11 : 12, color: isDark ? "rgba(235,235,245,0.45)" : "#8E8E93", lineHeight: 1.3 }}>
                      {feature.subtitle}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Wheel of Life Mini-Kachel */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.4 }}
          style={{ marginBottom: 32 }}
        >
          <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: isDark ? "rgba(235,235,245,0.3)" : "#8E8E93", marginBottom: 14 }}>
            Lebensbalance
          </div>
          <MiniWheelChart />
        </motion.div>

        {/* Übungen-Sektion */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.75, duration: 0.4 }}
          style={{ marginBottom: 32 }}
        >
          <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: isDark ? "rgba(235,235,245,0.3)" : "#8E8E93", marginBottom: 14 }}>
            Übungen
          </div>
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4, 1fr)", gap: isMobile ? 10 : 14 }}>
            {[
              { id: "morgen-intention", title: "Morgen-Intention", subtitle: "Den Tag bewusst starten", icon: <Star size={22} />, gradient: "linear-gradient(135deg, #FFD60A 0%, #FF9500 100%)", bgGlow: isDark ? "rgba(255,214,10,0.18)" : "rgba(255,214,10,0.1)", href: "/morgen-intention" },
              { id: "koerper-scan", title: "Körper-Scan", subtitle: "Achtsamkeit & Entspannung", icon: <Flame size={22} />, gradient: "linear-gradient(135deg, #34C759 0%, #30D158 100%)", bgGlow: isDark ? "rgba(52,199,89,0.18)" : "rgba(52,199,89,0.1)", href: "/koerper-scan" },
              { id: "dankbarkeit", title: "Dankbarkeit", subtitle: "Positive Psychologie", icon: <Sparkles size={22} />, gradient: "linear-gradient(135deg, #FF9500 0%, #FF6B00 100%)", bgGlow: isDark ? "rgba(255,149,0,0.18)" : "rgba(255,149,0,0.1)", href: "/dankbarkeit" },
              { id: "werte-kompass", title: "Werte-Kompass", subtitle: "Deine Kernwerte finden", icon: <Compass size={22} />, gradient: "linear-gradient(135deg, #007AFF 0%, #0A84FF 100%)", bgGlow: isDark ? "rgba(0,122,255,0.18)" : "rgba(0,122,255,0.1)", href: "/werte-kompass" },
              { id: "entscheidungs-orakel", title: "Entscheidungs-Orakel", subtitle: "Klarheit bei Entscheidungen", icon: <Eye size={22} />, gradient: "linear-gradient(135deg, #AF52DE 0%, #BF5AF2 100%)", bgGlow: isDark ? "rgba(175,82,222,0.18)" : "rgba(175,82,222,0.1)", href: "/entscheidungs-orakel" },
              { id: "visualisierungs-reise", title: "Visualisierung", subtitle: "Mentale Reise zur Vision", icon: <Brain size={22} />, gradient: "linear-gradient(135deg, #5AC8FA 0%, #5E5CE6 100%)", bgGlow: isDark ? "rgba(90,200,250,0.18)" : "rgba(90,200,250,0.1)", href: "/visualisierungs-reise" },
              { id: "schlaf-ritual", title: "Schlaf-Ritual", subtitle: "Entspannt in den Schlaf", icon: <Moon size={22} />, gradient: "linear-gradient(135deg, #5856D6 0%, #5E5CE6 100%)", bgGlow: isDark ? "rgba(88,86,214,0.18)" : "rgba(88,86,214,0.1)", href: "/schlaf-ritual" },
              { id: "konflikt-aufloesung", title: "Konflikt-Auflösung", subtitle: "Beziehungen stärken", icon: <Heart size={22} />, gradient: "linear-gradient(135deg, #FF3B30 0%, #FF453A 100%)", bgGlow: isDark ? "rgba(255,59,48,0.18)" : "rgba(255,59,48,0.1)", href: "/konflikt-aufloesung" },
              { id: "flow-finder", title: "Flow-Finder", subtitle: "Deine Flow-Zone entdecken", icon: <Zap size={22} />, gradient: "linear-gradient(135deg, #34C759 0%, #007AFF 100%)", bgGlow: isDark ? "rgba(52,199,89,0.18)" : "rgba(52,199,89,0.1)", href: "/flow-finder" },
              { id: "staerken-aktivierung", title: "Stärken", subtitle: "VIA-Charakterstärken", icon: <Star size={22} />, gradient: "linear-gradient(135deg, #FF9500 0%, #FFD60A 100%)", bgGlow: isDark ? "rgba(255,149,0,0.18)" : "rgba(255,149,0,0.1)", href: "/staerken-aktivierung" },
              { id: "lebens-rueckblick", title: "Lebens-Rückblick", subtitle: "Sinn & Perspektive", icon: <BookOpen size={22} />, gradient: "linear-gradient(135deg, #FF2D55 0%, #FF375F 100%)", bgGlow: isDark ? "rgba(255,45,85,0.18)" : "rgba(255,45,85,0.1)", href: "/lebens-rueckblick" },
            ].map((feature, i) => {
              const [hovered, setHovered] = useState(false);
              return (
                <motion.div
                  key={feature.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.75 + i * 0.05 }}
                  onMouseEnter={() => setHovered(true)}
                  onMouseLeave={() => setHovered(false)}
                  onClick={() => { window.location.href = feature.href; }}
                  style={{
                    background: isDark ? "#1C1C1E" : "white",
                    borderRadius: 18,
                    padding: isMobile ? "16px 14px" : "20px 18px",
                    boxShadow: hovered
                      ? (isDark ? `0 12px 28px rgba(0,0,0,0.5), 0 0 0 0.5px rgba(84,84,88,0.65)` : `0 12px 28px rgba(0,0,0,0.1), 0 0 0 0.5px rgba(0,0,0,0.04)`)
                      : (isDark ? "0 1px 6px rgba(0,0,0,0.35), 0 0 0 0.5px rgba(84,84,88,0.65)" : "0 1px 4px rgba(0,0,0,0.05), 0 0 0 0.5px rgba(0,0,0,0.04)"),
                    transform: hovered ? "translateY(-3px)" : "translateY(0)",
                    transition: "all 0.25s cubic-bezier(0.34,1.56,0.64,1), background 0.3s ease",
                    cursor: "pointer",
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  <div style={{
                    position: "absolute", inset: 0,
                    background: feature.bgGlow,
                    opacity: hovered ? 1 : 0,
                    transition: "opacity 0.3s ease",
                    borderRadius: 18,
                  }} />
                  <div className="app-icon-box" style={{
                    width: isMobile ? 44 : 52, height: isMobile ? 44 : 52,
                    borderRadius: 14, background: isSimpel ? "#0a0a0a" : feature.gradient,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: "white", marginBottom: 12,
                    boxShadow: isSimpel ? "none" : `0 4px 14px ${feature.bgGlow}`,
                    position: "relative",
                  }}>
                    {feature.icon}
                  </div>
                  <div style={{ position: "relative" }}>
                    <div style={{ fontSize: isMobile ? 13 : 15, fontWeight: 700, color: isDark ? "#FFFFFF" : "#000000", marginBottom: 3, letterSpacing: "-0.01em" }}>
                      {feature.title}
                    </div>
                    <div style={{ fontSize: isMobile ? 11 : 12, color: isDark ? "rgba(235,235,245,0.45)" : "#8E8E93", lineHeight: 1.3 }}>
                      {feature.subtitle}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
        {/* KI-Tiefenarbeit Sektion */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          style={{ marginBottom: 32 }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: isDark ? "rgba(235,235,245,0.6)" : "#8E8E93", letterSpacing: "0.04em", textTransform: "uppercase" }}>
              KI-Tiefenarbeit
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4, 1fr)", gap: isMobile ? 10 : 14 }}>
            {[
              { id: "innerer-rat", title: "Innerer Rat", subtitle: "5 Weisheitstr\u00e4ger", icon: <Brain size={22} />, gradient: "linear-gradient(135deg, #5E5CE6 0%, #7D7AFF 100%)", bgGlow: isDark ? "rgba(94,92,230,0.18)" : "rgba(94,92,230,0.1)", href: "/innerer-rat" },
              { id: "zeitreise-brief", title: "Zeitreise-Brief", subtitle: "Brief vom 80-j\u00e4hrigen Ich", icon: <Sparkles size={22} />, gradient: "linear-gradient(135deg, #FF9500 0%, #FF6B00 100%)", bgGlow: isDark ? "rgba(255,149,0,0.18)" : "rgba(255,149,0,0.1)", href: "/zeitreise-brief" },
              { id: "glaubenssatz", title: "Glaubenssatz", subtitle: "Dekonstruktor & 21-Tage-Plan", icon: <Zap size={22} />, gradient: "linear-gradient(135deg, #34C759 0%, #007AFF 100%)", bgGlow: isDark ? "rgba(52,199,89,0.18)" : "rgba(52,199,89,0.1)", href: "/glaubenssatz" },
              { id: "ego-dissolution", title: "Ego-Dissolution", subtitle: "8 Zen-Koans", icon: <Eye size={22} />, gradient: "linear-gradient(135deg, #AF52DE 0%, #5E5CE6 100%)", bgGlow: isDark ? "rgba(175,82,222,0.18)" : "rgba(175,82,222,0.1)", href: "/ego-dissolution" },
            ].map((feature, i) => {
              const [hovered, setHovered] = useState(false);
              return (
                <motion.div
                  key={feature.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.85 + i * 0.05 }}
                  onMouseEnter={() => setHovered(true)}
                  onMouseLeave={() => setHovered(false)}
                  onClick={() => { window.location.href = feature.href; }}
                  style={{
                    background: isDark ? "#1C1C1E" : "white",
                    borderRadius: 18,
                    padding: isMobile ? "16px 14px" : "20px 18px",
                    boxShadow: hovered
                      ? (isDark ? `0 12px 28px rgba(0,0,0,0.5), 0 0 0 0.5px rgba(84,84,88,0.65)` : `0 12px 28px rgba(0,0,0,0.1), 0 0 0 0.5px rgba(0,0,0,0.04)`)
                      : (isDark ? "0 1px 6px rgba(0,0,0,0.35), 0 0 0 0.5px rgba(84,84,88,0.65)" : "0 1px 4px rgba(0,0,0,0.05), 0 0 0 0.5px rgba(0,0,0,0.04)"),
                    transform: hovered ? "translateY(-3px)" : "translateY(0)",
                    transition: "all 0.25s cubic-bezier(0.34,1.56,0.64,1), background 0.3s ease",
                    cursor: "pointer",
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  <div style={{
                    position: "absolute", inset: 0,
                    background: feature.bgGlow,
                    opacity: hovered ? 1 : 0,
                    transition: "opacity 0.3s ease",
                    borderRadius: 18,
                  }} />
                  <div className="app-icon-box" style={{
                    width: isMobile ? 44 : 52, height: isMobile ? 44 : 52,
                    borderRadius: 14, background: isSimpel ? "#0a0a0a" : feature.gradient,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: "white", marginBottom: 12,
                    boxShadow: isSimpel ? "none" : `0 4px 14px ${feature.bgGlow}`,
                    position: "relative",
                  }}>
                    {feature.icon}
                  </div>
                  <div style={{ position: "relative" }}>
                    <div style={{ fontSize: isMobile ? 13 : 15, fontWeight: 700, color: isDark ? "#FFFFFF" : "#000000", marginBottom: 3, letterSpacing: "-0.01em" }}>
                      {feature.title}
                    </div>
                    <div style={{ fontSize: isMobile ? 11 : 12, color: isDark ? "rgba(235,235,245,0.45)" : "#8E8E93", lineHeight: 1.3 }}>
                      {feature.subtitle}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
        {/* Re-trigger onboarding button (for demo) */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          style={{ textAlign: "center", marginBottom: 16 }}
        >
          <button
            onClick={() => setShowOnboarding(true)}
            style={{
              padding: "8px 18px", borderRadius: 980,
              background: accentBgColor,
              border: `0.5px solid ${accentBorderColor}`,
              color: accentColor, fontSize: 13, fontWeight: 500,
              cursor: "pointer",
              fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
            }}
          >
            ✦ Persönlichkeitsprofil anzeigen
          </button>
        </motion.div>
      </main>

      {/* Onboarding Sheet */}
      <AnimatePresence>
        {showOnboarding && (
          <OnboardingSheet
            onComplete={handleOnboardingComplete}
            onDismiss={handleOnboardingDismiss}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
