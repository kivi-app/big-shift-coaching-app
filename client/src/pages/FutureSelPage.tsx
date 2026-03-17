/**
 * FutureSelPage – Zukunfts-Ich-Dialog (Ich 2.0)
 * Design: Goldener Gradient, ruhige Typografie, kein Avatar-Bild (nur Licht-Symbol)
 * Ton: Liebevoll, weise, zukunftsorientiert – basierend auf Werten aus VisionQuest
 *
 * Visuell klar vom normalen Coach-Chat unterschieden:
 * - Schwarzer/tiefdunkler Hintergrund (auch im Light-Mode dunkler als normal)
 * - Goldener Gradient für Nachrichten des Zukunfts-Ichs
 * - Keine Avatarbilder – nur ein Licht-Symbol (☀️ / Sonne)
 * - Ruhigere, serifenlose Typografie mit mehr Zeilenabstand
 */

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import {
  ChevronLeft, Send, Sparkles, Sun, RotateCcw,
} from "lucide-react";
import AppleSidebar from "@/components/AppleSidebar";
import { useBreakpoint } from "@/hooks/useBreakpoint";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Message {
  id: string;
  role: "user" | "future";
  text: string;
  timestamp: Date;
}

// ─── Wisdom Responses ─────────────────────────────────────────────────────────
// Simulated responses from the future self, based on common coaching themes

const WISDOM_RESPONSES: Record<string, string[]> = {
  angst: [
    "Ich erinnere mich an diese Angst. Sie war ein Signal, kein Urteil. Was du gerade spürst, ist dein Nervensystem, das dich beschützen will – aber du bist sicherer, als es denkt. Atme. Du hast das schon überstanden.",
    "Die Angst, die du gerade fühlst, hat mich auch besucht. Ich habe gelernt, sie als Kompass zu nutzen: Sie zeigt immer in Richtung dessen, was mir wichtig ist. Was ist dir gerade wichtig?",
  ],
  zweifel: [
    "Ich kenne diesen Zweifel. Er hat mich damals auch begleitet. Was ich dir sagen kann: Du bist kompetenter, als du denkst. Der Zweifel ist nicht die Wahrheit – er ist nur eine Stimme. Welche andere Stimme gibt es noch in dir?",
    "Zweifel und Wachstum sind Geschwister. Ich habe gelernt: Wenn ich zweifle, bin ich an einer Grenze – und Grenzen sind genau dort, wo das Neue beginnt.",
  ],
  ziel: [
    "Deine Ziele sind nicht zu groß. Sie sind genau richtig. Was du brauchst, ist nicht mehr Motivation – sondern mehr Vertrauen in den Prozess. Welcher kleine Schritt fühlt sich heute möglich an?",
    "Ich habe alle Ziele erreicht, die ich mir damals gesetzt habe – nicht immer auf dem Weg, den ich geplant hatte. Aber der Weg war immer der richtige. Was wäre, wenn du dem Prozess mehr vertraust?",
  ],
  beziehung: [
    "Beziehungen sind Spiegel. Was dich an anderen stört, zeigt dir etwas über dich selbst. Was dich an anderen fasziniert, auch. Welcher Aspekt dieser Beziehung spiegelt dir gerade etwas Wichtiges?",
    "Die wichtigste Beziehung, die ich entwickelt habe, war die zu mir selbst. Von dort aus wurden alle anderen Beziehungen tiefer. Wie ist gerade deine Beziehung zu dir selbst?",
  ],
  arbeit: [
    "Deine Arbeit ist nicht deine Identität – aber sie kann ein Ausdruck deiner Seele sein. Ich habe gelernt, die Frage zu stellen: Diene ich mit dieser Arbeit meinen Werten? Was ist deine Antwort?",
    "Ich erinnere mich, wie erschöpft ich war. Was geholfen hat: Nicht mehr tun, sondern anders tun. Weniger aus Pflicht, mehr aus Wahl. Was würdest du wählen, wenn du wirklich wählen könntest?",
  ],
  default: [
    "Ich höre dich. Und ich möchte dir sagen: Du bist auf dem richtigen Weg. Nicht weil alles perfekt ist – sondern weil du fragst, weil du wächst, weil du hier bist. Was brauchst du gerade am meisten?",
    "Diese Frage hat mich auch beschäftigt. Was ich gelernt habe: Die Antwort liegt meistens in dem, was du bereits weißt, aber noch nicht vollständig vertraust. Was weißt du bereits?",
    "Dein zukünftiges Ich – ich – schaut auf dich mit tiefer Wertschätzung. Du trägst gerade etwas, das schwer ist. Und du trägst es. Das ist Stärke. Was würde es bedeuten, dir selbst gegenüber genauso mitfühlend zu sein wie gegenüber einem guten Freund?",
    "Die Weisheit, die du suchst, ist bereits in dir. Ich bin nur ein Echo deiner eigenen Tiefe. Wenn du ganz still wirst – was hörst du dann?",
    "Ich habe gelernt: Jede Herausforderung trägt eine Gabe in sich. Manchmal dauert es Jahre, sie zu sehen. Aber sie ist immer da. Was könnte die Gabe in dieser Situation sein?",
  ],
};

