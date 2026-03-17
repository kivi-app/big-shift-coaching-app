/**
 * InterviewPage – Kennenlernen-Interview
 * Der Coach lernt den Coachee kennen – 5 Phasen, 60+ Fragen.
 * KI-gestützte Übergänge, localStorage-Persistenz, Lebensrad nach Phase 2.
 */

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import {
  ChevronLeft,
  SkipForward,
  Send,
  RotateCcw,
  User,
  Loader2,
  CheckCircle2,
  PieChart,
} from "lucide-react";
import AppleSidebar from "@/components/AppleSidebar";
import { toast } from "sonner";

// ── Types ─────────────────────────────────────────────────────────────────────

type InputType = "text" | "textarea" | "scale" | "choice" | "yesno";

interface Choice {
  value: string;
  label: string;
}

interface InterviewQuestion {
  id: string;
  phase: 1 | 2 | 3 | 4 | 5;
  section?: string;
  text: string;
  subtext?: string;
  inputType: InputType;
  choices?: Choice[];
  storeKey: string;
  isWheelScore?: boolean;
  wheelCategory?: string;
  skipable?: boolean;
  condition?: (profile: InterviewProfile) => boolean;
}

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
  wheelOfLife?: WheelScores;
  currentQIndex?: number;
  lastUpdated?: string;
  completedPhases?: number[];
}

type MessageRole = "bot" | "user" | "system" | "wheel";

