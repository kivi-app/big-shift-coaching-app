/**
 * WeeklySummaryPage – Wöchentliche Zusammenfassung
 * Design: Apple iOS 18 – elegante Wochenübersicht mit Statistiken,
 *         Stimmungsverlauf, Tagebuch-Highlights und Wheel-of-Life-Veränderungen
 *
 * Features:
 * - Automatisch generierter Wochenbericht (basierend auf localStorage-Daten)
 * - Stimmungsverlauf der Woche (7 Tage)
 * - Top-Erkenntnisse aus dem KI-Tagebuch
 * - Wheel-of-Life-Veränderungen
 * - Persönliches Abschluss-Zitat
 * - Wochenauswahl (aktuelle / letzte Woche)
 */

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import {
  ChevronLeft, ChevronRight, TrendingUp, TrendingDown,
  Minus, BookOpen, Target, Sparkles, Star, Calendar,
  BarChart3, Heart, Brain, Lightbulb, Award, RefreshCw,
} from "lucide-react";
import AppleSidebar from "@/components/AppleSidebar";
import { useBreakpoint } from "@/hooks/useBreakpoint";

// ─── Types ────────────────────────────────────────────────────────────────────

interface CheckinEntry {
  date: string;
  score: number;
  microStep?: string;
  note?: string;
}

interface JournalEntry {
  id: string;
  date: string;
  content: string;
  emotion?: string;
  insights?: string[];
  dramalandPatterns?: string[];
}

interface WheelSnapshot {
  id: string;
  date: string;
  scores: Record<string, number>;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const LIFE_AREAS = [
  { id: "health",        label: "Gesundheit",    emoji: "💚", color: "#34C759" },
  { id: "career",        label: "Karriere",      emoji: "🚀", color: "#007AFF" },
  { id: "finances",      label: "Finanzen",      emoji: "💰", color: "#FF9500" },
  { id: "relationships", label: "Beziehungen",   emoji: "❤️", color: "#FF375F" },
  { id: "personal",      label: "Persönlichkeit",emoji: "🌱", color: "#5AC8FA" },
  { id: "leisure",       label: "Freizeit",      emoji: "🎨", color: "#BF5AF2" },
  { id: "spirituality",  label: "Spiritualität", emoji: "✨", color: "#FFD60A" },
  { id: "environment",   label: "Umgebung",      emoji: "🏡", color: "#5E5CE6" },
];

const WEEKLY_QUOTES = [
  { text: "Jede Woche ist eine neue Chance, die Version von dir zu werden, die du sein möchtest.", author: "Big Shift Coach" },
  { text: "Wachstum ist nicht laut. Es passiert in den stillen Momenten der Selbstreflexion.", author: "Big Shift Coach" },
  { text: "Du bist nicht deine Gedanken. Du bist derjenige, der sie beobachtet.", author: "Big Shift Coach" },
  { text: "Pronoia: Das Universum arbeitet für dich – auch wenn es sich nicht so anfühlt.", author: "Big Shift Coach" },
  { text: "Kleine Schritte, konsequent gegangen, führen zu großen Veränderungen.", author: "Big Shift Coach" },
  { text: "Dein Erfolgsreich ist nicht ein Ort, den du erreichst. Es ist eine Haltung, die du wählst.", author: "Big Shift Coach" },
];

// ─── Data Loading ─────────────────────────────────────────────────────────────

function getWeekRange(weeksAgo: number): { start: Date; end: Date } {
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0 = Sunday
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const thisMonday = new Date(now);
  thisMonday.setDate(now.getDate() + mondayOffset - weeksAgo * 7);
  thisMonday.setHours(0, 0, 0, 0);
  const thisSunday = new Date(thisMonday);
  thisSunday.setDate(thisMonday.getDate() + 6);
  thisSunday.setHours(23, 59, 59, 999);
  return { start: thisMonday, end: thisSunday };
}

function loadCheckins(start: Date, end: Date): CheckinEntry[] {
  try {
    const all: CheckinEntry[] = JSON.parse(localStorage.getItem("checkin_history_v1") || "[]");
    return all.filter((e) => {
      const d = new Date(e.date);
      return d >= start && d <= end;
    });
  } catch { return []; }
}

function loadJournalEntries(start: Date, end: Date): JournalEntry[] {
  try {
    const all: JournalEntry[] = JSON.parse(localStorage.getItem("ai_journal_v1") || "[]");
    return all.filter((e) => {
      const d = new Date(e.date);
      return d >= start && d <= end;
    });
  } catch { return []; }
}

function loadWheelSnapshots(): WheelSnapshot[] {
  try {
    return JSON.parse(localStorage.getItem("wheel_of_life_v1") || "[]");
  } catch { return []; }
}

function loadGoals() {
  try {
    return JSON.parse(localStorage.getItem("coaching_goals") || "[]");
  } catch { return []; }
}

// Generate demo data for a week
function generateDemoCheckins(start: Date): CheckinEntry[] {
  const demoScores = [5, 6, 7, 6, 8, 7, 8];
  const demoSteps = [
    "10 Minuten spazieren gehen",
    "Eine Seite im Buch lesen",
    "Dankbarkeits-Journal schreiben",
    "Mit einem Freund sprechen",
    "Meditieren",
    "Kreativ sein",
    "Rückblick auf die Woche",
  ];
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    return {
      date: d.toISOString().split("T")[0],
      score: demoScores[i],
      microStep: demoSteps[i],
    };
  });
}

