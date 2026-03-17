/* ============================================================
   DESIGN: "Frosted Light / Midnight Pro" – Favorites Page
   Apple-style saved items page:
   - Segmented Control: Alle / Chat / Tagebuch
   - Chat cards: coach gradient header, message bubble preview
   - Journal cards: prompt gradient accent, title + excerpt
   - Swipe-to-delete animation, empty state illustration
   ============================================================ */

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useCallback } from "react";
import {
  Bookmark, MessageCircle, BookOpen, Trash2,
  ChevronRight, Brain, Heart, Sparkles, Eye,
  TrendingUp, Star, Zap, Search,
} from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import AppleSidebar from "@/components/AppleSidebar";
import { loadFavorites, removeFavorite, FavoriteItem } from "@/lib/favorites";
import { toast } from "sonner";
import { useLocation } from "wouter";

// ── Coach icon map ────────────────────────────────────────────

const coachIconMap: Record<string, React.ReactNode> = {
  "big-shift": <Brain size={16} />,
  "beziehungen": <Heart size={16} />,
  "business-mindset": <TrendingUp size={16} />,
  "emotional": <Heart size={16} />,
  "mentalico": <Brain size={16} />,
  "orakel": <Eye size={16} />,
  "synergetica": <Sparkles size={16} />,
  "deep-dive": <Zap size={16} />,
};

// ── Helpers ───────────────────────────────────────────────────

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("de-DE", { day: "2-digit", month: "short", year: "numeric" });
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
}

// ── Chat Favorite Card ────────────────────────────────────────

function ChatFavoriteCard({
  item, isDark, onDelete, onNavigate,
}: {
  item: FavoriteItem;
  isDark: boolean;
  onDelete: (id: string) => void;
  onNavigate: (coachId: string) => void;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { accent: themeAccent } = useThemeColor();
  const gradient = isDark
    ? (item.coachGradientDark || "linear-gradient(135deg,#0A84FF,#5E5CE6)")
    : (item.coachGradientLight || "linear-gradient(135deg,#007AFF,#5856D6)");
  const isUser = item.messageRole === "user";
  const accentColor = isDark ? themeAccent.dark : themeAccent.light;

  const cardBg = isDark ? "#1C1C1E" : "#FFFFFF";
  const border = isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.07)";
  const text = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "#8E8E93" : "#6C6C70";
  const bubbleBg = isDark ? "#2C2C2E" : "#F2F2F7";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
      transition={{ duration: 0.28 }}
      style={{
        borderRadius: 18,
        background: cardBg,
        border: `1px solid ${border}`,
        overflow: "hidden",
        boxShadow: isDark
          ? "0 2px 16px rgba(0,0,0,0.4)"
          : "0 2px 12px rgba(0,0,0,0.07)",
      }}
    >
      {/* Coach header bar */}
      <div style={{
        height: 4,
        background: gradient,
      }} />

      <div style={{ padding: "14px 16px" }}>
        {/* Coach info row */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{
              width: 28, height: 28, borderRadius: 8,
              background: gradient,
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "white", flexShrink: 0,
            }}>
              {coachIconMap[item.coachId || ""] || <Brain size={14} />}
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: text }}>{item.coachName || "Coach"}</div>
              <div style={{ fontSize: 11, color: textSecondary }}>
                {item.messageTime ? formatDate(item.messageTime) + " · " + formatTime(item.messageTime) : ""}
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {confirmDelete ? (
              <>
                <motion.button
                  initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                  onClick={() => { onDelete(item.id); toast("Aus Gespeicherten entfernt"); }}
                  style={{
                    padding: "4px 10px", borderRadius: 8, border: "none",
                    background: isDark ? "rgba(255,59,48,0.2)" : "rgba(255,59,48,0.1)",
                    color: "#FF3B30", fontSize: 12, fontWeight: 600, cursor: "pointer",
                  }}
                >
                  Entfernen
                </motion.button>
                <button
                  onClick={() => setConfirmDelete(false)}
                  style={{ padding: "4px 10px", borderRadius: 8, border: "none", background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)", color: textSecondary, fontSize: 12, cursor: "pointer" }}
                >
                  Abbrechen
                </button>
              </>
            ) : (
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => setConfirmDelete(true)}
                style={{ background: "none", border: "none", cursor: "pointer", color: textSecondary, display: "flex", alignItems: "center", padding: 4 }}
              >
                <Trash2 size={15} />
              </motion.button>
            )}
          </div>
        </div>

        {/* Message bubble */}
        <div style={{
          padding: "10px 14px",
          borderRadius: isUser ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
          background: isUser ? accentColor : bubbleBg,
          color: isUser ? "white" : text,
          fontSize: 14,
          lineHeight: 1.5,
          marginBottom: 12,
        }}>
          {item.messageText}
        </div>

        {/* Footer: navigate to chat */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => onNavigate(item.coachId || "big-shift")}
          style={{
            display: "flex", alignItems: "center", gap: 4,
            background: "none", border: "none", cursor: "pointer",
            color: accentColor, fontSize: 13, fontWeight: 500, padding: 0,
          }}
        >
          Chat öffnen <ChevronRight size={14} />
        </motion.button>
      </div>
    </motion.div>
  );
}

