/**
 * DramalandStatsPanel – Balkendiagramm der häufigsten Dramaland-Denkmuster
 * Design: Apple iOS 18 – clean, datengetrieben, mit Farbkodierung
 *
 * Analysiert alle gespeicherten Tagebucheinträge und zeigt die häufigsten
 * erkannten Dramaland-Muster als horizontales Balkendiagramm.
 */

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import { BarChart2, ChevronDown, ChevronUp, Lightbulb } from "lucide-react";

// ─── Dramaland-Muster (muss mit DramalandPanel.tsx übereinstimmen) ────────────

const DRAMALAND_PATTERNS = [
  {
    id: "not-enough",
    label: "Ich bin nicht gut genug",
    keywords: ["nicht gut genug", "versager", "versage", "schlecht bin", "unfähig", "wertlos", "minderwertig", "nicht reicht", "nicht ausreiche"],
    pronoia: "Jede Erfahrung macht dich vollständiger.",
    color: "#FF3B30",
  },
  {
    id: "struggle",
    label: "Das Leben ist ein Kampf",
    keywords: ["kämpfen muss", "immer schwer", "nie einfach", "alles gegen mich", "kein leichtes", "mühsam", "anstrengend", "erschöpft", "kraftlos"],
    pronoia: "Das Leben trägt dich – auch wenn es sich anders anfühlt.",
    color: "#FF9500",
  },
  {
    id: "no-control",
    label: "Ich habe keine Kontrolle",
    keywords: ["keine kontrolle", "hilflos", "ausgeliefert", "ohnmächtig", "kann nichts ändern", "macht nichts", "sinnlos", "hoffnungslos"],
    pronoia: "Du hast immer die Wahl, wie du auf das Leben reagierst.",
    color: "#FFCC00",
  },
  {
    id: "not-loved",
    label: "Ich bin nicht liebenswert",
    keywords: ["nicht geliebt", "niemand mag mich", "allein", "verlassen", "nicht dazugehöre", "ausgeschlossen", "abgelehnt", "ungeliebt"],
    pronoia: "Du bist verbunden – tiefer als du ahnst.",
    color: "#FF375F",
  },
  {
    id: "no-future",
    label: "Die Zukunft ist bedrohlich",
    keywords: ["angst vor", "zukunft macht mir", "was wenn", "schlimmste", "katastrophe", "alles zusammenbricht", "nicht schaffe", "scheitern werde"],
    pronoia: "Die Zukunft ist offen – und du gestaltest sie mit.",
    color: "#BF5AF2",
  },
  {
    id: "others-fault",
    label: "Die anderen sind schuld",
    keywords: ["schuld von", "wegen ihm", "wegen ihr", "wegen denen", "immer die anderen", "alle gegen mich", "niemand versteht", "keiner hilft"],
    pronoia: "Jeder Mensch kämpft seinen eigenen Kampf.",
    color: "#5E5CE6",
  },
  {
    id: "not-worthy",
    label: "Ich verdiene kein Glück",
    keywords: ["verdiene nicht", "nicht verdient", "zu viel verlangt", "darf nicht", "kein recht", "zu anspruchsvoll", "bescheiden sein"],
    pronoia: "Freude und Fülle sind dein Geburtsrecht.",
    color: "#FF6B6B",
  },
  {
    id: "stuck",
    label: "Ich stecke fest",
    keywords: ["stecke fest", "komme nicht weiter", "drehe mich im kreis", "immer dasselbe", "ändert sich nie", "keine veränderung", "stillstand"],
    pronoia: "Jeder Moment des Innehaltens ist Vorbereitung für den nächsten Sprung.",
    color: "#5AC8FA",
  },
];

interface JournalEntry {
  id: string;
  content: string;
  beliefs?: string[];
  dramalandPatterns?: string[];
  createdAt: string;
}

function loadJournalEntries(): JournalEntry[] {
  try {
    return JSON.parse(localStorage.getItem("ai_journal_v1") || "[]");
  } catch {
    return [];
  }
}

function countPatterns(entries: JournalEntry[]): Record<string, number> {
  const counts: Record<string, number> = {};

  for (const entry of entries) {
    const text = (entry.content || "").toLowerCase();

    // Count from stored patterns array
    if (entry.dramalandPatterns) {
      for (const pid of entry.dramalandPatterns) {
        counts[pid] = (counts[pid] || 0) + 1;
      }
      continue;
    }

    // Fallback: scan text directly
    for (const pattern of DRAMALAND_PATTERNS) {
      const found = pattern.keywords.some((kw) => text.includes(kw));
      if (found) {
        counts[pattern.id] = (counts[pattern.id] || 0) + 1;
      }
    }
  }

  return counts;
}