// ─── Mini Mood Bar Chart ──────────────────────────────────────────────────────

function WeekMoodBars({
  checkins,
  isDark,
  accentColor,
  weekStart,
}: {
  checkins: CheckinEntry[];
  isDark: boolean;
  accentColor: string;
  weekStart: Date;
}) {
  const days = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
  const textSecondary = isDark ? "rgba(235,235,245,0.45)" : "#8E8E93";

  const dayData = days.map((day, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().split("T")[0];
    const entry = checkins.find((c) => c.date === dateStr);
    return { day, score: entry?.score ?? null, microStep: entry?.microStep };
  });

  return (
    <div className="flex items-end gap-2 h-20">
      {dayData.map(({ day, score, microStep }, i) => {
        const height = score ? `${(score / 10) * 100}%` : "8%";
        const color = score
          ? score >= 7 ? "#34C759" : score >= 5 ? accentColor : "#FF3B30"
          : isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)";

        return (
          <div key={i} className="flex-1 flex flex-col items-center gap-1" title={microStep}>
            <div className="w-full flex items-end justify-center" style={{ height: 60 }}>
              <motion.div
                initial={{ height: 0 }}
                animate={{ height }}
                transition={{ delay: i * 0.06, duration: 0.4, ease: "easeOut" }}
                className="w-full rounded-t-md"
                style={{
                  background: color,
                  minHeight: 4,
                  maxHeight: 60,
                }}
              />
            </div>
            <span className="text-[10px]" style={{ color: textSecondary }}>{day}</span>
            {score && (
              <span className="text-[10px] font-semibold" style={{ color }}>
                {score}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Wheel Delta ──────────────────────────────────────────────────────────────

function WheelDeltaRow({
  area,
  current,
  previous,
  isDark,
}: {
  area: typeof LIFE_AREAS[0];
  current: number;
  previous: number | null;
  isDark: boolean;
}) {
  const delta = previous !== null ? current - previous : null;
  const textPrimary = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "rgba(235,235,245,0.45)" : "#8E8E93";
  const trackBg = isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)";

  return (
    <div className="flex items-center gap-3">
      <span className="text-base w-5">{area.emoji}</span>
      <div className="flex-1">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-medium" style={{ color: textPrimary }}>{area.label}</span>
          <div className="flex items-center gap-1">
            <span className="text-xs font-bold" style={{ color: area.color }}>{current}</span>
            {delta !== null && delta !== 0 && (
              <span
                className="text-[10px] font-semibold"
                style={{ color: delta > 0 ? "#34C759" : "#FF3B30" }}
              >
                {delta > 0 ? `+${delta}` : delta}
              </span>
            )}
          </div>
        </div>
        <div className="rounded-full overflow-hidden" style={{ height: 4, background: trackBg }}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(current / 10) * 100}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="h-full rounded-full"
            style={{ background: area.color }}
          />
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function WeeklySummaryPage() {
  const [, navigate] = useLocation();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { accent } = useThemeColor();
  const accentColor = isDark ? accent.dark : accent.light;
  const { sidebarOffset } = useBreakpoint();

  const [weeksAgo, setWeeksAgo] = useState(0);

  const { start, end } = useMemo(() => getWeekRange(weeksAgo), [weeksAgo]);

  const rawCheckins = loadCheckins(start, end);
  const hasRealData = rawCheckins.length > 0;
  const checkins = hasRealData ? rawCheckins : generateDemoCheckins(start);

  const journalEntries = loadJournalEntries(start, end);
  const wheelSnapshots = loadWheelSnapshots();
  const goals = loadGoals();

  // Week stats
  const weekStats = useMemo(() => {
    const scores = checkins.map((c) => c.score);
    if (scores.length === 0) return { avg: 0, checkinCount: 0, bestDay: null, worstDay: null };
    const avg = scores.reduce((s, v) => s + v, 0) / scores.length;
    const maxScore = Math.max(...scores);
    const minScore = Math.min(...scores);
    const bestEntry = checkins.find((c) => c.score === maxScore);
    const worstEntry = checkins.find((c) => c.score === minScore);
    return {
      avg: Math.round(avg * 10) / 10,
      checkinCount: scores.length,
      bestDay: bestEntry ? { date: bestEntry.date, score: maxScore } : null,
      worstDay: worstEntry ? { date: worstEntry.date, score: minScore } : null,
    };
  }, [checkins]);

  // Wheel comparison
  const currentWheel = wheelSnapshots[0]?.scores ?? null;
  const previousWheel = wheelSnapshots[1]?.scores ?? null;

  // Goals completed this week
  const completedGoalsThisWeek = goals.filter((g: { status: string; updatedAt?: string }) => {
    if (g.status !== "completed" || !g.updatedAt) return false;
    const d = new Date(g.updatedAt);
    return d >= start && d <= end;
  });

  // Quote of the week (based on week number)
  const weekNum = Math.floor(start.getTime() / (7 * 24 * 60 * 60 * 1000));
  const quote = WEEKLY_QUOTES[weekNum % WEEKLY_QUOTES.length];

  // Format date range
  const formatDate = (d: Date) => `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`;
  const weekLabel = weeksAgo === 0 ? "Diese Woche" : weeksAgo === 1 ? "Letzte Woche" : `Vor ${weeksAgo} Wochen`;
  const dateRange = `${formatDate(start)} – ${formatDate(end)}`;

  // Colors
  const bg = "var(--app-bg)";
  const cardBg = isDark ? "#1C1C1E" : "#FFFFFF";
  const textPrimary = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "rgba(235,235,245,0.5)" : "#8E8E93";
  const border = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.12)";

  // Mood label
  const moodLabel = weekStats.avg >= 8 ? "Exzellente Woche! 🌟" :
    weekStats.avg >= 6 ? "Gute Woche ✨" :
    weekStats.avg >= 4 ? "Solide Woche 🌱" :
    "Herausfordernde Woche 💪";

  const moodColor = weekStats.avg >= 8 ? "#34C759" :
    weekStats.avg >= 6 ? accentColor :
    weekStats.avg >= 4 ? "#FF9500" : "#FF3B30";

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
          background: isDark ? "rgba(0,0,0,0.85)" : "rgba(242,242,247,0.85)",
          backdropFilter: "blur(20px)",
          borderBottom: `1px solid ${border}`,
          padding: "14px 24px",
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/")}
              className="flex items-center gap-1 text-sm"
              style={{ color: accentColor, background: "none", border: "none", cursor: "pointer" }}
            >
              <ChevronLeft size={16} />
              Zurück
            </button>
            <div>
              <h1 style={{ fontSize: 18, fontWeight: 700, color: textPrimary, margin: 0, letterSpacing: "-0.02em" }}>
                Wochenrückblick
              </h1>
              <p style={{ fontSize: 12, color: textSecondary, margin: 0 }}>{dateRange}</p>
            </div>
          </div>

          {/* Week navigation */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setWeeksAgo((w) => w + 1)}
              className="w-8 h-8 rounded-full flex items-center justify-center transition-colors"
              style={{
                background: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)",
                border: "none", cursor: "pointer", color: textPrimary,
              }}
            >
              <ChevronLeft size={16} />
            </button>
            <span style={{ fontSize: 13, fontWeight: 500, color: textPrimary, minWidth: 100, textAlign: "center" }}>
              {weekLabel}
            </span>
            <button
              onClick={() => setWeeksAgo((w) => Math.max(0, w - 1))}
              disabled={weeksAgo === 0}
              className="w-8 h-8 rounded-full flex items-center justify-center transition-colors"
              style={{
                background: weeksAgo === 0
                  ? (isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)")
                  : (isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)"),
                border: "none",
                cursor: weeksAgo === 0 ? "not-allowed" : "pointer",
                color: weeksAgo === 0 ? textSecondary : textPrimary,
                opacity: weeksAgo === 0 ? 0.4 : 1,
              }}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div style={{ padding: "24px", maxWidth: 900, margin: "0 auto" }}>

          {/* Demo hint */}
          {!hasRealData && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 px-4 py-3 rounded-2xl text-sm"
              style={{
                background: `${accentColor}15`,
                border: `1px solid ${accentColor}30`,
                color: accentColor,
              }}
            >
              ✨ <strong>Demo-Ansicht</strong> – Mache deinen ersten Tages-Check-in, um echte Daten zu sehen.
            </motion.div>
          )}

          {/* Hero: Mood Score */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="rounded-3xl p-6 mb-6"
            style={{
              background: `linear-gradient(135deg, ${moodColor}22 0%, ${moodColor}08 100%)`,
              border: `1px solid ${moodColor}30`,
            }}
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <p style={{ fontSize: 13, color: textSecondary, marginBottom: 4 }}>
                  {weekLabel} · {weekStats.checkinCount}/7 Check-ins
                </p>
                <h2 style={{ fontSize: 28, fontWeight: 800, color: moodColor, letterSpacing: "-0.03em", margin: 0 }}>
                  {moodLabel}
                </h2>
              </div>
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center"
                style={{ background: `${moodColor}20` }}
              >
                <span style={{ fontSize: 32, fontWeight: 800, color: moodColor }}>
                  {weekStats.avg.toFixed(1)}
                </span>
              </div>
            </div>

            {/* Mood bars */}
            <WeekMoodBars
              checkins={checkins}
              isDark={isDark}
              accentColor={accentColor}
              weekStart={start}
            />

            {/* Best / worst day */}
            {(weekStats.bestDay || weekStats.worstDay) && (
              <div className="flex gap-4 mt-4">
                {weekStats.bestDay && (
                  <div className="flex items-center gap-1.5">
                    <TrendingUp size={13} style={{ color: "#34C759" }} />
                    <span style={{ fontSize: 11, color: textSecondary }}>
                      Bester Tag: <strong style={{ color: "#34C759" }}>{weekStats.bestDay.score}/10</strong>
                    </span>
                  </div>
                )}
                {weekStats.worstDay && weekStats.worstDay.date !== weekStats.bestDay?.date && (
                  <div className="flex items-center gap-1.5">
                    <TrendingDown size={13} style={{ color: "#FF3B30" }} />
                    <span style={{ fontSize: 11, color: textSecondary }}>
                      Schwächster Tag: <strong style={{ color: "#FF3B30" }}>{weekStats.worstDay.score}/10</strong>
                    </span>
                  </div>
                )}
              </div>
            )}
          </motion.div>

          {/* Two-column grid */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>

            {/* Wheel of Life */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.4 }}
              className="rounded-3xl p-5"
              style={{ background: cardBg, border: `1px solid ${border}` }}
            >
              <div className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 rounded-xl flex items-center justify-center" style={{ background: `${accentColor}20` }}>
                  <BarChart3 size={14} style={{ color: accentColor }} />
                </div>
                <p style={{ fontSize: 14, fontWeight: 600, color: textPrimary, margin: 0 }}>Wheel of Life</p>
              </div>

              {currentWheel ? (
                <div className="space-y-2.5">
                  {LIFE_AREAS.map((area) => (
                    <WheelDeltaRow
                      key={area.id}
                      area={area}
                      current={currentWheel[area.id] ?? 5}
                      previous={previousWheel ? (previousWheel[area.id] ?? null) : null}
                      isDark={isDark}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-6">
                  <p style={{ fontSize: 13, color: textSecondary }}>
                    Noch kein Wheel-of-Life-Snapshot vorhanden.
                  </p>
                  <button
                    onClick={() => navigate("/wheel-of-life")}
                    className="mt-3 px-4 py-2 rounded-xl text-sm font-medium"
                    style={{ background: `${accentColor}20`, color: accentColor, border: "none", cursor: "pointer" }}
                  >
                    Jetzt bewerten →
                  </button>
                </div>
              )}
            </motion.div>

            {/* Journal Highlights */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.4 }}
              className="rounded-3xl p-5"
              style={{ background: cardBg, border: `1px solid ${border}` }}
            >
              <div className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 rounded-xl flex items-center justify-center" style={{ background: "rgba(175,82,222,0.15)" }}>
                  <BookOpen size={14} style={{ color: "#BF5AF2" }} />
                </div>
                <p style={{ fontSize: 14, fontWeight: 600, color: textPrimary, margin: 0 }}>
                  Tagebuch ({journalEntries.length} Einträge)
                </p>
              </div>

              {journalEntries.length > 0 ? (
                <div className="space-y-3">
                  {journalEntries.slice(0, 3).map((entry) => (
                    <div
                      key={entry.id}
                      className="p-3 rounded-2xl"
                      style={{ background: isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)" }}
                    >
                      <p style={{ fontSize: 11, color: textSecondary, marginBottom: 4 }}>
                        {new Date(entry.date).toLocaleDateString("de-DE", { weekday: "short", day: "numeric", month: "short" })}
                        {entry.emotion && ` · ${entry.emotion}`}
                      </p>
                      <p style={{ fontSize: 12, color: textPrimary, lineHeight: 1.5, margin: 0 }}>
                        {entry.content.slice(0, 100)}{entry.content.length > 100 ? "…" : ""}
                      </p>
                      {entry.insights && entry.insights.length > 0 && (
                        <div className="mt-2 flex items-start gap-1">
                          <Lightbulb size={10} style={{ color: isDark ? "#64D2FF" : "#007AFF", marginTop: 2, flexShrink: 0 }} />
                          <p style={{ fontSize: 11, color: isDark ? "#64D2FF" : "#007AFF", margin: 0 }}>{entry.insights[0]}</p>
                        </div>
                      )}
                    </div>
                  ))}
                  {journalEntries.length > 3 && (
                    <p style={{ fontSize: 11, color: textSecondary, textAlign: "center" }}>
                      +{journalEntries.length - 3} weitere Einträge
                    </p>
                  )}
                </div>
              ) : (
                <div className="text-center py-6">
                  <p style={{ fontSize: 13, color: textSecondary }}>
                    Keine Tagebucheinträge diese Woche.
                  </p>
                  <button
                    onClick={() => navigate("/ai-journal")}
                    className="mt-3 px-4 py-2 rounded-xl text-sm font-medium"
                    style={{ background: "rgba(175,82,222,0.15)", color: "#BF5AF2", border: "none", cursor: "pointer" }}
                  >
                    Eintrag schreiben →
                  </button>
                </div>
              )}
            </motion.div>
          </div>

          {/* Micro Steps & Goals */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>

            {/* Micro Steps */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.4 }}
              className="rounded-3xl p-5"
              style={{ background: cardBg, border: `1px solid ${border}` }}
            >
              <div className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 rounded-xl flex items-center justify-center" style={{ background: "rgba(52,199,89,0.15)" }}>
                  <Sparkles size={14} style={{ color: "#34C759" }} />
                </div>
                <p style={{ fontSize: 14, fontWeight: 600, color: textPrimary, margin: 0 }}>Micro-Steps</p>
              </div>

              <div className="space-y-2">
                {checkins.filter((c) => c.microStep).slice(0, 5).map((c, i) => {
                  const d = new Date(c.date);
                  const dayName = d.toLocaleDateString("de-DE", { weekday: "short" });
                  return (
                    <div key={i} className="flex items-start gap-2">
                      <div
                        className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                        style={{ background: `${accentColor}20` }}
                      >
                        <span style={{ fontSize: 9, color: accentColor, fontWeight: 700 }}>{dayName}</span>
                      </div>
                      <p style={{ fontSize: 12, color: textPrimary, margin: 0, lineHeight: 1.4 }}>
                        {c.microStep}
                      </p>
                    </div>
                  );
                })}
                {checkins.filter((c) => c.microStep).length === 0 && (
                  <p style={{ fontSize: 13, color: textSecondary }}>Keine Micro-Steps diese Woche.</p>
                )}
              </div>
            </motion.div>

            {/* Goals */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.4 }}
              className="rounded-3xl p-5"
              style={{ background: cardBg, border: `1px solid ${border}` }}
            >
              <div className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 rounded-xl flex items-center justify-center" style={{ background: "rgba(255,149,0,0.15)" }}>
                  <Target size={14} style={{ color: "#FF9500" }} />
                </div>
                <p style={{ fontSize: 14, fontWeight: 600, color: textPrimary, margin: 0 }}>Ziele</p>
              </div>

              {completedGoalsThisWeek.length > 0 ? (
                <div className="space-y-2">
                  {completedGoalsThisWeek.map((g: { id: string; title: string }) => (
                    <div key={g.id} className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full flex items-center justify-center" style={{ background: "#34C759" }}>
                        <span style={{ fontSize: 8, color: "white" }}>✓</span>
                      </div>
                      <p style={{ fontSize: 12, color: textPrimary, margin: 0 }}>{g.title}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <p style={{ fontSize: 13, color: textSecondary, marginBottom: 8 }}>
                    Keine Ziele diese Woche erledigt.
                  </p>
                  <button
                    onClick={() => navigate("/goals")}
                    className="px-4 py-2 rounded-xl text-sm font-medium"
                    style={{ background: "rgba(255,149,0,0.15)", color: "#FF9500", border: "none", cursor: "pointer" }}
                  >
                    Ziele verwalten →
                  </button>
                </div>
              )}

              {/* Active goals count */}
              <div
                className="mt-4 p-3 rounded-2xl"
                style={{ background: isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)" }}
              >
                <p style={{ fontSize: 11, color: textSecondary, margin: 0 }}>
                  <strong style={{ color: "#FF9500" }}>
                    {goals.filter((g: { status: string }) => g.status === "active").length}
                  </strong> aktive Ziele · <strong style={{ color: "#34C759" }}>
                    {goals.filter((g: { status: string }) => g.status === "completed").length}
                  </strong> abgeschlossen
                </p>
              </div>
            </motion.div>
          </div>

          {/* Weekly Quote */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.4 }}
            className="rounded-3xl p-6 mb-6"
            style={{
              background: `linear-gradient(135deg, ${accentColor}18 0%, ${accentColor}08 100%)`,
              border: `1px solid ${accentColor}25`,
            }}
          >
            <div className="flex items-start gap-3">
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: `${accentColor}25` }}
              >
                <Star size={16} style={{ color: accentColor }} />
              </div>
              <div>
                <p style={{ fontSize: 15, fontWeight: 500, color: textPrimary, lineHeight: 1.6, margin: 0, fontStyle: "italic" }}>
                  „{quote.text}"
                </p>
                <p style={{ fontSize: 12, color: textSecondary, marginTop: 8, margin: "8px 0 0" }}>
                  — {quote.author}
                </p>
              </div>
            </div>
          </motion.div>

          {/* CTA: Next week */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.4 }}
            className="flex gap-3"
          >
            <button
              onClick={() => navigate("/checkin")}
              className="flex-1 py-4 rounded-2xl text-sm font-semibold transition-all hover:opacity-90"
              style={{ background: accentColor, color: "white", border: "none", cursor: "pointer" }}
            >
              Heutigen Check-in starten →
            </button>
            <button
              onClick={() => navigate("/wheel-of-life")}
              className="flex-1 py-4 rounded-2xl text-sm font-semibold transition-all"
              style={{
                background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
                color: textPrimary, border: "none", cursor: "pointer",
              }}
            >
              Wheel of Life aktualisieren
            </button>
          </motion.div>

        </div>
      </main>
    </div>
  );
}