// ── Journal Favorite Card ─────────────────────────────────────

function JournalFavoriteCard({
  item, isDark, onDelete,
}: {
  item: FavoriteItem;
  isDark: boolean;
  onDelete: (id: string) => void;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const gradient = isDark
    ? (item.journalPromptDarkGradient || "linear-gradient(135deg,#0A84FF,#5E5CE6)")
    : (item.journalPromptGradient || "linear-gradient(135deg,#007AFF,#5856D6)");

  const cardBg = isDark ? "#1C1C1E" : "#FFFFFF";
  const border = isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.07)";
  const text = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "#8E8E93" : "#6C6C70";
  const excerpt = (item.journalContent || "").replace(/\n/g, " ").slice(0, 160);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
      transition={{ duration: 0.28 }}
      style={{
        borderRadius: 18,
        background: cardBg,
        border: `1px solid ${border}`,
        overflow: "hidden",
        boxShadow: isDark
          ? "0 2px 16px rgba(0,0,0,0.4)"
          : "0 2px 12px rgba(0,0,0,0.07)",
      }}
    >
      {/* Gradient accent bar */}
      <div style={{ height: 4, background: gradient }} />

      <div style={{ padding: "14px 16px" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 10 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
              <div style={{
                width: 20, height: 20, borderRadius: 6,
                background: gradient,
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0,
              }}>
                <BookOpen size={10} color="white" />
              </div>
              <span style={{ fontSize: 11, fontWeight: 600, color: textSecondary, textTransform: "uppercase", letterSpacing: "0.04em" }}>
                {item.journalPromptCategory || "Tagebuch"}
              </span>
              <span style={{ fontSize: 11, color: textSecondary }}>
                · {item.journalDate ? formatDate(item.journalDate) : ""}
              </span>
            </div>
            <div style={{ fontSize: 16, fontWeight: 700, color: text, letterSpacing: "-0.01em", lineHeight: 1.3 }}>
              {item.journalTitle || "Ohne Titel"}
            </div>
          </div>
          <div style={{ display: "flex", gap: 6, flexShrink: 0, marginLeft: 8 }}>
            {confirmDelete ? (
              <>
                <motion.button
                  initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                  onClick={() => { onDelete(item.id); toast("Aus Gespeicherten entfernt"); }}
                  style={{
                    padding: "4px 10px", borderRadius: 8, border: "none",
                    background: isDark ? "rgba(255,59,48,0.2)" : "rgba(255,59,48,0.1)",
                    color: "#FF3B30", fontSize: 12, fontWeight: 600, cursor: "pointer",
                  }}
                >
                  Entfernen
                </motion.button>
                <button
                  onClick={() => setConfirmDelete(false)}
                  style={{ padding: "4px 10px", borderRadius: 8, border: "none", background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)", color: textSecondary, fontSize: 12, cursor: "pointer" }}
                >
                  Abbrechen
                </button>
              </>
            ) : (
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => setConfirmDelete(true)}
                style={{ background: "none", border: "none", cursor: "pointer", color: textSecondary, display: "flex", alignItems: "center", padding: 4 }}
              >
                <Trash2 size={15} />
              </motion.button>
            )}
          </div>
        </div>

        {/* Excerpt */}
        {excerpt && (
          <p style={{
            fontSize: 14, color: textSecondary, lineHeight: 1.6,
            margin: 0, display: "-webkit-box",
            WebkitLineClamp: 3, WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}>
            {excerpt}{item.journalContent && item.journalContent.length > 160 ? "…" : ""}
          </p>
        )}
      </div>
    </motion.div>
  );
}

// ── Empty State ───────────────────────────────────────────────

function EmptyState({ isDark, filter }: { isDark: boolean; filter: string }) {
  const text = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "#8E8E93" : "#6C6C70";
  const label = filter === "chat" ? "Chat-Nachrichten" : filter === "journal" ? "Tagebuch-Einträge" : "gespeicherte Inhalte";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "60%", gap: 16, textAlign: "center", padding: "0 32px" }}
    >
      <motion.div
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
        style={{
          width: 72, height: 72, borderRadius: 22,
          background: isDark ? "#1C1C1E" : "#F2F2F7",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}
      >
        <Bookmark size={32} color={isDark ? "rgba(235,235,245,0.3)" : "#C7C7CC"} />
      </motion.div>
      <div>
        <p style={{ fontSize: 18, fontWeight: 700, color: text, margin: "0 0 6px", letterSpacing: "-0.02em" }}>
          Noch nichts gespeichert
        </p>
        <p style={{ fontSize: 14, color: textSecondary, margin: 0, lineHeight: 1.5 }}>
          Speichere {label} mit dem Lesezeichen-Symbol und finde sie hier wieder.
        </p>
      </div>
    </motion.div>
  );
}