interface ChatMessage {
  id: string;
  role: MessageRole;
  text?: string;
  wheelScores?: WheelScores;
  timestamp: number;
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

// ── Question Catalog ──────────────────────────────────────────────────────────

const QUESTIONS: InterviewQuestion[] = [
  // ── PHASE 1: Ankommen ────────────────────────────────────────────────────
  {
    id: "p1q1", phase: 1, section: "Ankommen",
    text: "Wie soll ich dich nennen?",
    inputType: "text", storeKey: "name", skipable: false,
  },
  {
    id: "p1q2", phase: 1,
    text: "Was hat dich hierher gebracht?",
    inputType: "textarea", storeKey: "motivation", skipable: true,
  },
  {
    id: "p1q3", phase: 1,
    text: "Hast du schon einmal mit einem Coach gearbeitet – menschlich oder KI?",
    inputType: "text", storeKey: "coachingExperience", skipable: true,
  },
  {
    id: "p1q4", phase: 1,
    text: "Was wäre für dich ein Zeichen, dass unsere Zusammenarbeit es wert war?",
    inputType: "textarea", storeKey: "successSign", skipable: true,
  },
  {
    id: "p1q5", phase: 1,
    text: "Wie soll ich mit dir umgehen?",
    subtext: "Ich frage, damit ich mich von Anfang an auf dich einstelle.",
    inputType: "choice",
    choices: [
      { value: "gentle",     label: "Sanft & ermutigend" },
      { value: "direct",     label: "Direkt & klar" },
      { value: "challenging", label: "Auch mal unbequem" },
    ],
    storeKey: "coachingStyle", skipable: true,
  },

  // ── PHASE 2: Lebensrad ────────────────────────────────────────────────────
  // 1 — Partnerschaft
  {
    id: "p2q1", phase: 2, section: "Partnerschaft",
    text: "Bist du gerade in einer Beziehung?",
    inputType: "yesno", storeKey: "hasPartner", skipable: true,
  },
  {
    id: "p2q2", phase: 2, section: "Partnerschaft",
    text: "Wie heißt dein Partner / deine Partnerin?",
    inputType: "text", storeKey: "partnerName", skipable: true,
    condition: (p) => p["hasPartner"] === "ja",
  },
  {
    id: "p2q3", phase: 2, section: "Partnerschaft",
    text: "Wie würdest du deine Beziehung gerade beschreiben – in einem Satz?",
    inputType: "textarea", storeKey: "partnershipDesc", skipable: true,
    condition: (p) => p["hasPartner"] === "ja",
  },
  {
    id: "p2q4", phase: 2, section: "Partnerschaft",
    text: "Ist das gerade okay für dich – oder wünschst du dir einen Partner?",
    inputType: "text", storeKey: "singleFeeling", skipable: true,
    condition: (p) => p["hasPartner"] === "nein",
  },
  {
    id: "p2q5", phase: 2, section: "Partnerschaft",
    text: "Skala 1–10: Wie zufrieden bist du mit deiner Partnerschaft – oder deinem Single-Leben?",
    inputType: "scale", storeKey: "wheelPartnership",
    isWheelScore: true, wheelCategory: "partnership", skipable: false,
  },

  // 2 — Familie & Freunde
  {
    id: "p2q6", phase: 2, section: "Familie & Freunde",
    text: "Hast du Kinder?",
    inputType: "yesno", storeKey: "hasChildren", skipable: true,
  },
  {
    id: "p2q7", phase: 2, section: "Familie & Freunde",
    text: "Wie heißen sie und wie alt sind sie?",
    inputType: "text", storeKey: "childrenDetails", skipable: true,
    condition: (p) => p["hasChildren"] === "ja",
  },
  {
    id: "p2q8", phase: 2, section: "Familie & Freunde",
    text: "Gibt es Menschen in deinem Leben, die dir gerade besonders wichtig sind?",
    inputType: "textarea", storeKey: "importantPeople", skipable: true,
  },
  {
    id: "p2q9", phase: 2, section: "Familie & Freunde",
    text: "Und gibt es Beziehungen, die dich belasten oder herausfordern?",
    subtext: "Du kannst das so allgemein oder konkret halten, wie du möchtest.",
    inputType: "textarea", storeKey: "challengingRelationships", skipable: true,
  },
  {
    id: "p2q10", phase: 2, section: "Familie & Freunde",
    text: "Skala 1–10: Wie zufrieden bist du mit deinen Beziehungen zu Familie und Freunden?",
    inputType: "scale", storeKey: "wheelFamilyFriends",
    isWheelScore: true, wheelCategory: "familyFriends", skipable: false,
  },

  // 3 — Gesundheit
  {
    id: "p2q11", phase: 2, section: "Gesundheit",
    text: "Wie geht es dir körperlich gerade?",
    inputType: "text", storeKey: "healthStatus", skipable: true,
  },
  {
    id: "p2q12", phase: 2, section: "Gesundheit",
    text: "Gibt es gesundheitliche Themen, die dein Leben gerade beeinflussen?",
    subtext: "Chronische Beschwerden, Schlafprobleme, Erschöpfung – alles zählt.",
    inputType: "textarea", storeKey: "healthTopics", skipable: true,
  },
  {
    id: "p2q13", phase: 2, section: "Gesundheit",
    text: "Hast du Routinen, die dir gut tun – Bewegung, Sport, Ernährung?",
    inputType: "text", storeKey: "healthRoutines", skipable: true,
  },
  {
    id: "p2q14", phase: 2, section: "Gesundheit",
    text: "Wie gut schläfst du?",
    inputType: "text", storeKey: "sleep", skipable: true,
  },
  {
    id: "p2q15", phase: 2, section: "Gesundheit",
    text: "Skala 1–10: Wie zufrieden bist du mit deiner Gesundheit?",
    inputType: "scale", storeKey: "wheelHealth",
    isWheelScore: true, wheelCategory: "health", skipable: false,
  },

  // 4 — Karriere
  {
    id: "p2q16", phase: 2, section: "Karriere",
    text: "Was machst du beruflich?",
    inputType: "text", storeKey: "profession", skipable: true,
  },
  {
    id: "p2q17", phase: 2, section: "Karriere",
    text: "Bist du angestellt, selbständig oder irgendwo dazwischen?",
    inputType: "choice",
    choices: [
      { value: "employed",    label: "Angestellt" },
      { value: "selfEmployed", label: "Selbständig" },
      { value: "mixed",       label: "Gemischt" },
    ],
    storeKey: "workSituation", skipable: true,
  },
  {
    id: "p2q18", phase: 2, section: "Karriere",
    text: "Arbeitest du gerade an einem Projekt, das dir besonders wichtig ist?",
    inputType: "textarea", storeKey: "projects", skipable: true,
  },
  {
    id: "p2q19", phase: 2, section: "Karriere",
    text: "Was nervt dich am meisten an deiner Arbeitssituation – und was macht dir am meisten Freude?",
    inputType: "textarea", storeKey: "careerAssessment", skipable: true,
  },
  {
    id: "p2q20", phase: 2, section: "Karriere",
    text: "Skala 1–10: Wie zufrieden bist du mit deiner Karrieresituation?",
    inputType: "scale", storeKey: "wheelCareer",
    isWheelScore: true, wheelCategory: "career", skipable: false,
  },

  // 5 — Finanzen
  {
    id: "p2q21", phase: 2, section: "Finanzen",
    text: "Wie steht es finanziell – fühlst du dich sicher, eng, oder irgendwo dazwischen?",
    inputType: "text", storeKey: "financesStatus", skipable: true,
  },
  {
    id: "p2q22", phase: 2, section: "Finanzen",
    text: "Gibt es ein finanzielles Thema, das dich gerade beschäftigt?",
    inputType: "textarea", storeKey: "financialTopic", skipable: true,
  },
  {
    id: "p2q23", phase: 2, section: "Finanzen",
    text: "Skala 1–10: Wie zufrieden bist du mit deiner finanziellen Situation?",
    inputType: "scale", storeKey: "wheelFinances",
    isWheelScore: true, wheelCategory: "finances", skipable: false,
  },

  // 6 — Freizeit & Genuss
  {
    id: "p2q24", phase: 2, section: "Freizeit & Genuss",
    text: "Was machst du, wenn du abschalten willst?",
    inputType: "text", storeKey: "leisure", skipable: true,
  },
  {
    id: "p2q25", phase: 2, section: "Freizeit & Genuss",
    text: "Hast du ein Hobby oder eine Leidenschaft, die dir echte Freude bringt?",
    inputType: "text", storeKey: "hobbies", skipable: true,
  },
  {
    id: "p2q26", phase: 2, section: "Freizeit & Genuss",
    text: "Kommt Spaß in deinem Alltag gerade zu kurz – oder ist genug Raum für Genuss?",
    inputType: "text", storeKey: "funBalance", skipable: true,
  },
  {
    id: "p2q27", phase: 2, section: "Freizeit & Genuss",
    text: "Skala 1–10: Wie zufrieden bist du mit der Freizeit und dem Genuss, den du dir gönnst?",
    inputType: "scale", storeKey: "wheelLeisure",
    isWheelScore: true, wheelCategory: "leisureFun", skipable: false,
  },

  // 7 — Spiritualität
  {
    id: "p2q28", phase: 2, section: "Spiritualität & Innere Verbindung",
    text: "Spielen Themen wie Spiritualität, Glaube oder innere Arbeit eine Rolle in deinem Leben?",
    subtext: "Offene Frage – kein Richtig oder Falsch.",
    inputType: "text", storeKey: "spiritualityRole", skipable: true,
  },
  {
    id: "p2q29", phase: 2, section: "Spiritualität & Innere Verbindung",
    text: "Wie sieht das in deinem Alltag aus?",
    inputType: "text", storeKey: "spiritualPractice", skipable: true,
  },
  {
    id: "p2q30", phase: 2, section: "Spiritualität & Innere Verbindung",
    text: "Hast du so etwas wie eine innere Stimme, auf die du hörst – oder ist dir das eher fremd?",
    inputType: "text", storeKey: "innerConnection", skipable: true,
  },
  {
    id: "p2q31", phase: 2, section: "Spiritualität & Innere Verbindung",
    text: "Skala 1–10: Wie zufrieden bist du mit deinem Zugang zu dir selbst – zu deiner inneren Welt?",
    inputType: "scale", storeKey: "wheelSpirituality",
    isWheelScore: true, wheelCategory: "spirituality", skipable: false,
  },

  // 8 — Wohlbefinden
  {
    id: "p2q32", phase: 2, section: "Wohlbefinden",
    text: "Wenn du dein aktuelles Lebensgefühl in einem Wort beschreiben müsstest – welches wäre das?",
    inputType: "text", storeKey: "moodWord", skipable: true,
  },
  {
    id: "p2q33", phase: 2, section: "Wohlbefinden",
    text: "Gibt es ein Gefühl, das dich gerade viel begleitet? (z.B. Unruhe, Erschöpfung, Aufbruch, Leere)",
    inputType: "text", storeKey: "emotionalTheme", skipable: true,
  },
  {
    id: "p2q34", phase: 2, section: "Wohlbefinden",
    text: "Wie gut kannst du dich gerade emotional regulieren – also nach stressigen Momenten wieder herunterkommen?",
    inputType: "text", storeKey: "emotionalRegulation", skipable: true,
  },
  {
    id: "p2q35", phase: 2, section: "Wohlbefinden",
    text: "Skala 1–10: Wie zufrieden bist du mit deinem emotionalen und mentalen Wohlbefinden?",
    inputType: "scale", storeKey: "wheelWellbeing",
    isWheelScore: true, wheelCategory: "wellbeing", skipable: false,
  },

  // 9 — Umgebung
  {
    id: "p2q36", phase: 2, section: "Umgebung & Wohnen",
    text: "Fühlst du dich wohl dort, wo du lebst?",
    inputType: "text", storeKey: "livingSituation", skipable: true,
  },
  {
    id: "p2q37", phase: 2, section: "Umgebung & Wohnen",
    text: "Gibt es etwas an deiner Umgebung, das du gerne ändern würdest?",
    inputType: "text", storeKey: "environmentWish", skipable: true,
  },
  {
    id: "p2q38", phase: 2, section: "Umgebung & Wohnen",
    text: "Skala 1–10: Wie zufrieden bist du mit deiner Wohnumgebung?",
    inputType: "scale", storeKey: "wheelEnvironment",
    isWheelScore: true, wheelCategory: "environment", skipable: false,
  },

  // ── PHASE 3: Innere Erfahrung ─────────────────────────────────────────────
  {
    id: "p3q1", phase: 3,
    text: "Wie gut hast du normalerweise Zugang zu deinen Gefühlen – kommt das leicht, oder merkst du oft erst spät, wie es dir wirklich geht?",
    inputType: "text", storeKey: "emotionalAccess", skipable: true,
  },
  {
    id: "p3q2", phase: 3,
    text: "Gibt es Situationen, in denen du regelmäßig getriggert wirst – wo du stärker reagierst, als du eigentlich möchtest?",
    inputType: "textarea", storeKey: "triggers", skipable: true,
  },
  {
    id: "p3q3", phase: 3,
    text: "Kennst du deinen inneren Kritiker? Was sagt er am häufigsten?",
    subtext: "Jeder hat so eine Stimme. Mir geht es darum, ihre liebsten Sätze zu kennen.",
    inputType: "textarea", storeKey: "innerCritic", skipable: true,
  },
  {
    id: "p3q4", phase: 3,
    text: "Gibt es ein Thema, in dem du immer wieder in der gleichen Schleife landest – egal wie sehr du dich bemühst?",
    inputType: "textarea", storeKey: "corePattern", skipable: true,
  },
  {
    id: "p3q5", phase: 3,
    text: "Hast du das Gefühl, du treibst und drückst dich eher selbst – oder bist du eher blockiert?",
    inputType: "choice",
    choices: [
      { value: "driver", label: "Treibe mich an" },
      { value: "freeze", label: "Eher blockiert" },
      { value: "mixed",  label: "Mal so, mal so" },
    ],
    storeKey: "dramalandType", skipable: true,
  },
  {
    id: "p3q6", phase: 3,
    text: "Wie gehst du mit Stress um – kämpfst du eher, flüchtest du, erstarrst du, oder passt du dich an?",
    inputType: "text", storeKey: "stressPattern", skipable: true,
  },
  {
    id: "p3q7", phase: 3,
    text: "Wenn du dich selbst in drei Worten beschreiben müsstest – welche wären das?",
    inputType: "text", storeKey: "selfImage", skipable: true,
  },
  {
    id: "p3q8", phase: 3,
    text: "Und welche drei Worte würden Menschen, die dich gut kennen, wählen?",
    inputType: "text", storeKey: "externalImage", skipable: true,
  },
  {
    id: "p3q9", phase: 3,
    text: "Gibt es etwas an dir, das du gerne ändern würdest – nicht äußerlich, sondern in der Art, wie du mit dir selbst oder der Welt umgehst?",
    inputType: "textarea", storeKey: "developmentWish", skipable: true,
  },

  // ── PHASE 4: Richtung ─────────────────────────────────────────────────────
  {
    id: "p4q1", phase: 4,
    text: "Was ist ein Ziel, das du gerne mit mir erreichen würdest?",
    inputType: "textarea", storeKey: "mainGoal", skipable: true,
  },
  {
    id: "p4q2", phase: 4,
    text: "Gibt es noch ein zweites oder drittes Thema, an dem du arbeiten möchtest?",
    inputType: "textarea", storeKey: "additionalGoals", skipable: true,
  },
  {
    id: "p4q3", phase: 4,
    text: "Wenn du dein Leben in einem Jahr vorstellst – wenn alles läuft, wie du es dir wünschst – was ist anders als heute?",
    inputType: "textarea", storeKey: "futureVision", skipable: true,
  },
  {
    id: "p4q4", phase: 4,
    text: "Was hindert dich daran, schon jetzt dort zu sein?",
    inputType: "textarea", storeKey: "obstacles", skipable: true,
  },
  {
    id: "p4q5", phase: 4,
    text: "Gibt es einen Traum, den du schon lange mit dir trägst, aber noch nicht angepackt hast?",
    inputType: "textarea", storeKey: "dream", skipable: true,
  },

  // ── PHASE 5: Zusammenarbeit ───────────────────────────────────────────────
  {
    id: "p5q1", phase: 5,
    text: "Wie oft würdest du gerne von mir hören?",
    inputType: "choice",
    choices: [
      { value: "daily",    label: "Täglich" },
      { value: "weekly",   label: "Paar Mal pro Woche" },
      { value: "onDemand", label: "Nur wenn ich mich melde" },
    ],
    storeKey: "frequency", skipable: true,
  },
  {
    id: "p5q2", phase: 5,
    text: "Wann bist du am empfänglichsten für einen Impuls?",
    inputType: "choice",
    choices: [
      { value: "morning", label: "Morgens" },
      { value: "noon",    label: "Mittags" },
      { value: "evening", label: "Abends" },
    ],
    storeKey: "timeOfDay", skipable: true,
  },
  {
    id: "p5q3", phase: 5,
    text: "Was hilft dir mehr – wenn ich dich zum Nachdenken bringe, oder wenn ich konkrete Schritte vorschlage?",
    inputType: "choice",
    choices: [
      { value: "reflection", label: "Zum Nachdenken bringen" },
      { value: "action",     label: "Konkrete Schritte" },
      { value: "both",       label: "Beides je nach Lage" },
    ],
    storeKey: "coachingMode", skipable: true,
  },
  {
    id: "p5q4", phase: 5,
    text: "Soll ich dich an deine Ziele erinnern und nachfragen – oder fühlt sich das eher wie Druck an?",
    inputType: "choice",
    choices: [
      { value: "remind",     label: "Ja, gerne erinnern" },
      { value: "noPressure", label: "Lieber nicht" },
    ],
    storeKey: "proactivity", skipable: true,
  },
  {
    id: "p5q5", phase: 5,
    text: "Gibt es Themen, bei denen du möchtest, dass ich besonders behutsam bin?",
    subtext: "Das hilft mir, deine Grenzen zu respektieren.",
    inputType: "textarea", storeKey: "sensitiveTopics", skipable: true,
  },
  {
    id: "p5q6", phase: 5,
    text: "Gibt es noch etwas, das du mir sagen möchtest – das in keine der bisherigen Fragen gepasst hat?",
    inputType: "textarea", storeKey: "otherNotes", skipable: true,
  },
];

// ── Phase & Section Intros ────────────────────────────────────────────────────

const PHASE_INTROS: Record<number, string> = {
  1: "Schön, dass du hier bist. Ich würde dich gerne kennenlernen – nicht wie ein Fragebogen, sondern wie ein erstes echtes Gespräch.",
  2: "Jetzt gehen wir die wichtigsten Bereiche deines Lebens durch. Am Ende hast du dein persönliches Lebensrad – ein ehrliches Bild davon, wo du gerade stehst. Lass uns Bereich für Bereich angehen.",
  3: "Die nächsten Fragen gehen ein bisschen tiefer. Du musst nichts beantworten, was sich nicht richtig anfühlt. Aber je ehrlicher du bist, desto besser kann ich dich begleiten.",
  4: "Jetzt sprechen wir über Richtung – deine Ziele, Träume und Wünsche. Nicht als Leistungsanforderung, sondern als innere Orientierung.",
  5: "Zum Abschluss noch ein paar Fragen darüber, wie wir zusammenarbeiten sollen. So kann ich mich besser auf dich einstellen.",
};

const SECTION_INTROS: Record<string, string> = {
  "Partnerschaft":                     "Gut. Schauen wir uns deine Partnerschaft an.",
  "Familie & Freunde":                 "Kommen wir zu Familie und Freunden.",
  "Gesundheit":                        "Nun zu deiner Gesundheit.",
  "Karriere":                          "Jetzt zu deiner Arbeitssituation.",
  "Finanzen":                          "Finanzen – nicht jeder liebt das Thema, aber es gehört dazu.",
  "Freizeit & Genuss":                 "Wie sieht es mit Freizeit und Genuss aus?",
  "Spiritualität & Innere Verbindung": "Jetzt ein etwas anderes Thema: Spiritualität und innere Verbindung.",
  "Wohlbefinden":                      "Kommen wir zu deinem emotionalen und mentalen Wohlbefinden.",
  "Umgebung & Wohnen":                 "Letzter Lebensbereich – deine Umgebung, also wo und wie du lebst.",
};

// ── Wheel of Life SVG ─────────────────────────────────────────────────────────

function WheelChart({ scores, isDark }: { scores: WheelScores; isDark: boolean }) {
  const cx = 150, cy = 150, maxR = 110;
  const n = WHEEL_CATEGORIES.length;

  const getPoint = (i: number, r: number) => {
    const angle = (i * 2 * Math.PI / n) - Math.PI / 2;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  };

  const gridLevels = [2, 4, 6, 8, 10];
  const gridColor = isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.07)";
  const axisColor = isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)";
  const labelColor = isDark ? "rgba(255,255,255,0.65)" : "rgba(0,0,0,0.55)";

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
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
      <svg width="300" height="300" viewBox="0 0 300 300">
        {/* Grid */}
        {gridLevels.map(level => {
          const pts = WHEEL_CATEGORIES.map((_, i) => getPoint(i, (level / 10) * maxR));
          const path = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ") + " Z";
          return <path key={level} d={path} fill="none" stroke={gridColor} strokeWidth="1" />;
        })}
        {/* Axes */}
        {WHEEL_CATEGORIES.map((_, i) => {
          const end = getPoint(i, maxR);
          return <line key={i} x1={cx} y1={cy} x2={end.x.toFixed(1)} y2={end.y.toFixed(1)} stroke={axisColor} strokeWidth="1" />;
        })}
        {/* Score fill */}
        <path d={polygon} fill="rgba(0,122,255,0.18)" stroke="#007AFF" strokeWidth="2" strokeLinejoin="round" />
        {/* Score dots */}
        {scorePoints.map((p, i) => (
          <circle key={i} cx={p.x.toFixed(1)} cy={p.y.toFixed(1)} r="5" fill={WHEEL_CATEGORIES[i].color} stroke={isDark ? "#000" : "#fff"} strokeWidth="1.5" />
        ))}
        {/* Labels */}
        {WHEEL_CATEGORIES.map((cat, i) => {
          const lp = getPoint(i, maxR + 24);
          const score = (scores[cat.key as keyof WheelScores] ?? 0) as number;
          return (
            <g key={i}>
              <text x={lp.x.toFixed(1)} y={(lp.y - 6).toFixed(1)} textAnchor="middle" fontSize="9.5" fill={labelColor} fontFamily="-apple-system,sans-serif" fontWeight="500">
                {cat.label}
              </text>
              <text x={lp.x.toFixed(1)} y={(lp.y + 7).toFixed(1)} textAnchor="middle" fontSize="10" fill={cat.color} fontFamily="-apple-system,sans-serif" fontWeight="700">
                {score > 0 ? score : "–"}
              </text>
            </g>
          );
        })}
        {/* Center average */}
        <text x={cx} y={cy - 7} textAnchor="middle" fontSize="18" fill={isDark ? "#fff" : "#1C1C1E"} fontFamily="-apple-system,sans-serif" fontWeight="700">
          {avg.toFixed(1)}
        </text>
        <text x={cx} y={cy + 10} textAnchor="middle" fontSize="9" fill={labelColor} fontFamily="-apple-system,sans-serif">
          Ø Gesamt
        </text>
      </svg>

      {/* Legend grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "6px 16px", width: "100%" }}>
        {WHEEL_CATEGORIES.map((cat) => {
          const score = (scores[cat.key as keyof WheelScores] ?? 0) as number;
          return (
            <div key={cat.key} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 8, height: 8, borderRadius: 2, background: cat.color, flexShrink: 0 }} />
              <span style={{ fontSize: 11, color: labelColor, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{cat.label}</span>
              <span style={{ fontSize: 11, fontWeight: 700, color: cat.color }}>{score > 0 ? score : "–"}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Scale Input ───────────────────────────────────────────────────────────────

function ScaleInput({
  value, onChange, accentColor, isDark,
}: { value: number; onChange: (v: number) => void; accentColor: string; isDark: boolean }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 12, color: isDark ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)" }}>1 – Sehr unzufrieden</span>
        <span style={{ fontSize: 16, fontWeight: 700, color: accentColor, minWidth: 28, textAlign: "center" }}>{value}</span>
        <span style={{ fontSize: 12, color: isDark ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)" }}>10 – Sehr zufrieden</span>
      </div>
      <input
        type="range" min={1} max={10} value={value}
        onChange={e => onChange(Number(e.target.value))}
        style={{ width: "100%", accentColor }}
      />
      <div style={{ display: "flex", gap: 6, justifyContent: "center", flexWrap: "wrap" }}>
        {[1,2,3,4,5,6,7,8,9,10].map(n => (
          <button
            key={n}
            onClick={() => onChange(n)}
            style={{
              width: 34, height: 34, borderRadius: 8,
              border: value === n ? `2px solid ${accentColor}` : `1px solid ${isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.1)"}`,
              background: value === n ? accentColor : "transparent",
              color: value === n ? "#fff" : (isDark ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.6)"),
              fontSize: 13, fontWeight: 600, cursor: "pointer",
              transition: "all 0.15s",
            }}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function InterviewPage() {
  const [, navigate] = useLocation();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { accent } = useThemeColor();
  const accentColor = isDark ? accent.dark : accent.light;

  const bg       = isDark ? "#000000" : "#F5F5F3";
  const cardBg   = isDark ? "#1C1C1E" : "#FFFFFF";
  const cardBg2  = isDark ? "#2C2C2E" : "#F2F2F7";
  const text     = isDark ? "#FFFFFF" : "#1C1C1E";
  const textSec  = isDark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.45)";
  const border   = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)";

  // ── State ─────────────────────────────────────────────────────────────────
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [profile, setProfile] = useState<InterviewProfile>({});
  const [qIndex, setQIndex] = useState(-1);    // -1 = not started yet
  const [inputValue, setInputValue] = useState("");
  const [scaleValue, setScaleValue] = useState(5);
  const [loading, setLoading] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [shownPhases, setShownPhases] = useState<Set<number>>(new Set());
  const [shownSections, setShownSections] = useState<Set<string>>(new Set());
  const [showWheelAfterQ38, setShowWheelAfterQ38] = useState(false);
  const [wheelDisplayed, setWheelDisplayed] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // ── Helpers ───────────────────────────────────────────────────────────────

  const saveProfile = useCallback((p: InterviewProfile) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  }, []);

  const addMessage = useCallback((role: MessageRole, text?: string, wheelScores?: WheelScores) => {
    setMessages(prev => [...prev, {
      id: `${Date.now()}-${Math.random()}`,
      role, text, wheelScores,
      timestamp: Date.now(),
    }]);
  }, []);

  const scrollToBottom = () => {
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 80);
  };

  // Get effective questions (filtered by conditions)
  const getVisibleQuestions = useCallback((p: InterviewProfile) => {
    return QUESTIONS.filter(q => !q.condition || q.condition(p));
  }, []);

  // Build wheel scores from profile
  const buildWheelScores = (p: InterviewProfile): WheelScores => {
    const wol: WheelScores = {};
    QUESTIONS.filter(q => q.isWheelScore && q.wheelCategory).forEach(q => {
      const val = p[q.storeKey];
      if (typeof val === "number") {
        (wol as Record<string, number>)[q.wheelCategory!] = val;
      }
    });
    return wol;
  };

  // ── API: KI Transition ────────────────────────────────────────────────────

  const fetchTransition = async (question: string, answer: string, userName?: string): Promise<string> => {
    try {
      const res = await fetch("/api/interview/transition", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, answer, userName }),
      });
      const data = await res.json();
      return data.transition || "";
    } catch {
      return "";
    }
  };

  // ── Load from localStorage on mount ──────────────────────────────────────

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const saved: InterviewProfile = JSON.parse(raw);
        setProfile(saved);
        const savedIdx = typeof saved.currentQIndex === "number" ? saved.currentQIndex : -1;
        if (savedIdx >= 0) {
          // Resume message
          addMessage("bot", `Willkommen zurück${saved.name ? `, ${saved.name}` : ""}! Wir können dort weitermachen, wo wir aufgehört haben.`);
          setTimeout(() => startFromIndex(savedIdx, saved), 400);
          return;
        }
      } catch {}
    }
    // Fresh start
    addMessage("bot", "Schön, dass du hier bist. Ich bin dein Big Shift Coach – und ich möchte dich kennenlernen.");
    setTimeout(() => {
      addMessage("system", "Phase 1 – Ankommen");
      setTimeout(() => {
        addMessage("bot", PHASE_INTROS[1]);
        setTimeout(() => startFromIndex(0, {}), 600);
      }, 300);
    }, 600);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startFromIndex = (idx: number, p: InterviewProfile) => {
    const visible = getVisibleQuestions(p);
    if (idx >= visible.length) {
      setIsComplete(true);
      return;
    }
    const q = visible[idx];
    // Announce phase?
    if (q.phase > 1 && !shownPhases.has(q.phase)) {
      setShownPhases(prev => new Set([...prev, q.phase]));
      addMessage("system", `Phase ${q.phase} – ${["", "Ankommen", "Dein Leben – das Lebensrad", "Deine innere Erfahrung", "Deine Richtung", "Wie wir zusammenarbeiten"][q.phase]}`);
      setTimeout(() => {
        addMessage("bot", PHASE_INTROS[q.phase]);
        setTimeout(() => askQuestion(idx, p), 500);
      }, 300);
      return;
    }
    askQuestion(idx, p);
  };

  const askQuestion = (idx: number, p: InterviewProfile) => {
    const visible = getVisibleQuestions(p);
    if (idx >= visible.length) {
      finishInterview(p);
      return;
    }
    const q = visible[idx];
    // Announce section?
    if (q.section && !shownSections.has(q.section) && SECTION_INTROS[q.section]) {
      setShownSections(prev => new Set([...prev, q.section!]));
      addMessage("bot", SECTION_INTROS[q.section]);
      setTimeout(() => {
        setQIndex(idx);
        addMessage("bot", q.text);
        scrollToBottom();
      }, 500);
    } else {
      setQIndex(idx);
      addMessage("bot", q.text);
      scrollToBottom();
    }
    if (q.inputType === "scale") setScaleValue(5);
    setInputValue("");
    setTimeout(scrollToBottom, 100);
  };

  // ── Submit Answer ─────────────────────────────────────────────────────────

  const submitAnswer = async (answer: string, displayAnswer?: string) => {
    if (!answer.trim() && qIndex >= 0) return;

    const visible = getVisibleQuestions(profile);
    const q = visible[qIndex];
    if (!q) return;

    const display = displayAnswer || answer;
    addMessage("user", display);

    // Store answer
    const newProfile: InterviewProfile = {
      ...profile,
      [q.storeKey]: q.inputType === "scale" ? Number(answer) : answer,
      currentQIndex: qIndex + 1,
      lastUpdated: new Date().toISOString(),
    };

    // Build wheel scores if wheel question
    if (q.isWheelScore) {
      newProfile.wheelOfLife = buildWheelScores(newProfile);
    }

    setProfile(newProfile);
    saveProfile(newProfile);
    setInputValue("");
    setScaleValue(5);

    // After last Phase 2 question (p2q38): show Wheel of Life
    if (q.id === "p2q38" && !wheelDisplayed) {
      setWheelDisplayed(true);
      setLoading(true);
      const transition = await fetchTransition(q.text, answer, String(newProfile.name || ""));
      setLoading(false);

      if (transition) addMessage("bot", transition);

      setTimeout(() => {
        const wol = buildWheelScores(newProfile);
        addMessage("wheel", "Dein Lebensrad ist fertig.", wol);
        setTimeout(() => {
          addMessage("bot", "Das ist dein Lebensrad – ein ehrliches Bild davon, wo du gerade stehst. In welchem Bereich möchtest du als erstes ansetzen?\n\nWir können hier pausieren und ein anderes Mal weitermachen – oder gleich weitergehen. Was passt dir?");
          scrollToBottom();
          // Offer pause
          setShowWheelAfterQ38(true);
        }, 600);
      }, 400);
      return;
    }

    // Get transition from KI (async, don't block)
    setLoading(true);
    const transition = await fetchTransition(q.text, answer, String(newProfile.name || ""));
    setLoading(false);

    if (transition) addMessage("bot", transition);

    // Move to next question (recalculate visible with updated profile)
    const newVisible = getVisibleQuestions(newProfile);
    const nextIdx = newVisible.findIndex((nq, i) => i > qIndex || (nq.id !== q.id && i >= qIndex));
    const absoluteNext = newVisible.indexOf(q) + 1 < newVisible.length
      ? newVisible.indexOf(q) + 1
      : -1;

    const nextQ = absoluteNext >= 0 ? absoluteNext : -1;

    if (nextQ < 0 || nextQ >= newVisible.length) {
      setTimeout(() => finishInterview(newProfile), 400);
      return;
    }

    const nextQObj = newVisible[nextQ];
    const nextPhase = nextQObj.phase;
    const curPhase = q.phase;

    if (nextPhase > curPhase && !shownPhases.has(nextPhase)) {
      setShownPhases(prev => new Set([...prev, nextPhase]));
      setTimeout(() => {
        addMessage("system", `Phase ${nextPhase} – ${["", "Ankommen", "Dein Leben – das Lebensrad", "Deine innere Erfahrung", "Deine Richtung", "Wie wir zusammenarbeiten"][nextPhase]}`);
        setTimeout(() => {
          addMessage("bot", PHASE_INTROS[nextPhase]);
          setTimeout(() => askQuestion(nextQ, newProfile), 500);
        }, 300);
      }, transition ? 400 : 100);
    } else {
      setTimeout(() => askQuestion(nextQ, newProfile), transition ? 400 : 100);
    }
  };

  const skipQuestion = () => {
    const visible = getVisibleQuestions(profile);
    const q = visible[qIndex];
    addMessage("bot", `Alles gut – übersprungen.`);
    const nextQ = qIndex + 1;
    if (nextQ >= visible.length) {
      setTimeout(() => finishInterview(profile), 400);
    } else {
      setTimeout(() => askQuestion(nextQ, profile), 400);
    }
  };

  const finishInterview = (p: InterviewProfile) => {
    const name = p["name"] ? String(p["name"]) : "du";
    setIsComplete(true);
    addMessage("system", "Interview abgeschlossen");
    addMessage("bot", `Danke, ${name}. Das war intensiv – und wertvoll. Ich kenne dich jetzt schon viel besser.\n\nDein Profil ist gespeichert. Du kannst es jederzeit unter „Mein Profil" ansehen – und wir können jederzeit tiefer in einzelne Themen gehen.`);
    const wol = buildWheelScores(p);
    if (Object.keys(wol).length > 0) {
      setTimeout(() => addMessage("wheel", "Dein abschließendes Lebensrad:", wol), 600);
    }
    saveProfile({ ...p, currentQIndex: QUESTIONS.length, lastUpdated: new Date().toISOString() });
    setTimeout(scrollToBottom, 200);
  };

  // Resume after Wheel pause
  const continueAfterWheel = () => {
    setShowWheelAfterQ38(false);
    const visible = getVisibleQuestions(profile);
    const p2q38idx = visible.findIndex(q => q.id === "p2q38");
    const nextIdx = p2q38idx + 1;
    if (nextIdx >= visible.length) {
      finishInterview(profile);
    } else {
      askQuestion(nextIdx, profile);
    }
  };

  const pauseInterview = () => {
    setShowWheelAfterQ38(false);
    addMessage("bot", "Alright – wir pausieren hier. Wenn du weitermachen möchtest, komm einfach wieder. Deine Antworten sind gespeichert.");
  };

  useEffect(() => { scrollToBottom(); }, [messages]);

  // ── Current Question ──────────────────────────────────────────────────────

  const visibleQuestions = getVisibleQuestions(profile);
  const currentQ = qIndex >= 0 && qIndex < visibleQuestions.length ? visibleQuestions[qIndex] : null;

  const totalQ = visibleQuestions.length;
  const progress = totalQ > 0 ? Math.min(((qIndex + 1) / totalQ) * 100, 100) : 0;

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div style={{ display: "flex", height: "100vh", background: bg, color: text }}>
      <AppleSidebar />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, overflow: "hidden" }}>

        {/* Header */}
        <div style={{
          padding: "14px 20px",
          borderBottom: `1px solid ${border}`,
          background: isDark ? "rgba(0,0,0,0.85)" : "rgba(245,245,243,0.85)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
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
            <div style={{ fontWeight: 700, fontSize: 15, color: text }}>Kennenlernen</div>
            <div style={{ fontSize: 11, color: textSec, marginTop: 1 }}>
              {isComplete ? "Abgeschlossen ✓" : `Frage ${Math.min(qIndex + 1, totalQ)} von ${totalQ}`}
            </div>
          </div>

          {!isComplete && (
            <div style={{ width: 80, height: 4, borderRadius: 2, background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)", overflow: "hidden" }}>
              <motion.div
                style={{ height: "100%", background: accentColor, borderRadius: 2 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>
          )}

          <button
            onClick={() => navigate("/profil")}
            style={{
              background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
              border: "none", borderRadius: 8, padding: "6px 10px",
              cursor: "pointer", color: textSec, fontSize: 12, display: "flex", alignItems: "center", gap: 4,
            }}
          >
            <PieChart size={13} />
            Profil
          </button>

          {Object.keys(profile).length > 1 && (
            <button
              onClick={() => {
                localStorage.removeItem(STORAGE_KEY);
                window.location.reload();
              }}
              style={{
                background: "none", border: "none", cursor: "pointer",
                color: textSec, display: "flex", alignItems: "center", gap: 4, fontSize: 12,
              }}
              title="Von vorne beginnen"
            >
              <RotateCcw size={14} />
            </button>
          )}
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: "auto", padding: "20px 16px", display: "flex", flexDirection: "column", gap: 12 }}>
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
              >
                {/* System announcement */}
                {msg.role === "system" && (
                  <div style={{ textAlign: "center", margin: "8px 0" }}>
                    <span style={{
                      display: "inline-block",
                      background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
                      borderRadius: 12, padding: "4px 14px",
                      fontSize: 11, fontWeight: 600, color: textSec, letterSpacing: "0.4px",
                      textTransform: "uppercase",
                    }}>
                      {msg.text}
                    </span>
                  </div>
                )}

                {/* Bot message */}
                {msg.role === "bot" && (
                  <div style={{ display: "flex", alignItems: "flex-end", gap: 8, maxWidth: "82%" }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
                      background: `linear-gradient(135deg, ${accentColor} 0%, #5856D6 100%)`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 14,
                    }}>⭐</div>
                    <div style={{
                      background: cardBg,
                      borderRadius: "18px 18px 18px 4px",
                      padding: "11px 15px",
                      fontSize: 14, lineHeight: 1.55, color: text,
                      boxShadow: isDark ? "none" : "0 1px 4px rgba(0,0,0,0.07)",
                      whiteSpace: "pre-wrap",
                    }}>
                      {msg.text}
                    </div>
                  </div>
                )}

                {/* User message */}
                {msg.role === "user" && (
                  <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "flex-end", gap: 8 }}>
                    <div style={{
                      background: accentColor,
                      borderRadius: "18px 18px 4px 18px",
                      padding: "11px 15px",
                      fontSize: 14, lineHeight: 1.55, color: "#fff",
                      maxWidth: "72%", whiteSpace: "pre-wrap",
                    }}>
                      {msg.text}
                    </div>
                    <div style={{
                      width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
                      background: isDark ? "#2C2C2E" : "#E5E5EA",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                      <User size={16} color={textSec} />
                    </div>
                  </div>
                )}

                {/* Wheel of Life */}
                {msg.role === "wheel" && msg.wheelScores && (
                  <div style={{ display: "flex", justifyContent: "center", margin: "8px 0" }}>
                    <div style={{
                      background: cardBg,
                      borderRadius: 20,
                      padding: 24,
                      maxWidth: 380, width: "100%",
                      boxShadow: isDark ? "none" : "0 2px 12px rgba(0,0,0,0.09)",
                      border: `1px solid ${border}`,
                    }}>
                      <div style={{ marginBottom: 16, fontWeight: 700, fontSize: 15, color: text, display: "flex", alignItems: "center", gap: 8 }}>
                        <PieChart size={16} color={accentColor} />
                        {msg.text}
                      </div>
                      <WheelChart scores={msg.wheelScores} isDark={isDark} />
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Typing indicator */}
          {loading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: "flex", alignItems: "center", gap: 8, maxWidth: "82%" }}>
              <div style={{
                width: 32, height: 32, borderRadius: "50%",
                background: `linear-gradient(135deg, ${accentColor} 0%, #5856D6 100%)`,
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0,
              }}>⭐</div>
              <div style={{ background: cardBg, borderRadius: "18px 18px 18px 4px", padding: "12px 16px", display: "flex", gap: 4 }}>
                {[0,1,2].map(i => (
                  <motion.div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: textSec }}
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {/* Post-Wheel pause options */}
          {showWheelAfterQ38 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", margin: "8px 0" }}
            >
              <button
                onClick={continueAfterWheel}
                style={{
                  background: accentColor, color: "#fff", border: "none", borderRadius: 12,
                  padding: "10px 20px", fontSize: 14, fontWeight: 600, cursor: "pointer",
                }}
              >
                Weitermachen →
              </button>
              <button
                onClick={pauseInterview}
                style={{
                  background: cardBg2, color: text, border: `1px solid ${border}`, borderRadius: 12,
                  padding: "10px 20px", fontSize: 14, fontWeight: 600, cursor: "pointer",
                }}
              >
                Für heute genug
              </button>
            </motion.div>
          )}

          {/* Completion CTA */}
          {isComplete && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, margin: "12px 0" }}
            >
              <button
                onClick={() => navigate("/profil")}
                style={{
                  background: accentColor, color: "#fff", border: "none", borderRadius: 14,
                  padding: "12px 28px", fontSize: 15, fontWeight: 700, cursor: "pointer",
                  display: "flex", alignItems: "center", gap: 8,
                }}
              >
                <CheckCircle2 size={18} />
                Mein Profil ansehen
              </button>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input area */}
        {!isComplete && !showWheelAfterQ38 && currentQ && (
          <div style={{
            borderTop: `1px solid ${border}`,
            background: isDark ? "rgba(0,0,0,0.9)" : "rgba(245,245,243,0.9)",
            backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
            padding: "14px 16px",
          }}>
            {/* Subtext hint */}
            {currentQ.subtext && (
              <div style={{ fontSize: 12, color: textSec, marginBottom: 10, fontStyle: "italic" }}>
                {currentQ.subtext}
              </div>
            )}

            <AnimatePresence mode="wait">
              <motion.div key={currentQ.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>

                {/* Scale */}
                {currentQ.inputType === "scale" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    <ScaleInput value={scaleValue} onChange={setScaleValue} accentColor={accentColor} isDark={isDark} />
                    <button
                      onClick={() => submitAnswer(String(scaleValue), `${scaleValue} / 10`)}
                      style={{
                        background: accentColor, color: "#fff", border: "none", borderRadius: 12,
                        padding: "11px 24px", fontSize: 14, fontWeight: 600, cursor: "pointer", alignSelf: "flex-end",
                      }}
                    >
                      Bestätigen
                    </button>
                  </div>
                )}

                {/* Yes/No */}
                {currentQ.inputType === "yesno" && (
                  <div style={{ display: "flex", gap: 10 }}>
                    {[{ val: "ja", label: "Ja" }, { val: "nein", label: "Nein" }].map(opt => (
                      <button
                        key={opt.val}
                        onClick={() => submitAnswer(opt.val, opt.label)}
                        style={{
                          flex: 1, background: cardBg2,
                          border: `1px solid ${border}`, borderRadius: 12,
                          padding: "12px 0", fontSize: 15, fontWeight: 600, cursor: "pointer", color: text,
                          transition: "all 0.15s",
                        }}
                        onMouseOver={e => (e.currentTarget.style.borderColor = accentColor)}
                        onMouseOut={e => (e.currentTarget.style.borderColor = border)}
                      >
                        {opt.label}
                      </button>
                    ))}
                    {currentQ.skipable !== false && (
                      <button
                        onClick={skipQuestion}
                        style={{ background: "none", border: "none", cursor: "pointer", color: textSec, fontSize: 13, display: "flex", alignItems: "center", gap: 4 }}
                      >
                        <SkipForward size={14} />
                        Überspringen
                      </button>
                    )}
                  </div>
                )}

                {/* Choice */}
                {currentQ.inputType === "choice" && currentQ.choices && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {currentQ.choices.map(choice => (
                        <button
                          key={choice.value}
                          onClick={() => submitAnswer(choice.value, choice.label)}
                          style={{
                            background: cardBg2,
                            border: `1px solid ${border}`, borderRadius: 10,
                            padding: "10px 16px", fontSize: 14, fontWeight: 500,
                            cursor: "pointer", color: text, transition: "all 0.15s",
                          }}
                          onMouseOver={e => { e.currentTarget.style.borderColor = accentColor; e.currentTarget.style.background = isDark ? "rgba(0,122,255,0.12)" : "rgba(0,122,255,0.08)"; }}
                          onMouseOut={e => { e.currentTarget.style.borderColor = border; e.currentTarget.style.background = cardBg2; }}
                        >
                          {choice.label}
                        </button>
                      ))}
                    </div>
                    {currentQ.skipable !== false && (
                      <button
                        onClick={skipQuestion}
                        style={{ background: "none", border: "none", cursor: "pointer", color: textSec, fontSize: 12, display: "flex", alignItems: "center", gap: 4, alignSelf: "flex-start" }}
                      >
                        <SkipForward size={13} />
                        Überspringen
                      </button>
                    )}
                  </div>
                )}

                {/* Text / Textarea */}
                {(currentQ.inputType === "text" || currentQ.inputType === "textarea") && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <div style={{ display: "flex", alignItems: "flex-end", gap: 10 }}>
                      <textarea
                        ref={inputRef}
                        value={inputValue}
                        onChange={e => setInputValue(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === "Enter" && !e.shiftKey && currentQ.inputType === "text") {
                            e.preventDefault();
                            if (inputValue.trim()) submitAnswer(inputValue.trim());
                          }
                        }}
                        placeholder="Schreib deine Antwort hier..."
                        rows={currentQ.inputType === "textarea" ? 3 : 1}
                        style={{
                          flex: 1, background: cardBg2, border: `1px solid ${border}`,
                          borderRadius: 12, padding: "10px 14px", fontSize: 14, color: text,
                          resize: "none", outline: "none", fontFamily: "-apple-system, sans-serif",
                          lineHeight: 1.5,
                          transition: "border-color 0.15s",
                        }}
                        onFocus={e => e.currentTarget.style.borderColor = accentColor}
                        onBlur={e => e.currentTarget.style.borderColor = border}
                      />
                      <button
                        onClick={() => { if (inputValue.trim()) submitAnswer(inputValue.trim()); }}
                        disabled={!inputValue.trim()}
                        style={{
                          width: 40, height: 40, borderRadius: 12, border: "none",
                          background: inputValue.trim() ? accentColor : (isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)"),
                          color: inputValue.trim() ? "#fff" : textSec,
                          cursor: inputValue.trim() ? "pointer" : "default",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          flexShrink: 0, transition: "all 0.2s",
                        }}
                      >
                        <Send size={16} />
                      </button>
                    </div>
                    {currentQ.skipable !== false && (
                      <button
                        onClick={skipQuestion}
                        style={{ background: "none", border: "none", cursor: "pointer", color: textSec, fontSize: 12, display: "flex", alignItems: "center", gap: 4, alignSelf: "flex-start" }}
                      >
                        <SkipForward size={13} />
                        Lieber überspringen
                      </button>
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
