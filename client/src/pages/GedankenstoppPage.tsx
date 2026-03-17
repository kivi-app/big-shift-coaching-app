/**
 * GedankenstoppPage – 5-4-3-2-1 Grounding Technique + Thought Journal
 * Design: Teal/Cyan gradient, calm and grounding aesthetic
 * Layout: Step-by-step guided flow with sensory focus, then thought protocol
 */

import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";

// ─── Types ───────────────────────────────────────────────────────────────────

interface SensoryStep {
  count: number;
  sense: string;
  icon: string;
  prompt: string;
  color: string;
  bgColor: string;
  examples: string[];
}

interface ThoughtEntry {
  id: string;
  date: string;
  trigger: string;
  thoughts: string;
  groundingCompleted: boolean;
  feeling_before: number;
  feeling_after: number;
  insight: string;
}

// ─── Constants ───────────────────────────────────────────────────────────────

const SENSORY_STEPS: SensoryStep[] = [
  {
    count: 5,
    sense: "Sehen",
    icon: "👁",
    prompt: "Benenne 5 Dinge, die du gerade siehst",
    color: "#0EA5E9",
    bgColor: "rgba(14, 165, 233, 0.12)",
    examples: ["Eine Lampe", "Ein Fenster", "Meine Hände", "Ein Stuhl", "Den Boden"],
  },
  {
    count: 4,
    sense: "Fühlen",
    icon: "🤲",
    prompt: "Benenne 4 Dinge, die du körperlich spürst",
    color: "#10B981",
    bgColor: "rgba(16, 185, 129, 0.12)",
    examples: ["Den Stuhl unter mir", "Meine Füße auf dem Boden", "Die Temperatur der Luft", "Meine Kleidung"],
  },
  {
    count: 3,
    sense: "Hören",
    icon: "👂",
    prompt: "Benenne 3 Dinge, die du hörst",
    color: "#8B5CF6",
    bgColor: "rgba(139, 92, 246, 0.12)",
    examples: ["Den Verkehr draußen", "Mein eigenes Atmen", "Das Summen eines Geräts"],
  },
  {
    count: 2,
    sense: "Riechen",
    icon: "👃",
    prompt: "Benenne 2 Dinge, die du riechst (oder riechen könntest)",
    color: "#F59E0B",
    bgColor: "rgba(245, 158, 11, 0.12)",
    examples: ["Frische Luft", "Kaffee oder Tee"],
  },
  {
    count: 1,
    sense: "Schmecken",
    icon: "👅",
    prompt: "Benenne 1 Ding, das du schmeckst (oder schmecken könntest)",
    color: "#EF4444",
    bgColor: "rgba(239, 68, 68, 0.12)",
    examples: ["Den Geschmack in meinem Mund"],
  },
];

const STORAGE_KEY = "gedankenstopp_journal";

// ─── Helper ──────────────────────────────────────────────────────────────────

