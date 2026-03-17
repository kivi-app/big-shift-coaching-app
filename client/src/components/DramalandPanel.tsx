/**
 * DramalandPanel – Zeigt erkannte Dramaland-Muster im Tagebuch-Write-View
 * und bietet Pronoia-Reframing als Erfolgsreich-Perspektive an.
 */

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronDown, Info, Sparkles } from "lucide-react";
import { useLocation } from "wouter";

interface DramalandPattern {
  id: string;
  thought: string;
  color: string;
  darkColor: string;
  emoji: string;
  pronoia: string;
  pronoiaQuestion: string;
}

interface Detection {
  pattern: DramalandPattern;
  matches: string[];
}

interface DramalandPanelProps {
  detections: Detection[];
  isDark: boolean;
  accentBlue: string;
  onClose: () => void;
  journalText?: string;
}

export default function DramalandPanel({ detections, isDark, accentBlue, onClose, journalText }: DramalandPanelProps) {
  const [, navigate] = useLocation();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const cardBg = isDark ? "#1C1C1E" : "#FFFFFF";
  const border = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)";
  const textSecondary = isDark ? "#8E8E93" : "#6D6D72";
  const textMuted = isDark ? "#636366" : "#8E8E93";
  const innerBg = isDark ? "#2C2C2E" : "#F8F8FA";
  const text = isDark ? "#EBEBF5CC" : "#3C3C43CC";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      className="rounded-2xl overflow-hidden"
      style={{
        background: cardBg,
        border: `1px solid ${isDark ? "rgba(255,107,107,0.25)" : "rgba(255,107,107,0.2)"}`,
        boxShadow: "0 0 0 1px rgba(255,107,107,0.1), 0 4px 16px rgba(0,0,0,0.06)",
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3"
        style={{
          background: isDark ? "rgba(255,107,107,0.08)" : "rgba(255,107,107,0.06)",
          borderBottom: "1px solid rgba(255,107,107,0.15)",
        }}
      >
        <div className="flex items-center gap-2">
          <span className="text-base">🎭</span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wide" style={{ color: "#FF6B6B" }}>
              Dramaland-Detektor
            </p>
            <p className="text-xs" style={{ color: textSecondary }}>
              {detections.length} Muster erkannt · Klicke für Reframing
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-full hover:opacity-70"
          style={{ color: textMuted }}
        >
          <X size={14} />
        </button>
      </div>

      {/* Detected patterns */}
      <div className="p-4 space-y-3">
        {detections.map(({ pattern, matches }) => {
          const isExpanded = expandedId === pattern.id;
          const col = isDark ? pattern.darkColor : pattern.color;
          return (
            <div key={pattern.id}>
              <button
                onClick={() => setExpandedId(isExpanded ? null : pattern.id)}
                className="w-full text-left"
              >
                <div className="flex items-start gap-3">
                  <span className="text-lg mt-0.5">{pattern.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className="text-xs font-semibold px-2 py-0.5 rounded-full"
                        style={{ background: `${col}18`, color: col, border: `1px solid ${col}33` }}
                      >
                        {pattern.thought}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {matches.map((m) => (
                        <span
                          key={m}
                          className="text-xs px-1.5 py-0.5 rounded-md font-medium"
                          style={{ background: `${col}15`, color: col }}
                        >
                          „{m}"
                        </span>
                      ))}
                    </div>
                  </div>
                  <ChevronDown
                    size={14}
                    style={{
                      color: col,
                      transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
                      transition: "transform 0.2s",
                      flexShrink: 0,
                    }}
                  />
                </div>
              </button>

              {/* Pronoia Reframing */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div
                      className="mt-3 ml-8 rounded-xl p-3 space-y-2"
                      style={{ background: innerBg, border: `1px solid ${col}22` }}
                    >
                      <div className="flex items-start gap-2">
                        <span className="text-base">✨</span>
                        <div>
                          <p
                            className="text-xs font-semibold mb-1"
                            style={{ color: isDark ? "#30D158" : "#34C759" }}
                          >
                            Erfolgsreich-Perspektive
                          </p>
                          <p className="text-xs leading-relaxed" style={{ color: text }}>
                            {pattern.pronoia}
                          </p>
                        </div>
                      </div>
                      <div
                        className="flex items-start gap-2 pt-1 border-t"
                        style={{ borderColor: `${col}22` }}
                      >
                        <span className="text-base">🔮</span>
                        <div>
                          <p className="text-xs font-semibold mb-1" style={{ color: accentBlue }}>
                            Sokratische Frage
                          </p>
                          <p className="text-xs leading-relaxed italic" style={{ color: text }}>
                            „{pattern.pronoiaQuestion}"
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div
        style={{
          background: isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)",
          borderTop: `1px solid ${border}`,
          padding: "10px 16px",
        }}
      >
        {/* Pronoia-Modus Button */}
        <button
          onClick={() => {
            // Speichere den Tagebuchtext als Kontext für den Pronoia-Generator
            if (journalText) {
              localStorage.setItem("pronoia_context", journalText);
            }
            navigate("/pronoia");
          }}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            padding: "9px 16px",
            borderRadius: 12,
            background: "linear-gradient(135deg, #FFD60A 0%, #FF9500 100%)",
            border: "none",
            cursor: "pointer",
            marginBottom: 8,
            transition: "opacity 0.2s ease",
          }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.opacity = "0.88"; }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.opacity = "1"; }}
        >
          <Sparkles size={14} color="white" />
          <span style={{ fontSize: 13, fontWeight: 700, color: "white", fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif" }}>
            ✨ Pronoia-Modus aktivieren
          </span>
        </button>
        <div className="flex items-center gap-2">
          <Info size={11} style={{ color: textMuted }} />
          <p className="text-xs" style={{ color: textMuted }}>
            Diese Muster sind keine Urteile – sie sind Einladungen zur Selbsterkenntnis.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