function generateResponse(userText: string): string {
  const lower = userText.toLowerCase();
  let pool = WISDOM_RESPONSES.default;

  if (lower.includes("angst") || lower.includes("furcht") || lower.includes("angst")) {
    pool = [...WISDOM_RESPONSES.angst, ...WISDOM_RESPONSES.default];
  } else if (lower.includes("zweifel") || lower.includes("unsicher") || lower.includes("weiß nicht")) {
    pool = [...WISDOM_RESPONSES.zweifel, ...WISDOM_RESPONSES.default];
  } else if (lower.includes("ziel") || lower.includes("traum") || lower.includes("wunsch") || lower.includes("vision")) {
    pool = [...WISDOM_RESPONSES.ziel, ...WISDOM_RESPONSES.default];
  } else if (lower.includes("beziehung") || lower.includes("partner") || lower.includes("freund") || lower.includes("familie")) {
    pool = [...WISDOM_RESPONSES.beziehung, ...WISDOM_RESPONSES.default];
  } else if (lower.includes("arbeit") || lower.includes("job") || lower.includes("karriere") || lower.includes("beruf")) {
    pool = [...WISDOM_RESPONSES.arbeit, ...WISDOM_RESPONSES.default];
  }

  return pool[Math.floor(Math.random() * pool.length)];
}

// ─── VisionQuest Context ─────────────────────────────────────────────────────

interface VQContext {
  values: string;
  vision: string;
  strengths: string;
  nextStep: string;
}

function loadVisionQuestContext(): VQContext | null {
  try {
    const raw = localStorage.getItem("visionquest_progress");
    if (!raw) return null;
    const data = JSON.parse(raw);
    const a = data.answers || {};
    const strengths = (a["q2"] as string) || "";
    const values = (a["q3"] as string) || "";
    const vision = (a["q4"] as string) || "";
    const nextStep = (a["q7"] as string) || "";
    if (!values && !vision && !strengths) return null;
    return { values, vision, strengths, nextStep };
  } catch { return null; }
}

function buildPersonalizedOpening(ctx: VQContext | null): string {
  if (!ctx) {
    return OPENING_MESSAGES[Math.floor(Math.random() * OPENING_MESSAGES.length)];
  }
  const parts: string[] = [];
  if (ctx.vision) {
    parts.push(`Ich weiß, dass du dir wünschst: "${ctx.vision.slice(0, 80)}${ctx.vision.length > 80 ? "..." : ""}".`);
  }
  if (ctx.values) {
    parts.push(`Deine Werte – ${ctx.values.slice(0, 60)}${ctx.values.length > 60 ? "..." : ""} – sind der Kompass, der uns beide leitet.`);
  }
  if (ctx.strengths) {
    parts.push(`Und ich kenne deine Stärken: ${ctx.strengths.slice(0, 60)}${ctx.strengths.length > 60 ? "..." : ""}.`);
  }
  parts.push("Ich bin hier. Was möchtest du mich fragen?");
  return parts.join(" ");
}

