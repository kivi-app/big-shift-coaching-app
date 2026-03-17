/* ============================================================
   DESIGN: "Frosted Light / Midnight Pro" – Hybrid Journal
   Kombiniert Apple Notes-Stil (Coaching-Prompts, Editor) mit
   KI-Analyse (Sentiment, Dramaland-Detektor, Sokratischer Dialog)
   ============================================================ */

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef, useCallback } from "react";
import {
  Search, Plus, ChevronLeft, Sparkles, Heart, Brain,
  TrendingUp, Eye, Star, Zap, BookOpen, Calendar,
  Trash2, Pin, Bookmark, BookmarkCheck, Check,
  BarChart2, Flame, Award, MessageSquare, X,
  ChevronDown, RefreshCw, ArrowRight, AlertCircle,
  Target, Compass, Trophy, Lightbulb, Users, BarChart3,
} from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import AppleSidebar from "@/components/AppleSidebar";
import { useBreakpoint } from "@/hooks/useBreakpoint";
import DramalandPanel from "@/components/DramalandPanel";
import { addFavorite, removeFavorite, loadFavorites } from "@/lib/favorites";
import { toast } from "sonner";

// ── Types ─────────────────────────────────────────────────────

type Emotion =
  | "Freude" | "Dankbarkeit" | "Neugier" | "Inspiration" | "Stolz"
  | "Liebe" | "Hoffnung" | "Zufriedenheit" | "Aufregung" | "Gelassenheit"
  | "Traurigkeit" | "Angst" | "Frustration" | "Erschöpfung" | "Einsamkeit"
  | "Wut" | "Scham" | "Enttäuschung" | "Überwältigung" | "Unsicherheit"
  | "Nostalgie" | "Sehnsucht" | "Neid" | "Schuldgefühl" | "Verwirrung"
  | "Staunen" | "Mitgefühl";

interface EmotionData {
  name: Emotion;
  group: "positiv" | "negativ" | "neutral";
  color: string;
  darkColor: string;
  emoji: string;
}

interface JournalEntry {
  id: string;
  date: string; // ISO
  title: string;
  content: string;
  promptId?: string;
  pinned: boolean;
  wordCount: number;
  emotions: Emotion[];
  sentiment: number; // -1 to 1
  energyLevel: number; // 1-5
  socraticdialog?: SocraticMessage[];
  beliefs?: string[];
  tags?: string[];
}

interface SocraticMessage {
  role: "ai" | "user";
  content: string;
}

interface DramalandPattern {
  id: string;
  thought: string;
  markers: RegExp;
  color: string;
  darkColor: string;
  emoji: string;
  pronoia: string;
  pronoiaQuestion: string;
}

// ── Constants ─────────────────────────────────────────────────

const EMOTIONS: EmotionData[] = [
  { name: "Freude", group: "positiv", color: "#FF9500", darkColor: "#FF9F0A", emoji: "😊" },
  { name: "Dankbarkeit", group: "positiv", color: "#34C759", darkColor: "#30D158", emoji: "🙏" },
  { name: "Neugier", group: "positiv", color: "#007AFF", darkColor: "#0A84FF", emoji: "🔍" },
  { name: "Inspiration", group: "positiv", color: "#AF52DE", darkColor: "#BF5AF2", emoji: "✨" },
  { name: "Stolz", group: "positiv", color: "#FF9500", darkColor: "#FF9F0A", emoji: "🏆" },
  { name: "Liebe", group: "positiv", color: "#FF2D55", darkColor: "#FF375F", emoji: "❤️" },
  { name: "Hoffnung", group: "positiv", color: "#5AC8FA", darkColor: "#64D2FF", emoji: "🌱" },
  { name: "Zufriedenheit", group: "positiv", color: "#34C759", darkColor: "#30D158", emoji: "😌" },
  { name: "Aufregung", group: "positiv", color: "#FF9500", darkColor: "#FF9F0A", emoji: "⚡" },
  { name: "Gelassenheit", group: "positiv", color: "#5AC8FA", darkColor: "#64D2FF", emoji: "🌊" },
  { name: "Traurigkeit", group: "negativ", color: "#5856D6", darkColor: "#5E5CE6", emoji: "😢" },
  { name: "Angst", group: "negativ", color: "#FF3B30", darkColor: "#FF453A", emoji: "😰" },
  { name: "Frustration", group: "negativ", color: "#FF9500", darkColor: "#FF9F0A", emoji: "😤" },
  { name: "Erschöpfung", group: "negativ", color: "#8E8E93", darkColor: "#636366", emoji: "😴" },
  { name: "Einsamkeit", group: "negativ", color: "#5856D6", darkColor: "#5E5CE6", emoji: "🌙" },
  { name: "Wut", group: "negativ", color: "#FF3B30", darkColor: "#FF453A", emoji: "😡" },
  { name: "Scham", group: "negativ", color: "#AF52DE", darkColor: "#BF5AF2", emoji: "😳" },
  { name: "Enttäuschung", group: "negativ", color: "#FF9500", darkColor: "#FF9F0A", emoji: "😞" },
  { name: "Überwältigung", group: "negativ", color: "#FF3B30", darkColor: "#FF453A", emoji: "🌊" },
  { name: "Unsicherheit", group: "neutral", color: "#FF9500", darkColor: "#FF9F0A", emoji: "🤔" },
  { name: "Nostalgie", group: "neutral", color: "#5AC8FA", darkColor: "#64D2FF", emoji: "🌅" },
  { name: "Sehnsucht", group: "neutral", color: "#AF52DE", darkColor: "#BF5AF2", emoji: "💫" },
  { name: "Neid", group: "neutral", color: "#FF9500", darkColor: "#FF9F0A", emoji: "👀" },
  { name: "Schuldgefühl", group: "neutral", color: "#8E8E93", darkColor: "#636366", emoji: "😔" },
  { name: "Verwirrung", group: "neutral", color: "#5856D6", darkColor: "#5E5CE6", emoji: "🌀" },
  { name: "Staunen", group: "positiv", color: "#5AC8FA", darkColor: "#64D2FF", emoji: "🌟" },
  { name: "Mitgefühl", group: "positiv", color: "#FF2D55", darkColor: "#FF375F", emoji: "🤝" },
];

const COACHING_PROMPTS = [
  {
    id: "p1", category: "Klarheit", icon: <Eye size={15} />,
    colorLight: "#007AFF", colorDark: "#0A84FF",
    gradient: "linear-gradient(135deg, #007AFF, #5856D6)",
    text: "Was ist die eine Sache, die du heute tun könntest, die alles andere leichter oder überflüssig machen würde?",
    followUp: "Warum ist genau das so wichtig für dich?",
  },
  {
    id: "p2", category: "Dankbarkeit", icon: <Heart size={15} />,
    colorLight: "#FF2D55", colorDark: "#FF375F",
    gradient: "linear-gradient(135deg, #FF2D55, #FF9500)",
    text: "Nenne drei Dinge, für die du heute dankbar bist – und erkläre, warum jedes davon bedeutsam ist.",
    followUp: "Wie könntest du mehr davon in dein Leben bringen?",
  },
  {
    id: "p3", category: "Wachstum", icon: <TrendingUp size={15} />,
    colorLight: "#34C759", colorDark: "#30D158",
    gradient: "linear-gradient(135deg, #34C759, #00C7BE)",
    text: "Welche Überzeugung hält dich gerade zurück? Woher kommt sie – und ist sie wirklich wahr?",
    followUp: "Was wäre möglich, wenn du diese Überzeugung loslässt?",
  },
  {
    id: "p4", category: "Vision", icon: <Star size={15} />,
    colorLight: "#5856D6", colorDark: "#5E5CE6",
    gradient: "linear-gradient(135deg, #5856D6, #AF52DE)",
    text: "Beschreibe deinen idealen Tag in 5 Jahren. Was machst du, mit wem bist du, wie fühlst du dich?",
    followUp: "Welcher erste kleine Schritt bringt dich diesem Bild näher?",
  },
  {
    id: "p5", category: "Energie", icon: <Zap size={15} />,
    colorLight: "#AF52DE", colorDark: "#BF5AF2",
    gradient: "linear-gradient(135deg, #AF52DE, #FF2D55)",
    text: "Was raubt dir gerade Energie – und was gibt dir Energie? Wie kannst du die Balance verschieben?",
    followUp: "Welche eine Veränderung würde den größten Unterschied machen?",
  },
  {
    id: "p6", category: "Mut", icon: <Brain size={15} />,
    colorLight: "#FF9500", colorDark: "#FF9F0A",
    gradient: "linear-gradient(135deg, #FF9500, #FF2D55)",
    text: "Was würdest du tun, wenn du wüsstest, dass du nicht scheitern kannst?",
    followUp: "Was hält dich davon ab, diesen Schritt jetzt zu machen?",
  },
];

const DYNAMIC_PROMPTS = [
  "Was beschäftigt dich gerade am meisten?",
  "Welcher Gedanke lässt dich heute nicht los?",
  "Was wäre, wenn das, was dich stört, eine Botschaft hätte?",
  "Wofür bist du heute dankbar – auch wenn es klein erscheint?",
  "Welches Muster erkennst du in dieser Situation?",
  "Was würde dein zukünftiges Ich dir heute raten?",
  "Was hast du heute Neues über dich gelernt?",
];

const SOCRATIC_FOLLOWUPS: Record<string, string[]> = {
  default: [
    "Was steckt tiefer hinter diesem Gefühl?",
    "Welche Annahme liegt diesem Gedanken zugrunde?",
    "Was wäre, wenn das Gegenteil wahr wäre?",
    "Wie würde ein Außenstehender diese Situation sehen?",
    "Was brauchst du wirklich in diesem Moment?",
  ],
  angst: [
    "Was ist das Schlimmste, das wirklich passieren könnte?",
    "Wie wahrscheinlich ist dieses Szenario wirklich?",
    "Was hast du in der Vergangenheit getan, um Ähnliches zu meistern?",
  ],
  frustration: [
    "Was genau verletzt dich an dieser Situation?",
    "Welche Erwartung wurde nicht erfüllt?",
    "Was liegt in deiner Kontrolle – und was nicht?",
  ],
  freude: [
    "Was hat zu diesem Moment beigetragen?",
    "Wie kannst du mehr davon in dein Leben bringen?",
    "Was sagt dir diese Freude über deine Werte?",
  ],
};

