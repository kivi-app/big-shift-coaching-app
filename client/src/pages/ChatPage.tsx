/* ============================================================
   DESIGN: "Frosted Light / Midnight Pro" – Chat Interface
   Dark: #000000 bg, #1C1C1E chat bubbles (AI), #0A84FF user
   Light: #F2F2F7 bg, #FFFFFF AI bubbles, #007AFF user
   iMessage-style bubbles, frosted glass header & input bar
   ============================================================ */

import { motion, AnimatePresence } from "framer-motion";
import {
  Brain,
  Heart,
  Sparkles,
  Eye,
  TrendingUp,
  Star,
  Zap,
  ChevronLeft,
  Send,
  Mic,
  Plus,
  MoreHorizontal,
  Bookmark,
  BookmarkCheck,
} from "lucide-react";
import { useState, useRef, useEffect, useCallback } from "react";
import { addFavorite, removeFavorite, isFavorite } from "@/lib/favorites";

function useWindowWidth() {
  const [w, setW] = useState(typeof window !== "undefined" ? window.innerWidth : 1200);
  useEffect(() => {
    const h = () => setW(window.innerWidth);
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, []);
  return w;
}
import { useLocation, useParams } from "wouter";
import AppleSidebar from "@/components/AppleSidebar";
import { useTheme } from "@/contexts/ThemeContext";
import { toast } from "sonner";

// ── Coach config ──────────────────────────────────────────────

const coachConfig: Record<string, {
  name: string;
  icon: React.ReactNode;
  gradientLight: string;
  gradientDark: string;
  colorLight: string;
  colorDark: string;
  welcomeMessage: string;
}> = {
  "big-shift": {
    name: "Big Shift Coach",
    icon: <Star size={18} />,
    gradientLight: "linear-gradient(135deg, #007AFF 0%, #5856D6 100%)",
    gradientDark: "linear-gradient(135deg, #0A84FF 0%, #5E5CE6 100%)",
    colorLight: "#007AFF",
    colorDark: "#0A84FF",
    welcomeMessage: "Hallo Martin! Ich bin dein Big Shift Coach. Ich begleite dich bei tiefgreifenden Veränderungen und helfe dir, dein volles Potenzial zu entfalten. Womit möchtest du heute beginnen?",
  },
  "beziehungen": {
    name: "Beziehungen",
    icon: <Heart size={18} />,
    gradientLight: "linear-gradient(135deg, #FF2D55 0%, #FF9500 100%)",
    gradientDark: "linear-gradient(135deg, #FF375F 0%, #FF9F0A 100%)",
    colorLight: "#FF2D55",
    colorDark: "#FF375F",
    welcomeMessage: "Willkommen! Ich bin dein Beziehungs-Coach. Gemeinsam arbeiten wir an deinen zwischenmenschlichen Verbindungen und Beziehungsmustern. Was beschäftigt dich gerade?",
  },
  "business": {
    name: "Business Mindset",
    icon: <TrendingUp size={18} />,
    gradientLight: "linear-gradient(135deg, #34C759 0%, #00C7BE 100%)",
    gradientDark: "linear-gradient(135deg, #30D158 0%, #5AC8FA 100%)",
    colorLight: "#34C759",
    colorDark: "#30D158",
    welcomeMessage: "Hey Martin! Bereit für ein Upgrade deines Business Mindsets? Lass uns gemeinsam die Überzeugungen identifizieren, die dich zurückhalten.",
  },
  "emotional": {
    name: "Emotional",
    icon: <Heart size={18} />,
    gradientLight: "linear-gradient(135deg, #FF2D55, #FF6B6B)",
    gradientDark: "linear-gradient(135deg, #FF375F, #FF6B6B)",
    colorLight: "#FF2D55",
    colorDark: "#FF375F",
    welcomeMessage: "Ich bin hier, um dir zu helfen, deine Emotionen liebevoll zu besänftigen. Welche Emotion möchtest du heute erkunden?",
  },
  "mentalico": {
    name: "Mentalico",
    icon: <Brain size={18} />,
    gradientLight: "linear-gradient(135deg, #AF52DE, #5856D6)",
    gradientDark: "linear-gradient(135deg, #BF5AF2, #5E5CE6)",
    colorLight: "#AF52DE",
    colorDark: "#BF5AF2",
    welcomeMessage: "Willkommen bei Mentalico. Ich helfe dir dabei, begrenzende Gedanken und Überzeugungen zu transformieren. Was möchtest du verändern?",
  },
  "orakel": {
    name: "Orakel",
    icon: <Eye size={18} />,
    gradientLight: "linear-gradient(135deg, #FF9500, #FFCC00)",
    gradientDark: "linear-gradient(135deg, #FF9F0A, #FFD60A)",
    colorLight: "#FF9500",
    colorDark: "#FF9F0A",
    welcomeMessage: "Das Orakel ist bereit. Durch Tarot-Archetypen gewinnen wir neue Perspektiven auf deine Themen. Was möchtest du erkunden?",
  },
  "synergetica": {
    name: "Synergetica",
    icon: <Sparkles size={18} />,
    gradientLight: "linear-gradient(135deg, #5AC8FA, #007AFF)",
    gradientDark: "linear-gradient(135deg, #64D2FF, #0A84FF)",
    colorLight: "#5AC8FA",
    colorDark: "#64D2FF",
    welcomeMessage: "Willkommen beim Synergetica-Prozess. Dieser strukturierte Ansatz hilft dir, Klarheit und Synergie in deinem Leben zu finden. Bist du bereit?",
  },
  "deep-dive": {
    name: "Deep Dive 21",
    icon: <Zap size={18} />,
    gradientLight: "linear-gradient(135deg, #5856D6, #AF52DE)",
    gradientDark: "linear-gradient(135deg, #5E5CE6, #BF5AF2)",
    colorLight: "#5856D6",
    colorDark: "#5E5CE6",
    welcomeMessage: "Willkommen beim Deep Dive 21 Programm. In den nächsten 21 Tagen werden wir intensiv an deiner Transformation arbeiten. Tag 1: Lass uns mit deiner Vision beginnen.",
  },
};

// ── Types ─────────────────────────────────────────────────────

interface Message {
  id: string;
  role: "user" | "ai";
  text: string;
  time: Date;
}

const aiResponses = [
  "Das ist eine sehr interessante Perspektive. Lass mich tiefer darauf eingehen...",
  "Ich verstehe, was du meinst. Hast du schon überlegt, wie sich das auf deine täglichen Gewohnheiten auswirkt?",
  "Das klingt nach einem wichtigen Thema für dich. Was glaubst du, liegt dahinter?",
  "Sehr gut erkannt! Diese Erkenntnis ist der erste Schritt zur Veränderung.",
  "Ich möchte dich etwas fragen: Wenn dieses Problem gelöst wäre, wie würde sich dein Leben anfühlen?",
  "Das ist mutig von dir, das anzusprechen. Lass uns gemeinsam schauen, welche Ressourcen du bereits hast.",
];

// ── Chat Page ─────────────────────────────────────────────────

export default function ChatPage() {
  const params = useParams<{ id: string }>();
  const coachId = params.id || "big-shift";
  const coach = coachConfig[coachId] || coachConfig["big-shift"];
  const [, navigate] = useLocation();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const gradient = isDark ? coach.gradientDark : coach.gradientLight;
  const accentColor = isDark ? coach.colorDark : coach.colorLight;

  const [messages, setMessages] = useState<Message[]>([
    { id: "welcome", role: "ai", text: coach.welcomeMessage, time: new Date() },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [savedIds, setSavedIds] = useState<Set<string>>(() => {
    const favs = (JSON.parse(localStorage.getItem("favorites_v1") || "[]") as Array<{ id: string }>);
    return new Set(favs.map((f) => f.id));
  });

  const toggleSave = useCallback((msg: Message) => {
    const favId = `chat-${msg.id}`;
    if (savedIds.has(favId)) {
      removeFavorite(favId);
      setSavedIds((prev) => { const s = new Set(prev); s.delete(favId); return s; });
      toast("Aus Gespeicherten entfernt");
    } else {
      addFavorite({
        id: favId,
        type: "chat",
        coachId,
        coachName: coach.name,
        coachGradientLight: coach.gradientLight,
        coachGradientDark: coach.gradientDark,
        messageRole: msg.role,
        messageText: msg.text,
        messageTime: msg.time.toISOString(),
      });
      setSavedIds((prev) => new Set(prev).add(favId));
      toast.success("Gespeichert", { description: msg.text.slice(0, 60) + (msg.text.length > 60 ? "…" : "") });
    }
  }, [savedIds, coachId, coach]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const sendMessage = () => {
    if (!input.trim()) return;
    const userMsg: Message = { id: Date.now().toString(), role: "user", text: input.trim(), time: new Date() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "ai",
        text: aiResponses[Math.floor(Math.random() * aiResponses.length)],
        time: new Date(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    }, 1200 + Math.random() * 800);
  };

  const formatTime = (date: Date) =>
    date.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });

  // Dark mode surface colors
  const headerBg = isDark ? "rgba(28,28,30,0.92)" : "rgba(242,242,247,0.88)";
  const inputBarBg = isDark ? "rgba(28,28,30,0.92)" : "rgba(242,242,247,0.88)";
  const inputFieldBg = isDark ? "#2C2C2E" : "#FFFFFF";
  const aiBubbleBg = isDark ? "#1C1C1E" : "#FFFFFF";
  const aiBubbleText = isDark ? "#FFFFFF" : "oklch(0.08 0.005 240)";
  const separatorColor = isDark ? "rgba(84,84,88,0.65)" : "rgba(0,0,0,0.08)";
  const chatAreaBg = isDark
    ? "linear-gradient(180deg, #000000 0%, #050507 100%)"
    : "linear-gradient(180deg, #F2F2F7 0%, #EBEBF0 100%)";
  const iconBtnBg = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)";
  const windowWidth = useWindowWidth();
  const isMobile = windowWidth < 768;

  return (
    <div style={{ display: "flex", height: "100vh", maxHeight: "100vh", background: "var(--app-bg)", overflow: "hidden", transition: "background 0.3s ease" }}>
      <AppleSidebar activeId={coachId} />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        {/* Header */}
        <div
          style={{
            padding: isMobile ? "52px 16px 12px" : "14px 20px",
            borderBottom: `0.5px solid ${separatorColor}`,
            display: "flex",
            alignItems: "center",
            gap: 14,
            flexShrink: 0,
            background: headerBg,
            backdropFilter: "blur(24px) saturate(180%)",
            WebkitBackdropFilter: "blur(24px) saturate(180%)",
            transition: "background 0.3s ease",
          }}
        >
          <button
            onClick={() => navigate("/")}
            style={{ width: 32, height: 32, borderRadius: "50%", background: iconBtnBg, border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: accentColor, transition: "background 0.15s ease" }}
          >
            <ChevronLeft size={18} />
          </button>

          <div className="app-icon-box" style={{ width: 40, height: 40, borderRadius: 12, background: gradient, display: "flex", alignItems: "center", justifyContent: "center", color: "white", flexShrink: 0 }}>
            {coach.icon}
          </div>

          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 16, fontWeight: 600, color: "var(--text-primary)", letterSpacing: "-0.01em" }}>
              {coach.name}
            </div>
            <div style={{ fontSize: 12, color: isDark ? "#30D158" : "#34C759", fontWeight: 500 }}>● Online</div>
          </div>

          <button
            onClick={() => toast("Optionen folgen bald")}
            style={{ width: 32, height: 32, borderRadius: "50%", background: iconBtnBg, border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "var(--text-tertiary)" }}
          >
            <MoreHorizontal size={18} />
          </button>
        </div>

        {/* Messages */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "20px 24px",
            display: "flex",
            flexDirection: "column",
            gap: 4,
            background: chatAreaBg,
            transition: "background 0.3s ease",
          }}
        >
          <AnimatePresence initial={false}>
            {messages.map((msg, idx) => {
              const isUser = msg.role === "user";
              const showTime = idx === 0 || msg.time.getTime() - messages[idx - 1].time.getTime() > 60000;

              const favId = `chat-${msg.id}`;
              const isSaved = savedIds.has(favId);

              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.25 }}
                  style={{ position: "relative" }}
                  className="group"
                >
                  {showTime && (
                    <div style={{ textAlign: "center", fontSize: 11, color: "var(--text-tertiary)", margin: "12px 0 8px", fontWeight: 500 }}>
                      {formatTime(msg.time)}
                    </div>
                  )}
                  <div style={{ display: "flex", justifyContent: isUser ? "flex-end" : "flex-start", marginBottom: 2, alignItems: "flex-end", gap: 6 }}>
                    {!isUser && (
                      <div style={{ width: 28, height: 28, borderRadius: 8, background: gradient, display: "flex", alignItems: "center", justifyContent: "center", color: "white", flexShrink: 0 }}>
                        {coach.icon}
                      </div>
                    )}
                    <div style={{ display: "flex", flexDirection: isUser ? "row" : "row-reverse", alignItems: "flex-end", gap: 4, maxWidth: "76%" }}>
                      <motion.button
                        onClick={() => toggleSave(msg)}
                        whileTap={{ scale: 0.85 }}
                        title={isSaved ? "Aus Gespeicherten entfernen" : "Speichern"}
                        style={{
                          background: "none", border: "none", cursor: "pointer", padding: 4,
                          color: isSaved ? accentColor : (isDark ? "rgba(235,235,245,0.3)" : "rgba(0,0,0,0.2)"),
                          flexShrink: 0, display: "flex", alignItems: "center",
                          transition: "color 0.2s ease",
                        }}
                      >
                        {isSaved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
                      </motion.button>
                      <div
                        style={{
                          padding: "11px 15px",
                          borderRadius: isUser ? "20px 20px 4px 20px" : "20px 20px 20px 4px",
                          background: isUser ? accentColor : aiBubbleBg,
                          color: isUser ? "white" : aiBubbleText,
                          fontSize: 15,
                          lineHeight: 1.45,
                          boxShadow: isUser
                            ? `0 2px 8px ${accentColor}40`
                            : isDark
                              ? "0 1px 6px rgba(0,0,0,0.4), 0 0 0 0.5px rgba(84,84,88,0.5)"
                              : "0 1px 4px rgba(0,0,0,0.08)",
                          transition: "background 0.3s ease, color 0.3s ease",
                        }}
                      >
                        {msg.text}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {/* Typing indicator */}
          <AnimatePresence>
            {isTyping && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                style={{ display: "flex", alignItems: "flex-end", gap: 8, marginTop: 4 }}
              >
                <div style={{ width: 28, height: 28, borderRadius: 8, background: gradient, display: "flex", alignItems: "center", justifyContent: "center", color: "white", flexShrink: 0 }}>
                  {coach.icon}
                </div>
                <div
                  style={{
                    padding: "12px 16px",
                    borderRadius: "20px 20px 20px 4px",
                    background: aiBubbleBg,
                    boxShadow: isDark ? "0 1px 6px rgba(0,0,0,0.4), 0 0 0 0.5px rgba(84,84,88,0.5)" : "0 1px 4px rgba(0,0,0,0.08)",
                    display: "flex",
                    gap: 4,
                    alignItems: "center",
                  }}
                >
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      style={{ width: 7, height: 7, borderRadius: "50%", background: isDark ? "#636366" : "#C7C7CC" }}
                      animate={{ y: [0, -4, 0] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15, ease: "easeInOut" }}
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div ref={messagesEndRef} />
        </div>

        {/* Input bar */}
        <div
          style={{
            padding: "12px 16px",
            borderTop: `0.5px solid ${separatorColor}`,
            display: "flex",
            alignItems: "center",
            gap: 10,
            flexShrink: 0,
            background: inputBarBg,
            backdropFilter: "blur(24px) saturate(180%)",
            WebkitBackdropFilter: "blur(24px) saturate(180%)",
            transition: "background 0.3s ease",
          }}
        >
          <button
            onClick={() => toast("Anhänge folgen bald")}
            style={{ width: 36, height: 36, borderRadius: "50%", background: iconBtnBg, border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "var(--text-tertiary)", flexShrink: 0 }}
          >
            <Plus size={18} />
          </button>

          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              background: inputFieldBg,
              borderRadius: 22,
              padding: "8px 16px",
              border: `0.5px solid ${isDark ? "rgba(84,84,88,0.65)" : "rgba(0,0,0,0.1)"}`,
              boxShadow: isDark ? "0 1px 4px rgba(0,0,0,0.3)" : "0 1px 3px rgba(0,0,0,0.05)",
              transition: "background 0.3s ease, border-color 0.3s ease",
            }}
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendMessage()}
              placeholder="Nachricht schreiben…"
              style={{
                flex: 1,
                border: "none",
                outline: "none",
                fontSize: 15,
                color: "var(--text-primary)",
                background: "transparent",
                fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
              }}
            />
          </div>

          {!input && (
            <button
              onClick={() => toast("Spracheingabe folgt bald")}
              style={{ width: 36, height: 36, borderRadius: "50%", background: iconBtnBg, border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "var(--text-tertiary)", flexShrink: 0 }}
            >
              <Mic size={18} />
            </button>
          )}

          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={sendMessage}
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              background: input.trim() ? accentColor : isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)",
              border: "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: input.trim() ? "pointer" : "default",
              color: input.trim() ? "white" : isDark ? "#636366" : "#C7C7CC",
              flexShrink: 0,
              transition: "all 0.2s ease",
            }}
          >
            <Send size={16} />
          </motion.button>
        </div>
      </div>
    </div>
  );
}