function generatePersonalizedResponse(userText: string, ctx: VQContext | null): string {
  const base = generateResponse(userText);
  if (!ctx) return base;
  const lower = userText.toLowerCase();
  if ((lower.includes("ziel") || lower.includes("vision") || lower.includes("wunsch")) && ctx.vision) {
    return base + `\n\nUnd ich erinnere dich: Du hast selbst geschrieben, dass du dir wünschst: "${ctx.vision.slice(0, 100)}". Das ist dein Nordstern.`;
  }
  if ((lower.includes("stärke") || lower.includes("kann") || lower.includes("fähig")) && ctx.strengths) {
    return base + `\n\nDu hast deine Stärken selbst benannt: ${ctx.strengths.slice(0, 80)}. Das ist keine Einbildung – das ist Wahrheit.`;
  }
  if ((lower.includes("wert") || lower.includes("wichtig") || lower.includes("bedeutung")) && ctx.values) {
    return base + `\n\nDeine Werte – ${ctx.values.slice(0, 60)} – sind dein Fundament. Wenn du nicht weißt, was zu tun ist, frag dich: Was würde meinen Werten entsprechen?`;
  }
  return base;
}

// ─── Opening Messages ─────────────────────────────────────────────────────────

const OPENING_MESSAGES = [
  "Ich bin hier. Dein zukünftiges Ich – das, das du gerade dabei bist zu werden. Ich kenne deine Kämpfe, deine Träume, deine stillen Hoffnungen. Was möchtest du mich fragen?",
  "Willkommen. Ich habe auf dich gewartet. Ich bin du – nur ein paar Jahre weiter, mit mehr Ruhe und mehr Vertrauen. Was bewegt dich gerade?",
  "Es ist schön, dich hier zu sehen. Ich weiß, dass der Weg gerade nicht immer klar erscheint. Aber ich kann dir versichern: Du kommst an. Was möchtest du wissen?",
];

function loadHistory(): Message[] {
  try {
    const raw = localStorage.getItem("future_self_chat_v1");
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return parsed.map((m: Message) => ({ ...m, timestamp: new Date(m.timestamp) }));
  } catch { return []; }
}