function loadEntries(): ThoughtEntry[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveEntries(entries: ThoughtEntry[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

// ─── Sub-Components ──────────────────────────────────────────────────────────

function MoodSlider({
  value,
  onChange,
  label,
  isDark,
}: {
  value: number;
  onChange: (v: number) => void;
  label: string;
  isDark: boolean;
}) {
  const emojis = ["😰", "😟", "😐", "🙂", "😌"];
  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <span style={{ color: isDark ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.6)", fontSize: 14 }}>{label}</span>
        <span style={{ fontSize: 24 }}>{emojis[value - 1]}</span>
      </div>
      <input
        type="range"
        min={1}
        max={5}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 rounded-full appearance-none cursor-pointer"
        style={{
          background: `linear-gradient(to right, #0EA5E9 0%, #0EA5E9 ${((value - 1) / 4) * 100}%, ${isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"} ${((value - 1) / 4) * 100}%, ${isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"} 100%)`,
        }}
      />
      <div className="flex justify-between" style={{ fontSize: 11, color: isDark ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)" }}>
        <span>Sehr angespannt</span>
        <span>Sehr entspannt</span>
      </div>
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

type PageView = "intro" | "grounding" | "journal_new" | "journal_list";

export default function GedankenstoppPage() {
  const [, navigate] = useLocation();
  const { theme } = useTheme();
  const { accent } = useThemeColor();
  const isDark = theme === "dark";

  const [view, setView] = useState<PageView>("intro");
  const [currentStep, setCurrentStep] = useState(0); // 0-4 for grounding steps
  const [inputs, setInputs] = useState<string[]>(["", "", "", "", ""]);
  const [groundingDone, setGroundingDone] = useState(false);

  // Journal form state
  const [trigger, setTrigger] = useState("");
  const [thoughts, setThoughts] = useState("");
  const [feelingBefore, setFeelingBefore] = useState(2);
  const [feelingAfter, setFeelingAfter] = useState(3);
  const [insight, setInsight] = useState("");

  // Journal entries
  const [entries, setEntries] = useState<ThoughtEntry[]>(loadEntries);
  const [expandedEntry, setExpandedEntry] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const bg = "var(--app-bg)";
  const cardBg = isDark ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.85)";
  const textPrimary = isDark ? "#FFFFFF" : "#0F172A";
  const textSecondary = isDark ? "rgba(255,255,255,0.6)" : "rgba(15,23,42,0.6)";
  const borderColor = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";

  const accentColor = isDark ? accent.dark : accent.light;

  const step = SENSORY_STEPS[currentStep];

  const handleGroundingNext = () => {
    if (currentStep < 4) {
      setCurrentStep((s) => s + 1);
    } else {
      setGroundingDone(true);
      setView("journal_new");
    }
  };

  const handleGroundingBack = () => {
    if (currentStep > 0) {
      setCurrentStep((s) => s - 1);
    } else {
      setView("intro");
    }
  };

  const handleSaveEntry = () => {
    const entry: ThoughtEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleString("de-DE", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      trigger,
      thoughts,
      groundingCompleted: groundingDone,
      feeling_before: feelingBefore,
      feeling_after: feelingAfter,
      insight,
    };
    const updated = [entry, ...entries];
    setEntries(updated);
    saveEntries(updated);
    // Reset
    setTrigger("");
    setThoughts("");
    setFeelingBefore(2);
    setFeelingAfter(3);
    setInsight("");
    setGroundingDone(false);
    setCurrentStep(0);
    setInputs(["", "", "", "", ""]);
    setView("journal_list");
  };

  const handleDeleteEntry = (id: string) => {
    const updated = entries.filter((e) => e.id !== id);
    setEntries(updated);
    saveEntries(updated);
  };

  // ── Render: Intro ──────────────────────────────────────────────────────────
  if (view === "intro") {
    return (
      <div
        className="flex-1 overflow-y-auto"
        style={{ background: bg, minHeight: "100vh" }}
      >
        {/* Header */}
        <div
          className="sticky top-0 z-10 flex items-center gap-3 px-6 py-4"
          style={{
            background: isDark ? "rgba(10,10,15,0.8)" : "rgba(240,249,255,0.8)",
            backdropFilter: "blur(20px)",
            borderBottom: `1px solid ${borderColor}`,
          }}
        >
          <button
            onClick={() => navigate("/")}
            style={{ color: accentColor, fontSize: 14, fontWeight: 500 }}
            className="flex items-center gap-1"
          >
            ‹ Zurück
          </button>
          <div className="flex items-center gap-2 ml-2">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #0EA5E9, #6366F1)" }}
            >
              <span style={{ fontSize: 16 }}>🧠</span>
            </div>
            <div>
              <div style={{ color: textPrimary, fontWeight: 600, fontSize: 15 }}>Gedankenstopp</div>
              <div style={{ color: textSecondary, fontSize: 12 }}>5-4-3-2-1 Grounding</div>
            </div>
          </div>
          <button
            onClick={() => setView("journal_list")}
            className="ml-auto flex items-center gap-1 px-3 py-1.5 rounded-lg"
            style={{
              background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
              color: textSecondary,
              fontSize: 13,
            }}
          >
            📋 Protokoll ({entries.length})
          </button>
        </div>

        {/* Hero */}
        <div
          className="mx-4 mt-4 rounded-2xl p-8 relative overflow-hidden"
          style={{ background: "linear-gradient(135deg, #0EA5E9 0%, #6366F1 50%, #8B5CF6 100%)" }}
        >
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: "radial-gradient(circle at 20% 50%, rgba(255,255,255,0.3) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255,255,255,0.2) 0%, transparent 40%)",
            }}
          />
          <div className="relative z-10">
            <div style={{ fontSize: 40, marginBottom: 12 }}>🧠</div>
            <h1 style={{ color: "#fff", fontSize: 28, fontWeight: 700, lineHeight: 1.2, marginBottom: 8 }}>
              Raus aus dem<br />Gedankenkarussell
            </h1>
            <p style={{ color: "rgba(255,255,255,0.85)", fontSize: 15, lineHeight: 1.6 }}>
              Die 5-4-3-2-1-Methode bringt dich sofort in den gegenwärtigen Moment und unterbricht das Grübeln.
            </p>
          </div>
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-3 gap-3 mx-4 mt-4">
          {[
            { icon: "⏱", label: "5–7 Minuten", sub: "Schnelle Wirkung" },
            { icon: "🎯", label: "5 Sinne", sub: "Präsenz aktivieren" },
            { icon: "📝", label: "Protokoll", sub: "Muster erkennen" },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl p-4 text-center"
              style={{ background: cardBg, border: `1px solid ${borderColor}` }}
            >
              <div style={{ fontSize: 24, marginBottom: 6 }}>{item.icon}</div>
              <div style={{ color: textPrimary, fontWeight: 600, fontSize: 13 }}>{item.label}</div>
              <div style={{ color: textSecondary, fontSize: 11, marginTop: 2 }}>{item.sub}</div>
            </div>
          ))}
        </div>

        {/* How it works */}
        <div
          className="mx-4 mt-4 rounded-2xl p-5"
          style={{ background: cardBg, border: `1px solid ${borderColor}` }}
        >
          <h3 style={{ color: textPrimary, fontWeight: 600, fontSize: 15, marginBottom: 12 }}>So funktioniert es</h3>
          <div className="space-y-3">
            {SENSORY_STEPS.map((s) => (
              <div key={s.count} className="flex items-center gap-3">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ background: s.bgColor, border: `1px solid ${s.color}30` }}
                >
                  <span style={{ fontSize: 16 }}>{s.icon}</span>
                </div>
                <div>
                  <span style={{ color: s.color, fontWeight: 700, fontSize: 14 }}>{s.count} × </span>
                  <span style={{ color: textPrimary, fontSize: 14 }}>{s.sense}</span>
                  <div style={{ color: textSecondary, fontSize: 12 }}>{s.prompt}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="mx-4 mt-4 mb-8 space-y-3">
          <button
            onClick={() => { setView("grounding"); setCurrentStep(0); }}
            className="w-full py-4 rounded-2xl flex items-center justify-center gap-2"
            style={{
              background: "linear-gradient(135deg, #0EA5E9, #6366F1)",
              color: "#fff",
              fontWeight: 600,
              fontSize: 16,
            }}
          >
            Grounding starten →
          </button>
          <button
            onClick={() => setView("journal_new")}
            className="w-full py-3 rounded-2xl flex items-center justify-center gap-2"
            style={{
              background: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)",
              color: textSecondary,
              fontWeight: 500,
              fontSize: 15,
              border: `1px solid ${borderColor}`,
            }}
          >
            📝 Direkt zum Gedankenprotokoll
          </button>
        </div>
      </div>
    );
  }

  // ── Render: Grounding Steps ────────────────────────────────────────────────
  if (view === "grounding") {
    const progress = ((currentStep + 1) / 5) * 100;
    return (
      <div
        className="flex-1 overflow-y-auto"
        style={{ background: bg, minHeight: "100vh" }}
      >
        {/* Header */}
        <div
          className="sticky top-0 z-10 px-6 py-4"
          style={{
            background: isDark ? "rgba(10,10,15,0.8)" : "rgba(240,249,255,0.8)",
            backdropFilter: "blur(20px)",
            borderBottom: `1px solid ${borderColor}`,
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <div style={{ color: textSecondary, fontSize: 13 }}>
              Schritt {currentStep + 1} von 5
            </div>
            <div style={{ color: step.color, fontSize: 13, fontWeight: 600 }}>
              {step.count} × {step.sense}
            </div>
          </div>
          {/* Progress bar */}
          <div
            className="w-full h-1.5 rounded-full overflow-hidden"
            style={{ background: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)" }}
          >
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${progress}%`, background: `linear-gradient(90deg, #0EA5E9, ${step.color})` }}
            />
          </div>
          {/* Step dots */}
          <div className="flex gap-2 mt-3 justify-center">
            {SENSORY_STEPS.map((s, i) => (
              <div
                key={i}
                className="flex items-center gap-1"
              >
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs transition-all"
                  style={{
                    background: i < currentStep ? s.color : i === currentStep ? s.bgColor : (isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)"),
                    border: i === currentStep ? `2px solid ${s.color}` : "none",
                    color: i < currentStep ? "#fff" : i === currentStep ? s.color : textSecondary,
                    fontWeight: 600,
                  }}
                >
                  {i < currentStep ? "✓" : s.count}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Step Card */}
        <div className="mx-4 mt-4">
          <div
            className="rounded-2xl p-6"
            style={{ background: step.bgColor, border: `1px solid ${step.color}30` }}
          >
            <div style={{ fontSize: 48, textAlign: "center", marginBottom: 12 }}>{step.icon}</div>
            <h2 style={{ color: step.color, fontSize: 22, fontWeight: 700, textAlign: "center", marginBottom: 8 }}>
              {step.count} Dinge {step.sense === "Sehen" ? "sehen" : step.sense === "Fühlen" ? "fühlen" : step.sense === "Hören" ? "hören" : step.sense === "Riechen" ? "riechen" : "schmecken"}
            </h2>
            <p style={{ color: textSecondary, textAlign: "center", fontSize: 14, lineHeight: 1.6, marginBottom: 16 }}>
              {step.prompt}
            </p>
            {/* Example chips */}
            <div className="flex flex-wrap gap-2 justify-center">
              {step.examples.map((ex) => (
                <span
                  key={ex}
                  className="px-3 py-1 rounded-full text-xs"
                  style={{
                    background: isDark ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.6)",
                    color: textSecondary,
                    border: `1px solid ${step.color}20`,
                  }}
                >
                  z.B. {ex}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Input fields */}
        <div className="mx-4 mt-4 space-y-3">
          {Array.from({ length: step.count }).map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold"
                style={{ background: step.bgColor, color: step.color, border: `1px solid ${step.color}40` }}
              >
                {i + 1}
              </div>
              <input
                type="text"
                placeholder={`${step.sense} ${i + 1}...`}
                value={inputs[currentStep * 5 + i] || ""}
                onChange={(e) => {
                  const newInputs = [...inputs];
                  newInputs[currentStep * 5 + i] = e.target.value;
                  setInputs(newInputs);
                }}
                className="flex-1 px-4 py-3 rounded-xl outline-none transition-all"
                style={{
                  background: cardBg,
                  border: `1px solid ${borderColor}`,
                  color: textPrimary,
                  fontSize: 15,
                }}
              />
            </div>
          ))}
        </div>

        {/* Mindfulness hint */}
        <div
          className="mx-4 mt-4 p-4 rounded-xl"
          style={{ background: isDark ? "rgba(14,165,233,0.08)" : "rgba(14,165,233,0.06)", border: `1px solid rgba(14,165,233,0.2)` }}
        >
          <p style={{ color: "#0EA5E9", fontSize: 13, lineHeight: 1.6, textAlign: "center", fontStyle: "italic" }}>
            💡 Nimm dir Zeit. Atme tief durch. Du musst nicht perfekt sein – es geht darum, im Moment anzukommen.
          </p>
        </div>

        {/* Navigation */}
        <div className="mx-4 mt-4 mb-8 flex gap-3">
          <button
            onClick={handleGroundingBack}
            className="flex-1 py-4 rounded-2xl"
            style={{
              background: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)",
              color: textSecondary,
              fontWeight: 500,
              fontSize: 15,
              border: `1px solid ${borderColor}`,
            }}
          >
            ‹ Zurück
          </button>
          <button
            onClick={handleGroundingNext}
            className="flex-[2] py-4 rounded-2xl"
            style={{
              background: `linear-gradient(135deg, #0EA5E9, ${step.color})`,
              color: "#fff",
              fontWeight: 600,
              fontSize: 16,
            }}
          >
            {currentStep < 4 ? `Weiter: ${SENSORY_STEPS[currentStep + 1].sense} ›` : "Grounding abgeschlossen ✓"}
          </button>
        </div>
      </div>
    );
  }

  // ── Render: New Journal Entry ──────────────────────────────────────────────
  if (view === "journal_new") {
    return (
      <div
        className="flex-1 overflow-y-auto"
        style={{ background: bg, minHeight: "100vh" }}
      >
        {/* Header */}
        <div
          className="sticky top-0 z-10 flex items-center gap-3 px-6 py-4"
          style={{
            background: isDark ? "rgba(10,10,15,0.8)" : "rgba(240,249,255,0.8)",
            backdropFilter: "blur(20px)",
            borderBottom: `1px solid ${borderColor}`,
          }}
        >
          <button
            onClick={() => setView(groundingDone ? "grounding" : "intro")}
            style={{ color: accentColor, fontSize: 14, fontWeight: 500 }}
          >
            ‹ Zurück
          </button>
          <div style={{ color: textPrimary, fontWeight: 600, fontSize: 15, marginLeft: 8 }}>
            📝 Gedankenprotokoll
          </div>
          {groundingDone && (
            <div
              className="ml-auto px-3 py-1 rounded-full text-xs font-medium"
              style={{ background: "rgba(16,185,129,0.15)", color: "#10B981" }}
            >
              ✓ Grounding abgeschlossen
            </div>
          )}
        </div>

        <div className="mx-4 mt-4 space-y-4">
          {/* Mood before */}
          <div
            className="rounded-2xl p-5"
            style={{ background: cardBg, border: `1px solid ${borderColor}` }}
          >
            <h3 style={{ color: textPrimary, fontWeight: 600, fontSize: 15, marginBottom: 16 }}>
              Wie geht es dir gerade?
            </h3>
            <MoodSlider
              value={feelingBefore}
              onChange={setFeelingBefore}
              label="Stimmung vor dem Protokoll"
              isDark={isDark}
            />
          </div>

          {/* Trigger */}
          <div
            className="rounded-2xl p-5"
            style={{ background: cardBg, border: `1px solid ${borderColor}` }}
          >
            <h3 style={{ color: textPrimary, fontWeight: 600, fontSize: 15, marginBottom: 4 }}>
              Was hat das Gedankenkarussell ausgelöst?
            </h3>
            <p style={{ color: textSecondary, fontSize: 13, marginBottom: 12 }}>
              Eine Situation, ein Gespräch, ein Gedanke...
            </p>
            <textarea
              value={trigger}
              onChange={(e) => setTrigger(e.target.value)}
              placeholder="z.B. Ein Gespräch mit meinem Chef, eine Nachricht, die ich bekommen habe..."
              rows={3}
              className="w-full px-4 py-3 rounded-xl outline-none resize-none"
              style={{
                background: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)",
                border: `1px solid ${borderColor}`,
                color: textPrimary,
                fontSize: 14,
                lineHeight: 1.6,
              }}
            />
          </div>

          {/* Thoughts */}
          <div
            className="rounded-2xl p-5"
            style={{ background: cardBg, border: `1px solid ${borderColor}` }}
          >
            <h3 style={{ color: textPrimary, fontWeight: 600, fontSize: 15, marginBottom: 4 }}>
              Welche Gedanken kreisen?
            </h3>
            <p style={{ color: textSecondary, fontSize: 13, marginBottom: 12 }}>
              Schreib alles auf – ohne Bewertung, ohne Zensur.
            </p>
            <textarea
              ref={textareaRef}
              value={thoughts}
              onChange={(e) => setThoughts(e.target.value)}
              placeholder="Lass alles raus, was in deinem Kopf ist..."
              rows={5}
              className="w-full px-4 py-3 rounded-xl outline-none resize-none"
              style={{
                background: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)",
                border: `1px solid ${borderColor}`,
                color: textPrimary,
                fontSize: 14,
                lineHeight: 1.6,
              }}
            />
          </div>

          {/* Insight */}
          <div
            className="rounded-2xl p-5"
            style={{ background: cardBg, border: `1px solid ${borderColor}` }}
          >
            <h3 style={{ color: textPrimary, fontWeight: 600, fontSize: 15, marginBottom: 4 }}>
              Was erkennst du jetzt?
            </h3>
            <p style={{ color: textSecondary, fontSize: 13, marginBottom: 12 }}>
              Nach dem Grounding: Was siehst du klarer? Was brauchst du?
            </p>
            <textarea
              value={insight}
              onChange={(e) => setInsight(e.target.value)}
              placeholder="z.B. Ich merke, dass ich Kontrolle abgeben muss. Ich brauche ein Gespräch mit..."
              rows={3}
              className="w-full px-4 py-3 rounded-xl outline-none resize-none"
              style={{
                background: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)",
                border: `1px solid ${borderColor}`,
                color: textPrimary,
                fontSize: 14,
                lineHeight: 1.6,
              }}
            />
          </div>

          {/* Mood after */}
          <div
            className="rounded-2xl p-5"
            style={{ background: cardBg, border: `1px solid ${borderColor}` }}
          >
            <MoodSlider
              value={feelingAfter}
              onChange={setFeelingAfter}
              label="Stimmung nach dem Protokoll"
              isDark={isDark}
            />
          </div>

          {/* Save */}
          <button
            onClick={handleSaveEntry}
            className="w-full py-4 rounded-2xl mb-8"
            style={{
              background: "linear-gradient(135deg, #0EA5E9, #6366F1)",
              color: "#fff",
              fontWeight: 600,
              fontSize: 16,
            }}
          >
            Eintrag speichern ✓
          </button>
        </div>
      </div>
    );
  }

  // ── Render: Journal List ───────────────────────────────────────────────────
  return (
    <div
      className="flex-1 overflow-y-auto"
      style={{ background: bg, minHeight: "100vh" }}
    >
      {/* Header */}
      <div
        className="sticky top-0 z-10 flex items-center gap-3 px-6 py-4"
        style={{
          background: isDark ? "rgba(10,10,15,0.8)" : "rgba(240,249,255,0.8)",
          backdropFilter: "blur(20px)",
          borderBottom: `1px solid ${borderColor}`,
        }}
      >
        <button
          onClick={() => setView("intro")}
          style={{ color: accentColor, fontSize: 14, fontWeight: 500 }}
        >
          ‹ Zurück
        </button>
        <div style={{ color: textPrimary, fontWeight: 600, fontSize: 15, marginLeft: 8 }}>
          📋 Gedankenprotokoll
        </div>
        <button
          onClick={() => setView("journal_new")}
          className="ml-auto px-4 py-2 rounded-xl text-sm font-medium"
          style={{ background: "linear-gradient(135deg, #0EA5E9, #6366F1)", color: "#fff" }}
        >
          + Neuer Eintrag
        </button>
      </div>

      {entries.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 px-8 text-center">
          <div style={{ fontSize: 48, marginBottom: 16 }}>📋</div>
          <h3 style={{ color: textPrimary, fontSize: 18, fontWeight: 600, marginBottom: 8 }}>
            Noch keine Einträge
          </h3>
          <p style={{ color: textSecondary, fontSize: 14, lineHeight: 1.6, marginBottom: 24 }}>
            Starte dein erstes Grounding oder schreib direkt einen Gedanken auf.
          </p>
          <button
            onClick={() => { setView("grounding"); setCurrentStep(0); }}
            className="px-6 py-3 rounded-2xl font-semibold"
            style={{ background: "linear-gradient(135deg, #0EA5E9, #6366F1)", color: "#fff" }}
          >
            Grounding starten
          </button>
        </div>
      ) : (
        <div className="mx-4 mt-4 space-y-3 mb-8">
          {entries.map((entry) => {
            const isExpanded = expandedEntry === entry.id;
            const moodDiff = entry.feeling_after - entry.feeling_before;
            const moodEmojis = ["😰", "😟", "😐", "🙂", "😌"];
            return (
              <div
                key={entry.id}
                className="rounded-2xl overflow-hidden cursor-pointer transition-all"
                style={{ background: cardBg, border: `1px solid ${borderColor}` }}
                onClick={() => setExpandedEntry(isExpanded ? null : entry.id)}
              >
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span style={{ color: textSecondary, fontSize: 12 }}>{entry.date}</span>
                        {entry.groundingCompleted && (
                          <span
                            className="px-2 py-0.5 rounded-full text-xs"
                            style={{ background: "rgba(16,185,129,0.15)", color: "#10B981" }}
                          >
                            ✓ Grounding
                          </span>
                        )}
                      </div>
                      <p
                        style={{
                          color: textPrimary,
                          fontSize: 14,
                          fontWeight: 500,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: isExpanded ? "normal" : "nowrap",
                        }}
                      >
                        {entry.trigger || entry.thoughts || "Kein Auslöser angegeben"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <div className="flex items-center gap-1">
                        <span style={{ fontSize: 16 }}>{moodEmojis[entry.feeling_before - 1]}</span>
                        <span style={{ color: moodDiff > 0 ? "#10B981" : moodDiff < 0 ? "#EF4444" : textSecondary, fontSize: 12, fontWeight: 600 }}>
                          {moodDiff > 0 ? `+${moodDiff}` : moodDiff}
                        </span>
                        <span style={{ fontSize: 16 }}>{moodEmojis[entry.feeling_after - 1]}</span>
                      </div>
                      <span style={{ color: textSecondary, fontSize: 14 }}>{isExpanded ? "▲" : "▼"}</span>
                    </div>
                  </div>
                </div>

                {isExpanded && (
                  <div
                    className="px-4 pb-4 space-y-3"
                    style={{ borderTop: `1px solid ${borderColor}` }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {entry.thoughts && (
                      <div className="pt-3">
                        <div style={{ color: textSecondary, fontSize: 12, marginBottom: 4 }}>Gedanken</div>
                        <p style={{ color: textPrimary, fontSize: 14, lineHeight: 1.6 }}>{entry.thoughts}</p>
                      </div>
                    )}
                    {entry.insight && (
                      <div
                        className="p-3 rounded-xl"
                        style={{ background: "rgba(14,165,233,0.08)", border: "1px solid rgba(14,165,233,0.2)" }}
                      >
                        <div style={{ color: "#0EA5E9", fontSize: 12, marginBottom: 4 }}>💡 Erkenntnis</div>
                        <p style={{ color: textPrimary, fontSize: 14, lineHeight: 1.6 }}>{entry.insight}</p>
                      </div>
                    )}
                    <button
                      onClick={() => handleDeleteEntry(entry.id)}
                      className="text-sm px-3 py-1.5 rounded-lg"
                      style={{ color: "#EF4444", background: "rgba(239,68,68,0.08)" }}
                    >
                      🗑 Eintrag löschen
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