const DRAMALAND_PATTERNS: DramalandPattern[] = [
  {
    id: "not_enough",
    thought: "Ich bin nicht gut genug",
    markers: /\b(nicht gut genug|versagt|versage|unfähig|zu dumm|zu schwach|minderwertig|schlechter als|nie schaffe|schaffe es nicht|kann nicht|bin nichts|wertlos|nutzlos|bin ein versager)\b/gi,
    color: "#FF6B6B", darkColor: "#FF6B6B", emoji: "🪞",
    pronoia: "Dein Verstand testet dich – nicht um dich zu verurteilen, sondern um dich zu stärken.",
    pronoiaQuestion: "Was wäre, wenn genau diese Herausforderung dich zu deiner nächsten Stärke führt?",
  },
  {
    id: "world_bad",
    thought: "Die Welt ist schlecht / gefährlich",
    markers: /\b(gefährlich|bedrohlich|niemand hilft|alle gegen mich|vertraue niemandem|welt ist schlecht|alles schlimm|katastrophe|zusammenbricht|hoffnungslos|sinnlos|alles verloren|niemanden|kein ausweg)\b/gi,
    color: "#FF9500", darkColor: "#FF9F0A", emoji: "🌍",
    pronoia: "Das Leben schickt dir Prüfungen, keine Strafen. Hinter jedem Sturm wartet Klarheit.",
    pronoiaQuestion: "Welche verborgene Unterstützung könnte in dieser Situation stecken?",
  },
  {
    id: "not_enough_for_all",
    thought: "Es ist nicht genug für alle da",
    markers: /\b(andere haben mehr|neid|beneiden|konkurrenz|kämpfe um|knappheit|mangel|nicht genug|zu wenig|verliere gegen|jemand anderes bekommt|mir bleibt nichts)\b/gi,
    color: "#AF52DE", darkColor: "#BF5AF2", emoji: "🌊",
    pronoia: "Fülle ist ein Bewusstseinszustand. Was du anderen gönnst, öffnet Raum für dich selbst.",
    pronoiaQuestion: "Wo erlebst du gerade Überfluss – auch wenn er sich klein anfühlt?",
  },
  {
    id: "life_struggle",
    thought: "Das Leben ist ein Kampf",
    markers: /\b(kämpfe|kämpfen|muss kämpfen|harter kampf|anstrengend|erschöpft vom kämpfen|widerstand|gegen mich|alles schwer|nichts läuft|immer schwieriger|muss mich durchsetzen|überwältigt|ausgelaugt)\b/gi,
    color: "#FF3B30", darkColor: "#FF453A", emoji: "⚔️",
    pronoia: "Was wenn das Leben nicht gegen dich kämpft, sondern mit dir trainiert?",
    pronoiaQuestion: "Welche Kraft hast du durch diesen Widerstand bereits entwickelt?",
  },
  {
    id: "meaningless",
    thought: "Alles ist sinnlos",
    markers: /\b(sinnlos|wozu|egal|macht keinen unterschied|interessiert niemanden|warum überhaupt|aufgeben|hoffnungslos|keine zukunft|nichts ändert sich|immer gleich|nie besser|nutzlos alles)\b/gi,
    color: "#5E5CE6", darkColor: "#7D7AFF", emoji: "🌑",
    pronoia: "Sinn entsteht nicht – er wird erkannt. Er war schon immer da, wartet auf deine Aufmerksamkeit.",
    pronoiaQuestion: "Was hat in deinem Leben einmal tief bedeutet – und warum?",
  },
];

const BELIEF_PATTERNS = [
  "Ich bin nicht gut genug",
  "Ich muss alles perfekt machen",
  "Ich darf keine Schwäche zeigen",
  "Ich bin nicht liebenswert",
  "Ich habe keine Kontrolle",
  "Ich muss es alleine schaffen",
  "Es wird nie besser",
  "Ich bin zu viel",
];

// ── Weekly Challenge ──────────────────────────────────────────

const WEEKLY_CHALLENGES = [
  { id: "wc1", title: "Dankbarkeits-Woche", description: "Schreibe jeden Tag einen Satz über etwas, das dich mutig gemacht hat.", emoji: "🦁", color: "#FF9500", darkColor: "#FF9F0A" },
  { id: "wc2", title: "Werte-Spiegel", description: "Beschreibe täglich eine Situation, in der du deinen Werten treu geblieben bist – oder nicht.", emoji: "🪞", color: "#5856D6", darkColor: "#5E5CE6" },
  { id: "wc3", title: "Wachstums-Radar", description: "Notiere jeden Tag eine Fähigkeit, die du gerade entwickelst – auch wenn sie sich klein anfühlt.", emoji: "🌱", color: "#34C759", darkColor: "#30D158" },
  { id: "wc4", title: "Energie-Protokoll", description: "Beobachte dein Energieniveau und was es beeinflusst. Schreibe täglich 3 Sätze darüber.", emoji: "⚡", color: "#AF52DE", darkColor: "#BF5AF2" },
  { id: "wc5", title: "Reframing-Übung", description: "Nimm täglich eine Herausforderung und schreibe, wie sie dir langfristig nützen könnte.", emoji: "🔄", color: "#007AFF", darkColor: "#0A84FF" },
];

// ── Badges ────────────────────────────────────────────────────

const BADGES = [
  { id: "first", title: "Erster Schritt", description: "Ersten Eintrag geschrieben", emoji: "🌱", condition: (entries: JournalEntry[]) => entries.length >= 1 },
  { id: "week", title: "Wochenschreiber", description: "7 Einträge geschrieben", emoji: "📅", condition: (entries: JournalEntry[]) => entries.length >= 7 },
  { id: "deep", title: "Tiefenreflexion", description: "Eintrag mit über 200 Wörtern", emoji: "🔍", condition: (entries: JournalEntry[]) => entries.some(e => e.wordCount >= 200) },
  { id: "brave", title: "Mutiger Gedanke", description: "Glaubenssatz erkannt und benannt", emoji: "💪", condition: (entries: JournalEntry[]) => entries.some(e => e.beliefs && e.beliefs.length > 0) },
  { id: "socratic", title: "Sokratiker", description: "Sokratischen Dialog geführt", emoji: "🦉", condition: (entries: JournalEntry[]) => entries.some(e => e.socraticdialog && e.socraticdialog.length > 0) },
  { id: "streak7", title: "7-Tage-Streak", description: "7 Tage in Folge geschrieben", emoji: "🔥", condition: (_: JournalEntry[], streak: number) => streak >= 7 },
  { id: "emotions", title: "Emotionsforscher", description: "5 verschiedene Gefühle erfasst", emoji: "🎭", condition: (entries: JournalEntry[]) => { const all = new Set(entries.flatMap(e => e.emotions)); return all.size >= 5; } },
  { id: "growth", title: "Wachstumsmoment", description: "10 Einträge geschrieben", emoji: "🚀", condition: (entries: JournalEntry[]) => entries.length >= 10 },
];

// ── Storage ────────────────────────────────────────────────────

const STORAGE_KEY = "hybrid_journal_v1";
const STREAK_KEY = "hybrid_journal_streak_v1";