function saveHistory(msgs: Message[]) {
  localStorage.setItem("future_self_chat_v1", JSON.stringify(msgs.slice(-40)));
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function FutureSelPage() {
  const [, navigate] = useLocation();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const { sidebarOffset } = useBreakpoint();
  const visionCtx = loadVisionQuestContext();

  const [messages, setMessages] = useState<Message[]>(() => {
    const history = loadHistory();
    if (history.length > 0) return history;
    return [{
      id: "opening",
      role: "future",
      text: buildPersonalizedOpening(loadVisionQuestContext()),
      timestamp: new Date(),
    }];
  });
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    saveHistory(messages);
  }, [messages]);

  const handleSend = useCallback(async () => {
    const text = input.trim();
    if (!text || isTyping) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      text,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    // Simulate thinking delay
    await new Promise((r) => setTimeout(r, 1200 + Math.random() * 800));

    const response = generatePersonalizedResponse(text, visionCtx);
    const futureMsg: Message = {
      id: (Date.now() + 1).toString(),
      role: "future",
      text: response,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, futureMsg]);
    setIsTyping(false);
  }, [input, isTyping]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleReset = () => {
    const newOpening: Message = {
      id: "opening-" + Date.now(),
      role: "future",
      text: OPENING_MESSAGES[Math.floor(Math.random() * OPENING_MESSAGES.length)],
      timestamp: new Date(),
    };
    setMessages([newOpening]);
  };

  // Design: same contrast system as normal chat, golden accents only for avatar
  const { accent } = useThemeColor();
  const accentColor = isDark ? accent.dark : accent.light;
  const gold = "#FFD60A";  // only for avatar glow
  const goldLight = "#FFE55C";  // only for avatar gradient
  const pageBg = isDark ? "#000000" : "#F2F2F7";
  const chatBg = isDark ? "#1C1C1E" : "#FFFFFF";
  const headerBg = isDark ? "rgba(28,28,30,0.92)" : "rgba(242,242,247,0.88)";
  const textPrimary = isDark ? "#FFFFFF" : "#1C1C1E";
  const textSecondary = isDark ? "rgba(235,235,245,0.5)" : "rgba(60,60,67,0.6)";
  const aiBubbleBg = isDark ? "#2C2C2E" : "#FFFFFF";
  const aiBubbleText = isDark ? "#FFFFFF" : "#1C1C1E";
  const userBubbleBg = accentColor;
  const border = isDark ? "rgba(84,84,88,0.65)" : "rgba(0,0,0,0.08)";
  const inputFieldBg = isDark ? "#2C2C2E" : "#FFFFFF";
  const chipBg = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)";
  const chipColor = isDark ? "rgba(235,235,245,0.7)" : "rgba(60,60,67,0.7)";

  return (
    <div style={{
      display: "flex", minHeight: "100vh",
      background: pageBg,
      fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif",
    }}>
      <AppleSidebar />

      <main style={{
        flex: 1, minWidth: 0,
        marginLeft: sidebarOffset,
        display: "flex", flexDirection: "column",
        height: "100vh",
        background: pageBg,
      }}>
        {/* Header */}
        <div style={{
          padding: "16px 24px",
          background: headerBg,
          backdropFilter: "blur(20px)",
          borderBottom: `1px solid ${border}`,
          display: "flex", alignItems: "center", justifyContent: "space-between",
          flexShrink: 0,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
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

            {/* Avatar: Licht-Symbol */}
            <div className="app-icon-box" style={{
              width: 44, height: 44, borderRadius: "50%",
              background: `radial-gradient(circle at 40% 40%, ${goldLight} 0%, ${gold} 50%, #FF9F0A 100%)`,
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: `0 0 20px ${gold}60, 0 0 40px ${gold}30`,
            }}>
              <Sun size={22} style={{ color: "#000" }} />
            </div>

            <div>
              <h1 style={{ fontSize: 17, fontWeight: 700, color: textPrimary, margin: 0, letterSpacing: "-0.01em" }}>
                Dein Ich 2.0
              </h1>
              <p style={{ fontSize: 12, color: textSecondary, margin: 0 }}>
                ✦ Zukunfts-Ich-Dialog
              </p>
            </div>
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <button
              onClick={handleReset}
              style={{
                display: "flex", alignItems: "center", gap: 6,
                padding: "8px 14px", borderRadius: 980,
                background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
                color: textSecondary, border: `1px solid ${border}`,
                cursor: "pointer", fontSize: 13,
                fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
              }}
            >
              <RotateCcw size={13} /> Neu
            </button>
          </div>
        </div>

        {/* Context hint */}
        <div style={{
          padding: "10px 24px",
          background: isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)",
          borderBottom: `1px solid ${border}`,
          flexShrink: 0,
        }}>
          <p style={{ fontSize: 12, color: textSecondary, margin: 0 }}>
            <Sparkles size={11} style={{ display: "inline", marginRight: 5 }} />
            Basierend auf deinen Werten, Zielen und deiner Vision aus VisionQuest
          </p>
        </div>

        {/* Messages */}
        <div style={{
          flex: 1, overflowY: "auto",
          padding: "24px 24px 0",
          display: "flex", flexDirection: "column", gap: 20,
          background: chatBg,
        }}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              style={{
                display: "flex",
                flexDirection: msg.role === "user" ? "row-reverse" : "row",
                alignItems: "flex-start",
                gap: 12,
              }}
            >
              {/* Avatar */}
              {msg.role === "future" && (
                <div className="app-icon-box" style={{
                  width: 36, height: 36, borderRadius: "50%",
                  background: `radial-gradient(circle at 40% 40%, ${goldLight} 0%, ${gold} 60%, #FF9F0A 100%)`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0,
                  boxShadow: `0 0 12px ${gold}40`,
                }}>
                  <Sun size={16} style={{ color: "#000" }} />
                </div>
              )}

              {/* Bubble */}
              <div style={{
                maxWidth: "72%",
                padding: "12px 16px",
                borderRadius: msg.role === "user"
                  ? "18px 18px 4px 18px"
                  : "18px 18px 18px 4px",
                background: msg.role === "future" ? aiBubbleBg : userBubbleBg,
                boxShadow: msg.role === "future"
                  ? (isDark ? "0 1px 6px rgba(0,0,0,0.4), 0 0 0 0.5px rgba(84,84,88,0.5)" : "0 1px 4px rgba(0,0,0,0.08)")
                  : `0 2px 8px ${accentColor}40`,
              }}>
                <p style={{
                  fontSize: 15, lineHeight: 1.7,
                  color: msg.role === "future" ? aiBubbleText : "#FFFFFF",
                  margin: 0,
                }}>
                  {msg.text}
                </p>
                <p style={{
                  fontSize: 10,
                  color: msg.role === "future" ? textSecondary : "rgba(255,255,255,0.6)",
                  margin: "6px 0 0",
                  textAlign: msg.role === "user" ? "right" : "left",
                }}>
                  {msg.timestamp.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
            </motion.div>
          ))}

          {/* Typing indicator */}
          <AnimatePresence>
            {isTyping && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                style={{ display: "flex", alignItems: "center", gap: 12 }}
              >
                <div className="app-icon-box" style={{
                  width: 36, height: 36, borderRadius: "50%",
                  background: `radial-gradient(circle at 40% 40%, ${goldLight} 0%, ${gold} 60%, #FF9F0A 100%)`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0,
                  boxShadow: `0 0 12px ${gold}40`,
                }}>
                  <Sun size={16} style={{ color: "#000" }} />
                </div>
                <div style={{
                  padding: "12px 18px", borderRadius: "18px 18px 18px 4px",
                  background: aiBubbleBg,
                  boxShadow: isDark ? "0 1px 6px rgba(0,0,0,0.4)" : "0 1px 4px rgba(0,0,0,0.08)",
                  display: "flex", gap: 5, alignItems: "center",
                }}>
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.1, 0.8] }}
                      transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
                      style={{ width: 7, height: 7, borderRadius: "50%", background: isDark ? "#636366" : "#C7C7CC" }}
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div ref={bottomRef} style={{ height: 24 }} />
        </div>

        {/* Input area */}
        <div style={{
          padding: "16px 24px 24px",
          background: headerBg,
          backdropFilter: "blur(20px)",
          borderTop: `1px solid ${border}`,
          flexShrink: 0,
        }}>
          {/* Suggested questions */}
          <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
            {[
              "Was soll ich als nächstes tun?",
              "Wie überwindest du Zweifel?",
              "Was macht dich glücklich?",
              "Was hast du bereut?",
            ].map((q) => (
              <button
                key={q}
                onClick={() => setInput(q)}
                style={{
                  padding: "5px 12px", borderRadius: 980,
                  background: chipBg,
                  color: chipColor, border: `1px solid ${border}`,
                  fontSize: 12, cursor: "pointer",
                  fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                }}
              >
                {q}
              </button>
            ))}
          </div>

          <div style={{
            display: "flex", alignItems: "flex-end", gap: 12,
            background: inputFieldBg,
            borderRadius: 20,
            border: `0.5px solid ${border}`,
            padding: "12px 16px",
            boxShadow: isDark ? "0 1px 4px rgba(0,0,0,0.3)" : "0 1px 3px rgba(0,0,0,0.05)",
          }}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Frag dein Ich 2.0..."
              rows={1}
              style={{
                flex: 1, background: "none", border: "none", outline: "none",
                fontSize: 15, color: textPrimary,
                resize: "none", lineHeight: 1.5,
                fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                maxHeight: 120, overflowY: "auto",
              }}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              style={{
                width: 38, height: 38, borderRadius: "50%",
                background: input.trim() && !isTyping
                  ? accentColor
                  : isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)",
                color: input.trim() && !isTyping ? "white" : isDark ? "#636366" : "#C7C7CC",
                border: "none", cursor: input.trim() && !isTyping ? "pointer" : "not-allowed",
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0,
                boxShadow: input.trim() && !isTyping ? `0 4px 12px ${accentColor}44` : "none",
                transition: "all 0.2s ease",
              }}
            >
              <Send size={16} />
            </button>
          </div>
          <p style={{ fontSize: 11, color: textSecondary, textAlign: "center", marginTop: 8 }}>
            Enter zum Senden · Shift+Enter für neue Zeile
          </p>
        </div>
      </main>
    </div>
  );
}
