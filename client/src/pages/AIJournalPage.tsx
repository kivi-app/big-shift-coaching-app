/**
 * AIJournalPage – Das intelligente KI-Tagebuch
 * Design: Apple iOS 18 "Frosted Light/Dark" – SF Pro, Apple Blue #007AFF / #0A84FF dark
 *
 * Features implementiert (nach Big Shift Konzept):
 * - Schnelleingabe mit kontextbewussten Prompts (Kategorie 01)
 * - Dynamische Reflexionsprompts + Sokratischer Dialog (Kategorie 02)
 * - Sentiment- & Emotionsanalyse mit 27 Emotionen (Kategorie 03)
 * - Mood-Timeline (Kategorie 03)
 * - Mustererkennung / Glaubenssatz-Detektor (Kategorie 04)
 * - Coaching-Interventionen nach Eintrag (Kategorie 05)
 * - Wöchentliche Zusammenfassung (Kategorie 05)
 * - Streak + Badges (Kategorie 06)
 */

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import {
  Sparkles, Mic, MicOff, Send, ChevronRight, ChevronLeft,
  Flame, Award, BookOpen, Brain, Heart, TrendingUp,
  MessageSquare, BarChart2, Calendar, Zap, X, Check,
  RefreshCw, ArrowRight, Star, AlertCircle, Info,
  ChevronDown, ChevronUp, Plus, Trash2, Eye, EyeOff,
} from "lucide-react";
import { toast } from "sonner";
import AppleSidebar from "@/components/AppleSidebar";
import DramalandPanel from "@/components/DramalandPanel";
import DramalandStatsPanel from "@/components/DramalandStatsPanel";

// ─── Types ────────────────────────────────────────────────────────────────────

type Emotion =
  | "Freude" | "Dankbarkeit" | "Neugier" | "Inspiration" | "Stolz"
  | "Liebe" | "Hoffnung" | "Zufriedenheit" | "Aufregung" | "Gelassenheit"
  | "Traurigkeit" | "Angst" | "Frustration" | "Erschöpfung" | "Einsamkeit"
  | "Wut" | "Scham" | "Enttäuschung" | "Überwältigung" | "Unsicherheit"
  | "Nostalgie" | "Sehnsucht" | "Neid" | "Schuldgefühl" | "Verwirrung"
  | "Staunen" | "Mitgefühl";

type EmotionGroup = "positiv" | "negativ" | "neutral";

interface EmotionData {
  name: Emotion;
  group: EmotionGroup;
  color: string;
  darkColor: string;
  emoji: string;
}

interface JournalEntry {
  id: string;
  date: string; // ISO
  title: string;
  content: string;
  emotions: Emotion[];
  sentiment: number; // -1 to 1
  energyLevel: number; // 1-5
  prompt?: string;
  socraticdialog?: SocraticMessage[];
  coaching?: CoachingIntervention;
  beliefs?: string[];
  tags?: string[];
  badges?: BadgeType[];
}

interface SocraticMessage {
  role: "ai" | "user";
  content: string;
}

interface CoachingIntervention {
  type: "question" | "exercise" | "reframe" | "micro_action";
  title: string;
  content: string;
  icon: string;
}

type BadgeType = "Tiefenreflexion" | "Mutiger Gedanke" | "Wachstumsmoment" | "Konsistenz" | "Durchbruch" | "Selbsterkenntnis";

interface WeeklyInsight {
  dominantEmotions: Emotion[];
  topThemes: string[];
  beliefPatterns: string[];
  progress: string;
  nextFocus: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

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
  { name: "Traurigkeit", group: "negativ", color: "#5E5CE6", darkColor: "#7D7AFF", emoji: "😢" },
  { name: "Angst", group: "negativ", color: "#FF6B6B", darkColor: "#FF6B6B", emoji: "😰" },
  { name: "Frustration", group: "negativ", color: "#FF3B30", darkColor: "#FF453A", emoji: "😤" },
  { name: "Erschöpfung", group: "negativ", color: "#8E8E93", darkColor: "#636366", emoji: "😴" },
  { name: "Einsamkeit", group: "negativ", color: "#5E5CE6", darkColor: "#7D7AFF", emoji: "🌙" },
  { name: "Wut", group: "negativ", color: "#FF3B30", darkColor: "#FF453A", emoji: "😡" },
  { name: "Scham", group: "negativ", color: "#FF2D55", darkColor: "#FF375F", emoji: "😳" },
  { name: "Enttäuschung", group: "negativ", color: "#8E8E93", darkColor: "#636366", emoji: "😞" },
  { name: "Überwältigung", group: "negativ", color: "#FF6B6B", darkColor: "#FF6B6B", emoji: "🌀" },
  { name: "Unsicherheit", group: "neutral", color: "#FF9500", darkColor: "#FF9F0A", emoji: "🤔" },
  { name: "Nostalgie", group: "neutral", color: "#AF52DE", darkColor: "#BF5AF2", emoji: "📸" },
  { name: "Sehnsucht", group: "neutral", color: "#5E5CE6", darkColor: "#7D7AFF", emoji: "🌅" },
  { name: "Neid", group: "neutral", color: "#FF9500", darkColor: "#FF9F0A", emoji: "👀" },
  { name: "Schuldgefühl", group: "neutral", color: "#FF3B30", darkColor: "#FF453A", emoji: "😔" },
  { name: "Verwirrung", group: "neutral", color: "#8E8E93", darkColor: "#636366", emoji: "😵" },
  { name: "Staunen", group: "positiv", color: "#5AC8FA", darkColor: "#64D2FF", emoji: "🤩" },
  { name: "Mitgefühl", group: "positiv", color: "#34C759", darkColor: "#30D158", emoji: "🤝" },
];

const DYNAMIC_PROMPTS = [
  "Was hat Dich heute wirklich bewegt – und warum?",
  "Welcher Moment heute verdient mehr Aufmerksamkeit?",
  "Was hättest Du heute anders machen wollen?",
  "Welche Emotion hat heute Deine Entscheidungen beeinflusst?",
  "Was hast Du heute über Dich selbst gelernt?",
  "Wo hast Du heute Grenzen gesetzt – oder nicht gesetzt?",
  "Was gibt Dir gerade Energie – und was zieht sie ab?",
  "Welcher Gedanke lässt Dich heute nicht los?",
  "Was wäre, wenn das, was Dich stört, eine Botschaft hätte?",
  "Wofür bist Du heute dankbar – auch wenn es klein erscheint?",
  "Welches Muster erkennst Du in dieser Situation?",
  "Was würde Dein zukünftiges Ich Dir heute raten?",
];

const SOCRATIC_FOLLOWUPS: Record<string, string[]> = {
  default: [
    "Was steckt tiefer hinter diesem Gefühl?",
    "Welche Annahme liegt diesem Gedanken zugrunde?",
    "Was wäre, wenn das Gegenteil wahr wäre?",
    "Wie würde ein Außenstehender diese Situation sehen?",
    "Was brauchst Du wirklich in diesem Moment?",
  ],
  angst: [
    "Was ist das Schlimmste, das wirklich passieren könnte?",
    "Wie wahrscheinlich ist dieses Szenario wirklich?",
    "Was hast Du in der Vergangenheit getan, um Ähnliches zu meistern?",
  ],
  frustration: [
    "Was genau verletzt Dich an dieser Situation?",
    "Welche Erwartung wurde nicht erfüllt?",
    "Was liegt in Deiner Kontrolle – und was nicht?",
  ],
  freude: [
    "Was hat zu diesem Moment beigetragen?",
    "Wie kannst Du mehr davon in Dein Leben bringen?",
    "Was sagt Dir diese Freude über Deine Werte?",
  ],
};