export default function DramalandStatsPanel() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { accent } = useThemeColor();
  const accentColor = isDark ? accent.dark : accent.light;

  const [expanded, setExpanded] = useState(false);
  const [selectedPattern, setSelectedPattern] = useState<string | null>(null);

  const entries = useMemo(() => loadJournalEntries(), []);
  const counts = useMemo(() => countPatterns(entries), [entries]);

  const sortedPatterns = useMemo(() => {
    return DRAMALAND_PATTERNS
      .map((p) => ({ ...p, count: counts[p.id] || 0 }))
      .filter((p) => p.count > 0)
      .sort((a, b) => b.count - a.count);
  }, [counts]);

  const maxCount = sortedPatterns.length > 0 ? sortedPatterns[0].count : 1;
  const totalDetections = sortedPatterns.reduce((s, p) => s + p.count, 0);

  const cardBg = isDark ? "#1C1C1E" : "#FFFFFF";
  const text = isDark ? "#F5F5F7" : "#1D1D1F";
  const textSecondary = isDark ? "#AEAEB2" : "#6D6D72";
  const border = isDark ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.06)";
  const barBg = isDark ? "#2C2C2E" : "#F2F2F7";

  if (entries.length === 0) return null;

  const displayPatterns = expanded ? sortedPatterns : sortedPatterns.slice(0, 4);
  const selectedData = selectedPattern
    ? DRAMALAND_PATTERNS.find((p) => p.id === selectedPattern)
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="rounded-2xl overflow-hidden"
      style={{ background: cardBg, border: `1px solid ${border}` }}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 pb-3">
        <div className="flex items-center gap-2">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: "rgba(255,59,48,0.15)" }}
          >
            <BarChart2 size={14} style={{ color: "#FF3B30" }} />
          </div>
          <div>
            <p className="text-sm font-bold" style={{ color: text }}>Dramaland-Muster</p>
            <p className="text-xs" style={{ color: textSecondary }}>
              {totalDetections} Erkennungen in {entries.length} Einträgen
            </p>
          </div>
        </div>
        {sortedPatterns.length === 0 && (
          <div
            className="text-xs px-2 py-1 rounded-lg font-medium"
            style={{ background: "rgba(52,199,89,0.15)", color: "#34C759" }}
          >
            Keine Muster ✓
          </div>
        )}
      </div>

      {sortedPatterns.length === 0 ? (
        <div className="px-4 pb-4">
          <p className="text-sm" style={{ color: textSecondary }}>
            In deinen Einträgen wurden keine Dramaland-Muster erkannt. Weiter so!
          </p>
        </div>
      ) : (
        <>
          {/* Bar chart */}
          <div className="px-4 pb-2 space-y-3">
            <AnimatePresence>
              {displayPatterns.map((pattern, idx) => {
                const barWidth = (pattern.count / maxCount) * 100;
                const isSelected = selectedPattern === pattern.id;

                return (
                  <motion.div
                    key={pattern.id}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ delay: idx * 0.05 }}
                    className="cursor-pointer"
                    onClick={() => setSelectedPattern(isSelected ? null : pattern.id)}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className="text-xs font-medium leading-tight"
                        style={{ color: isSelected ? pattern.color : text, maxWidth: "75%" }}
                      >
                        {pattern.label}
                      </span>
                      <span
                        className="text-xs font-bold tabular-nums"
                        style={{ color: pattern.color }}
                      >
                        {pattern.count}×
                      </span>
                    </div>
                    <div
                      className="h-2 rounded-full overflow-hidden"
                      style={{ background: barBg }}
                    >
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: `linear-gradient(90deg, ${pattern.color} 0%, ${pattern.color}88 100%)` }}
                        initial={{ width: 0 }}
                        animate={{ width: `${barWidth}%` }}
                        transition={{ duration: 0.6, delay: idx * 0.08, ease: "easeOut" }}
                      />
                    </div>

                    {/* Pronoia-Reframing on click */}
                    <AnimatePresence>
                      {isSelected && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div
                            className="mt-2 p-3 rounded-xl flex items-start gap-2"
                            style={{ background: `${pattern.color}12`, border: `1px solid ${pattern.color}30` }}
                          >
                            <Lightbulb size={13} style={{ color: pattern.color, flexShrink: 0, marginTop: 1 }} />
                            <p className="text-xs leading-relaxed italic" style={{ color: text }}>
                              {pattern.pronoia}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Show more / less */}
          {sortedPatterns.length > 4 && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="w-full flex items-center justify-center gap-1 py-3 text-xs font-medium"
              style={{
                color: accentColor,
                borderTop: `1px solid ${border}`,
              }}
            >
              {expanded ? (
                <><ChevronUp size={13} /> Weniger anzeigen</>
              ) : (
                <><ChevronDown size={13} /> {sortedPatterns.length - 4} weitere Muster</>
              )}
            </button>
          )}

          {/* Insight footer */}
          {!expanded && sortedPatterns.length <= 4 && (
            <div
              className="mx-4 mb-4 p-3 rounded-xl"
              style={{ background: `${accentColor}0A`, border: `1px solid ${accentColor}20` }}
            >
              <p className="text-xs leading-relaxed" style={{ color: textSecondary }}>
                <span style={{ color: accentColor, fontWeight: 600 }}>Tipp:</span>{" "}
                Tippe auf ein Muster, um das Pronoia-Reframing zu sehen. Bewusstsein ist der erste Schritt zur Veränderung.
              </p>
            </div>
          )}
        </>
      )}
    </motion.div>
  );
}
