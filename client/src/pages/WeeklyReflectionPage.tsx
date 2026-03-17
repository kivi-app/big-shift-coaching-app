/**
 * WeeklyReflectionPage – Weekly Reflection Report
 * Design: Zeitungsartikel-Layout, große Überschrift, Grafiken, persönliches Abschluss-Zitat
 * Inhalte: Wiederkehrende Themen, Dramaland-Muster, Micro-Wins, Stimmungskurve, KI-Frage
 *
 * Layout-Prinzip: Newspaper-Grid mit Spalten, Trennlinien, Serif-Typografie für Headlines
 */

import { useState } from "react";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import {
  ChevronLeft, ChevronRight, TrendingUp, TrendingDown, Minus,
  AlertCircle, Star, Zap, MessageSquare, Target, Sparkles,
} from "lucide-react";
import AppleSidebar from "@/components/AppleSidebar";
import { useBreakpoint } from "@/hooks/useBreakpoint";

// ─── Data helpers ─────────────────────────────────────────────────────────────

interface CheckinData { date: string; score: number; microStep?: string; }
interface JournalEntry { id: string; date: string; content: string; dramalandPatterns?: string[]; }
interface WheelSnapshot { date: string; scores: Record<string, number>; }

function loadCheckins(): CheckinData[] {
  try { return JSON.parse(localStorage.getItem("daily_checkins_v1") || "[]"); } catch { return []; }
}
function loadJournalEntries(): JournalEntry[] {
  try { return JSON.parse(localStorage.getItem("ai_journal_entries_v1") || "[]"); } catch { return []; }
}
function loadWheelSnapshots(): WheelSnapshot[] {
  try { return JSON.parse(localStorage.getItem("wheel_snapshots_v1") || "[]"); } catch { return []; }
}

function getWeekRange(weeksAgo: number): { start: Date; end: Date } {
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0=Sun
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((dayOfWeek + 6) % 7) - weeksAgo * 7);
  monday.setHours(0, 0, 0, 0);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);
  return { start: monday, end: sunday };
}

function formatDateRange(start: Date, end: Date): string {
  const opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "long" };
  return `${start.toLocaleDateString("de-DE", opts)} – ${end.toLocaleDateString("de-DE", { ...opts, year: "numeric" })}`;
}

// Micro-Win detection: "Ich muss" → "Ich wähle", "Ich kann nicht" → "Ich lerne"
const MICROWIN_PATTERNS = [
  { from: /ich muss/gi, to: "Ich wähle", label: "Von Pflicht zu Wahl" },
  { from: /ich kann nicht/gi, to: "Ich lerne", label: "Von Begrenzung zu Wachstum" },
  { from: /es ist unmöglich/gi, to: "Es ist herausfordernd", label: "Von Unmöglichkeit zu Herausforderung" },
  { from: /ich bin ein versager/gi, to: "Ich lerne aus Fehlern", label: "Von Selbstkritik zu Mitgefühl" },
  { from: /niemand mag mich/gi, to: "Ich baue Verbindungen auf", label: "Von Isolation zu Verbindung" },
  { from: /ich schaffe das nicht/gi, to: "Ich mache einen Schritt", label: "Von Überwältigung zu Fokus" },
];

const DRAMALAND_PATTERNS_LABELS: Record<string, string> = {
  "nicht_gut_genug": "Ich bin nicht gut genug",
  "kampf": "Das Leben ist ein Kampf",
  "opfer": "Ich bin ein Opfer",
  "kontrolle": "Ich muss alles kontrollieren",
  "ablehnung": "Ich werde abgelehnt",
};

// Weekly AI question pool
const WEEKLY_QUESTIONS = [
  "Was war der wichtigste Moment dieser Woche – und was hat er dir über dich selbst gezeigt?",
  "Welche Gewohnheit hat dich diese Woche am meisten unterstützt? Wie kannst du sie stärken?",
  "Wo hast du diese Woche Energie verloren? Was wäre, wenn du dort eine Grenze setzt?",
  "Welche Erkenntnis aus dieser Woche möchtest du in die nächste mitnehmen?",
  "Was hat dich diese Woche überrascht – positiv oder negativ? Was sagt das über deine Erwartungen?",
  "Wenn diese Woche ein Kapitel in deiner Lebensgeschichte wäre – wie würdest du es betiteln?",
  "Welche Beziehung hat dich diese Woche am meisten bereichert? Was macht sie besonders?",
];

