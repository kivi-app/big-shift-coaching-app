/**
 * ProfilPage – Mein Coaching-Profil
 * Zeigt alle gesammelten Daten aus dem Kennenlernen-Interview.
 * Lebensrad, Persönlichkeitsprofil, Ziele, Einstellungen.
 */

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import {
  ChevronLeft,
  PieChart,
  User,
  Target,
  Compass,
  Heart,
  Brain,
  Settings,
  MessageSquare,
  RotateCcw,
  ChevronRight,
} from "lucide-react";
import AppleSidebar from "@/components/AppleSidebar";

// ── Types ─────────────────────────────────────────────────────────────────────

interface WheelScores {
  partnership?: number;
  familyFriends?: number;
  health?: number;
  career?: number;
  finances?: number;
  leisureFun?: number;
  spirituality?: number;
  wellbeing?: number;
  environment?: number;
}

interface InterviewProfile {
  [key: string]: string | number | WheelScores | number[] | undefined;
  name?: string;
  motivation?: string;
  coachingExperience?: string;
  successSign?: string;
  coachingStyle?: string;
  wheelOfLife?: WheelScores;
  // Phase 2
  hasPartner?: string;
  partnerName?: string;
  partnershipDesc?: string;
  hasChildren?: string;
  childrenDetails?: string;
  importantPeople?: string;
  challengingRelationships?: string;
  healthStatus?: string;
  healthTopics?: string;
  healthRoutines?: string;
  sleep?: string;
  profession?: string;
  workSituation?: string;
  projects?: string;
  careerAssessment?: string;
  financesStatus?: string;
  financialTopic?: string;
  leisure?: string;
  hobbies?: string;
  funBalance?: string;
  spiritualityRole?: string;
  spiritualPractice?: string;
  innerConnection?: string;
  moodWord?: string;
  emotionalTheme?: string;
  emotionalRegulation?: string;
  livingSituation?: string;
  environmentWish?: string;
  // Phase 3
  emotionalAccess?: string;
  triggers?: string;
  innerCritic?: string;
  corePattern?: string;
  dramalandType?: string;
  stressPattern?: string;
  selfImage?: string;
  externalImage?: string;
  developmentWish?: string;
  // Phase 4
  mainGoal?: string;
  additionalGoals?: string;
  futureVision?: string;
  obstacles?: string;
  dream?: string;
  // Phase 5
  frequency?: string;
  timeOfDay?: string;
  coachingMode?: string;
  proactivity?: string;
  sensitiveTopics?: string;
  otherNotes?: string;
  // Meta
  currentQIndex?: number;
  lastUpdated?: string;
}

// ── Constants ─────────────────────────────────────────────────────────────────

const STORAGE_KEY = "bs-interview-profile";

const WHEEL_CATEGORIES = [
  { key: "partnership",   label: "Partnerschaft",     color: "#FF2D55", emoji: "💑" },
  { key: "familyFriends", label: "Familie & Freunde", color: "#FF9500", emoji: "👨‍👩‍👧" },
  { key: "health",        label: "Gesundheit",        color: "#34C759", emoji: "💚" },
  { key: "career",        label: "Karriere",          color: "#007AFF", emoji: "🚀" },
  { key: "finances",      label: "Finanzen",          color: "#5856D6", emoji: "💰" },
  { key: "leisureFun",    label: "Freizeit & Genuss", color: "#FF6B35", emoji: "🎉" },
  { key: "spirituality",  label: "Spiritualität",     color: "#AF52DE", emoji: "✨" },
  { key: "wellbeing",     label: "Wohlbefinden",      color: "#5AC8FA", emoji: "🧘" },
  { key: "environment",   label: "Umgebung",          color: "#64D2FF", emoji: "🏡" },
];

const COACHING_STYLE_LABELS: Record<string, string> = {
  gentle: "Sanft & ermutigend",
  direct: "Direkt & klar",
  challenging: "Auch mal unbequem",
};

const WORK_LABELS: Record<string, string> = {
  employed: "Angestellt",
  selfEmployed: "Selbständig",
  mixed: "Gemischt",
};

const DRAMALAND_LABELS: Record<string, string> = {
  driver: "Antreiber-Typ",
  freeze: "Blockier-Typ",
  mixed: "Situationsabhängig",
};