function loadEntries(): JournalEntry[] {
  try {
    // Merge from both old storage keys
    const hybrid = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    const ai = JSON.parse(localStorage.getItem("ai_journal_v1") || "[]");
    const classic = JSON.parse(localStorage.getItem("coaching_journal") || "[]");

    // Normalize classic entries
    const normalizedClassic = classic.map((e: {
      id: string; date: string | Date; title: string; content: string;
      promptId?: string; pinned?: boolean; wordCount?: number;
    }) => ({
      id: e.id,
      date: typeof e.date === "string" ? e.date : new Date(e.date).toISOString(),
      title: e.title,
      content: e.content,
      promptId: e.promptId,
      pinned: e.pinned || false,
      wordCount: e.wordCount || e.content.split(" ").length,
      emotions: [],
      sentiment: 0,
      energyLevel: 3,
    }));

    // Merge, dedup by id
    const all = [...hybrid, ...ai, ...normalizedClassic];
    const seen = new Set<string>();
    return all.filter(e => {
      if (seen.has(e.id)) return false;
      seen.add(e.id);
      return true;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  } catch {
    return [];
  }
}

function saveEntries(entries: JournalEntry[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function loadStreak() {
  try {
    return JSON.parse(localStorage.getItem(STREAK_KEY) || '{"current":0,"lastDate":"","record":0}');
  } catch {
    return { current: 0, lastDate: "", record: 0 };
  }
}

// ── Analysis helpers ───────────────────────────────────────────

function analyzeEmotions(text: string): { emotions: Emotion[]; sentiment: number } {
  const lower = text.toLowerCase();
  const detected: Emotion[] = [];
  let sentiment = 0;
  const patterns: Record<string, { emotions: Emotion[]; score: number }> = {
    "freude|glücklich|toll|super|wunderbar|fantastisch|begeistert": { emotions: ["Freude", "Aufregung"], score: 0.8 },
    "dankbar|dankbarkeit|schätze|wertschätze": { emotions: ["Dankbarkeit", "Zufriedenheit"], score: 0.7 },
    "neugier|interessant|fasziniert|entdecken": { emotions: ["Neugier", "Staunen"], score: 0.5 },
    "traurig|traurigkeit|weinen|verloren|schmerz": { emotions: ["Traurigkeit", "Einsamkeit"], score: -0.7 },
    "angst|ängstlich|sorge|befürchte|nervös": { emotions: ["Angst", "Unsicherheit"], score: -0.6 },
    "wut|wütend|ärger|frustriert|genervt": { emotions: ["Wut", "Frustration"], score: -0.5 },
    "müde|erschöpft|ausgelaugt|kraftlos": { emotions: ["Erschöpfung"], score: -0.4 },
    "inspiration|inspiriert|motiviert|energie": { emotions: ["Inspiration", "Aufregung"], score: 0.6 },
    "stolz|geschafft|erreicht|geleistet": { emotions: ["Stolz", "Freude"], score: 0.7 },
    "liebe|verbunden|zugehörigkeit|wärme": { emotions: ["Liebe", "Mitgefühl"], score: 0.8 },
    "hoffnung|zuversicht|glaube|vertrauen": { emotions: ["Hoffnung", "Gelassenheit"], score: 0.5 },
    "scham|peinlich|beschämt|versagt": { emotions: ["Scham", "Schuldgefühl"], score: -0.6 },
    "nostalgie|erinnere|früher|vermisse": { emotions: ["Nostalgie", "Sehnsucht"], score: -0.2 },
    "staunen|beeindruckt|überwältigend|wow": { emotions: ["Staunen", "Inspiration"], score: 0.4 },
  };
  for (const [pattern, data] of Object.entries(patterns)) {
    if (new RegExp(pattern).test(lower)) {
      detected.push(...data.emotions);
      sentiment += data.score;
    }
  }
  const unique = Array.from(new Set(detected)).slice(0, 5);
  if (unique.length === 0) { unique.push("Neugier"); sentiment = 0.1; }
  const matchCount = Object.keys(patterns).filter(p => new RegExp(p).test(lower)).length;
  return { emotions: unique, sentiment: Math.max(-1, Math.min(1, sentiment / Math.max(1, matchCount))) };
}

function detectBeliefs(text: string): string[] {
  const lower = text.toLowerCase();
  return BELIEF_PATTERNS.filter(belief => {
    const keywords = belief.toLowerCase().split(" ").filter(w => w.length > 3);
    return keywords.some(kw => lower.includes(kw));
  });
}

function detectDramaland(text: string): { pattern: DramalandPattern; matches: string[] }[] {
  const results: { pattern: DramalandPattern; matches: string[] }[] = [];
  for (const pattern of DRAMALAND_PATTERNS) {
    const matches = Array.from(text.matchAll(new RegExp(pattern.markers.source, "gi"))).map(m => m[0]);
    if (matches.length > 0) {
      results.push({ pattern, matches: Array.from(new Set(matches)).slice(0, 3) });
    }
  }
  return results;
}

function getSocraticFollowup(emotions: Emotion[]): string {
  const primaryEmotion = emotions[0]?.toLowerCase() || "default";
  const pool = SOCRATIC_FOLLOWUPS[primaryEmotion] || SOCRATIC_FOLLOWUPS.default;
  return pool[Math.floor(Math.random() * pool.length)];
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "Heute";
  if (days === 1) return "Gestern";
  if (days < 7) return `Vor ${days} Tagen`;
  return d.toLocaleDateString("de-DE", { day: "numeric", month: "short" });
}

// ── Sub-components ─────────────────────────────────────────────

function EmotionBadge({ emotion, isDark, onRemove }: { emotion: Emotion; isDark: boolean; onRemove?: () => void }) {
  const data = EMOTIONS.find(e => e.name === emotion) || EMOTIONS[0];
  const color = isDark ? data.darkColor : data.color;
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium"
      style={{ background: `${color}22`, color, border: `1px solid ${color}44` }}
    >
      {data.emoji} {emotion}
      {onRemove && (
        <button onClick={onRemove} className="ml-0.5 hover:opacity-70">
          <X size={10} />
        </button>
      )}
    </span>
  );
}

function SentimentBar({ value, isDark }: { value: number; isDark: boolean }) {
  const pct = ((value + 1) / 2) * 100;
  const color = value > 0.2
    ? (isDark ? "#30D158" : "#34C759")
    : value < -0.2
      ? (isDark ? "#FF453A" : "#FF3B30")
      : (isDark ? "#FF9F0A" : "#FF9500");
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs" style={{ color: isDark ? "#636366" : "#8E8E93" }}>Negativ</span>
      <div className="flex-1 h-1.5 rounded-full" style={{ background: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)" }}>
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      <span className="text-xs" style={{ color: isDark ? "#636366" : "#8E8E93" }}>Positiv</span>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────

export default function HybridJournalPage() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { accent } = useThemeColor();
  const accentColor = isDark ? accent.dark : accent.light;
  const accentBg = isDark ? accent.darkBg : accent.lightBg;

  // Entries
  const [entries, setEntries] = useState<JournalEntry[]>(loadEntries);
  const [streak, setStreakState] = useState(loadStreak);

  // View: list | write | detail
  const [view, setView] = useState<"list" | "write" | "detail">("list");
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"entries" | "insights" | "challenges">("entries");

  // Write state
  const [writeTitle, setWriteTitle] = useState("");
  const [writeContent, setWriteContent] = useState("");
  const [selectedPrompt, setSelectedPrompt] = useState<typeof COACHING_PROMPTS[0] | null>(null);
  const [selectedEmotions, setSelectedEmotions] = useState<Emotion[]>([]);
  const [energyLevel, setEnergyLevel] = useState(3);
  const [showPrompts, setShowPrompts] = useState(false);
  const [showEmotionPicker, setShowEmotionPicker] = useState(false);

  // AI Analysis
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<{
    emotions: Emotion[]; sentiment: number; beliefs: string[];
  } | null>(null);
  const [showAnalysis, setShowAnalysis] = useState(false);

  // Dramaland
  const [dramalandDetections, setDramalandDetections] = useState<{ pattern: DramalandPattern; matches: string[] }[]>([]);
  const [showDramalandPanel, setShowDramalandPanel] = useState(false);

  // Socratic dialog
  const [socraticMessages, setSocraticMessages] = useState<SocraticMessage[]>([]);
  const [socraticInput, setSocraticInput] = useState("");
  const [showSocratic, setShowSocratic] = useState(false);
  const [isSocraticThinking, setIsSocraticThinking] = useState(false);

  const contentRef = useRef<HTMLTextAreaElement>(null);
  const socraticEndRef = useRef<HTMLDivElement>(null);

  // Colors
  const bg = "var(--app-bg)";
  const cardBg = isDark ? "#1C1C1E" : "#FFFFFF";
  const text = isDark ? "#F5F5F7" : "#1D1D1F";
  const textSecondary = isDark ? "#AEAEB2" : "#6D6D72";
  const border = isDark ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.06)";
  const inputBg = isDark ? "#2C2C2E" : "#FFFFFF";
  const headerBg = isDark ? "rgba(10,10,10,0.92)" : "rgba(242,242,247,0.92)";

  // Persist
  useEffect(() => { saveEntries(entries); }, [entries]);
  useEffect(() => { socraticEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [socraticMessages]);

  // Dramaland real-time detection
  useEffect(() => {
    if (writeContent.trim().length < 20) {
      setDramalandDetections([]);
      setShowDramalandPanel(false);
      return;
    }
    const timer = setTimeout(() => {
      const detections = detectDramaland(writeContent);
      setDramalandDetections(detections);
      if (detections.length > 0) setShowDramalandPanel(true);
    }, 800);
    return () => clearTimeout(timer);
  }, [writeContent]);

  // Streak update
  useEffect(() => {
    const today = new Date().toDateString();
    if (streak.lastDate !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const isConsecutive = streak.lastDate === yesterday.toDateString();
      const newCurrent = isConsecutive ? streak.current : 0;
      const updated = { ...streak, current: newCurrent };
      setStreakState(updated);
      localStorage.setItem(STREAK_KEY, JSON.stringify(updated));
    }
  }, []);

  const handleNewEntry = useCallback(() => {
    setWriteTitle("");
    setWriteContent("");
    setSelectedPrompt(null);
    setSelectedEmotions([]);
    setEnergyLevel(3);
    setAnalysisResult(null);
    setShowAnalysis(false);
    setSocraticMessages([]);
    setShowSocratic(false);
    setShowDramalandPanel(false);
    setDramalandDetections([]);
    setShowPrompts(false);
    setShowEmotionPicker(false);
    setView("write");
  }, []);

  const handleAnalyze = useCallback(async () => {
    if (!writeContent.trim()) return;
    setIsAnalyzing(true);
    await new Promise(r => setTimeout(r, 1000));
    const { emotions, sentiment } = analyzeEmotions(writeContent);
    const beliefs = detectBeliefs(writeContent);
    const merged = Array.from(new Set([...selectedEmotions, ...emotions])).slice(0, 5) as Emotion[];
    setSelectedEmotions(merged);
    setAnalysisResult({ emotions: merged, sentiment, beliefs });
    setShowAnalysis(true);
    setIsAnalyzing(false);
    // Start socratic
    const followup = getSocraticFollowup(merged);
    setSocraticMessages([{ role: "ai", content: followup }]);
    setShowSocratic(true);
  }, [writeContent, selectedEmotions]);

  const handleSocraticSend = useCallback(async () => {
    if (!socraticInput.trim()) return;
    const userMsg: SocraticMessage = { role: "user", content: socraticInput };
    setSocraticMessages(prev => [...prev, userMsg]);
    setSocraticInput("");
    setIsSocraticThinking(true);
    await new Promise(r => setTimeout(r, 900 + Math.random() * 700));
    const followup = getSocraticFollowup(selectedEmotions);
    setSocraticMessages(prev => [...prev, { role: "ai", content: followup }]);
    setIsSocraticThinking(false);
  }, [socraticInput, selectedEmotions]);

  const handleSaveEntry = useCallback(() => {
    if (!writeContent.trim()) {
      toast.error("Bitte schreibe zuerst etwas.");
      return;
    }
    const { emotions, sentiment } = analysisResult
      ? { emotions: analysisResult.emotions, sentiment: analysisResult.sentiment }
      : analyzeEmotions(writeContent);
    const beliefs = analysisResult?.beliefs || detectBeliefs(writeContent);
    const entry: JournalEntry = {
      id: `e-${Date.now()}`,
      date: new Date().toISOString(),
      title: writeTitle.trim() || `Eintrag ${new Date().toLocaleDateString("de-DE")}`,
      content: writeContent,
      promptId: selectedPrompt?.id,
      pinned: false,
      wordCount: writeContent.split(/\s+/).filter(Boolean).length,
      emotions: Array.from(new Set([...selectedEmotions, ...emotions])).slice(0, 5) as Emotion[],
      sentiment,
      energyLevel,
      socraticdialog: socraticMessages.length > 0 ? socraticMessages : undefined,
      beliefs: beliefs.length > 0 ? beliefs : undefined,
    };
    setEntries(prev => [entry, ...prev]);
    // Update streak
    const today = new Date().toDateString();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const isConsecutive = streak.lastDate === yesterday.toDateString();
    const newCurrent = streak.lastDate === today ? streak.current : isConsecutive ? streak.current + 1 : 1;
    const newRecord = Math.max(streak.record, newCurrent);
    const newStreak = { current: newCurrent, lastDate: today, record: newRecord };
    setStreakState(newStreak);
    localStorage.setItem(STREAK_KEY, JSON.stringify(newStreak));
    toast.success("Eintrag gespeichert", { description: `${entry.wordCount} Wörter` });
    setView("list");
  }, [writeContent, writeTitle, selectedPrompt, selectedEmotions, energyLevel, analysisResult, socraticMessages, streak]);

  const handleDeleteEntry = useCallback((id: string) => {
    setEntries(prev => prev.filter(e => e.id !== id));
    toast.success("Eintrag gelöscht");
    if (view === "detail") setView("list");
  }, [view]);

  const handlePinEntry = useCallback((id: string) => {
    setEntries(prev => prev.map(e => e.id === id ? { ...e, pinned: !e.pinned } : e));
  }, []);

  // Filtered entries
  const filteredEntries = entries.filter(e =>
    !searchQuery || e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pinnedEntries = filteredEntries.filter(e => e.pinned);
  const unpinnedEntries = filteredEntries.filter(e => !e.pinned);
  const { sidebarOffset } = useBreakpoint();

  // ── Render ─────────────────────────────────────────────────────
  return (
    <div style={{
      display: "flex", minHeight: "100vh",
      background: bg,
      fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', sans-serif",
    }}>
      <AppleSidebar />

      <main style={{
        flex: 1, minWidth: 0,
        marginLeft: sidebarOffset,
        display: "flex", flexDirection: "column",
        height: "100vh",
        overflow: "hidden",
      }}>
        {/* ── Header ── */}
        <div style={{
          padding: "14px 24px",
          background: headerBg,
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderBottom: `1px solid ${border}`,
          display: "flex", alignItems: "center", justifyContent: "space-between",
          flexShrink: 0,
          position: "sticky", top: 0, zIndex: 10,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {(view === "write" || view === "detail") && (
              <button
                onClick={() => setView("list")}
                style={{
                  display: "flex", alignItems: "center", gap: 4,
                  fontSize: 14, color: accentColor, background: "none", border: "none",
                  cursor: "pointer", fontFamily: "inherit",
                }}
              >
                <ChevronLeft size={18} /> Zurück
              </button>
            )}
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 700, color: text, margin: 0, letterSpacing: "-0.02em" }}>
                {view === "write" ? "Neuer Eintrag" : view === "detail" ? (selectedEntry?.title || "Eintrag") : "Tagebuch"}
              </h1>
              {view === "list" && (
                <p style={{ fontSize: 12, color: textSecondary, margin: 0 }}>
                  {entries.length} Einträge · {streak.current > 0 ? `🔥 ${streak.current} Tage Streak` : "Starte heute deinen Streak"}
                </p>
              )}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {view === "list" && (
              <button
                onClick={handleNewEntry}
                style={{
                  display: "flex", alignItems: "center", gap: 6,
                  padding: "8px 16px", borderRadius: 980,
                  background: accentColor, color: "#fff",
                  border: "none", cursor: "pointer",
                  fontSize: 14, fontWeight: 600, fontFamily: "inherit",
                }}
              >
                <Plus size={16} /> Neu
              </button>
            )}
            {view === "write" && (
              <button
                onClick={handleSaveEntry}
                style={{
                  display: "flex", alignItems: "center", gap: 6,
                  padding: "8px 16px", borderRadius: 980,
                  background: accentColor, color: "#fff",
                  border: "none", cursor: "pointer",
                  fontSize: 14, fontWeight: 600, fontFamily: "inherit",
                }}
              >
                <Check size={16} /> Speichern
              </button>
            )}
            {view === "detail" && selectedEntry && (
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  onClick={() => handlePinEntry(selectedEntry.id)}
                  style={{
                    padding: "6px 12px", borderRadius: 980,
                    background: selectedEntry.pinned ? `${accentColor}20` : (isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)"),
                    color: selectedEntry.pinned ? accentColor : textSecondary,
                    border: "none", cursor: "pointer", fontSize: 13, fontFamily: "inherit",
                    display: "flex", alignItems: "center", gap: 4,
                  }}
                >
                  <Pin size={14} /> {selectedEntry.pinned ? "Angeheftet" : "Anheften"}
                </button>
                <button
                  onClick={() => handleDeleteEntry(selectedEntry.id)}
                  style={{
                    padding: "6px 12px", borderRadius: 980,
                    background: isDark ? "rgba(255,59,48,0.15)" : "rgba(255,59,48,0.1)",
                    color: "#FF3B30", border: "none", cursor: "pointer",
                    fontSize: 13, fontFamily: "inherit",
                    display: "flex", alignItems: "center", gap: 4,
                  }}
                >
                  <Trash2 size={14} /> Löschen
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ── Content ── */}
        <div style={{ flex: 1, overflowY: "auto" }}>
          <AnimatePresence mode="wait">

            {/* ── LIST VIEW ── */}
            {view === "list" && (
              <motion.div
                key="list"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{ padding: "20px 24px", maxWidth: 760, margin: "0 auto" }}
              >
                {/* Search */}
                <div style={{
                  display: "flex", alignItems: "center", gap: 10,
                  background: cardBg, borderRadius: 12,
                  padding: "10px 14px", marginBottom: 20,
                  border: `1px solid ${border}`,
                  boxShadow: isDark ? "none" : "0 1px 4px rgba(0,0,0,0.06)",
                }}>
                  <Search size={16} style={{ color: textSecondary, flexShrink: 0 }} />
                  <input
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Einträge durchsuchen…"
                    style={{
                      flex: 1, background: "none", border: "none", outline: "none",
                      fontSize: 15, color: text, fontFamily: "inherit",
                    }}
                  />
                  {searchQuery && (
                    <button onClick={() => setSearchQuery("")} style={{ background: "none", border: "none", cursor: "pointer", color: textSecondary }}>
                      <X size={14} />
                    </button>
                  )}
                </div>

                {/* Stats row */}
                {entries.length > 0 && (
                  <div style={{ display: "flex", gap: 10, marginBottom: 20, overflowX: "auto", paddingBottom: 4 }}>
                    {[
                      { label: "Einträge", value: entries.length, color: accentColor, icon: <BookOpen size={14} /> },
                      { label: "Streak", value: `${streak.current}🔥`, color: isDark ? "#FF9F0A" : "#FF9500", icon: <Flame size={14} /> },
                      { label: "Wörter", value: entries.reduce((s, e) => s + e.wordCount, 0), color: isDark ? "#30D158" : "#34C759", icon: <MessageSquare size={14} /> },
                      { label: "Rekord", value: `${streak.record}🏆`, color: isDark ? "#BF5AF2" : "#AF52DE", icon: <Award size={14} /> },
                    ].map(stat => (
                      <div key={stat.label} style={{
                        flex: "0 0 auto", background: cardBg, borderRadius: 12,
                        padding: "10px 14px", minWidth: 90, textAlign: "center",
                        border: `1px solid ${border}`,
                        boxShadow: isDark ? "none" : "0 1px 4px rgba(0,0,0,0.06)",
                      }}>
                        <div style={{ color: stat.color, display: "flex", justifyContent: "center", marginBottom: 4 }}>
                          {stat.icon}
                        </div>
                        <div style={{ fontSize: 18, fontWeight: 700, color: stat.color, letterSpacing: "-0.02em" }}>
                          {stat.value}
                        </div>
                        <div style={{ fontSize: 11, color: textSecondary, marginTop: 2 }}>{stat.label}</div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Tab navigation */}
                <div style={{ display: "flex", gap: 4, marginBottom: 20, background: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)", borderRadius: 12, padding: 4 }}>
                  {([
                    { id: "entries", label: "Einträge", icon: <BookOpen size={13} /> },
                    { id: "insights", label: "Insights", icon: <Sparkles size={13} /> },
                    { id: "challenges", label: "Challenges", icon: <Trophy size={13} /> },
                  ] as const).map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      style={{
                        flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                        padding: "8px 12px", borderRadius: 8,
                        background: activeTab === tab.id ? (isDark ? "rgba(255,255,255,0.12)" : "#FFFFFF") : "none",
                        color: activeTab === tab.id ? (isDark ? "#FFFFFF" : "#1D1D1F") : textSecondary,
                        border: "none", cursor: "pointer",
                        fontSize: 13, fontWeight: activeTab === tab.id ? 600 : 400,
                        fontFamily: "inherit",
                        boxShadow: activeTab === tab.id ? (isDark ? "none" : "0 1px 3px rgba(0,0,0,0.08)") : "none",
                        transition: "all 0.2s ease",
                      }}
                    >
                      {tab.icon} {tab.label}
                    </button>
                  ))}
                </div>

                {/* ── ENTRIES TAB ── */}
                {activeTab === "entries" && (
                  <div>
                {/* Empty state */}
                {entries.length === 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{ textAlign: "center", padding: "60px 20px" }}
                  >
                    <div style={{ fontSize: 56, marginBottom: 16 }}>📔</div>
                    <h2 style={{ fontSize: 22, fontWeight: 700, color: text, marginBottom: 8 }}>
                      Dein Tagebuch wartet
                    </h2>
                    <p style={{ fontSize: 15, color: textSecondary, marginBottom: 28, lineHeight: 1.6 }}>
                      Starte deine Reflexionsreise. Schreibe über deine Gedanken,<br />
                      Gefühle und Erkenntnisse – mit KI-Unterstützung.
                    </p>
                    <button
                      onClick={handleNewEntry}
                      style={{
                        padding: "12px 28px", borderRadius: 980,
                        background: accentColor, color: "#fff",
                        border: "none", cursor: "pointer",
                        fontSize: 16, fontWeight: 600, fontFamily: "inherit",
                      }}
                    >
                      Ersten Eintrag schreiben
                    </button>
                  </motion.div>
                )}

                {/* Pinned entries */}
                {pinnedEntries.length > 0 && (
                  <div style={{ marginBottom: 20 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: textSecondary, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>
                      Angeheftet
                    </div>
                    {pinnedEntries.map(entry => (
                      <EntryCard
                        key={entry.id}
                        entry={entry}
                        isDark={isDark}
                        accentColor={accentColor}
                        onClick={() => { setSelectedEntry(entry); setView("detail"); }}
                        onDelete={() => handleDeleteEntry(entry.id)}
                      />
                    ))}
                  </div>
                )}

                {/* All entries */}
                {unpinnedEntries.length > 0 && (
                  <div>
                    {pinnedEntries.length > 0 && (
                      <div style={{ fontSize: 12, fontWeight: 600, color: textSecondary, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>
                        Alle Einträge
                      </div>
                    )}
                    {unpinnedEntries.map(entry => (
                      <EntryCard
                        key={entry.id}
                        entry={entry}
                        isDark={isDark}
                        accentColor={accentColor}
                        onClick={() => { setSelectedEntry(entry); setView("detail"); }}
                        onDelete={() => handleDeleteEntry(entry.id)}
                      />
                    ))}
                  </div>
                )}
                  </div>
                ) /* end entries tab */}

                {/* ── INSIGHTS TAB ── */}
                {activeTab === "insights" && (
                  <InsightsTab entries={entries} isDark={isDark} accentColor={accentColor} streak={streak.current} cardBg={cardBg} border={border} text={text} textSecondary={textSecondary} />
                )}

                {/* ── CHALLENGES TAB ── */}
                {activeTab === "challenges" && (
                  <ChallengesTab entries={entries} isDark={isDark} accentColor={accentColor} streak={streak.current} cardBg={cardBg} border={border} text={text} textSecondary={textSecondary} />
                )}

              </motion.div>
            )}

            {/* ── WRITE VIEW ── */}
            {view === "write" && (
              <motion.div
                key="write"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                style={{ padding: "20px 24px", maxWidth: 760, margin: "0 auto" }}
              >
                {/* Coaching Prompt selector */}
                <div style={{ marginBottom: 16 }}>
                  <button
                    onClick={() => setShowPrompts(!showPrompts)}
                    style={{
                      display: "flex", alignItems: "center", gap: 8,
                      padding: "10px 14px", borderRadius: 12,
                      background: selectedPrompt
                        ? `${isDark ? selectedPrompt.colorDark ?? selectedPrompt.colorLight : selectedPrompt.colorLight}18`
                        : (isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)"),
                      border: `1px solid ${selectedPrompt
                        ? `${isDark ? selectedPrompt.colorDark ?? selectedPrompt.colorLight : selectedPrompt.colorLight}40`
                        : border}`,
                      color: selectedPrompt
                        ? (isDark ? selectedPrompt.colorDark ?? selectedPrompt.colorLight : selectedPrompt.colorLight)
                        : textSecondary,
                      cursor: "pointer", fontSize: 14, fontFamily: "inherit",
                      width: "100%", textAlign: "left",
                    }}
                  >
                    <Sparkles size={15} />
                    <span style={{ flex: 1 }}>
                      {selectedPrompt ? `Prompt: ${selectedPrompt.category}` : "Coaching-Prompt wählen (optional)"}
                    </span>
                    <ChevronDown size={14} style={{ transform: showPrompts ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
                  </button>

                  <AnimatePresence>
                    {showPrompts && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        style={{ overflow: "hidden" }}
                      >
                        <div style={{
                          marginTop: 8, borderRadius: 12,
                          background: cardBg, border: `1px solid ${border}`,
                          overflow: "hidden",
                        }}>
                          {COACHING_PROMPTS.map(prompt => {
                            const color = isDark ? prompt.colorDark : prompt.colorLight;
                            return (
                              <button
                                key={prompt.id}
                                onClick={() => {
                                  setSelectedPrompt(prompt);
                                  if (!writeContent) {
                                    setWriteContent(prompt.text + "\n\n");
                                    setTimeout(() => contentRef.current?.focus(), 100);
                                  }
                                  setShowPrompts(false);
                                }}
                                style={{
                                  display: "flex", alignItems: "flex-start", gap: 10,
                                  padding: "12px 14px", width: "100%", textAlign: "left",
                                  background: selectedPrompt?.id === prompt.id ? `${color}12` : "none",
                                  border: "none", borderBottom: `1px solid ${border}`,
                                  cursor: "pointer", fontFamily: "inherit",
                                }}
                              >
                                <div style={{
                                  width: 28, height: 28, borderRadius: 8,
                                  background: prompt.gradient, display: "flex",
                                  alignItems: "center", justifyContent: "center",
                                  flexShrink: 0, color: "#fff",
                                }}>
                                  {prompt.icon}
                                </div>
                                <div>
                                  <div style={{ fontSize: 13, fontWeight: 600, color, marginBottom: 2 }}>
                                    {prompt.category}
                                  </div>
                                  <div style={{ fontSize: 12, color: textSecondary, lineHeight: 1.4 }}>
                                    {prompt.text.slice(0, 80)}…
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Title input */}
                <input
                  value={writeTitle}
                  onChange={e => setWriteTitle(e.target.value)}
                  placeholder="Titel (optional)"
                  style={{
                    width: "100%", background: "none", border: "none", outline: "none",
                    fontSize: 26, fontWeight: 700, color: text, fontFamily: "inherit",
                    letterSpacing: "-0.02em", marginBottom: 12,
                    boxSizing: "border-box",
                  }}
                />

                {/* Content textarea */}
                <textarea
                  ref={contentRef}
                  value={writeContent}
                  onChange={e => setWriteContent(e.target.value)}
                  placeholder={selectedPrompt ? selectedPrompt.text : DYNAMIC_PROMPTS[new Date().getDay() % DYNAMIC_PROMPTS.length]}
                  rows={12}
                  style={{
                    width: "100%", background: cardBg, border: `1px solid ${border}`,
                    borderRadius: 16, padding: "16px", outline: "none",
                    fontSize: 16, color: text, fontFamily: "inherit",
                    lineHeight: 1.7, resize: "none",
                    boxSizing: "border-box", marginBottom: 16,
                    boxShadow: isDark ? "none" : "0 2px 8px rgba(0,0,0,0.04)",
                  }}
                />

                {/* Word count */}
                <div style={{ fontSize: 12, color: textSecondary, marginBottom: 16, textAlign: "right" }}>
                  {writeContent.split(/\s+/).filter(Boolean).length} Wörter
                </div>

                {/* Dramaland Panel */}
                <AnimatePresence>
                  {showDramalandPanel && dramalandDetections.length > 0 && (
                    <motion.div style={{ marginBottom: 16 }}>
                      <DramalandPanel
                        detections={dramalandDetections}
                        isDark={isDark}
                        accentBlue={accentColor}
                        onClose={() => setShowDramalandPanel(false)}
                        journalText={writeContent}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Emotion picker */}
                <div style={{ marginBottom: 16 }}>
                  <button
                    onClick={() => setShowEmotionPicker(!showEmotionPicker)}
                    style={{
                      display: "flex", alignItems: "center", gap: 8,
                      padding: "8px 14px", borderRadius: 980,
                      background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)",
                      border: `1px solid ${border}`,
                      color: textSecondary, cursor: "pointer",
                      fontSize: 13, fontFamily: "inherit",
                    }}
                  >
                    <Heart size={14} />
                    {selectedEmotions.length > 0 ? `${selectedEmotions.length} Gefühle gewählt` : "Gefühle hinzufügen"}
                    <ChevronDown size={12} style={{ transform: showEmotionPicker ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
                  </button>

                  {selectedEmotions.length > 0 && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                      {selectedEmotions.map(e => (
                        <EmotionBadge
                          key={e} emotion={e} isDark={isDark}
                          onRemove={() => setSelectedEmotions(prev => prev.filter(x => x !== e))}
                        />
                      ))}
                    </div>
                  )}

                  <AnimatePresence>
                    {showEmotionPicker && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        style={{ overflow: "hidden", marginTop: 8 }}
                      >
                        <div style={{
                          background: cardBg, borderRadius: 12,
                          border: `1px solid ${border}`, padding: 12,
                        }}>
                          {(["positiv", "negativ", "neutral"] as const).map(group => (
                            <div key={group} style={{ marginBottom: 10 }}>
                              <div style={{ fontSize: 11, fontWeight: 600, color: textSecondary, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>
                                {group === "positiv" ? "Positiv" : group === "negativ" ? "Negativ" : "Neutral"}
                              </div>
                              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                                {EMOTIONS.filter(e => e.group === group).map(e => {
                                  const isSelected = selectedEmotions.includes(e.name);
                                  const color = isDark ? e.darkColor : e.color;
                                  return (
                                    <button
                                      key={e.name}
                                      onClick={() => {
                                        if (isSelected) {
                                          setSelectedEmotions(prev => prev.filter(x => x !== e.name));
                                        } else if (selectedEmotions.length < 5) {
                                          setSelectedEmotions(prev => [...prev, e.name]);
                                        }
                                      }}
                                      style={{
                                        padding: "4px 10px", borderRadius: 980,
                                        background: isSelected ? `${color}22` : "none",
                                        border: `1px solid ${isSelected ? color : border}`,
                                        color: isSelected ? color : textSecondary,
                                        cursor: "pointer", fontSize: 12, fontFamily: "inherit",
                                      }}
                                    >
                                      {e.emoji} {e.name}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Energy level */}
                <div style={{ marginBottom: 20 }}>
                  <div style={{ fontSize: 13, color: textSecondary, marginBottom: 8 }}>
                    Energie-Level: {["😴", "😐", "🙂", "😊", "⚡"][energyLevel - 1]} {energyLevel}/5
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    {[1, 2, 3, 4, 5].map(level => (
                      <button
                        key={level}
                        onClick={() => setEnergyLevel(level)}
                        style={{
                          flex: 1, height: 8, borderRadius: 4,
                          background: level <= energyLevel ? accentColor : (isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)"),
                          border: "none", cursor: "pointer",
                          transition: "background 0.2s",
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* KI Analyse button */}
                <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
                  <button
                    onClick={handleAnalyze}
                    disabled={isAnalyzing || writeContent.trim().length < 20}
                    style={{
                      flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                      padding: "12px", borderRadius: 12,
                      background: writeContent.trim().length >= 20 ? `${accentColor}18` : (isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)"),
                      border: `1px solid ${writeContent.trim().length >= 20 ? `${accentColor}40` : border}`,
                      color: writeContent.trim().length >= 20 ? accentColor : textSecondary,
                      cursor: writeContent.trim().length >= 20 ? "pointer" : "default",
                      fontSize: 14, fontWeight: 500, fontFamily: "inherit",
                      opacity: isAnalyzing ? 0.7 : 1,
                    }}
                  >
                    {isAnalyzing ? (
                      <><RefreshCw size={15} style={{ animation: "spin 1s linear infinite" }} /> Analysiere…</>
                    ) : (
                      <><Brain size={15} /> KI-Analyse starten</>
                    )}
                  </button>
                </div>

                {/* Analysis result */}
                <AnimatePresence>
                  {showAnalysis && analysisResult && (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      style={{
                        background: cardBg, borderRadius: 16,
                        border: `1px solid ${border}`, padding: 16,
                        marginBottom: 16,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <Sparkles size={15} style={{ color: accentColor }} />
                          <span style={{ fontSize: 14, fontWeight: 600, color: text }}>KI-Analyse</span>
                        </div>
                        <button onClick={() => setShowAnalysis(false)} style={{ background: "none", border: "none", cursor: "pointer", color: textSecondary }}>
                          <X size={14} />
                        </button>
                      </div>

                      {/* Sentiment */}
                      <div style={{ marginBottom: 12 }}>
                        <div style={{ fontSize: 12, color: textSecondary, marginBottom: 6 }}>Stimmungs-Tendenz</div>
                        <SentimentBar value={analysisResult.sentiment} isDark={isDark} />
                      </div>

                      {/* Emotions */}
                      {analysisResult.emotions.length > 0 && (
                        <div style={{ marginBottom: 12 }}>
                          <div style={{ fontSize: 12, color: textSecondary, marginBottom: 6 }}>Erkannte Gefühle</div>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                            {analysisResult.emotions.map(e => (
                              <EmotionBadge key={e} emotion={e} isDark={isDark} />
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Beliefs */}
                      {analysisResult.beliefs.length > 0 && (
                        <div style={{
                          padding: "10px 12px", borderRadius: 10,
                          background: isDark ? "rgba(255,59,48,0.1)" : "rgba(255,59,48,0.06)",
                          border: "1px solid rgba(255,59,48,0.2)",
                        }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                            <AlertCircle size={13} style={{ color: "#FF3B30" }} />
                            <span style={{ fontSize: 12, fontWeight: 600, color: "#FF3B30" }}>Mögliche Glaubenssätze erkannt</span>
                          </div>
                          {analysisResult.beliefs.map(b => (
                            <div key={b} style={{ fontSize: 12, color: isDark ? "#FF453A" : "#FF3B30", marginBottom: 2 }}>
                              · {b}
                            </div>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Socratic Dialog */}
                <AnimatePresence>
                  {showSocratic && socraticMessages.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      style={{
                        background: cardBg, borderRadius: 16,
                        border: `1px solid ${border}`, padding: 16,
                        marginBottom: 16,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <MessageSquare size={15} style={{ color: accentColor }} />
                          <span style={{ fontSize: 14, fontWeight: 600, color: text }}>Sokratischer Dialog</span>
                        </div>
                        <button onClick={() => setShowSocratic(false)} style={{ background: "none", border: "none", cursor: "pointer", color: textSecondary }}>
                          <X size={14} />
                        </button>
                      </div>

                      <div style={{ maxHeight: 280, overflowY: "auto", marginBottom: 12 }}>
                        {socraticMessages.map((msg, i) => (
                          <div
                            key={i}
                            style={{
                              display: "flex",
                              justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
                              marginBottom: 8,
                            }}
                          >
                            <div style={{
                              maxWidth: "80%", padding: "10px 14px", borderRadius: 14,
                              background: msg.role === "user" ? accentColor : (isDark ? "#2C2C2E" : "#F2F2F7"),
                              color: msg.role === "user" ? "#fff" : text,
                              fontSize: 14, lineHeight: 1.5,
                            }}>
                              {msg.content}
                            </div>
                          </div>
                        ))}
                        {isSocraticThinking && (
                          <div style={{ display: "flex", gap: 4, padding: "8px 14px" }}>
                            {[0, 1, 2].map(i => (
                              <div key={i} style={{
                                width: 6, height: 6, borderRadius: "50%",
                                background: textSecondary,
                                animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
                              }} />
                            ))}
                          </div>
                        )}
                        <div ref={socraticEndRef} />
                      </div>

                      <div style={{ display: "flex", gap: 8 }}>
                        <input
                          value={socraticInput}
                          onChange={e => setSocraticInput(e.target.value)}
                          onKeyDown={e => e.key === "Enter" && !e.shiftKey && handleSocraticSend()}
                          placeholder="Deine Antwort…"
                          style={{
                            flex: 1, padding: "10px 14px", borderRadius: 980,
                            background: isDark ? "#2C2C2E" : "#F2F2F7",
                            border: `1px solid ${border}`, outline: "none",
                            fontSize: 14, color: text, fontFamily: "inherit",
                          }}
                        />
                        <button
                          onClick={handleSocraticSend}
                          disabled={!socraticInput.trim() || isSocraticThinking}
                          style={{
                            width: 40, height: 40, borderRadius: "50%",
                            background: socraticInput.trim() ? accentColor : (isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)"),
                            border: "none", cursor: socraticInput.trim() ? "pointer" : "default",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            color: socraticInput.trim() ? "#fff" : textSecondary,
                            flexShrink: 0,
                          }}
                        >
                          <ArrowRight size={16} />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}

            {/* ── DETAIL VIEW ── */}
            {view === "detail" && selectedEntry && (
              <motion.div
                key="detail"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                style={{ padding: "20px 24px", maxWidth: 760, margin: "0 auto" }}
              >
                {/* Meta */}
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                  <Calendar size={14} style={{ color: textSecondary }} />
                  <span style={{ fontSize: 13, color: textSecondary }}>
                    {new Date(selectedEntry.date).toLocaleDateString("de-DE", {
                      weekday: "long", day: "numeric", month: "long", year: "numeric",
                    })} · {selectedEntry.wordCount} Wörter
                  </span>
                  {selectedEntry.pinned && (
                    <span style={{
                      fontSize: 11, fontWeight: 600, color: accentColor,
                      background: accentBg, padding: "2px 8px", borderRadius: 980,
                    }}>
                      Angeheftet
                    </span>
                  )}
                </div>

                {/* Prompt badge */}
                {selectedEntry.promptId && (() => {
                  const prompt = COACHING_PROMPTS.find(p => p.id === selectedEntry.promptId);
                  if (!prompt) return null;
                  const color = isDark ? prompt.colorDark : prompt.colorLight;
                  return (
                    <div style={{
                      display: "inline-flex", alignItems: "center", gap: 6,
                      padding: "4px 10px", borderRadius: 980, marginBottom: 16,
                      background: `${color}18`, border: `1px solid ${color}40`,
                      color, fontSize: 12, fontWeight: 500,
                    }}>
                      {prompt.icon} {prompt.category}
                    </div>
                  );
                })()}

                {/* Content */}
                <div style={{
                  background: cardBg, borderRadius: 16,
                  border: `1px solid ${border}`, padding: "20px 24px",
                  marginBottom: 16,
                  boxShadow: isDark ? "none" : "0 2px 8px rgba(0,0,0,0.04)",
                }}>
                  <p style={{ fontSize: 16, color: text, lineHeight: 1.8, margin: 0, whiteSpace: "pre-wrap" }}>
                    {selectedEntry.content}
                  </p>
                </div>

                {/* Emotions */}
                {selectedEntry.emotions.length > 0 && (
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: textSecondary, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>
                      Gefühle
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                      {selectedEntry.emotions.map(e => (
                        <EmotionBadge key={e} emotion={e} isDark={isDark} />
                      ))}
                    </div>
                  </div>
                )}

                {/* Sentiment */}
                {selectedEntry.sentiment !== 0 && (
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: textSecondary, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>
                      Stimmungs-Tendenz
                    </div>
                    <SentimentBar value={selectedEntry.sentiment} isDark={isDark} />
                  </div>
                )}

                {/* Beliefs */}
                {selectedEntry.beliefs && selectedEntry.beliefs.length > 0 && (
                  <div style={{
                    padding: "12px 14px", borderRadius: 12, marginBottom: 16,
                    background: isDark ? "rgba(255,59,48,0.1)" : "rgba(255,59,48,0.06)",
                    border: "1px solid rgba(255,59,48,0.2)",
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                      <AlertCircle size={13} style={{ color: "#FF3B30" }} />
                      <span style={{ fontSize: 12, fontWeight: 600, color: "#FF3B30" }}>Erkannte Glaubenssätze</span>
                    </div>
                    {selectedEntry.beliefs.map(b => (
                      <div key={b} style={{ fontSize: 12, color: isDark ? "#FF453A" : "#FF3B30", marginBottom: 2 }}>· {b}</div>
                    ))}
                  </div>
                )}

                {/* Socratic dialog history */}
                {selectedEntry.socraticdialog && selectedEntry.socraticdialog.length > 0 && (
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: textSecondary, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>
                      Sokratischer Dialog
                    </div>
                    <div style={{
                      background: cardBg, borderRadius: 12,
                      border: `1px solid ${border}`, padding: 12,
                    }}>
                      {selectedEntry.socraticdialog.map((msg, i) => (
                        <div
                          key={i}
                          style={{
                            display: "flex",
                            justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
                            marginBottom: 8,
                          }}
                        >
                          <div style={{
                            maxWidth: "80%", padding: "8px 12px", borderRadius: 12,
                            background: msg.role === "user" ? accentColor : (isDark ? "#2C2C2E" : "#F2F2F7"),
                            color: msg.role === "user" ? "#fff" : text,
                            fontSize: 13, lineHeight: 1.5,
                          }}>
                            {msg.content}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Bookmark */}
                <BookmarkButton entry={selectedEntry} isDark={isDark} accentColor={accentColor} />
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </main>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-6px); }
        }
      `}</style>
    </div>
  );
}

// ── EntryCard ──────────────────────────────────────────────────

function EntryCard({
  entry, isDark, accentColor, onClick, onDelete,
}: {
  entry: JournalEntry; isDark: boolean; accentColor: string;
  onClick: () => void; onDelete: () => void;
}) {
  const text = isDark ? "#F5F5F7" : "#1D1D1F";
  const textSecondary = isDark ? "#AEAEB2" : "#6D6D72";
  const border = isDark ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.06)";
  const cardBg = isDark ? "#1C1C1E" : "#FFFFFF";

  const sentimentColor = entry.sentiment > 0.2
    ? (isDark ? "#30D158" : "#34C759")
    : entry.sentiment < -0.2
      ? (isDark ? "#FF453A" : "#FF3B30")
      : (isDark ? "#FF9F0A" : "#FF9500");

  const prompt = entry.promptId ? COACHING_PROMPTS.find(p => p.id === entry.promptId) : null;
  const promptColor = prompt ? (isDark ? prompt.colorDark : prompt.colorLight) : null;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      whileHover={{ scale: 1.002 }}
      whileTap={{ scale: 0.998 }}
      onClick={onClick}
      style={{
        background: cardBg, borderRadius: 16,
        border: `1px solid ${border}`, padding: "14px 16px",
        marginBottom: 10, cursor: "pointer",
        boxShadow: isDark ? "none" : "0 2px 8px rgba(0,0,0,0.04)",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
            {entry.pinned && <Pin size={11} style={{ color: accentColor, flexShrink: 0 }} />}
            {promptColor && (
              <span style={{
                fontSize: 10, fontWeight: 600, color: promptColor,
                background: `${promptColor}18`, padding: "1px 6px", borderRadius: 980,
              }}>
                {prompt?.category}
              </span>
            )}
            <span style={{ fontSize: 11, color: textSecondary }}>
              {formatDate(entry.date)}
            </span>
          </div>
          <h3 style={{
            fontSize: 15, fontWeight: 600, color: text,
            margin: "0 0 4px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
          }}>
            {entry.title || "Eintrag ohne Titel"}
          </h3>
          <p style={{
            fontSize: 13, color: textSecondary, margin: 0,
            overflow: "hidden", display: "-webkit-box",
            WebkitLineClamp: 2, WebkitBoxOrient: "vertical",
          }}>
            {entry.content.slice(0, 140)}{entry.content.length > 140 ? "…" : ""}
          </p>
        </div>
        <button
          onClick={e => { e.stopPropagation(); onDelete(); }}
          style={{
            background: "none", border: "none", cursor: "pointer",
            color: textSecondary, padding: 4, opacity: 0,
            flexShrink: 0,
          }}
          className="group-hover:opacity-100"
        >
          <Trash2 size={13} />
        </button>
      </div>

      {/* Footer */}
      {(entry.emotions.length > 0 || entry.sentiment !== 0) && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10 }}>
          {entry.emotions.slice(0, 3).map(e => {
            const data = EMOTIONS.find(em => em.name === e);
            return data ? (
              <span key={e} style={{ fontSize: 14 }} title={e}>{data.emoji}</span>
            ) : null;
          })}
          {entry.emotions.length > 3 && (
            <span style={{ fontSize: 11, color: textSecondary }}>+{entry.emotions.length - 3}</span>
          )}
          {entry.sentiment !== 0 && (
            <div style={{
              marginLeft: "auto", width: 8, height: 8, borderRadius: "50%",
              background: sentimentColor, flexShrink: 0,
            }} />
          )}
        </div>
      )}
    </motion.div>
  );
}

// ── BookmarkButton ─────────────────────────────────────────────

function BookmarkButton({ entry, isDark, accentColor }: {
  entry: JournalEntry; isDark: boolean; accentColor: string;
}) {
  const favId = `journal-${entry.id}`;
  const [isSaved, setIsSaved] = useState(() => loadFavorites().some(f => f.id === favId));
  const textSecondary = isDark ? "#AEAEB2" : "#6D6D72";

  const handleToggle = () => {
    if (isSaved) {
      removeFavorite(favId);
      setIsSaved(false);
      toast("Aus Gespeicherten entfernt");
    } else {
      addFavorite({
        id: favId,
        type: "journal",
        journalTitle: entry.title || "Ohne Titel",
        journalContent: entry.content,
        journalDate: entry.date,
        journalPromptCategory: "Tagebuch",
        journalPromptGradient: "linear-gradient(135deg, #007AFF, #5856D6)",
        journalPromptDarkGradient: "linear-gradient(135deg, #0A84FF, #5E5CE6)",
      });
      setIsSaved(true);
      toast.success("Gespeichert");
    }
  };

  return (
    <button
      onClick={handleToggle}
      style={{
        display: "flex", alignItems: "center", gap: 8,
        padding: "10px 16px", borderRadius: 12, width: "100%",
        background: isSaved ? `${accentColor}12` : (isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)"),
        border: `1px solid ${isSaved ? `${accentColor}30` : (isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)")}`,
        color: isSaved ? accentColor : textSecondary,
        cursor: "pointer", fontSize: 14, fontFamily: "inherit",
      }}
    >
      {isSaved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
      {isSaved ? "Gespeichert" : "Speichern"}
    </button>
  );
}

// ── InsightsTab ────────────────────────────────────────────────

function InsightsTab({
  entries, isDark, accentColor, streak, cardBg, border, text, textSecondary,
}: {
  entries: JournalEntry[]; isDark: boolean; accentColor: string; streak: number;
  cardBg: string; border: string; text: string; textSecondary: string;
}) {
  // Compute weekly sentiment trend (last 7 entries)
  const last7 = entries.slice(0, 7);
  const avgSentiment = last7.length > 0
    ? last7.reduce((s, e) => s + e.sentiment, 0) / last7.length
    : 0;

  // Top emotions across all entries
  const emotionCounts: Record<string, number> = {};
  entries.forEach(e => e.emotions.forEach(em => { emotionCounts[em] = (emotionCounts[em] || 0) + 1; }));
  const topEmotions = Object.entries(emotionCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // Recurring beliefs
  const beliefCounts: Record<string, number> = {};
  entries.forEach(e => (e.beliefs || []).forEach(b => { beliefCounts[b] = (beliefCounts[b] || 0) + 1; }));
  const topBeliefs = Object.entries(beliefCounts).sort((a, b) => b[1] - a[1]).slice(0, 3);

  // Badges
  const earnedBadges = BADGES.filter(b => b.condition(entries, streak));

  // Weekly summary text
  const positiveCount = last7.filter(e => e.sentiment > 0.2).length;
  const negativeCount = last7.filter(e => e.sentiment < -0.2).length;
  const neutralCount = last7.length - positiveCount - negativeCount;

  const sentimentLabel = avgSentiment > 0.3 ? "sehr positiv" : avgSentiment > 0.1 ? "positiv" : avgSentiment < -0.3 ? "belastend" : avgSentiment < -0.1 ? "herausfordernd" : "ausgeglichen";
  const sentimentColor = avgSentiment > 0.2 ? (isDark ? "#30D158" : "#34C759") : avgSentiment < -0.2 ? (isDark ? "#FF453A" : "#FF3B30") : (isDark ? "#FF9F0A" : "#FF9500");

  if (entries.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "60px 20px" }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>📊</div>
        <p style={{ fontSize: 15, color: textSecondary }}>Schreibe mindestens einen Eintrag, um Insights zu sehen.</p>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>

      {/* Weekly Summary */}
      <div style={{ background: cardBg, borderRadius: 16, border: `1px solid ${border}`, padding: 18, marginBottom: 14, boxShadow: isDark ? "none" : "0 2px 8px rgba(0,0,0,0.04)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
          <div style={{ width: 32, height: 32, borderRadius: 10, background: `${accentColor}20`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <BarChart3 size={16} style={{ color: accentColor }} />
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: text }}>Wöchentliche Zusammenfassung</div>
            <div style={{ fontSize: 12, color: textSecondary }}>Letzte {last7.length} Einträge</div>
          </div>
        </div>

        <div style={{ padding: "12px 14px", borderRadius: 12, background: isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)", marginBottom: 14 }}>
          <p style={{ fontSize: 14, color: text, lineHeight: 1.7, margin: 0 }}>
            Deine Stimmungstendenz der letzten Woche ist{" "}
            <strong style={{ color: sentimentColor }}>{sentimentLabel}</strong>.
            {last7.length > 0 && ` Von ${last7.length} Einträgen waren ${positiveCount} positiv, ${neutralCount} neutral und ${negativeCount} herausfordernd.`}
            {topEmotions.length > 0 && ` Dein häufigstes Gefühl war ${topEmotions[0][0]}.`}
          </p>
        </div>

        {/* Sentiment mini-chart */}
        <div style={{ display: "flex", gap: 4, alignItems: "flex-end", height: 48 }}>
          {last7.reverse().map((e, i) => {
            const h = Math.max(8, ((e.sentiment + 1) / 2) * 48);
            const c = e.sentiment > 0.2 ? (isDark ? "#30D158" : "#34C759") : e.sentiment < -0.2 ? (isDark ? "#FF453A" : "#FF3B30") : (isDark ? "#FF9F0A" : "#FF9500");
            return (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
                <div style={{ width: "100%", height: h, borderRadius: 4, background: c, opacity: 0.8 }} />
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
          <span style={{ fontSize: 10, color: textSecondary }}>Älter</span>
          <span style={{ fontSize: 10, color: textSecondary }}>Heute</span>
        </div>
      </div>

      {/* Top Emotions */}
      {topEmotions.length > 0 && (
        <div style={{ background: cardBg, borderRadius: 16, border: `1px solid ${border}`, padding: 18, marginBottom: 14, boxShadow: isDark ? "none" : "0 2px 8px rgba(0,0,0,0.04)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
            <div style={{ width: 32, height: 32, borderRadius: 10, background: "rgba(255,45,85,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Heart size={16} style={{ color: isDark ? "#FF375F" : "#FF2D55" }} />
            </div>
            <div style={{ fontSize: 15, fontWeight: 700, color: text }}>Dein Emotions-Profil</div>
          </div>
          {topEmotions.map(([emotion, count]) => {
            const data = EMOTIONS.find(e => e.name === emotion);
            const color = data ? (isDark ? data.darkColor : data.color) : accentColor;
            const pct = Math.round((count / entries.length) * 100);
            return (
              <div key={emotion} style={{ marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontSize: 13, color: text }}>{data?.emoji} {emotion}</span>
                  <span style={{ fontSize: 12, color: textSecondary }}>{count}× ({pct}%)</span>
                </div>
                <div style={{ height: 6, borderRadius: 3, background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)" }}>
                  <div style={{ height: "100%", width: `${pct}%`, borderRadius: 3, background: color, transition: "width 0.6s ease" }} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Recurring Beliefs */}
      {topBeliefs.length > 0 && (
        <div style={{ background: cardBg, borderRadius: 16, border: `1px solid ${border}`, padding: 18, marginBottom: 14, boxShadow: isDark ? "none" : "0 2px 8px rgba(0,0,0,0.04)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
            <div style={{ width: 32, height: 32, borderRadius: 10, background: "rgba(255,59,48,0.12)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Lightbulb size={16} style={{ color: isDark ? "#FF453A" : "#FF3B30" }} />
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: text }}>Wiederkehrende Glaubenssätze</div>
              <div style={{ fontSize: 12, color: textSecondary }}>Muster, die du erkannt hast</div>
            </div>
          </div>
          {topBeliefs.map(([belief, count]) => (
            <div key={belief} style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "10px 12px", borderRadius: 10, marginBottom: 8,
              background: isDark ? "rgba(255,59,48,0.08)" : "rgba(255,59,48,0.05)",
              border: "1px solid rgba(255,59,48,0.15)",
            }}>
              <span style={{ fontSize: 13, color: isDark ? "#FF453A" : "#C0392B" }}>· {belief}</span>
              <span style={{ fontSize: 11, color: textSecondary, background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)", padding: "2px 8px", borderRadius: 980 }}>
                {count}×
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Personality Mirror */}
      {entries.length >= 3 && (() => {
        const totalWords = entries.reduce((s, e) => s + e.wordCount, 0);
        const avgWords = Math.round(totalWords / entries.length);
        const positiveRatio = entries.filter(e => e.sentiment > 0.2).length / entries.length;
        const hasBeliefs = entries.some(e => e.beliefs && e.beliefs.length > 0);
        const hasSocratic = entries.some(e => e.socraticdialog && e.socraticdialog.length > 0);
        const traits = [
          { label: "Offenheit", value: Math.min(100, Math.round((avgWords / 200) * 100)), color: isDark ? "#0A84FF" : "#007AFF", desc: avgWords > 100 ? "Du reflektierst ausführlich und tiefgründig." : "Kürzere Einträge – vielleicht mehr Raum für Tiefe?" },
          { label: "Resilienz", value: Math.round(positiveRatio * 100), color: isDark ? "#30D158" : "#34C759", desc: positiveRatio > 0.6 ? "Du behältst oft eine positive Grundhaltung." : "Du schreibst ehrlich über Herausforderungen – das ist mutig." },
          { label: "Selbstreflexion", value: Math.min(100, Math.round(((hasBeliefs ? 40 : 0) + (hasSocratic ? 40 : 0) + (entries.length > 5 ? 20 : 0)))), color: isDark ? "#BF5AF2" : "#AF52DE", desc: hasBeliefs || hasSocratic ? "Du nutzt aktiv die Tiefenanalyse-Features." : "Probiere die KI-Analyse und den Sokratischen Dialog aus." },
        ];
        return (
          <div style={{ background: cardBg, borderRadius: 16, border: `1px solid ${border}`, padding: 18, marginBottom: 14, boxShadow: isDark ? "none" : "0 2px 8px rgba(0,0,0,0.04)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
              <div style={{ width: 32, height: 32, borderRadius: 10, background: "rgba(88,86,214,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Users size={16} style={{ color: isDark ? "#5E5CE6" : "#5856D6" }} />
              </div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: text }}>Persönlichkeitsspiegel</div>
                <div style={{ fontSize: 12, color: textSecondary }}>Basierend auf deinen Einträgen</div>
              </div>
            </div>
            {traits.map(trait => (
              <div key={trait.label} style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: text }}>{trait.label}</span>
                  <span style={{ fontSize: 12, color: trait.color, fontWeight: 600 }}>{trait.value}%</span>
                </div>
                <div style={{ height: 8, borderRadius: 4, background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)", marginBottom: 4 }}>
                  <div style={{ height: "100%", width: `${trait.value}%`, borderRadius: 4, background: trait.color, transition: "width 0.8s ease" }} />
                </div>
                <div style={{ fontSize: 12, color: textSecondary, lineHeight: 1.4 }}>{trait.desc}</div>
              </div>
            ))}
          </div>
        );
      })()}

      {/* Values Alignment */}
      {entries.length >= 5 && (() => {
        const VALUES = ["Familie", "Freiheit", "Erfolg", "Gesundheit", "Liebe", "Wachstum", "Kreativität", "Sicherheit"];
        const valueMentions = VALUES.map(v => ({
          value: v,
          count: entries.filter(e => e.content.toLowerCase().includes(v.toLowerCase())).length,
        })).filter(v => v.count > 0).sort((a, b) => b.count - a.count).slice(0, 4);
        if (valueMentions.length === 0) return null;
        return (
          <div style={{ background: cardBg, borderRadius: 16, border: `1px solid ${border}`, padding: 18, marginBottom: 14, boxShadow: isDark ? "none" : "0 2px 8px rgba(0,0,0,0.04)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
              <div style={{ width: 32, height: 32, borderRadius: 10, background: "rgba(52,199,89,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Compass size={16} style={{ color: isDark ? "#30D158" : "#34C759" }} />
              </div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: text }}>Werte-Alignment</div>
                <div style={{ fontSize: 12, color: textSecondary }}>Worüber du wirklich schreibst</div>
              </div>
            </div>
            <p style={{ fontSize: 13, color: textSecondary, lineHeight: 1.6, marginBottom: 12 }}>
              Diese Werte tauchen am häufigsten in deinen Einträgen auf – ein Spiegel dessen, was dich wirklich bewegt:
            </p>
            {valueMentions.map((v, i) => {
              const colors = [accentColor, isDark ? "#30D158" : "#34C759", isDark ? "#BF5AF2" : "#AF52DE", isDark ? "#FF9F0A" : "#FF9500"];
              const c = colors[i] || accentColor;
              return (
                <div key={v.value} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 8, background: `${c}18`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Target size={13} style={{ color: c }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: text }}>{v.value}</span>
                      <span style={{ fontSize: 12, color: textSecondary }}>{v.count}× erwähnt</span>
                    </div>
                    <div style={{ height: 5, borderRadius: 3, background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)" }}>
                      <div style={{ height: "100%", width: `${Math.min(100, (v.count / entries.length) * 100)}%`, borderRadius: 3, background: c }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        );
      })()}

      {/* Badges */}
      <div style={{ background: cardBg, borderRadius: 16, border: `1px solid ${border}`, padding: 18, marginBottom: 14, boxShadow: isDark ? "none" : "0 2px 8px rgba(0,0,0,0.04)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
          <div style={{ width: 32, height: 32, borderRadius: 10, background: `${accentColor}20`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Trophy size={16} style={{ color: accentColor }} />
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: text }}>Deine Errungenschaften</div>
            <div style={{ fontSize: 12, color: textSecondary }}>{earnedBadges.length} von {BADGES.length} freigeschaltet</div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
          {BADGES.map(badge => {
            const earned = badge.condition(entries, streak);
            return (
              <div key={badge.id} style={{
                textAlign: "center", padding: "12px 8px", borderRadius: 12,
                background: earned ? `${accentColor}12` : (isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)"),
                border: `1px solid ${earned ? `${accentColor}30` : border}`,
                opacity: earned ? 1 : 0.5,
              }}>
                <div style={{ fontSize: 24, marginBottom: 4 }}>{badge.emoji}</div>
                <div style={{ fontSize: 11, fontWeight: 600, color: earned ? text : textSecondary, lineHeight: 1.3 }}>{badge.title}</div>
              </div>
            );
          })}
        </div>
      </div>

    </motion.div>
  );
}

// ── ChallengesTab ──────────────────────────────────────────────

function ChallengesTab({
  entries, isDark, accentColor, streak, cardBg, border, text, textSecondary,
}: {
  entries: JournalEntry[]; isDark: boolean; accentColor: string; streak: number;
  cardBg: string; border: string; text: string; textSecondary: string;
}) {
  const weekIdx = Math.floor(Date.now() / (7 * 24 * 60 * 60 * 1000)) % WEEKLY_CHALLENGES.length;
  const currentChallenge = WEEKLY_CHALLENGES[weekIdx];
  const challengeColor = isDark ? currentChallenge.darkColor : currentChallenge.color;

  // Progress: entries this week
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - weekStart.getDay());
  weekStart.setHours(0, 0, 0, 0);
  const entriesThisWeek = entries.filter(e => new Date(e.date) >= weekStart).length;
  const weekProgress = Math.min(7, entriesThisWeek);

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>

      {/* Current Challenge */}
      <div style={{
        background: `linear-gradient(135deg, ${challengeColor}18 0%, ${challengeColor}08 100%)`,
        borderRadius: 16, border: `1px solid ${challengeColor}30`, padding: 20, marginBottom: 14,
      }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 14, marginBottom: 16 }}>
          <div style={{ fontSize: 36 }}>{currentChallenge.emoji}</div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 600, color: challengeColor, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }}>
              Challenge der Woche
            </div>
            <div style={{ fontSize: 18, fontWeight: 700, color: text, marginBottom: 6 }}>{currentChallenge.title}</div>
            <div style={{ fontSize: 14, color: textSecondary, lineHeight: 1.6 }}>{currentChallenge.description}</div>
          </div>
        </div>

        {/* Progress */}
        <div style={{ marginBottom: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
            <span style={{ fontSize: 12, color: textSecondary }}>Fortschritt diese Woche</span>
            <span style={{ fontSize: 12, fontWeight: 600, color: challengeColor }}>{weekProgress}/7 Tage</span>
          </div>
          <div style={{ display: "flex", gap: 4 }}>
            {[1,2,3,4,5,6,7].map(day => (
              <div key={day} style={{
                flex: 1, height: 8, borderRadius: 4,
                background: day <= weekProgress ? challengeColor : (isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)"),
                transition: "background 0.3s ease",
              }} />
            ))}
          </div>
        </div>
      </div>

      {/* All Challenges */}
      <div style={{ background: cardBg, borderRadius: 16, border: `1px solid ${border}`, padding: 18, marginBottom: 14, boxShadow: isDark ? "none" : "0 2px 8px rgba(0,0,0,0.04)" }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: text, marginBottom: 14 }}>Alle Schreib-Challenges</div>
        {WEEKLY_CHALLENGES.map((challenge, i) => {
          const color = isDark ? challenge.darkColor : challenge.color;
          const isCurrent = i === weekIdx;
          return (
            <div key={challenge.id} style={{
              display: "flex", alignItems: "flex-start", gap: 12, padding: "12px 14px",
              borderRadius: 12, marginBottom: 8,
              background: isCurrent ? `${color}12` : (isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)"),
              border: `1px solid ${isCurrent ? `${color}30` : border}`,
            }}>
              <div style={{ fontSize: 24, flexShrink: 0 }}>{challenge.emoji}</div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <span style={{ fontSize: 14, fontWeight: 600, color: isCurrent ? color : text }}>{challenge.title}</span>
                  {isCurrent && (
                    <span style={{ fontSize: 10, fontWeight: 600, color: color, background: `${color}18`, padding: "2px 8px", borderRadius: 980 }}>
                      Aktuell
                    </span>
                  )}
                </div>
                <div style={{ fontSize: 12, color: textSecondary, lineHeight: 1.5 }}>{challenge.description}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Streak motivation */}
      <div style={{
        background: cardBg, borderRadius: 16, border: `1px solid ${border}`, padding: 18,
        boxShadow: isDark ? "none" : "0 2px 8px rgba(0,0,0,0.04)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ fontSize: 36 }}>🔥</div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: text, marginBottom: 4 }}>
              {streak > 0 ? `${streak}-Tage-Streak!` : "Starte deinen Streak"}
            </div>
            <div style={{ fontSize: 13, color: textSecondary, lineHeight: 1.5 }}>
              {streak === 0
                ? "Schreibe heute deinen ersten Eintrag, um deinen Streak zu beginnen."
                : streak < 7
                  ? `Noch ${7 - streak} Tage bis zum 7-Tage-Badge. Du schaffst das!`
                  : `Beeindruckend! Du hast bereits ${streak} Tage in Folge geschrieben.`}
            </div>
          </div>
        </div>
      </div>

    </motion.div>
  );
}