const COACHING_INTERVENTIONS: CoachingIntervention[] = [
  {
    type: "question",
    title: "Tiefere Reflexion",
    content: "Schreibe 3 Minuten lang ohne Unterbrechung darüber, was Du wirklich über diese Situation denkst – ohne Selbstzensur.",
    icon: "🔍",
  },
  {
    type: "exercise",
    title: "Atemübung",
    content: "4-7-8 Atmung: 4 Sekunden einatmen, 7 Sekunden halten, 8 Sekunden ausatmen. Dreimal wiederholen.",
    icon: "🌬️",
  },
  {
    type: "reframe",
    title: "Perspektivwechsel",
    content: "Was wäre, wenn diese Herausforderung genau das ist, was Du brauchst, um zur nächsten Version Deiner selbst zu werden?",
    icon: "🔄",
  },
  {
    type: "micro_action",
    title: "Micro-Action",
    content: "Wähle eine kleine Handlung (max. 5 Minuten), die Du heute noch umsetzen kannst, um einen Schritt vorwärts zu machen.",
    icon: "⚡",
  },
  {
    type: "question",
    title: "Glaubenssatz-Check",
    content: "Welcher limitierende Glaubenssatz könnte hinter dieser Situation stecken? Schreibe ihn auf und formuliere eine kraftvollere Alternative.",
    icon: "💡",
  },
];

// ─── Dramaland-Detektor ──────────────────────────────────────────────────────

interface DramalandPattern {
  id: string;
  thought: string;          // Dramaland-Gedanke
  markers: RegExp;          // Linguistische Marker
  color: string;            // Farbe für Markierung
  darkColor: string;
  emoji: string;
  pronoia: string;          // Erfolgsreich-Reframing
  pronoiaQuestion: string;  // Sokratische Folgefrage
}

const DRAMALAND_PATTERNS: DramalandPattern[] = [
  {
    id: "not_enough",
    thought: "Ich bin nicht gut genug",
    markers: /\b(nicht gut genug|versagt|versage|unfähig|zu dumm|zu schwach|minderwertig|schlechter als|nie schaffe|schaffe es nicht|kann nicht|bin nichts|wertlos|nutzlos|bin ein versager)\b/gi,
    color: "#FF6B6B",
    darkColor: "#FF6B6B",
    emoji: "🪞",
    pronoia: "Dein Verstand testet dich – nicht um dich zu verurteilen, sondern um dich zu stärken.",
    pronoiaQuestion: "Was wäre, wenn genau diese Herausforderung dich zu deiner nächsten Stärke führt?",
  },
  {
    id: "world_bad",
    thought: "Die Welt ist schlecht / gefährlich",
    markers: /\b(gefährlich|bedrohlich|niemand hilft|alle gegen mich|vertraue niemandem|welt ist schlecht|alles schlimm|katastrophe|zusammenbricht|hoffnungslos|sinnlos|alles verloren|niemanden|kein ausweg)\b/gi,
    color: "#FF9500",
    darkColor: "#FF9F0A",
    emoji: "🌍",
    pronoia: "Das Leben schickt dir Prüfungen, keine Strafen. Hinter jedem Sturm wartet Klarheit.",
    pronoiaQuestion: "Welche verborgene Unterstützung könnte in dieser Situation stecken?",
  },
  {
    id: "not_enough_for_all",
    thought: "Es ist nicht genug für alle da",
    markers: /\b(andere haben mehr|neid|beneiden|konkurrenz|kämpfe um|knappheit|mangel|nicht genug|zu wenig|verliere gegen|jemand anderes bekommt|mir bleibt nichts)\b/gi,
    color: "#AF52DE",
    darkColor: "#BF5AF2",
    emoji: "🌊",
    pronoia: "Fülle ist ein Bewusstseinszustand. Was du anderen gönnst, öffnet Raum für dich selbst.",
    pronoiaQuestion: "Wo erlebst du gerade Überfluss – auch wenn er sich klein anfühlt?",
  },
  {
    id: "life_struggle",
    thought: "Das Leben ist ein Kampf",
    markers: /\b(kämpfe|kämpfen|muss kämpfen|harter kampf|anstrengend|erschöpft vom kämpfen|widerstand|gegen mich|alles schwer|nichts läuft|immer schwieriger|muss mich durchsetzen|überwältigt|ausgelaugt)\b/gi,
    color: "#FF3B30",
    darkColor: "#FF453A",
    emoji: "⚔️",
    pronoia: "Was wenn das Leben nicht gegen dich kämpft, sondern mit dir trainiert?",
    pronoiaQuestion: "Welche Kraft hast du durch diesen Widerstand bereits entwickelt?",
  },
  {
    id: "meaningless",
    thought: "Alles ist sinnlos",
    markers: /\b(sinnlos|wozu|egal|macht keinen unterschied|interessiert niemanden|warum überhaupt|aufgeben|hoffnungslos|keine zukunft|nichts ändert sich|immer gleich|nie besser|nutzlos alles)\b/gi,
    color: "#5E5CE6",
    darkColor: "#7D7AFF",
    emoji: "🌑",
    pronoia: "Sinn entsteht nicht – er wird erkannt. Er war schon immer da, wartet auf deine Aufmerksamkeit.",
    pronoiaQuestion: "Was hat in deinem Leben einmal tief bedeutet – und warum?",
  },
];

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

const BADGES: Record<BadgeType, { color: string; darkColor: string; description: string; emoji: string }> = {
  "Tiefenreflexion": { color: "#5E5CE6", darkColor: "#7D7AFF", description: "Besonders tiefgründiger Eintrag", emoji: "🔮" },
  "Mutiger Gedanke": { color: "#FF9500", darkColor: "#FF9F0A", description: "Mutige Selbstreflexion", emoji: "🦁" },
  "Wachstumsmoment": { color: "#34C759", darkColor: "#30D158", description: "Erkenntnisreicher Durchbruch", emoji: "🌱" },
  "Konsistenz": { color: "#007AFF", darkColor: "#0A84FF", description: "Regelmäßiges Journaling", emoji: "🔥" },
  "Durchbruch": { color: "#FF2D55", darkColor: "#FF375F", description: "Wichtige Erkenntnis", emoji: "⚡" },
  "Selbsterkenntnis": { color: "#AF52DE", darkColor: "#BF5AF2", description: "Tiefe Selbsterkenntnis", emoji: "✨" },
};

// ─── Storage helpers ───────────────────────────────────────────────────────────

const STORAGE_KEY = "ai_journal_v1";
const STREAK_KEY = "ai_journal_streak_v1";