// ─── Mini Mood Chart (SVG) ────────────────────────────────────────────────────

function MiniMoodChart({ data, accentColor }: { data: { day: string; score: number }[]; accentColor: string }) {
  if (data.length === 0) return null;
  const W = 320, H = 80, PAD = 8;
  const minS = Math.min(...data.map((d) => d.score));
  const maxS = Math.max(...data.map((d) => d.score));
  const range = maxS - minS || 1;

  const points = data.map((d, i) => ({
    x: PAD + (i / Math.max(data.length - 1, 1)) * (W - PAD * 2),
    y: H - PAD - ((d.score - minS) / range) * (H - PAD * 2),
  }));

  const pathD = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const fillD = pathD + ` L${points[points.length - 1].x},${H} L${points[0].x},${H} Z`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: 80 }}>
      <defs>
        <linearGradient id="moodGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={accentColor} stopOpacity={0.3} />
          <stop offset="100%" stopColor={accentColor} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={fillD} fill="url(#moodGrad)" />
      <path d={pathD} fill="none" stroke={accentColor} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      {points.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={3} fill={accentColor} />
      ))}
    </svg>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function WeeklyReflectionPage() {
  const [, navigate] = useLocation();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { accent } = useThemeColor();
  const { sidebarOffset } = useBreakpoint();
  const accentColor = isDark ? accent.dark : accent.light;

  const [weeksAgo, setWeeksAgo] = useState(0);

  const { start, end } = getWeekRange(weeksAgo);
  const allCheckins = loadCheckins();
  const allJournal = loadJournalEntries();
  const allWheel = loadWheelSnapshots();

  // Filter to current week
  const weekCheckins = allCheckins.filter((c) => {
    const d = new Date(c.date);
    return d >= start && d <= end;
  });

  const weekJournal = allJournal.filter((e) => {
    const d = new Date(e.date);
    return d >= start && d <= end;
  });

  const weekWheel = allWheel.filter((s) => {
    const d = new Date(s.date);
    return d >= start && d <= end;
  });

  // Stats
  const avgMood = weekCheckins.length > 0
    ? (weekCheckins.reduce((s, c) => s + c.score, 0) / weekCheckins.length).toFixed(1)
    : null;

  // Mood data for chart
  const DAYS = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
  const moodByDay = DAYS.map((day, i) => {
    const dayDate = new Date(start);
    dayDate.setDate(start.getDate() + i);
    const checkin = weekCheckins.find((c) => {
      const d = new Date(c.date);
      return d.toDateString() === dayDate.toDateString();
    });
    return { day, score: checkin?.score ?? 0, hasData: !!checkin };
  });

  const chartData = moodByDay.filter((d) => d.hasData);

  // Dramaland pattern counts
  const dramalandCounts: Record<string, number> = {};
  weekJournal.forEach((e) => {
    (e.dramalandPatterns || []).forEach((p) => {
      dramalandCounts[p] = (dramalandCounts[p] || 0) + 1;
    });
  });
  const topDramaland = Object.entries(dramalandCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3);

  // Micro-wins detection
  const microWins: Array<{ label: string; count: number }> = [];
  MICROWIN_PATTERNS.forEach((pattern) => {
    let count = 0;
    weekJournal.forEach((e) => {
      const matches = (e.content || "").match(pattern.from);
      if (matches) count += matches.length;
    });
    if (count > 0) microWins.push({ label: pattern.label, count });
  });

  // Micro-steps from checkins
  const microSteps = weekCheckins
    .filter((c) => c.microStep)
    .map((c) => ({ date: c.date, step: c.microStep! }));

  // Weekly question (deterministic based on week)
  const weekNum = Math.floor(start.getTime() / (7 * 24 * 60 * 60 * 1000));
  const weeklyQuestion = WEEKLY_QUESTIONS[weekNum % WEEKLY_QUESTIONS.length];

  // Trend
  const prevWeek = getWeekRange(weeksAgo + 1);
  const prevCheckins = allCheckins.filter((c) => {
    const d = new Date(c.date);
    return d >= prevWeek.start && d <= prevWeek.end;
  });
  const prevAvg = prevCheckins.length > 0
    ? prevCheckins.reduce((s, c) => s + c.score, 0) / prevCheckins.length
    : null;
  const trend = avgMood && prevAvg
    ? parseFloat(avgMood) > prevAvg ? "up" : parseFloat(avgMood) < prevAvg ? "down" : "flat"
    : "flat";

  const hasData = weekCheckins.length > 0 || weekJournal.length > 0;

  // Colors
  const bg = "var(--app-bg)";
  const cardBg = isDark ? "#1C1C1E" : "#FFFFFF";
  const textPrimary = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "rgba(235,235,245,0.5)" : "#8E8E93";
  const border = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.1)";
  const divider = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)";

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
                fontSize: 14, color: accentColor, background: "none", border: "none", cursor: "pointer",
                fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
              }}
            >
              <ChevronLeft size={16} /> Zurück
            </button>
            <div>
              <h1 style={{ fontSize: 18, fontWeight: 700, color: textPrimary, margin: 0, letterSpacing: "-0.02em" }}>
                Wochenreflexion
              </h1>
              <p style={{ fontSize: 12, color: textSecondary, margin: 0 }}>
                {formatDateRange(start, end)}
              </p>
            </div>
          </div>

          {/* Week navigation */}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button
              onClick={() => setWeeksAgo((w) => w + 1)}
              style={{
                width: 32, height: 32, borderRadius: "50%",
                background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
                color: textSecondary, border: "none", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}
            >
              <ChevronLeft size={16} />
            </button>
            <span style={{ fontSize: 13, color: textSecondary, minWidth: 80, textAlign: "center" }}>
              {weeksAgo === 0 ? "Diese Woche" : weeksAgo === 1 ? "Letzte Woche" : `Vor ${weeksAgo} Wochen`}
            </span>
            <button
              onClick={() => setWeeksAgo((w) => Math.max(0, w - 1))}
              disabled={weeksAgo === 0}
              style={{
                width: 32, height: 32, borderRadius: "50%",
                background: weeksAgo === 0
                  ? "transparent"
                  : isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
                color: weeksAgo === 0 ? "transparent" : textSecondary,
                border: "none", cursor: weeksAgo === 0 ? "default" : "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div style={{ padding: "32px 24px", maxWidth: 860, margin: "0 auto" }}>

          {/* No data state */}
          {!hasData && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                borderRadius: 20, background: cardBg,
                border: `1px solid ${border}`,
                padding: "40px 32px", textAlign: "center",
              }}
            >
              <div style={{ fontSize: 40, marginBottom: 16 }}>📰</div>
              <p style={{ fontSize: 18, fontWeight: 700, color: textPrimary, marginBottom: 8 }}>
                Noch keine Daten für diese Woche
              </p>
              <p style={{ fontSize: 14, color: textSecondary, marginBottom: 24, lineHeight: 1.6 }}>
                Mache täglich deinen Check-in und schreibe ins Tagebuch, um hier deinen Wochenreflexions-Bericht zu sehen.
              </p>
              <button
                onClick={() => navigate("/checkin")}
                style={{
                  padding: "12px 24px", borderRadius: 980,
                  background: accentColor, color: "white",
                  border: "none", cursor: "pointer",
                  fontSize: 14, fontWeight: 600,
                  fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                }}
              >
                Ersten Check-in starten →
              </button>
            </motion.div>
          )}

          {/* Report */}
          {hasData && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4 }}
            >
              {/* Newspaper Header */}
              <div style={{
                borderRadius: 24, background: cardBg,
                border: `1px solid ${border}`,
                overflow: "hidden", marginBottom: 20,
              }}>
                {/* Masthead */}
                <div style={{
                  padding: "20px 28px 16px",
                  borderBottom: `2px solid ${textPrimary}`,
                }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                    <p style={{ fontSize: 11, color: textSecondary, textTransform: "uppercase", letterSpacing: "0.1em", margin: 0 }}>
                      Big Shift Coaching · Persönlicher Bericht
                    </p>
                    <p style={{ fontSize: 11, color: textSecondary, margin: 0 }}>
                      {formatDateRange(start, end)}
                    </p>
                  </div>
                  <div style={{ borderTop: `1px solid ${divider}`, paddingTop: 12 }}>
                    <h1 style={{
                      fontSize: 32, fontWeight: 900, color: textPrimary,
                      letterSpacing: "-0.03em", lineHeight: 1.1, margin: "0 0 6px",
                    }}>
                      Deine Woche in 5 Erkenntnissen
                    </h1>
                    <p style={{ fontSize: 14, color: textSecondary, margin: 0 }}>
                      {weekCheckins.length} Check-ins · {weekJournal.length} Tagebucheinträge
                      {weekWheel.length > 0 ? ` · ${weekWheel.length} Wheel-Snapshots` : ""}
                    </p>
                  </div>
                </div>

                {/* Mood overview */}
                <div style={{ padding: "20px 28px", borderBottom: `1px solid ${divider}` }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <h2 style={{ fontSize: 16, fontWeight: 700, color: textPrimary, margin: 0 }}>
                        Stimmungsverlauf
                      </h2>
                      {trend === "up" && <TrendingUp size={16} style={{ color: "#34C759" }} />}
                      {trend === "down" && <TrendingDown size={16} style={{ color: "#FF3B30" }} />}
                      {trend === "flat" && <Minus size={16} style={{ color: textSecondary }} />}
                    </div>
                    {avgMood && (
                      <div style={{ textAlign: "right" }}>
                        <p style={{ fontSize: 28, fontWeight: 800, color: accentColor, margin: 0, lineHeight: 1 }}>
                          {avgMood}
                        </p>
                        <p style={{ fontSize: 11, color: textSecondary, margin: 0 }}>Ø Stimmung</p>
                      </div>
                    )}
                  </div>
                  {chartData.length > 0 ? (
                    <MiniMoodChart data={chartData} accentColor={accentColor} />
                  ) : (
                    <p style={{ fontSize: 13, color: textSecondary }}>Keine Check-in-Daten für diese Woche.</p>
                  )}
                  {/* Day labels */}
                  {chartData.length > 0 && (
                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
                      {moodByDay.map((d) => (
                        <span key={d.day} style={{
                          fontSize: 10, color: d.hasData ? textSecondary : "transparent",
                          width: `${100 / 7}%`, textAlign: "center",
                        }}>
                          {d.day}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Two-column layout: Dramaland + Micro-Wins */}
                <div style={{
                  display: "grid", gridTemplateColumns: "1fr 1fr",
                  borderBottom: `1px solid ${divider}`,
                }}>
                  {/* Dramaland patterns */}
                  <div style={{ padding: "20px 28px", borderRight: `1px solid ${divider}` }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                      <AlertCircle size={15} style={{ color: "#FF3B30" }} />
                      <h2 style={{ fontSize: 15, fontWeight: 700, color: textPrimary, margin: 0 }}>
                        Erkannte Muster
                      </h2>
                    </div>
                    {topDramaland.length === 0 ? (
                      <p style={{ fontSize: 13, color: textSecondary, lineHeight: 1.5 }}>
                        🎉 Keine Dramaland-Muster diese Woche erkannt! Dein Erfolgsreich war aktiv.
                      </p>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                        {topDramaland.map(([pattern, count]) => (
                          <div key={pattern}>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                              <span style={{ fontSize: 12, color: textPrimary }}>
                                {DRAMALAND_PATTERNS_LABELS[pattern] || pattern}
                              </span>
                              <span style={{ fontSize: 12, color: "#FF3B30", fontWeight: 600 }}>
                                {count}×
                              </span>
                            </div>
                            <div style={{ height: 4, borderRadius: 2, background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)" }}>
                              <div style={{
                                height: "100%", borderRadius: 2,
                                background: "#FF3B30",
                                width: `${Math.min(100, count * 20)}%`,
                                transition: "width 0.6s ease",
                              }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Micro-Wins */}
                  <div style={{ padding: "20px 28px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                      <Star size={15} style={{ color: isDark ? "#FFD60A" : "#FF9500" }} />
                      <h2 style={{ fontSize: 15, fontWeight: 700, color: textPrimary, margin: 0 }}>
                        Micro-Wins
                      </h2>
                    </div>
                    {microWins.length === 0 ? (
                      <p style={{ fontSize: 13, color: textSecondary, lineHeight: 1.5 }}>
                        Schreibe mehr ins Tagebuch, um sprachliche Verschiebungen zu entdecken.
                      </p>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        {microWins.map((win) => (
                          <div key={win.label} style={{
                            padding: "8px 10px", borderRadius: 10,
                            background: "rgba(255,214,10,0.08)",
                            border: "1px solid rgba(255,214,10,0.2)",
                            display: "flex", alignItems: "center", gap: 8,
                          }}>
                            <Zap size={12} style={{ color: isDark ? "#FFD60A" : "#FF9500", flexShrink: 0 }} />
                            <span style={{ fontSize: 12, color: textPrimary, lineHeight: 1.4 }}>
                              {win.label}
                              <span style={{ color: isDark ? "#FFD60A" : "#FF9500", marginLeft: 6, fontWeight: 600 }}>
                                {win.count}×
                              </span>
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Micro-Steps */}
                {microSteps.length > 0 && (
                  <div style={{ padding: "20px 28px", borderBottom: `1px solid ${divider}` }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                      <Target size={15} style={{ color: accentColor }} />
                      <h2 style={{ fontSize: 15, fontWeight: 700, color: textPrimary, margin: 0 }}>
                        Deine Micro-Steps dieser Woche
                      </h2>
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {microSteps.map((ms, i) => (
                        <div key={i} style={{
                          padding: "6px 12px", borderRadius: 980,
                          background: `${accentColor}15`,
                          border: `1px solid ${accentColor}30`,
                          fontSize: 12, color: textPrimary,
                        }}>
                          {ms.step}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Weekly question */}
                <div style={{ padding: "24px 28px" }}>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: 10,
                      background: `${accentColor}20`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      flexShrink: 0,
                    }}>
                      <MessageSquare size={16} style={{ color: accentColor }} />
                    </div>
                    <div>
                      <p style={{ fontSize: 12, color: accentColor, fontWeight: 600, marginBottom: 6 }}>
                        KI-Frage für die neue Woche
                      </p>
                      <p style={{ fontSize: 15, color: textPrimary, lineHeight: 1.6, margin: 0, fontStyle: "italic" }}>
                        „{weeklyQuestion}"
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quote */}
              <div style={{
                borderRadius: 20,
                background: `linear-gradient(135deg, ${accentColor}18 0%, ${accentColor}06 100%)`,
                border: `1px solid ${accentColor}25`,
                padding: "24px 28px",
                textAlign: "center",
              }}>
                <Sparkles size={20} style={{ color: accentColor, marginBottom: 12 }} />
                <p style={{
                  fontSize: 17, fontStyle: "italic", color: textPrimary,
                  lineHeight: 1.6, marginBottom: 12,
                  fontWeight: 400,
                }}>
                  „Wachstum ist kein Ziel, das du erreichst. Es ist eine Haltung, die du wählst – jeden Tag, in jedem Moment."
                </p>
                <p style={{ fontSize: 13, color: accentColor, fontWeight: 600, margin: 0 }}>
                  — Big Shift Coach
                </p>
              </div>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
}