const FREQUENCY_LABELS: Record<string, string> = {
  daily: "Täglich",
  weekly: "Paar Mal pro Woche",
  onDemand: "Nur auf Anfrage",
};

const TIME_LABELS: Record<string, string> = {
  morning: "Morgens",
  noon: "Mittags",
  evening: "Abends",
};

const MODE_LABELS: Record<string, string> = {
  reflection: "Zum Nachdenken bringen",
  action: "Konkrete Schritte",
  both: "Beides je nach Lage",
};

// ── Wheel SVG ─────────────────────────────────────────────────────────────────

function WheelChart({ scores, isDark, size = 240 }: { scores: WheelScores; isDark: boolean; size?: number }) {
  const cx = size / 2, cy = size / 2, maxR = (size / 2) - 38;
  const n = WHEEL_CATEGORIES.length;

  const getPoint = (i: number, r: number) => {
    const angle = (i * 2 * Math.PI / n) - Math.PI / 2;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  };

  const gridLevels = [2, 4, 6, 8, 10];
  const gridColor = isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.07)";
  const axisColor = isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)";
  const labelColor = isDark ? "rgba(255,255,255,0.6)" : "rgba(0,0,0,0.5)";

  const scorePoints = WHEEL_CATEGORIES.map((cat, i) => {
    const score = (scores[cat.key as keyof WheelScores] ?? 0) as number;
    return getPoint(i, (score / 10) * maxR);
  });

  const polygon = scorePoints.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ") + " Z";

  const avg = WHEEL_CATEGORIES.reduce((sum, cat) => {
    const val = (scores[cat.key as keyof WheelScores] ?? 0) as number;
    return sum + val;
  }, 0) / WHEEL_CATEGORIES.length;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {gridLevels.map(level => {
        const pts = WHEEL_CATEGORIES.map((_, i) => getPoint(i, (level / 10) * maxR));
        const path = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ") + " Z";
        return <path key={level} d={path} fill="none" stroke={gridColor} strokeWidth="1" />;
      })}
      {WHEEL_CATEGORIES.map((_, i) => {
        const end = getPoint(i, maxR);
        return <line key={i} x1={cx} y1={cy} x2={end.x} y2={end.y} stroke={axisColor} strokeWidth="1" />;
      })}
      <path d={polygon} fill="rgba(0,122,255,0.18)" stroke="#007AFF" strokeWidth="2" strokeLinejoin="round" />
      {scorePoints.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="4.5" fill={WHEEL_CATEGORIES[i].color} stroke={isDark ? "#000" : "#fff"} strokeWidth="1.5" />
      ))}
      {WHEEL_CATEGORIES.map((cat, i) => {
        const lp = getPoint(i, maxR + 20);
        const score = (scores[cat.key as keyof WheelScores] ?? 0) as number;
        return (
          <g key={i}>
            <text x={lp.x} y={lp.y - 5} textAnchor="middle" fontSize="8.5" fill={labelColor} fontFamily="-apple-system,sans-serif" fontWeight="500">
              {cat.label}
            </text>
            <text x={lp.x} y={lp.y + 7} textAnchor="middle" fontSize="9.5" fill={cat.color} fontFamily="-apple-system,sans-serif" fontWeight="700">
              {score > 0 ? score : "–"}
            </text>
          </g>
        );
      })}
      <text x={cx} y={cy - 7} textAnchor="middle" fontSize="16" fill={isDark ? "#fff" : "#1C1C1E"} fontFamily="-apple-system,sans-serif" fontWeight="700">
        {avg.toFixed(1)}
      </text>
      <text x={cx} y={cy + 9} textAnchor="middle" fontSize="8.5" fill={labelColor} fontFamily="-apple-system,sans-serif">
        Ø Gesamt
      </text>
    </svg>
  );
}

// ── Section Card ──────────────────────────────────────────────────────────────