function loadEntries(): JournalEntry[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveEntries(entries: JournalEntry[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function loadStreak(): { current: number; lastDate: string; record: number; totalBadges: BadgeType[] } {
  try {
    return JSON.parse(localStorage.getItem(STREAK_KEY) || '{"current":0,"lastDate":"","record":0,"totalBadges":[]}');
  } catch {
    return { current: 0, lastDate: "", record: 0, totalBadges: [] };
  }
}

function updateStreak(streak: { current: number; lastDate: string; record: number; totalBadges: BadgeType[] }) {
  localStorage.setItem(STREAK_KEY, JSON.stringify(streak));
}

// ─── KI-Analyse (simuliert) ────────────────────────────────────────────────────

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

  // Deduplicate
  const unique = Array.from(new Set(detected)).slice(0, 5);
  if (unique.length === 0) {
    unique.push("Neugier");
    sentiment = 0.1;
  }

  return {
    emotions: unique,
    sentiment: Math.max(-1, Math.min(1, sentiment / Math.max(1, Object.keys(patterns).filter(p => new RegExp(p).test(lower)).length))),
  };
}

function detectBeliefs(text: string): string[] {
  const lower = text.toLowerCase();
  return BELIEF_PATTERNS.filter(belief => {
    const keywords = belief.toLowerCase().split(" ").filter(w => w.length > 3);
    return keywords.some(kw => lower.includes(kw));
  });
}

function generateCoachingIntervention(emotions: Emotion[], sentiment: number): CoachingIntervention {
  if (sentiment < -0.4) return COACHING_INTERVENTIONS[1]; // Atemübung
  if (emotions.includes("Angst") || emotions.includes("Unsicherheit")) return COACHING_INTERVENTIONS[0]; // Tiefe Reflexion
  if (emotions.includes("Frustration") || emotions.includes("Wut")) return COACHING_INTERVENTIONS[2]; // Reframe
  if (emotions.includes("Erschöpfung")) return COACHING_INTERVENTIONS[3]; // Micro-Action
  return COACHING_INTERVENTIONS[Math.floor(Math.random() * COACHING_INTERVENTIONS.length)];
}

function generateWeeklyInsight(entries: JournalEntry[]): WeeklyInsight {
  const week = entries.slice(-7);
  const allEmotions = week.flatMap(e => e.emotions);
  const emotionCount: Record<string, number> = {};
  allEmotions.forEach(e => { emotionCount[e] = (emotionCount[e] || 0) + 1; });
  const dominant = Object.entries(emotionCount).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([e]) => e as Emotion);

  const avgSentiment = week.reduce((s, e) => s + e.sentiment, 0) / Math.max(1, week.length);

  return {
    dominantEmotions: dominant,
    topThemes: ["Selbstentwicklung", "Beziehungen", "Arbeit"].slice(0, 2),
    beliefPatterns: week.flatMap(e => e.beliefs || []).slice(0, 2),
    progress: avgSentiment > 0.2 ? "Positive Entwicklung diese Woche 🌱" : avgSentiment < -0.2 ? "Herausfordernde Woche – Du hast durchgehalten 💪" : "Ausgeglichene Woche mit Tiefe",
    nextFocus: dominant[0] === "Angst" || dominant[0] === "Unsicherheit" ? "Vertrauen aufbauen" : dominant[0] === "Erschöpfung" ? "Energie & Grenzen" : "Weiter wachsen",
  };
}

function getSocraticFollowup(emotions: Emotion[]): string {
  const primaryEmotion = emotions[0]?.toLowerCase() || "default";
  const pool = SOCRATIC_FOLLOWUPS[primaryEmotion] || SOCRATIC_FOLLOWUPS.default;
  return pool[Math.floor(Math.random() * pool.length)];
}

function getDynamicPrompt(entries: JournalEntry[]): string {
  // Context-aware: rotate based on day and recent entries
  const dayOfWeek = new Date().getDay();
  const recentBeliefs = entries.slice(-3).flatMap(e => e.beliefs || []);
  if (recentBeliefs.length > 0) {
    return `Du hast zuletzt über "${recentBeliefs[0]}" nachgedacht – wie hat sich das weiterentwickelt?`;
  }
  return DYNAMIC_PROMPTS[dayOfWeek % DYNAMIC_PROMPTS.length];
}

function assignBadges(entry: JournalEntry): BadgeType[] {
  const badges: BadgeType[] = [];
  if (entry.content.length > 500) badges.push("Tiefenreflexion");
  if (entry.socraticdialog && entry.socraticdialog.length > 4) badges.push("Durchbruch");
  if (entry.beliefs && entry.beliefs.length > 0) badges.push("Selbsterkenntnis");
  if (entry.emotions.some(e => ["Angst", "Scham", "Wut"].includes(e)) && entry.content.length > 200) badges.push("Mutiger Gedanke");
  if (entry.emotions.some(e => ["Inspiration", "Hoffnung", "Staunen"].includes(e))) badges.push("Wachstumsmoment");
  return badges;
}

// ─── Sub-components ────────────────────────────────────────────────────────────

function EmotionBadge({ emotion, isDark, onRemove }: { emotion: Emotion; isDark: boolean; onRemove?: () => void }) {
  const data = EMOTIONS.find(e => e.name === emotion)!;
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
  const color = value > 0.2 ? (isDark ? "#30D158" : "#34C759") : value < -0.2 ? (isDark ? "#FF453A" : "#FF3B30") : (isDark ? "#FF9F0A" : "#FF9500");
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs" style={{ color: isDark ? "#8E8E93" : "#6D6D72" }}>Stimmung</span>
      <div className="flex-1 h-1.5 rounded-full" style={{ background: isDark ? "#3A3A3C" : "#E5E5EA" }}>
        <motion.div
          className="h-full rounded-full"
          style={{ background: color, width: `${pct}%` }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </div>
      <span className="text-xs font-medium" style={{ color }}>{value > 0.2 ? "Positiv" : value < -0.2 ? "Herausfordernd" : "Neutral"}</span>
    </div>
  );
}

function MoodTimeline({ entries, isDark }: { entries: JournalEntry[]; isDark: boolean }) {
  const recent = entries.slice(-14);
  const maxHeight = 48;
  return (
    <div>
      <div className="flex items-end gap-1 h-14">
        {recent.map((entry, i) => {
          const pct = ((entry.sentiment + 1) / 2);
          const h = Math.max(8, pct * maxHeight);
          const color = entry.sentiment > 0.2
            ? (isDark ? "#30D158" : "#34C759")
            : entry.sentiment < -0.2
              ? (isDark ? "#FF453A" : "#FF3B30")
              : (isDark ? "#FF9F0A" : "#FF9500");
          return (
            <motion.div
              key={entry.id}
              className="flex-1 rounded-t-sm cursor-pointer"
              style={{ height: h, background: color, opacity: 0.7 + (i / recent.length) * 0.3 }}
              initial={{ height: 0 }}
              animate={{ height: h }}
              transition={{ delay: i * 0.03, duration: 0.4 }}
              title={`${new Date(entry.date).toLocaleDateString("de-DE", { weekday: "short", day: "numeric" })}: ${entry.emotions[0] || ""}`}
            />
          );
        })}
        {recent.length === 0 && Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="flex-1 rounded-t-sm h-2" style={{ background: isDark ? "#3A3A3C" : "#E5E5EA" }} />
        ))}
      </div>
      <div className="flex justify-between mt-1">
        <span className="text-xs" style={{ color: isDark ? "#636366" : "#8E8E93" }}>
          {recent.length > 0 ? new Date(recent[0].date).toLocaleDateString("de-DE", { day: "numeric", month: "short" }) : ""}
        </span>
        <span className="text-xs" style={{ color: isDark ? "#636366" : "#8E8E93" }}>Heute</span>
      </div>
    </div>
  );
}

function StreakDisplay({ streak, isDark }: { streak: { current: number; record: number }; isDark: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1.5">
        <Flame size={18} style={{ color: streak.current > 0 ? "#FF9500" : (isDark ? "#636366" : "#C7C7CC") }} />
        <span className="text-2xl font-bold tabular-nums" style={{ color: isDark ? "#FFFFFF" : "#000000" }}>
          {streak.current}
        </span>
        <span className="text-sm" style={{ color: isDark ? "#8E8E93" : "#6D6D72" }}>Tage</span>
      </div>
      <div className="h-6 w-px" style={{ background: isDark ? "#3A3A3C" : "#E5E5EA" }} />
      <div className="flex items-center gap-1.5">
        <Star size={14} style={{ color: isDark ? "#FF9F0A" : "#FF9500" }} />
        <span className="text-sm" style={{ color: isDark ? "#8E8E93" : "#6D6D72" }}>Rekord: {streak.record}</span>
      </div>
    </div>
  );
}