// ── Main Page ─────────────────────────────────────────────────

type FilterType = "alle" | "chat" | "journal";

function useWindowWidth() {
  const [w, setW] = useState(typeof window !== "undefined" ? window.innerWidth : 1200);
  useEffect(() => {
    const h = () => setW(window.innerWidth);
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, []);
  return w;
}

export default function FavoritesPage() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [, navigate] = useLocation();
  const windowWidth = useWindowWidth();
  const isMobile = windowWidth < 768;

  const [favorites, setFavorites] = useState<FavoriteItem[]>(() => loadFavorites());
  const [filter, setFilter] = useState<FilterType>("alle");
  const [search, setSearch] = useState("");

  // Reload when localStorage changes (e.g. from other pages)
  useEffect(() => {
    const handler = () => setFavorites(loadFavorites());
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);

  const handleDelete = useCallback((id: string) => {
    removeFavorite(id);
    setFavorites(loadFavorites());
  }, []);

  const filtered = favorites.filter((f) => {
    const typeOk = filter === "alle" || f.type === filter;
    const q = search.toLowerCase();
    const textOk = !q || (
      (f.messageText || "").toLowerCase().includes(q) ||
      (f.journalTitle || "").toLowerCase().includes(q) ||
      (f.journalContent || "").toLowerCase().includes(q) ||
      (f.coachName || "").toLowerCase().includes(q)
    );
    return typeOk && textOk;
  });

  const chatCount = favorites.filter(f => f.type === "chat").length;
  const journalCount = favorites.filter(f => f.type === "journal").length;

  // Styles
  const { accent: themeAccent } = useThemeColor();
  const bg = "var(--app-bg)";
  const headerBg = isDark ? "rgba(0,0,0,0.85)" : "rgba(242,242,247,0.88)";
  const border = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
  const text = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "#8E8E93" : "#6C6C70";
  const accent = isDark ? themeAccent.dark : themeAccent.light;
  const segBg = isDark ? "#2C2C2E" : "rgba(0,0,0,0.06)";
  const segActive = isDark ? "#3A3A3C" : "#FFFFFF";
  const inputBg = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)";

  const tabs: { id: FilterType; label: string; count: number }[] = [
    { id: "alle", label: "Alle", count: favorites.length },
    { id: "chat", label: "Chat", count: chatCount },
    { id: "journal", label: "Tagebuch", count: journalCount },
  ];

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden", background: bg, transition: "background 0.3s ease" }}>
      <AppleSidebar activeId="gespeichertes" />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* Header */}
        <div style={{
          padding: isMobile ? "60px 16px 14px" : "20px 28px 16px",
          borderBottom: `1px solid ${border}`,
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          background: headerBg,
          flexShrink: 0,
          transition: "background 0.3s ease",
        }}>
          <div className="app-icon-box" style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            <div className="app-icon-box" style={{
              width: 36, height: 36, borderRadius: 10,
              background: "linear-gradient(135deg, #FFD60A, #FF9F0A)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <Bookmark size={18} color="#fff" />
            </div>
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 700, color: text, margin: 0, letterSpacing: "-0.02em" }}>
                Gespeichertes
              </h1>
              <p style={{ fontSize: 12, color: textSecondary, margin: 0 }}>
                {favorites.length} {favorites.length === 1 ? "Eintrag" : "Einträge"}
              </p>
            </div>
          </div>

          {/* Search */}
          <div style={{
            display: "flex", alignItems: "center", gap: 8,
            padding: "8px 12px", borderRadius: 12,
            background: inputBg, marginBottom: 12,
          }}>
            <Search size={14} color={textSecondary} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Suchen…"
              style={{
                flex: 1, border: "none", outline: "none",
                background: "transparent", fontSize: 14, color: text,
                fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
              }}
            />
          </div>

          {/* Segmented Control */}
          <div style={{
            display: "flex", gap: 2, padding: 3,
            background: segBg, borderRadius: 12,
          }}>
            {tabs.map((tab) => (
              <motion.button
                key={tab.id}
                onClick={() => setFilter(tab.id)}
                whileTap={{ scale: 0.97 }}
                style={{
                  flex: 1, padding: "7px 8px",
                  borderRadius: 10, border: "none",
                  background: filter === tab.id ? segActive : "transparent",
                  color: filter === tab.id ? text : textSecondary,
                  fontSize: 13, fontWeight: filter === tab.id ? 600 : 400,
                  cursor: "pointer",
                  fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                  transition: "background 0.2s ease, color 0.2s ease",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 5,
                  boxShadow: filter === tab.id
                    ? isDark ? "0 1px 4px rgba(0,0,0,0.4)" : "0 1px 4px rgba(0,0,0,0.12)"
                    : "none",
                }}
              >
                {tab.id === "chat" && <MessageCircle size={13} />}
                {tab.id === "journal" && <BookOpen size={13} />}
                {tab.id === "alle" && <Bookmark size={13} />}
                {tab.label}
                {tab.count > 0 && (
                  <span style={{
                    fontSize: 11, fontWeight: 700,
                    background: filter === tab.id ? accent : (isDark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.1)"),
                    color: filter === tab.id ? "white" : textSecondary,
                    borderRadius: 8, padding: "1px 6px",
                    minWidth: 18, textAlign: "center",
                  }}>
                    {tab.count}
                  </span>
                )}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: "auto", padding: isMobile ? "16px" : "24px 28px" }}>
          {filtered.length === 0 ? (
            <EmptyState isDark={isDark} filter={filter} />
          ) : (
            <div style={{
              display: "grid",
              gridTemplateColumns: isMobile ? "1fr" : "repeat(auto-fill, minmax(340px, 1fr))",
              gap: isMobile ? 12 : 16,
            }}>
              <AnimatePresence>
                {filtered.map((item) =>
                  item.type === "chat" ? (
                    <ChatFavoriteCard
                      key={item.id}
                      item={item}
                      isDark={isDark}
                      onDelete={handleDelete}
                      onNavigate={(coachId) => navigate(`/chat/${coachId}`)}
                    />
                  ) : (
                    <JournalFavoriteCard
                      key={item.id}
                      item={item}
                      isDark={isDark}
                      onDelete={handleDelete}
                    />
                  )
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