function InfoRow({ label, value, color }: { label: string; value?: string; color?: string }) {
  if (!value) return null;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 3, paddingBottom: 10, borderBottom: "1px solid transparent" }}>
      <span style={{ fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", color: color || "rgba(128,128,128,0.7)" }}>
        {label}
      </span>
      <span style={{ fontSize: 14, lineHeight: 1.5 }}>{value}</span>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function ProfilPage() {
  const [, navigate] = useLocation();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { accent } = useThemeColor();
  const accentColor = isDark ? accent.dark : accent.light;

  const bg      = isDark ? "#000000" : "#F5F5F3";
  const cardBg  = isDark ? "#1C1C1E" : "#FFFFFF";
  const cardBg2 = isDark ? "#2C2C2E" : "#F2F2F7";
  const text    = isDark ? "#FFFFFF" : "#1C1C1E";
  const textSec = isDark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.45)";
  const border  = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)";

  const [profile, setProfile] = useState<InterviewProfile>({});
  const [activeTab, setActiveTab] = useState<"wheel" | "person" | "goals" | "settings">("wheel");

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try { setProfile(JSON.parse(raw)); } catch {}
    }
  }, []);

  const hasProfile = Object.keys(profile).length > 1;
  const wol = profile.wheelOfLife || {};
  const wolFilledCount = WHEEL_CATEGORIES.filter(c => (wol[c.key as keyof WheelScores] ?? 0) > 0).length;

  const cardStyle: React.CSSProperties = {
    background: cardBg, borderRadius: 16, padding: "20px",
    border: `1px solid ${border}`,
    boxShadow: isDark ? "none" : "0 1px 6px rgba(0,0,0,0.06)",
    marginBottom: 12,
  };

  const tabs = [
    { id: "wheel",    label: "Lebensrad", icon: <PieChart size={14} /> },
    { id: "person",   label: "Profil",    icon: <User size={14} /> },
    { id: "goals",    label: "Ziele",     icon: <Target size={14} /> },
    { id: "settings", label: "Setup",     icon: <Settings size={14} /> },
  ] as const;

  const lastUpdated = profile.lastUpdated
    ? new Date(profile.lastUpdated as string).toLocaleDateString("de-DE", { day: "2-digit", month: "short", year: "numeric" })
    : null;

  return (
    <div style={{ display: "flex", height: "100vh", background: bg, color: text }}>
      <AppleSidebar />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, overflow: "hidden" }}>

        {/* Header */}
        <div style={{
          padding: "14px 20px",
          borderBottom: `1px solid ${border}`,
          background: isDark ? "rgba(0,0,0,0.85)" : "rgba(245,245,243,0.85)",
          backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
          display: "flex", alignItems: "center", gap: 12,
          position: "sticky", top: 0, zIndex: 10,
        }}>
          <button
            onClick={() => navigate("/")}
            style={{ background: "none", border: "none", cursor: "pointer", color: accentColor, display: "flex", alignItems: "center", gap: 4, fontSize: 14, padding: 0 }}
          >
            <ChevronLeft size={18} />
            Zurück
          </button>

          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: text }}>
              {profile.name ? `${profile.name}s Profil` : "Mein Profil"}
            </div>
            {lastUpdated && <div style={{ fontSize: 11, color: textSec, marginTop: 1 }}>Aktualisiert {lastUpdated}</div>}
          </div>

          <button
            onClick={() => navigate("/interview")}
            style={{
              background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
              border: "none", borderRadius: 8, padding: "6px 12px",
              cursor: "pointer", color: accentColor, fontSize: 12, fontWeight: 600,
            }}
          >
            Interview
          </button>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: "auto", padding: "20px 16px" }}>

          {!hasProfile ? (
            // Empty state
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, paddingTop: 80, textAlign: "center" }}
            >
              <div style={{ fontSize: 56 }}>🌱</div>
              <div style={{ fontWeight: 700, fontSize: 20, color: text }}>Noch kein Profil</div>
              <div style={{ fontSize: 14, color: textSec, maxWidth: 300, lineHeight: 1.6 }}>
                Starte das Kennenlernen-Interview, damit ich dich besser kennenlernen kann.
              </div>
              <button
                onClick={() => navigate("/interview")}
                style={{
                  background: accentColor, color: "#fff", border: "none", borderRadius: 14,
                  padding: "12px 28px", fontSize: 15, fontWeight: 700, cursor: "pointer", marginTop: 8,
                }}
              >
                Interview starten →
              </button>
            </motion.div>
          ) : (
            <>
              {/* Summary banner */}
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                style={{ ...cardStyle, background: `linear-gradient(135deg, ${accentColor}22 0%, transparent 100%)`, display: "flex", alignItems: "center", gap: 16 }}
              >
                <div style={{ width: 52, height: 52, borderRadius: "50%", background: `linear-gradient(135deg, ${accentColor} 0%, #5856D6 100%)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>
                  {profile.name ? String(profile.name).charAt(0).toUpperCase() : "👤"}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 17 }}>{profile.name || "Du"}</div>
                  {profile.profession && <div style={{ fontSize: 13, color: textSec, marginTop: 2 }}>{WORK_LABELS[String(profile.workSituation)] || ""} {profile.profession}</div>}
                  {profile.moodWord && <div style={{ fontSize: 12, color: textSec, marginTop: 2 }}>Aktuelles Lebensgefühl: <strong style={{ color: text }}>„{profile.moodWord}"</strong></div>}
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 20, fontWeight: 700, color: accentColor }}>{wolFilledCount}</div>
                  <div style={{ fontSize: 10, color: textSec }}>von 9 Bereichen</div>
                </div>
              </motion.div>

              {/* Tabs */}
              <div style={{ display: "flex", gap: 6, marginBottom: 16, overflowX: "auto", paddingBottom: 2 }}>
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    style={{
                      display: "flex", alignItems: "center", gap: 6,
                      padding: "8px 16px", borderRadius: 10, border: "none",
                      background: activeTab === tab.id ? accentColor : cardBg2,
                      color: activeTab === tab.id ? "#fff" : textSec,
                      fontSize: 13, fontWeight: 600, cursor: "pointer",
                      whiteSpace: "nowrap", flexShrink: 0,
                      transition: "all 0.15s",
                    }}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* ── Tab: Wheel ───────────────────────────────────────────────── */}
              {activeTab === "wheel" && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  {wolFilledCount > 0 ? (
                    <>
                      <div style={{ ...cardStyle, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
                        <div style={{ fontWeight: 700, fontSize: 15, color: text, display: "flex", alignItems: "center", gap: 8, alignSelf: "flex-start" }}>
                          <PieChart size={16} color={accentColor} />
                          Dein Lebensrad
                        </div>
                        <WheelChart scores={wol} isDark={isDark} size={280} />
                      </div>

                      {/* Scores list */}
                      <div style={cardStyle}>
                        <div style={{ fontWeight: 600, fontSize: 13, color: textSec, marginBottom: 12 }}>Bereichs-Übersicht</div>
                        {WHEEL_CATEGORIES.map(cat => {
                          const score = (wol[cat.key as keyof WheelScores] ?? 0) as number;
                          return (
                            <div key={cat.key} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
                              <span style={{ fontSize: 16, width: 24, textAlign: "center" }}>{cat.emoji}</span>
                              <span style={{ flex: 1, fontSize: 13, color: text }}>{cat.label}</span>
                              <div style={{ width: 100, height: 6, borderRadius: 3, background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)", overflow: "hidden" }}>
                                <div style={{ height: "100%", width: `${(score / 10) * 100}%`, background: cat.color, borderRadius: 3, transition: "width 0.6s ease" }} />
                              </div>
                              <span style={{ fontSize: 13, fontWeight: 700, color: cat.color, width: 20, textAlign: "right" }}>
                                {score > 0 ? score : "–"}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  ) : (
                    <div style={{ ...cardStyle, textAlign: "center", padding: 40 }}>
                      <div style={{ fontSize: 40, marginBottom: 12 }}>🎯</div>
                      <div style={{ color: textSec, fontSize: 14 }}>Das Lebensrad wird nach Phase 2 des Interviews erstellt.</div>
                      <button
                        onClick={() => navigate("/interview")}
                        style={{ marginTop: 16, background: accentColor, color: "#fff", border: "none", borderRadius: 10, padding: "10px 20px", fontSize: 14, fontWeight: 600, cursor: "pointer" }}
                      >
                        Interview fortsetzen →
                      </button>
                    </div>
                  )}
                </motion.div>
              )}

              {/* ── Tab: Profil ──────────────────────────────────────────────── */}
              {activeTab === "person" && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  {/* Persönlichkeit */}
                  {(profile.selfImage || profile.externalImage || profile.dramalandType || profile.stressPattern || profile.innerCritic) && (
                    <div style={cardStyle}>
                      <div style={{ fontWeight: 700, fontSize: 14, display: "flex", alignItems: "center", gap: 6, marginBottom: 14, color: text }}>
                        <Brain size={15} color="#AF52DE" />
                        Persönlichkeit & Muster
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        <InfoRow label="Selbstbild (3 Worte)" value={String(profile.selfImage || "")} color="#AF52DE" />
                        <InfoRow label="Fremdbild (3 Worte)" value={String(profile.externalImage || "")} color="#AF52DE" />
                        <InfoRow label="Dramaland-Typ" value={DRAMALAND_LABELS[String(profile.dramalandType || "")] || String(profile.dramalandType || "")} color="#AF52DE" />
                        <InfoRow label="Stressreaktion" value={String(profile.stressPattern || "")} color="#AF52DE" />
                        <InfoRow label="Innerer Kritiker" value={String(profile.innerCritic || "")} color="#AF52DE" />
                        <InfoRow label="Wiederkehrendes Muster" value={String(profile.corePattern || "")} color="#AF52DE" />
                        <InfoRow label="Entwicklungswunsch" value={String(profile.developmentWish || "")} color="#AF52DE" />
                        <InfoRow label="Emotionaler Zugang" value={String(profile.emotionalAccess || "")} color="#AF52DE" />
                        <InfoRow label="Trigger" value={String(profile.triggers || "")} color="#AF52DE" />
                      </div>
                    </div>
                  )}

                  {/* Beziehungen */}
                  {(profile.hasPartner || profile.hasChildren || profile.importantPeople) && (
                    <div style={cardStyle}>
                      <div style={{ fontWeight: 700, fontSize: 14, display: "flex", alignItems: "center", gap: 6, marginBottom: 14, color: text }}>
                        <Heart size={15} color="#FF2D55" />
                        Beziehungen & Familie
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        {profile.hasPartner && <InfoRow label="Beziehungsstatus" value={profile.hasPartner === "ja" ? `In einer Beziehung${profile.partnerName ? ` mit ${profile.partnerName}` : ""}` : "Single"} color="#FF2D55" />}
                        {profile.partnershipDesc && <InfoRow label="Beziehungsqualität" value={String(profile.partnershipDesc)} color="#FF2D55" />}
                        {profile.hasChildren === "ja" && <InfoRow label="Kinder" value={String(profile.childrenDetails || "ja")} color="#FF9500" />}
                        <InfoRow label="Wichtige Menschen" value={String(profile.importantPeople || "")} color="#FF9500" />
                        <InfoRow label="Herausfordernde Beziehungen" value={String(profile.challengingRelationships || "")} color="#FF9500" />
                      </div>
                    </div>
                  )}

                  {/* Gesundheit & Wohlbefinden */}
                  {(profile.healthStatus || profile.sleep || profile.moodWord || profile.emotionalTheme) && (
                    <div style={cardStyle}>
                      <div style={{ fontWeight: 700, fontSize: 14, display: "flex", alignItems: "center", gap: 6, marginBottom: 14, color: text }}>
                        <span style={{ fontSize: 15 }}>💚</span>
                        Gesundheit & Wohlbefinden
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        <InfoRow label="Körperlicher Zustand" value={String(profile.healthStatus || "")} color="#34C759" />
                        <InfoRow label="Gesundheitsthemen" value={String(profile.healthTopics || "")} color="#34C759" />
                        <InfoRow label="Routinen" value={String(profile.healthRoutines || "")} color="#34C759" />
                        <InfoRow label="Schlaf" value={String(profile.sleep || "")} color="#34C759" />
                        <InfoRow label="Aktuelles Lebensgefühl" value={String(profile.moodWord || "")} color="#5AC8FA" />
                        <InfoRow label="Emotionales Thema" value={String(profile.emotionalTheme || "")} color="#5AC8FA" />
                        <InfoRow label="Emotionale Regulation" value={String(profile.emotionalRegulation || "")} color="#5AC8FA" />
                      </div>
                    </div>
                  )}

                  {/* Spiritualität */}
                  {(profile.spiritualityRole || profile.innerConnection) && (
                    <div style={cardStyle}>
                      <div style={{ fontWeight: 700, fontSize: 14, display: "flex", alignItems: "center", gap: 6, marginBottom: 14, color: text }}>
                        <span style={{ fontSize: 15 }}>✨</span>
                        Inneres Leben
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        <InfoRow label="Spiritualität & Glaube" value={String(profile.spiritualityRole || "")} color="#AF52DE" />
                        <InfoRow label="Praxis im Alltag" value={String(profile.spiritualPractice || "")} color="#AF52DE" />
                        <InfoRow label="Innere Stimme / Intuition" value={String(profile.innerConnection || "")} color="#AF52DE" />
                      </div>
                    </div>
                  )}

                  {/* Freizeit */}
                  {(profile.leisure || profile.hobbies) && (
                    <div style={cardStyle}>
                      <div style={{ fontWeight: 700, fontSize: 14, display: "flex", alignItems: "center", gap: 6, marginBottom: 14, color: text }}>
                        <span style={{ fontSize: 15 }}>🎉</span>
                        Freizeit & Genuss
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        <InfoRow label="Abschalten durch..." value={String(profile.leisure || "")} color="#FF6B35" />
                        <InfoRow label="Hobbys & Leidenschaften" value={String(profile.hobbies || "")} color="#FF6B35" />
                        <InfoRow label="Spaß-Balance" value={String(profile.funBalance || "")} color="#FF6B35" />
                      </div>
                    </div>
                  )}

                  {/* Umgebung */}
                  {(profile.livingSituation || profile.environmentWish) && (
                    <div style={cardStyle}>
                      <div style={{ fontWeight: 700, fontSize: 14, display: "flex", alignItems: "center", gap: 6, marginBottom: 14, color: text }}>
                        <span style={{ fontSize: 15 }}>🏡</span>
                        Umgebung & Wohnen
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        <InfoRow label="Wohlfühlen" value={String(profile.livingSituation || "")} color="#64D2FF" />
                        <InfoRow label="Veränderungswunsch" value={String(profile.environmentWish || "")} color="#64D2FF" />
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* ── Tab: Ziele ───────────────────────────────────────────────── */}
              {activeTab === "goals" && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  {/* Motivation */}
                  {(profile.motivation || profile.successSign) && (
                    <div style={cardStyle}>
                      <div style={{ fontWeight: 700, fontSize: 14, display: "flex", alignItems: "center", gap: 6, marginBottom: 14, color: text }}>
                        <Compass size={15} color={accentColor} />
                        Warum hier?
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        <InfoRow label="Motivation" value={String(profile.motivation || "")} color={accentColor} />
                        <InfoRow label="Zeichen für Erfolg" value={String(profile.successSign || "")} color={accentColor} />
                      </div>
                    </div>
                  )}

                  {/* Karriere */}
                  {(profile.profession || profile.projects || profile.careerAssessment) && (
                    <div style={cardStyle}>
                      <div style={{ fontWeight: 700, fontSize: 14, display: "flex", alignItems: "center", gap: 6, marginBottom: 14, color: text }}>
                        <span style={{ fontSize: 15 }}>🚀</span>
                        Karriere & Arbeit
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        <InfoRow label="Beruf" value={`${profile.profession || ""}${profile.workSituation ? ` (${WORK_LABELS[String(profile.workSituation)] || String(profile.workSituation)})` : ""}`} color="#007AFF" />
                        <InfoRow label="Aktuelles Projekt" value={String(profile.projects || "")} color="#007AFF" />
                        <InfoRow label="Freude & Schmerz" value={String(profile.careerAssessment || "")} color="#007AFF" />
                      </div>
                    </div>
                  )}

                  {/* Finanzen */}
                  {(profile.financesStatus || profile.financialTopic) && (
                    <div style={cardStyle}>
                      <div style={{ fontWeight: 700, fontSize: 14, display: "flex", alignItems: "center", gap: 6, marginBottom: 14, color: text }}>
                        <span style={{ fontSize: 15 }}>💰</span>
                        Finanzen
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        <InfoRow label="Situation" value={String(profile.financesStatus || "")} color="#5856D6" />
                        <InfoRow label="Aktuelles Thema" value={String(profile.financialTopic || "")} color="#5856D6" />
                      </div>
                    </div>
                  )}

                  {/* Ziele */}
                  {(profile.mainGoal || profile.futureVision || profile.dream) && (
                    <div style={cardStyle}>
                      <div style={{ fontWeight: 700, fontSize: 14, display: "flex", alignItems: "center", gap: 6, marginBottom: 14, color: text }}>
                        <Target size={15} color="#34C759" />
                        Ziele & Träume
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        <InfoRow label="Hauptziel" value={String(profile.mainGoal || "")} color="#34C759" />
                        <InfoRow label="Weitere Themen" value={String(profile.additionalGoals || "")} color="#34C759" />
                        <InfoRow label="Vision in 1 Jahr" value={String(profile.futureVision || "")} color="#34C759" />
                        <InfoRow label="Was mich aufhält" value={String(profile.obstacles || "")} color="#FF9500" />
                        <InfoRow label="Langgehegter Traum" value={String(profile.dream || "")} color="#FF9500" />
                      </div>
                    </div>
                  )}

                  {!profile.mainGoal && !profile.futureVision && !profile.motivation && (
                    <div style={{ ...cardStyle, textAlign: "center", padding: 40 }}>
                      <div style={{ fontSize: 40, marginBottom: 12 }}>🎯</div>
                      <div style={{ color: textSec, fontSize: 14 }}>Noch keine Ziele erfasst.</div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* ── Tab: Settings ────────────────────────────────────────────── */}
              {activeTab === "settings" && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  {/* Coaching-Präferenzen */}
                  <div style={cardStyle}>
                    <div style={{ fontWeight: 700, fontSize: 14, display: "flex", alignItems: "center", gap: 6, marginBottom: 14, color: text }}>
                      <MessageSquare size={15} color={accentColor} />
                      Coaching-Stil
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      {[
                        ["Bevorzugter Stil", profile.coachingStyle ? COACHING_STYLE_LABELS[String(profile.coachingStyle)] || String(profile.coachingStyle) : undefined],
                        ["Kontakt-Frequenz", profile.frequency ? FREQUENCY_LABELS[String(profile.frequency)] || String(profile.frequency) : undefined],
                        ["Beste Tageszeit", profile.timeOfDay ? TIME_LABELS[String(profile.timeOfDay)] || String(profile.timeOfDay) : undefined],
                        ["Coaching-Modus", profile.coachingMode ? MODE_LABELS[String(profile.coachingMode)] || String(profile.coachingMode) : undefined],
                        ["Proaktivität", profile.proactivity === "remind" ? "Erinnert mich gerne" : profile.proactivity === "noPressure" ? "Lieber kein Druck" : undefined],
                        ["Sensible Themen", profile.sensitiveTopics ? String(profile.sensitiveTopics) : undefined],
                        ["Coaching-Erfahrung", profile.coachingExperience ? String(profile.coachingExperience) : undefined],
                      ].map(([label, value]) => (
                        <InfoRow key={String(label)} label={String(label)} value={value !== undefined ? String(value) : undefined} color={accentColor} />
                      ))}
                    </div>
                  </div>

                  {profile.otherNotes && (
                    <div style={cardStyle}>
                      <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 10, color: text }}>Sonstiges</div>
                      <div style={{ fontSize: 14, color: text, lineHeight: 1.6 }}>{String(profile.otherNotes)}</div>
                    </div>
                  )}

                  {/* Actions */}
                  <div style={cardStyle}>
                    <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12, color: text }}>Aktionen</div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      <button
                        onClick={() => navigate("/interview")}
                        style={{
                          display: "flex", alignItems: "center", justifyContent: "space-between",
                          background: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)",
                          border: `1px solid ${border}`, borderRadius: 10,
                          padding: "12px 14px", cursor: "pointer", color: text, width: "100%",
                        }}
                      >
                        <span style={{ fontSize: 14 }}>Interview fortsetzen oder neu starten</span>
                        <ChevronRight size={14} color={textSec} />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm("Profil wirklich löschen?")) {
                            localStorage.removeItem(STORAGE_KEY);
                            setProfile({});
                          }
                        }}
                        style={{
                          display: "flex", alignItems: "center", justifyContent: "space-between",
                          background: "rgba(255,59,48,0.07)",
                          border: "1px solid rgba(255,59,48,0.2)", borderRadius: 10,
                          padding: "12px 14px", cursor: "pointer", color: "#FF3B30", width: "100%",
                        }}
                      >
                        <span style={{ fontSize: 14, display: "flex", alignItems: "center", gap: 6 }}>
                          <RotateCcw size={14} />
                          Profil zurücksetzen
                        </span>
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