function BadgeChip({ badge, isDark }: { badge: BadgeType; isDark: boolean }) {
  const data = BADGES[badge];
  const color = isDark ? data.darkColor : data.color;
  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
      style={{ background: `${color}22`, color, border: `1px solid ${color}44` }}
      title={data.description}
    >
      <span>{data.emoji}</span>
      <span>{badge}</span>
    </motion.div>
  );
}

function CoachingCard({ intervention, isDark, onDismiss }: { intervention: CoachingIntervention; isDark: boolean; onDismiss: () => void }) {
  const typeColors: Record<string, string> = {
    question: "#007AFF",
    exercise: "#34C759",
    reframe: "#AF52DE",
    micro_action: "#FF9500",
  };
  const color = typeColors[intervention.type] || "#007AFF";
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className="rounded-2xl p-4"
      style={{
        background: isDark ? "#1C1C1E" : "#FFFFFF",
        border: `1px solid ${color}33`,
        boxShadow: `0 0 0 1px ${color}22, 0 4px 16px rgba(0,0,0,0.08)`,
      }}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xl">{intervention.icon}</span>
          <div>
            <span className="text-xs font-semibold uppercase tracking-wide" style={{ color }}>
              KI-Coaching
            </span>
            <p className="text-sm font-semibold" style={{ color: isDark ? "#FFFFFF" : "#000000" }}>
              {intervention.title}
            </p>
          </div>
        </div>
        <button onClick={onDismiss} className="p-1 rounded-full hover:opacity-70" style={{ color: isDark ? "#636366" : "#8E8E93" }}>
          <X size={14} />
        </button>
      </div>
      <p className="text-sm leading-relaxed" style={{ color: isDark ? "#EBEBF5CC" : "#3C3C43CC" }}>
        {intervention.content}
      </p>
    </motion.div>
  );
}

function EntryCard({ entry, isDark, onClick, onDelete }: {
  entry: JournalEntry; isDark: boolean; onClick: () => void; onDelete: () => void;
}) {
  const date = new Date(entry.date);
  const isToday = date.toDateString() === new Date().toDateString();
  const sentimentColor = entry.sentiment > 0.2
    ? (isDark ? "#30D158" : "#34C759")
    : entry.sentiment < -0.2
      ? (isDark ? "#FF453A" : "#FF3B30")
      : (isDark ? "#FF9F0A" : "#FF9500");

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="rounded-2xl p-4 cursor-pointer group"
      style={{
        background: isDark ? "#1C1C1E" : "#FFFFFF",
        border: `1px solid ${isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)"}`,
        boxShadow: isDark ? "none" : "0 2px 8px rgba(0,0,0,0.04)",
      }}
      onClick={onClick}
      whileHover={{ scale: 1.005 }}
      whileTap={{ scale: 0.998 }}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            {isToday && (
              <span className="text-xs font-semibold px-1.5 py-0.5 rounded-md" style={{ background: "#007AFF22", color: "#007AFF" }}>
                Heute
              </span>
            )}
            <span className="text-xs" style={{ color: isDark ? "#636366" : "#8E8E93" }}>
              {date.toLocaleDateString("de-DE", { weekday: "short", day: "numeric", month: "short" })} · {date.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })}
            </span>
          </div>
          <h3 className="font-semibold text-sm truncate" style={{ color: isDark ? "#FFFFFF" : "#000000" }}>
            {entry.title || "Eintrag ohne Titel"}
          </h3>
          <p className="text-xs mt-0.5 line-clamp-2" style={{ color: isDark ? "#8E8E93" : "#6D6D72" }}>
            {entry.content.slice(0, 120)}{entry.content.length > 120 ? "…" : ""}
          </p>
        </div>
        <button
          onClick={e => { e.stopPropagation(); onDelete(); }}
          className="ml-2 p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ color: isDark ? "#636366" : "#8E8E93" }}
        >
          <Trash2 size={13} />
        </button>
      </div>

      {/* Emotions */}
      {entry.emotions.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {entry.emotions.slice(0, 3).map(e => (
            <EmotionBadge key={e} emotion={e} isDark={isDark} />
          ))}
          {entry.emotions.length > 3 && (
            <span className="text-xs" style={{ color: isDark ? "#636366" : "#8E8E93" }}>+{entry.emotions.length - 3}</span>
          )}
        </div>
      )}

      {/* Sentiment bar */}
      <div className="flex items-center gap-2">
        <div className="flex-1 h-1 rounded-full" style={{ background: isDark ? "#3A3A3C" : "#E5E5EA" }}>
          <div
            className="h-full rounded-full"
            style={{ width: `${((entry.sentiment + 1) / 2) * 100}%`, background: sentimentColor }}
          />
        </div>
        {entry.badges && entry.badges.length > 0 && (
          <span className="text-sm" title={entry.badges.join(", ")}>
            {BADGES[entry.badges[0]]?.emoji}
          </span>
        )}
      </div>
    </motion.div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────

export default function AIJournalPage() {
  const [, navigate] = useLocation();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  // State
  const [entries, setEntries] = useState<JournalEntry[]>(loadEntries);
  const [streak, setStreakState] = useState(loadStreak);
  const [view, setView] = useState<"dashboard" | "write" | "detail" | "insights">("dashboard");
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);

  // Write state
  const [writeTitle, setWriteTitle] = useState("");
  const [writeContent, setWriteContent] = useState("");
  const [selectedEmotions, setSelectedEmotions] = useState<Emotion[]>([]);
  const [energyLevel, setEnergyLevel] = useState(3);
  const [currentPrompt, setCurrentPrompt] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<{ emotions: Emotion[]; sentiment: number; beliefs: string[]; coaching: CoachingIntervention } | null>(null);
  const [showCoaching, setShowCoaching] = useState(false);

  // Dramaland-Detektor
  const [dramalandDetections, setDramalandDetections] = useState<{ pattern: DramalandPattern; matches: string[] }[]>([]);
  const [expandedPronoia, setExpandedPronoia] = useState<string | null>(null);
  const [showDramalandPanel, setShowDramalandPanel] = useState(false);

  // Socratic dialog
  const [socraticMessages, setSocraticMessages] = useState<SocraticMessage[]>([]);
  const [socraticInput, setSocraticInput] = useState("");
  const [showSocratic, setShowSocratic] = useState(false);
  const [isSocraticThinking, setIsSocraticThinking] = useState(false);

  // Weekly insight
  const [weeklyInsight, setWeeklyInsight] = useState<WeeklyInsight | null>(null);
  const [showWeekly, setShowWeekly] = useState(false);

  // Refs
  const contentRef = useRef<HTMLTextAreaElement>(null);
  const socraticEndRef = useRef<HTMLDivElement>(null);

  // Init
  useEffect(() => {
    setCurrentPrompt(getDynamicPrompt(entries));
    if (entries.length >= 7) {
      setWeeklyInsight(generateWeeklyInsight(entries));
    }
    // Update streak
    const today = new Date().toDateString();
    if (streak.lastDate !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const isConsecutive = streak.lastDate === yesterday.toDateString();
      const newCurrent = isConsecutive ? streak.current : 0; // Will increment on save
      const updated = { ...streak, current: newCurrent };
      setStreakState(updated);
    }
  }, []);

  useEffect(() => {
    saveEntries(entries);
  }, [entries]);

  useEffect(() => {
    socraticEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [socraticMessages]);

  // Dramaland-Erkennung in Echtzeit (debounced)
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

  // Handlers
  const handleNewEntry = useCallback(() => {
    setWriteTitle("");
    setWriteContent("");
    setSelectedEmotions([]);
    setEnergyLevel(3);
    setAnalysisResult(null);
    setShowCoaching(false);
    setSocraticMessages([]);
    setShowSocratic(false);
    setCurrentPrompt(getDynamicPrompt(entries));
    setView("write");
  }, [entries]);

  const handleAnalyze = useCallback(async () => {
    if (!writeContent.trim()) return;
    setIsAnalyzing(true);
    await new Promise(r => setTimeout(r, 1200)); // Simulate AI
    const { emotions, sentiment } = analyzeEmotions(writeContent);
    const beliefs = detectBeliefs(writeContent);
    const coaching = generateCoachingIntervention(emotions, sentiment);
    const merged = Array.from(new Set([...selectedEmotions, ...emotions])).slice(0, 5) as Emotion[];
    setSelectedEmotions(merged);
    setAnalysisResult({ emotions: merged, sentiment, beliefs, coaching });
    setShowCoaching(true);
    setIsAnalyzing(false);
    // Start socratic dialog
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
    await new Promise(r => setTimeout(r, 1000 + Math.random() * 800));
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
    const beliefs = detectBeliefs(writeContent);
    const badges = assignBadges({
      id: "", date: "", title: writeTitle, content: writeContent,
      emotions, sentiment, energyLevel, socraticdialog: socraticMessages, beliefs,
    } as JournalEntry);

    const entry: JournalEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      title: writeTitle || `Eintrag vom ${new Date().toLocaleDateString("de-DE", { day: "numeric", month: "long" })}`,
      content: writeContent,
      emotions,
      sentiment,
      energyLevel,
      prompt: currentPrompt,
      socraticdialog: socraticMessages,
      coaching: analysisResult?.coaching,
      beliefs,
      badges,
    };

    setEntries(prev => [entry, ...prev]);

    // Update streak
    const today = new Date().toDateString();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const isConsecutive = streak.lastDate === yesterday.toDateString() || streak.lastDate === today;
    const newCurrent = streak.lastDate === today ? streak.current : (isConsecutive ? streak.current + 1 : 1);
    const newRecord = Math.max(streak.record, newCurrent);
    const allBadges = [...streak.totalBadges, ...badges];
    const newStreak = { current: newCurrent, lastDate: today, record: newRecord, totalBadges: allBadges };
    setStreakState(newStreak);
    updateStreak(newStreak);

    if (badges.length > 0) {
      toast.success(`🏆 Badge erhalten: ${badges[0]}!`);
    } else {
      toast.success("Eintrag gespeichert ✓");
    }
    if (newCurrent > 1) {
      setTimeout(() => toast(`🔥 ${newCurrent} Tage in Folge!`), 800);
    }
    setView("dashboard");
  }, [writeContent, writeTitle, analysisResult, energyLevel, socraticMessages, currentPrompt, streak]);

  const handleDeleteEntry = useCallback((id: string) => {
    setEntries(prev => prev.filter(e => e.id !== id));
    toast.success("Eintrag gelöscht");
    if (view === "detail") setView("dashboard");
  }, [view]);

  // ─── Colors ──────────────────────────────────────────────────────────────────
  const bg = "var(--app-bg)";
  const cardBg = isDark ? "#2C2C2E" : "#FFFFFF";
  const text = isDark ? "#F5F5F7" : "#1D1D1F";
  const textSecondary = isDark ? "#AEAEB2" : "#6D6D72";
  const border = isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.06)";
  const { accent: themeAccent } = useThemeColor();
  const accentBlue = isDark ? themeAccent.dark : themeAccent.light;
  const inputBg = isDark ? "#3A3A3C" : "#F2F2F7";

  // ─── Render ───────────────────────────────────────────────────────────────────
  return (
    <div className="flex h-screen overflow-hidden" style={{ background: bg, fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', sans-serif" }}>
      <AppleSidebar />

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4 flex-shrink-0"
          style={{
            background: isDark ? "rgba(28,28,30,0.92)" : "rgba(242,242,247,0.92)",
            backdropFilter: "blur(20px)",
            borderBottom: `1px solid ${border}`,
          }}
        >
          <div className="flex items-center gap-3">
            {(view === "write" || view === "detail") && (
              <button
                onClick={() => setView("dashboard")}
                className="flex items-center gap-1 text-sm font-medium"
                style={{ color: accentBlue }}
              >
                <ChevronLeft size={18} />
                <span className="hidden sm:inline">Zurück</span>
              </button>
            )}
            <div>
              <h1 className="text-xl font-bold" style={{ color: text }}>
                {view === "write" ? "Neuer Eintrag" : view === "detail" ? "Eintrag" : view === "insights" ? "Insights" : "KI-Tagebuch"}
              </h1>
              {view === "dashboard" && (
                <p className="text-xs" style={{ color: textSecondary }}>
                  {entries.length} Einträge · {new Date().toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" })}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {view === "dashboard" && (
              <>
                <button
                  onClick={() => setView("insights")}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium"
                  style={{ background: `${accentBlue}18`, color: accentBlue }}
                >
                  <BarChart2 size={15} />
                  <span className="hidden sm:inline">Insights</span>
                </button>
                <button
                  onClick={handleNewEntry}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-semibold text-white"
                  style={{ background: accentBlue }}
                >
                  <Plus size={15} />
                  <span className="hidden sm:inline">Neu</span>
                </button>
              </>
            )}
            {view === "write" && (
              <button
                onClick={handleSaveEntry}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-sm font-semibold text-white"
                style={{ background: accentBlue }}
              >
                <Check size={15} />
                Speichern
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto" style={{ background: bg }}>
          <AnimatePresence mode="wait">

            {/* ── DASHBOARD ── */}
            {view === "dashboard" && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="p-4 md:p-6 space-y-5 max-w-4xl mx-auto"
              >
                {/* Streak + Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Streak */}
                  <div
                    className="rounded-2xl p-4 sm:col-span-1"
                    style={{ background: cardBg, border: `1px solid ${border}` }}
                  >
                    <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: textSecondary }}>Streak</p>
                    <StreakDisplay streak={streak} isDark={isDark} />
                    {streak.current >= 3 && (
                      <p className="text-xs mt-2" style={{ color: textSecondary }}>
                        {streak.current >= 7 ? "🔥 Unaufhaltbar!" : "💪 Weiter so!"}
                      </p>
                    )}
                  </div>

                  {/* Stats */}
                  <div
                    className="rounded-2xl p-4 sm:col-span-2 grid grid-cols-3 gap-3"
                    style={{ background: cardBg, border: `1px solid ${border}` }}
                  >
                    {[
                      { label: "Einträge", value: entries.length, icon: <BookOpen size={16} />, color: accentBlue },
                      { label: "Diese Woche", value: entries.filter(e => new Date(e.date) > new Date(Date.now() - 7 * 86400000)).length, icon: <Calendar size={16} />, color: isDark ? "#30D158" : "#34C759" },
                      { label: "Badges", value: streak.totalBadges.length, icon: <Award size={16} />, color: isDark ? "#FF9F0A" : "#FF9500" },
                    ].map(s => (
                      <div key={s.label} className="text-center">
                        <div className="flex justify-center mb-1" style={{ color: s.color }}>{s.icon}</div>
                        <p className="text-2xl font-bold tabular-nums" style={{ color: text }}>{s.value}</p>
                        <p className="text-xs" style={{ color: textSecondary }}>{s.label}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Mood Timeline */}
                {entries.length > 0 && (
                  <div className="rounded-2xl p-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: textSecondary }}>Stimmungs-Timeline</p>
                      <span className="text-xs" style={{ color: textSecondary }}>14 Tage</span>
                    </div>
                    <MoodTimeline entries={entries} isDark={isDark} />
                  </div>
                )}

                {/* Weekly Insight */}
                {weeklyInsight && (
                  <motion.div
                    className="rounded-2xl overflow-hidden"
                    style={{ background: isDark ? "#1C1C1E" : "#FFFFFF", border: `1px solid ${accentBlue}33` }}
                  >
                    <button
                      className="w-full flex items-center justify-between p-4"
                      onClick={() => setShowWeekly(!showWeekly)}
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${accentBlue}22` }}>
                          <Sparkles size={14} style={{ color: accentBlue }} />
                        </div>
                        <div className="text-left">
                          <p className="text-sm font-semibold" style={{ color: text }}>Wöchentliche KI-Zusammenfassung</p>
                          <p className="text-xs" style={{ color: textSecondary }}>{weeklyInsight.progress}</p>
                        </div>
                      </div>
                      {showWeekly ? <ChevronUp size={16} style={{ color: textSecondary }} /> : <ChevronDown size={16} style={{ color: textSecondary }} />}
                    </button>
                    <AnimatePresence>
                      {showWeekly && (
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: "auto" }}
                          exit={{ height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-4 space-y-3 border-t" style={{ borderColor: border }}>
                            <div className="pt-3">
                              <p className="text-xs font-semibold mb-1.5" style={{ color: textSecondary }}>Dominante Emotionen</p>
                              <div className="flex flex-wrap gap-1.5">
                                {weeklyInsight.dominantEmotions.map(e => <EmotionBadge key={e} emotion={e} isDark={isDark} />)}
                              </div>
                            </div>
                            {weeklyInsight.beliefPatterns.length > 0 && (
                              <div>
                                <p className="text-xs font-semibold mb-1.5" style={{ color: textSecondary }}>Erkannte Muster</p>
                                {weeklyInsight.beliefPatterns.map(b => (
                                  <div key={b} className="flex items-center gap-2 py-1">
                                    <AlertCircle size={12} style={{ color: isDark ? "#FF9F0A" : "#FF9500" }} />
                                    <span className="text-xs" style={{ color: text }}>{b}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                            <div className="flex items-center gap-2 p-3 rounded-xl" style={{ background: `${accentBlue}11` }}>
                              <ArrowRight size={14} style={{ color: accentBlue }} />
                              <p className="text-xs" style={{ color: accentBlue }}>
                                <strong>Nächster Fokus:</strong> {weeklyInsight.nextFocus}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )}

                {/* Today's Prompt */}
                <div
                  className="rounded-2xl p-4"
                  style={{ background: `${accentBlue}11`, border: `1px solid ${accentBlue}22` }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: `${accentBlue}22` }}>
                        <Brain size={14} style={{ color: accentBlue }} />
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: accentBlue }}>Heutiger Impuls</p>
                        <p className="text-sm font-medium leading-relaxed" style={{ color: text }}>{currentPrompt}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setCurrentPrompt(DYNAMIC_PROMPTS[Math.floor(Math.random() * DYNAMIC_PROMPTS.length)])}
                      className="ml-2 p-1.5 rounded-lg hover:opacity-70"
                      style={{ color: accentBlue }}
                    >
                      <RefreshCw size={14} />
                    </button>
                  </div>
                  <button
                    onClick={handleNewEntry}
                    className="mt-3 flex items-center gap-1.5 text-sm font-semibold"
                    style={{ color: accentBlue }}
                  >
                    Jetzt schreiben <ChevronRight size={15} />
                  </button>
                </div>

                {/* Entries */}
                {entries.length > 0 ? (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: textSecondary }}>Einträge</p>
                    <div className="space-y-2">
                      <AnimatePresence>
                        {entries.map(entry => (
                          <EntryCard
                            key={entry.id}
                            entry={entry}
                            isDark={isDark}
                            onClick={() => { setSelectedEntry(entry); setView("detail"); }}
                            onDelete={() => handleDeleteEntry(entry.id)}
                          />
                        ))}
                      </AnimatePresence>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ background: `${accentBlue}18` }}>
                      <BookOpen size={28} style={{ color: accentBlue }} />
                    </div>
                    <p className="font-semibold mb-1" style={{ color: text }}>Dein KI-Tagebuch wartet</p>
                    <p className="text-sm mb-4" style={{ color: textSecondary }}>Schreibe Deinen ersten Eintrag und lass die KI Dir helfen, tiefer zu reflektieren.</p>
                    <button
                      onClick={handleNewEntry}
                      className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
                      style={{ background: accentBlue }}
                    >
                      Ersten Eintrag schreiben
                    </button>
                  </div>
                )}
              </motion.div>
            )}

            {/* ── WRITE ── */}
            {view === "write" && (
              <motion.div
                key="write"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="p-4 md:p-6 max-w-3xl mx-auto space-y-4"
              >
                {/* Prompt Banner */}
                <div
                  className="rounded-2xl p-4"
                  style={{ background: `${accentBlue}11`, border: `1px solid ${accentBlue}22` }}
                >
                  <div className="flex items-start gap-2">
                    <Sparkles size={15} style={{ color: accentBlue }} className="mt-0.5 flex-shrink-0" />
                    <p className="text-sm font-medium leading-relaxed" style={{ color: text }}>{currentPrompt}</p>
                    <button
                      onClick={() => setCurrentPrompt(DYNAMIC_PROMPTS[Math.floor(Math.random() * DYNAMIC_PROMPTS.length)])}
                      className="flex-shrink-0 p-1 rounded-lg hover:opacity-70"
                      style={{ color: accentBlue }}
                    >
                      <RefreshCw size={13} />
                    </button>
                  </div>
                </div>

                {/* Title */}
                <input
                  type="text"
                  placeholder="Titel (optional)"
                  value={writeTitle}
                  onChange={e => setWriteTitle(e.target.value)}
                  className="w-full text-xl font-bold outline-none bg-transparent"
                  style={{ color: text, caretColor: accentBlue }}
                />

                {/* Content */}
                <textarea
                  ref={contentRef}
                  placeholder="Was bewegst Du heute? Schreibe frei – die KI analysiert und begleitet Dich..."
                  value={writeContent}
                  onChange={e => setWriteContent(e.target.value)}
                  className="w-full min-h-48 resize-none outline-none bg-transparent text-sm leading-relaxed"
                  style={{ color: text, caretColor: accentBlue }}
                />

                {/* Energy Level */}
                <div className="rounded-2xl p-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <p className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: textSecondary }}>Energielevel</p>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map(level => {
                      const colors = ["#FF3B30", "#FF9500", "#FFCC00", "#34C759", "#007AFF"];
                      const labels = ["😴", "😔", "😐", "😊", "⚡"];
                      const isActive = energyLevel >= level;
                      return (
                        <button
                          key={level}
                          onClick={() => setEnergyLevel(level)}
                          className="flex-1 py-2 rounded-xl text-lg transition-all"
                          style={{
                            background: isActive ? `${colors[level - 1]}22` : (isDark ? "#2C2C2E" : "#F2F2F7"),
                            border: `1px solid ${isActive ? colors[level - 1] : "transparent"}`,
                          }}
                        >
                          {labels[level - 1]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* ── Dramaland-Detektor Panel ── */}
                <AnimatePresence>
                  {showDramalandPanel && dramalandDetections.length > 0 && (
                    <DramalandPanel
                      detections={dramalandDetections}
                      isDark={isDark}
                      accentBlue={accentBlue}
                      onClose={() => setShowDramalandPanel(false)}
                      journalText={writeContent}
                    />
                  )}
                </AnimatePresence>

                {/* Emotion selector */}
                <div className="rounded-2xl p-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <p className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: textSecondary }}>
                    Emotionen wählen (oder KI analysieren lassen)
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {EMOTIONS.slice(0, 18).map(e => {
                      const isSelected = selectedEmotions.includes(e.name);
                      const color = isDark ? e.darkColor : e.color;
                      return (
                        <button
                          key={e.name}
                          onClick={() => {
                            setSelectedEmotions(prev =>
                              isSelected ? prev.filter(x => x !== e.name) : [...prev, e.name].slice(0, 5)
                            );
                          }}
                          className="flex items-center gap-1 px-2 py-1 rounded-full text-xs transition-all"
                          style={{
                            background: isSelected ? `${color}22` : (isDark ? "#2C2C2E" : "#F2F2F7"),
                            color: isSelected ? color : textSecondary,
                            border: `1px solid ${isSelected ? color : "transparent"}`,
                          }}
                        >
                          {e.emoji} {e.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Analyze button */}
                {writeContent.trim().length > 30 && !analysisResult && (
                  <motion.button
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    onClick={handleAnalyze}
                    disabled={isAnalyzing}
                    className="w-full py-3 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2"
                    style={{ background: isDark ? "#2C2C2E" : "#F2F2F7", color: accentBlue }}
                  >
                    {isAnalyzing ? (
                      <>
                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                          <RefreshCw size={15} />
                        </motion.div>
                        KI analysiert…
                      </>
                    ) : (
                      <>
                        <Sparkles size={15} />
                        KI-Analyse starten
                      </>
                    )}
                  </motion.button>
                )}

                {/* Analysis result */}
                <AnimatePresence>
                  {analysisResult && (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="rounded-2xl p-4 space-y-3"
                      style={{ background: cardBg, border: `1px solid ${border}` }}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <Sparkles size={14} style={{ color: accentBlue }} />
                        <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: accentBlue }}>KI-Analyse</p>
                      </div>
                      <SentimentBar value={analysisResult.sentiment} isDark={isDark} />
                      <div>
                        <p className="text-xs mb-1.5" style={{ color: textSecondary }}>Erkannte Emotionen</p>
                        <div className="flex flex-wrap gap-1.5">
                          {analysisResult.emotions.map(e => <EmotionBadge key={e} emotion={e} isDark={isDark} />)}
                        </div>
                      </div>
                      {analysisResult.beliefs.length > 0 && (
                        <div className="p-3 rounded-xl" style={{ background: isDark ? "#3A3A3C" : "#F2F2F7" }}>
                          <div className="flex items-center gap-1.5 mb-1.5">
                            <AlertCircle size={13} style={{ color: isDark ? "#FF9F0A" : "#FF9500" }} />
                            <p className="text-xs font-semibold" style={{ color: isDark ? "#FF9F0A" : "#FF9500" }}>Mögliche Glaubenssätze</p>
                          </div>
                          {analysisResult.beliefs.map(b => (
                            <p key={b} className="text-xs italic" style={{ color: textSecondary }}>„{b}"</p>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Coaching intervention */}
                <AnimatePresence>
                  {showCoaching && analysisResult && (
                    <CoachingCard
                      intervention={analysisResult.coaching}
                      isDark={isDark}
                      onDismiss={() => setShowCoaching(false)}
                    />
                  )}
                </AnimatePresence>

                {/* Socratic Dialog */}
                <AnimatePresence>
                  {showSocratic && (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="rounded-2xl overflow-hidden"
                      style={{ background: cardBg, border: `1px solid ${border}` }}
                    >
                      <div className="flex items-center gap-2 px-4 py-3 border-b" style={{ borderColor: border }}>
                        <MessageSquare size={14} style={{ color: accentBlue }} />
                        <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: accentBlue }}>
                          Sokratischer Dialog
                        </p>
                        <span className="text-xs ml-auto" style={{ color: textSecondary }}>KI-Coach</span>
                      </div>
                      <div className="p-4 space-y-3 max-h-64 overflow-y-auto">
                        {socraticMessages.map((msg, i) => (
                          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                            <div
                              className="max-w-xs px-3 py-2 rounded-2xl text-sm"
                              style={{
                                background: msg.role === "user" ? accentBlue : (isDark ? "#2C2C2E" : "#F2F2F7"),
                                color: msg.role === "user" ? "#FFFFFF" : text,
                                borderRadius: msg.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                              }}
                            >
                              {msg.content}
                            </div>
                          </div>
                        ))}
                        {isSocraticThinking && (
                          <div className="flex justify-start">
                            <div className="px-3 py-2 rounded-2xl flex gap-1" style={{ background: isDark ? "#2C2C2E" : "#F2F2F7" }}>
                              {[0, 1, 2].map(i => (
                                <motion.div
                                  key={i}
                                  className="w-1.5 h-1.5 rounded-full"
                                  style={{ background: textSecondary }}
                                  animate={{ opacity: [0.3, 1, 0.3] }}
                                  transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
                                />
                              ))}
                            </div>
                          </div>
                        )}
                        <div ref={socraticEndRef} />
                      </div>
                      <div className="px-3 pb-3 flex gap-2">
                        <input
                          type="text"
                          placeholder="Antworte dem Coach…"
                          value={socraticInput}
                          onChange={e => setSocraticInput(e.target.value)}
                          onKeyDown={e => e.key === "Enter" && handleSocraticSend()}
                          className="flex-1 px-3 py-2 rounded-xl text-sm outline-none"
                          style={{ background: inputBg, color: text }}
                        />
                        <button
                          onClick={handleSocraticSend}
                          disabled={!socraticInput.trim()}
                          className="w-8 h-8 rounded-xl flex items-center justify-center"
                          style={{ background: socraticInput.trim() ? accentBlue : (isDark ? "#2C2C2E" : "#E5E5EA") }}
                        >
                          <Send size={13} style={{ color: socraticInput.trim() ? "#FFFFFF" : textSecondary }} />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}

            {/* ── DETAIL ── */}
            {view === "detail" && selectedEntry && (
              <motion.div
                key="detail"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="p-4 md:p-6 max-w-3xl mx-auto space-y-4"
              >
                <div>
                  <p className="text-xs mb-1" style={{ color: textSecondary }}>
                    {new Date(selectedEntry.date).toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long", year: "numeric" })} · {new Date(selectedEntry.date).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })}
                  </p>
                  <h2 className="text-2xl font-bold" style={{ color: text }}>{selectedEntry.title}</h2>
                </div>

                {/* Badges */}
                {selectedEntry.badges && selectedEntry.badges.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {selectedEntry.badges.map(b => <BadgeChip key={b} badge={b} isDark={isDark} />)}
                  </div>
                )}

                {/* Emotions + Sentiment */}
                <div className="rounded-2xl p-4 space-y-3" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <SentimentBar value={selectedEntry.sentiment} isDark={isDark} />
                  <div className="flex flex-wrap gap-1.5">
                    {selectedEntry.emotions.map(e => <EmotionBadge key={e} emotion={e} isDark={isDark} />)}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs" style={{ color: textSecondary }}>Energie:</span>
                    {["😴", "😔", "😐", "😊", "⚡"].slice(0, selectedEntry.energyLevel).map((emoji, i) => (
                      <span key={i} className="text-sm">{emoji}</span>
                    ))}
                  </div>
                </div>

                {/* Prompt */}
                {selectedEntry.prompt && (
                  <div className="rounded-2xl p-3" style={{ background: `${accentBlue}11`, border: `1px solid ${accentBlue}22` }}>
                    <p className="text-xs font-semibold mb-1" style={{ color: accentBlue }}>Impuls</p>
                    <p className="text-sm italic" style={{ color: text }}>{selectedEntry.prompt}</p>
                  </div>
                )}

                {/* Content */}
                <div className="rounded-2xl p-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: text }}>{selectedEntry.content}</p>
                </div>

                {/* Beliefs */}
                {selectedEntry.beliefs && selectedEntry.beliefs.length > 0 && (
                  <div className="rounded-2xl p-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
                    <div className="flex items-center gap-2 mb-2">
                      <AlertCircle size={14} style={{ color: isDark ? "#FF9F0A" : "#FF9500" }} />
                      <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: isDark ? "#FF9F0A" : "#FF9500" }}>Erkannte Glaubenssätze</p>
                    </div>
                    {selectedEntry.beliefs.map(b => (
                      <p key={b} className="text-sm italic py-1" style={{ color: text }}>„{b}"</p>
                    ))}
                  </div>
                )}

                {/* Coaching */}
                {selectedEntry.coaching && (
                  <div className="rounded-2xl p-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-lg">{selectedEntry.coaching.icon}</span>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: accentBlue }}>KI-Coaching</p>
                        <p className="text-sm font-semibold" style={{ color: text }}>{selectedEntry.coaching.title}</p>
                      </div>
                    </div>
                    <p className="text-sm leading-relaxed" style={{ color: textSecondary }}>{selectedEntry.coaching.content}</p>
                  </div>
                )}

                {/* Socratic dialog */}
                {selectedEntry.socraticdialog && selectedEntry.socraticdialog.length > 0 && (
                  <div className="rounded-2xl overflow-hidden" style={{ background: cardBg, border: `1px solid ${border}` }}>
                    <div className="flex items-center gap-2 px-4 py-3 border-b" style={{ borderColor: border }}>
                      <MessageSquare size={14} style={{ color: accentBlue }} />
                      <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: accentBlue }}>Sokratischer Dialog</p>
                    </div>
                    <div className="p-4 space-y-3">
                      {selectedEntry.socraticdialog.map((msg, i) => (
                        <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                          <div
                            className="max-w-xs px-3 py-2 rounded-2xl text-sm"
                            style={{
                              background: msg.role === "user" ? accentBlue : (isDark ? "#2C2C2E" : "#F2F2F7"),
                              color: msg.role === "user" ? "#FFFFFF" : text,
                              borderRadius: msg.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                            }}
                          >
                            {msg.content}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Delete */}
                <button
                  onClick={() => handleDeleteEntry(selectedEntry.id)}
                  className="w-full py-3 rounded-2xl text-sm font-medium flex items-center justify-center gap-2"
                  style={{ background: isDark ? "#2C2C2E" : "#F2F2F7", color: isDark ? "#FF453A" : "#FF3B30" }}
                >
                  <Trash2 size={15} />
                  Eintrag löschen
                </button>
              </motion.div>
            )}

            {/* ── INSIGHTS ── */}
            {view === "insights" && (
              <motion.div
                key="insights"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="p-4 md:p-6 max-w-4xl mx-auto space-y-5"
              >
                <button
                  onClick={() => setView("dashboard")}
                  className="flex items-center gap-1 text-sm font-medium mb-2"
                  style={{ color: accentBlue }}
                >
                  <ChevronLeft size={16} /> Zurück
                </button>

                {entries.length === 0 ? (
                  <div className="text-center py-12">
                    <BarChart2 size={40} className="mx-auto mb-3" style={{ color: textSecondary }} />
                    <p style={{ color: textSecondary }}>Noch keine Daten für Insights.</p>
                  </div>
                ) : (
                  <>
                    {/* Emotion distribution */}
                    <div className="rounded-2xl p-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
                      <p className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: textSecondary }}>Emotionsverteilung</p>
                      {(() => {
                        const counts: Record<string, number> = {};
                        entries.flatMap(e => e.emotions).forEach(e => { counts[e] = (counts[e] || 0) + 1; });
                        const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 8);
                        const max = sorted[0]?.[1] || 1;
                        return sorted.map(([name, count]) => {
                          const data = EMOTIONS.find(e => e.name === name);
                          const color = isDark ? (data?.darkColor || "#8E8E93") : (data?.color || "#8E8E93");
                          return (
                            <div key={name} className="flex items-center gap-3 mb-2">
                              <span className="text-sm w-4">{data?.emoji}</span>
                              <span className="text-xs w-24 truncate" style={{ color: text }}>{name}</span>
                              <div className="flex-1 h-2 rounded-full" style={{ background: isDark ? "#3A3A3C" : "#E5E5EA" }}>
                                <motion.div
                                  className="h-full rounded-full"
                                  style={{ background: color }}
                                  initial={{ width: 0 }}
                                  animate={{ width: `${(count / max) * 100}%` }}
                                  transition={{ duration: 0.6, delay: 0.1 }}
                                />
                              </div>
                              <span className="text-xs w-4 text-right" style={{ color: textSecondary }}>{count}</span>
                            </div>
                          );
                        });
                      })()}
                    </div>

                    {/* Mood Timeline full */}
                    <div className="rounded-2xl p-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
                      <p className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: textSecondary }}>Stimmungs-Verlauf</p>
                      <MoodTimeline entries={entries} isDark={isDark} />
                    </div>

                    {/* Beliefs detected */}
                    {(() => {
                      const allBeliefs = entries.flatMap(e => e.beliefs || []);
                      const counts: Record<string, number> = {};
                      allBeliefs.forEach(b => { counts[b] = (counts[b] || 0) + 1; });
                      const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
                      if (sorted.length === 0) return null;
                      return (
                        <div className="rounded-2xl p-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
                          <div className="flex items-center gap-2 mb-3">
                            <AlertCircle size={14} style={{ color: isDark ? "#FF9F0A" : "#FF9500" }} />
                            <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: isDark ? "#FF9F0A" : "#FF9500" }}>Glaubenssatz-Detektor</p>
                          </div>
                          {sorted.map(([belief, count]) => (
                            <div key={belief} className="flex items-center justify-between py-2 border-b last:border-0" style={{ borderColor: border }}>
                              <p className="text-sm italic" style={{ color: text }}>„{belief}"</p>
                              <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: isDark ? "#3A3A3C" : "#F2F2F7", color: textSecondary }}>
                                {count}×
                              </span>
                            </div>
                          ))}
                        </div>
                      );
                    })()}

                    {/* Dramaland-Statistik */}
                    <DramalandStatsPanel />

                    {/* All badges earned */}
                    {streak.totalBadges.length > 0 && (
                      <div className="rounded-2xl p-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
                        <p className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: textSecondary }}>Errungene Badges</p>
                        <div className="flex flex-wrap gap-2">
                          {Array.from(new Set(streak.totalBadges)).map(b => <BadgeChip key={b} badge={b} isDark={isDark} />)}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
