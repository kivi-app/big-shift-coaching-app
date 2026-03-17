/* ============================================================
   DESIGN: "Frosted Light / Midnight Pro" – Journal Page
   Apple Notes aesthetic:
   - Two-column layout: sidebar list (left) + editor (right)
   - Warm parchment tones in light mode, deep #1C1C1E in dark
   - SF Pro typography, generous line-height for readability
   - Daily coaching prompts with category tags
   - Smooth entry transitions, auto-save feedback
   ============================================================ */

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef, useCallback } from "react";
import {
  Search, Plus, ChevronLeft, Sparkles, Heart, Brain,
  TrendingUp, Eye, Star, Zap, BookOpen, Calendar,
  MoreHorizontal, Trash2, Pin, Share2, Clock, Bookmark, BookmarkCheck,
} from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import AppleSidebar from "@/components/AppleSidebar";
import { addFavorite, removeFavorite, loadFavorites } from "@/lib/favorites";
import { toast } from "sonner";

// ── Types ─────────────────────────────────────────────────────

interface JournalEntry {
  id: string;
  date: Date;
  title: string;
  content: string;
  promptId: string;
  pinned: boolean;
  wordCount: number;
}

// ── Daily Coaching Prompts ────────────────────────────────────

const coachingPrompts = [
  {
    id: "p1",
    category: "Klarheit",
    icon: <Eye size={16} />,
    colorLight: "#007AFF",
    colorDark: "#0A84FF",
    gradient: "linear-gradient(135deg, #007AFF, #5856D6)",
    darkGradient: "linear-gradient(135deg, #0A84FF, #5E5CE6)",
    text: "Was ist die eine Sache, die du heute tun könntest, die alles andere leichter oder überflüssig machen würde?",
    followUp: "Warum ist genau das so wichtig für dich?",
  },
  {
    id: "p2",
    category: "Dankbarkeit",
    icon: <Heart size={16} />,
    colorLight: "#FF2D55",
    colorDark: "#FF375F",
    gradient: "linear-gradient(135deg, #FF2D55, #FF9500)",
    darkGradient: "linear-gradient(135deg, #FF375F, #FF9F0A)",
    text: "Nenne drei Dinge, für die du heute dankbar bist – und erkläre, warum jedes davon bedeutsam ist.",
    followUp: "Wie könntest du mehr davon in dein Leben bringen?",
  },
  {
    id: "p3",
    category: "Wachstum",
    icon: <TrendingUp size={16} />,
    colorLight: "#34C759",
    colorDark: "#30D158",
    gradient: "linear-gradient(135deg, #34C759, #00C7BE)",
    darkGradient: "linear-gradient(135deg, #30D158, #5AC8FA)",
    text: "Welche Überzeugung hält dich gerade zurück? Woher kommt sie – und ist sie wirklich wahr?",
    followUp: "Was wäre möglich, wenn du diese Überzeugung loslässt?",
  },
  {
    id: "p4",
    category: "Beziehungen",
    icon: <Heart size={16} />,
    colorLight: "#FF9500",
    colorDark: "#FF9F0A",
    gradient: "linear-gradient(135deg, #FF9500, #FFCC00)",
    darkGradient: "linear-gradient(135deg, #FF9F0A, #FFD60A)",
    text: "An wen denkst du gerade, dem du etwas Wichtiges sagen möchtest – aber es noch nicht getan hast?",
    followUp: "Was hält dich davon ab?",
  },
  {
    id: "p5",
    category: "Vision",
    icon: <Star size={16} />,
    colorLight: "#5856D6",
    colorDark: "#5E5CE6",
    gradient: "linear-gradient(135deg, #5856D6, #AF52DE)",
    darkGradient: "linear-gradient(135deg, #5E5CE6, #BF5AF2)",
    text: "Beschreibe deinen idealen Tag in 5 Jahren. Was machst du, mit wem bist du, wie fühlst du dich?",
    followUp: "Welcher erste kleine Schritt bringt dich diesem Bild näher?",
  },
  {
    id: "p6",
    category: "Energie",
    icon: <Zap size={16} />,
    colorLight: "#AF52DE",
    colorDark: "#BF5AF2",
    gradient: "linear-gradient(135deg, #AF52DE, #FF2D55)",
    darkGradient: "linear-gradient(135deg, #BF5AF2, #FF375F)",
    text: "Was raubt dir gerade am meisten Energie? Was gibt dir am meisten Energie?",
    followUp: "Wie kannst du heute mehr von Letzterem in deinen Tag integrieren?",
  },
  {
    id: "p7",
    category: "Reflexion",
    icon: <Brain size={16} />,
    colorLight: "#00C7BE",
    colorDark: "#5AC8FA",
    gradient: "linear-gradient(135deg, #00C7BE, #007AFF)",
    darkGradient: "linear-gradient(135deg, #5AC8FA, #0A84FF)",
    text: "Was hat dich in der letzten Woche überrascht – positiv oder negativ? Was lernst du daraus?",
    followUp: "Wie verändert diese Erkenntnis deine nächsten Schritte?",
  },
];

// ── Helpers ───────────────────────────────────────────────────

function getDailyPrompt(): typeof coachingPrompts[0] {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  );
  return coachingPrompts[dayOfYear % coachingPrompts.length];
}

function formatDate(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "Heute";
  if (days === 1) return "Gestern";
  if (days < 7) return `Vor ${days} Tagen`;
  return date.toLocaleDateString("de-DE", { day: "numeric", month: "long" });
}

function formatFullDate(date: Date): string {
  return date.toLocaleDateString("de-DE", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function generateId(): string {
  return Math.random().toString(36).slice(2, 11);
}

// ── Prompt Card ───────────────────────────────────────────────

function PromptCard({
  prompt, isDark, onUse,
}: {
  prompt: typeof coachingPrompts[0];
  isDark: boolean;
  onUse: (text: string) => void;
}) {
  const gradient = isDark ? prompt.darkGradient : prompt.gradient;
  const color = isDark ? prompt.colorDark : prompt.colorLight;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      style={{
        borderRadius: 16,
        overflow: "hidden",
        marginBottom: 16,
        background: isDark ? "#1C1C1E" : "#FFFFFF",
        boxShadow: isDark
          ? "0 2px 12px rgba(0,0,0,0.4), 0 0 0 0.5px rgba(84,84,88,0.65)"
          : "0 2px 12px rgba(0,0,0,0.06), 0 0 0 0.5px rgba(0,0,0,0.05)",
        transition: "background 0.3s ease",
      }}
    >
      {/* Gradient header */}
      <div style={{ background: gradient, padding: "16px 18px 14px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 8 }}>
          <div style={{
            background: "rgba(255,255,255,0.25)", borderRadius: 6,
            padding: "3px 8px", display: "flex", alignItems: "center", gap: 5,
          }}>
            <span style={{ color: "white", display: "flex" }}>{prompt.icon}</span>
            <span style={{ color: "white", fontSize: 11, fontWeight: 600, letterSpacing: "0.04em" }}>
              {prompt.category.toUpperCase()}
            </span>
          </div>
          <span style={{ color: "rgba(255,255,255,0.7)", fontSize: 11 }}>Tages-Prompt</span>
        </div>
        <p style={{ color: "white", fontSize: 15, fontWeight: 500, lineHeight: 1.55, margin: 0 }}>
          {prompt.text}
        </p>
      </div>

      {/* Follow-up + action */}
      <div style={{ padding: "12px 18px 14px" }}>
        <p style={{ fontSize: 13, color: isDark ? "rgba(235,235,245,0.5)" : "#8E8E93", lineHeight: 1.5, margin: "0 0 12px" }}>
          Vertiefung: {prompt.followUp}
        </p>
        <button
          onClick={() => onUse(`${prompt.text}\n\n${prompt.followUp}\n\n`)}
          style={{
            padding: "8px 16px", borderRadius: 980,
            background: isDark ? `rgba(${color === "#0A84FF" ? "10,132,255" : "48,209,88"},0.15)` : `${color}15`,
            border: `0.5px solid ${color}40`,
            color, fontSize: 13, fontWeight: 500, cursor: "pointer",
            fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
            transition: "all 0.2s ease",
          }}
        >
          Mit diesem Prompt schreiben →
        </button>
      </div>
    </motion.div>
  );
}

// ── Entry List Item ───────────────────────────────────────────

function EntryListItem({
  entry, isActive, isDark, onClick,
}: {
  entry: JournalEntry;
  isActive: boolean;
  isDark: boolean;
  onClick: () => void;
}) {
  const prompt = coachingPrompts.find(p => p.id === entry.promptId) || coachingPrompts[0];
  const color = isDark ? prompt.colorDark : prompt.colorLight;
  const preview = entry.content.replace(/\n/g, " ").slice(0, 80);
  const favId = `journal-${entry.id}`;
  const [isSaved, setIsSaved] = useState(() => loadFavorites().some(f => f.id === favId));

  const handleBookmark = (e: React.MouseEvent) => {
    e.stopPropagation();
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
        journalDate: entry.date.toISOString(),
        journalPromptCategory: prompt.category,
        journalPromptGradient: prompt.gradient,
        journalPromptDarkGradient: prompt.darkGradient,
      });
      setIsSaved(true);
      toast.success("Gespeichert", { description: entry.title || "Ohne Titel" });
    }
  };

  return (
    <motion.div
      layout
      onClick={onClick}
      style={{
        padding: "12px 16px",
        borderRadius: 12,
        cursor: "pointer",
        background: isActive
          ? isDark ? "rgba(10,132,255,0.15)" : "rgba(0,122,255,0.08)"
          : "transparent",
        border: `1px solid ${isActive ? (isDark ? "rgba(10,132,255,0.3)" : "rgba(0,122,255,0.2)") : "transparent"}`,
        transition: "all 0.2s ease",
        marginBottom: 4,
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          {entry.pinned && (
            <div style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: 3 }}>
              <Pin size={10} color={color} />
              <span style={{ fontSize: 10, color, fontWeight: 600 }}>ANGEHEFTET</span>
            </div>
          )}
          <div style={{ fontSize: 14, fontWeight: 600, color: isDark ? "#FFFFFF" : "#000000", marginBottom: 3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {entry.title || "Ohne Titel"}
          </div>
          <div style={{ fontSize: 12, color: isDark ? "rgba(235,235,245,0.4)" : "#8E8E93", marginBottom: 4 }}>
            {formatDate(entry.date)}
          </div>
          <div style={{ fontSize: 12, color: isDark ? "rgba(235,235,245,0.3)" : "#C7C7CC", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {preview || "Noch kein Inhalt…"}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <motion.button
            onClick={handleBookmark}
            whileTap={{ scale: 0.85 }}
            style={{
              background: "none", border: "none", cursor: "pointer", padding: 2,
              color: isSaved ? color : (isDark ? "rgba(235,235,245,0.25)" : "rgba(0,0,0,0.18)"),
              display: "flex", alignItems: "center",
              transition: "color 0.2s ease",
            }}
          >
            {isSaved ? <BookmarkCheck size={13} /> : <Bookmark size={13} />}
          </motion.button>
          <div style={{
            width: 8, height: 8, borderRadius: "50%",
            background: isDark ? prompt.darkGradient : prompt.gradient,
            flexShrink: 0,
          }} />
        </div>
      </div>
    </motion.div>
  );
}

// ── Editor ────────────────────────────────────────────────────

function Editor({
  entry, isDark, onChange, onDelete, onPin, onBack,
}: {
  entry: JournalEntry | null;
  isDark: boolean;
  onChange: (id: string, field: "title" | "content", value: string) => void;
  onDelete: (id: string) => void;
  onPin: (id: string) => void;
  onBack?: () => void;
}) {
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const contentRef = useRef<HTMLTextAreaElement>(null);
  const [saved, setSaved] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const textPrimary = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "rgba(235,235,245,0.5)" : "#8E8E93";
  const editorBg = isDark ? "#000000" : "#FAFAF8";
  const toolbarBg = isDark ? "rgba(28,28,30,0.9)" : "rgba(255,255,255,0.9)";
  const separatorColor = isDark ? "rgba(84,84,88,0.4)" : "rgba(0,0,0,0.08)";

  const triggerSave = useCallback(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      setSaved(true);
      setTimeout(() => setSaved(false), 1500);
    }, 800);
  }, []);

  useEffect(() => {
    if (entry && titleRef.current) {
      titleRef.current.style.height = "auto";
      titleRef.current.style.height = titleRef.current.scrollHeight + "px";
    }
  }, [entry?.id]);

  if (!entry) {
    return (
      <div style={{
        flex: 1, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        background: editorBg, transition: "background 0.3s ease",
      }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          style={{ textAlign: "center" }}
        >
          <div style={{
            width: 72, height: 72, borderRadius: 20, margin: "0 auto 20px",
            background: isDark ? "#1C1C1E" : "#F2F2F7",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <BookOpen size={32} color={isDark ? "rgba(235,235,245,0.3)" : "#C7C7CC"} />
          </div>
          <div style={{ fontSize: 18, fontWeight: 600, color: textPrimary, marginBottom: 8 }}>
            Kein Eintrag ausgewählt
          </div>
          <div style={{ fontSize: 14, color: textSecondary }}>
            Wähle einen Eintrag aus oder erstelle einen neuen.
          </div>
        </motion.div>
      </div>
    );
  }

  const prompt = coachingPrompts.find(p => p.id === entry.promptId) || coachingPrompts[0];
  const gradient = isDark ? prompt.darkGradient : prompt.gradient;
  const color = isDark ? prompt.colorDark : prompt.colorLight;

  return (
    <motion.div
      key={entry.id}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
      style={{
        flex: 1, display: "flex", flexDirection: "column",
        background: editorBg, transition: "background 0.3s ease",
        overflow: "hidden",
      }}
    >
      {/* Toolbar */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "10px 20px",
        background: toolbarBg,
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderBottom: `0.5px solid ${separatorColor}`,
        transition: "background 0.3s ease",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {onBack && (
            <button
              onClick={onBack}
              style={{
                background: "none", border: "none", cursor: "pointer",
                color: textSecondary, display: "flex", alignItems: "center", padding: 4,
              }}
            >
              <ChevronLeft size={20} />
            </button>
          )}
          <div style={{
            display: "flex", alignItems: "center", gap: 5,
            padding: "4px 10px", borderRadius: 980,
            background: `${color}20`,
            border: `0.5px solid ${color}40`,
          }}>
            <span style={{ color, display: "flex" }}>{prompt.icon}</span>
            <span style={{ color, fontSize: 12, fontWeight: 600 }}>{prompt.category}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4, color: textSecondary, fontSize: 12 }}>
            <Clock size={12} />
            {formatFullDate(entry.date)}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <AnimatePresence>
            {saved && (
              <motion.span
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                style={{ fontSize: 12, color: isDark ? "#30D158" : "#34C759" }}
              >
                Gespeichert ✓
              </motion.span>
            )}
          </AnimatePresence>
          <span style={{ fontSize: 12, color: textSecondary }}>{entry.wordCount} Wörter</span>
          <button
            onClick={() => onPin(entry.id)}
            title={entry.pinned ? "Loslösen" : "Anheften"}
            style={{
              background: "none", border: "none", cursor: "pointer",
              color: entry.pinned ? color : textSecondary,
              display: "flex", alignItems: "center", padding: 4,
            }}
          >
            <Pin size={16} />
          </button>
          <button
            onClick={() => onDelete(entry.id)}
            style={{
              background: "none", border: "none", cursor: "pointer",
              color: isDark ? "rgba(255,55,95,0.7)" : "#FF3B30",
              display: "flex", alignItems: "center", padding: 4,
            }}
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {/* Prompt reminder */}
      <div style={{
        margin: "20px 32px 0",
        padding: "12px 16px",
        borderRadius: 12,
        background: isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)",
        border: `0.5px solid ${separatorColor}`,
        borderLeft: `3px solid ${color}`,
      }}>
        <div style={{ fontSize: 12, color, fontWeight: 600, marginBottom: 3 }}>
          {prompt.category} · Coaching-Prompt
        </div>
        <div style={{ fontSize: 13, color: textSecondary, lineHeight: 1.5 }}>
          {prompt.text}
        </div>
      </div>

      {/* Title */}
      <div style={{ padding: "20px 32px 0" }}>
        <textarea
          ref={titleRef}
          value={entry.title}
          onChange={(e) => {
            onChange(entry.id, "title", e.target.value);
            triggerSave();
            e.target.style.height = "auto";
            e.target.style.height = e.target.scrollHeight + "px";
          }}
          placeholder="Titel…"
          rows={1}
          style={{
            width: "100%", border: "none", outline: "none", resize: "none",
            background: "transparent",
            fontSize: 26, fontWeight: 700, letterSpacing: "-0.02em",
            color: textPrimary,
            fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif",
            lineHeight: 1.3,
            overflow: "hidden",
          }}
        />
      </div>

      {/* Content */}
      <div style={{ flex: 1, padding: "12px 32px 32px", overflow: "hidden", display: "flex", flexDirection: "column" }}>
        <textarea
          ref={contentRef}
          value={entry.content}
          onChange={(e) => {
            onChange(entry.id, "content", e.target.value);
            triggerSave();
          }}
          placeholder="Beginne hier zu schreiben…"
          style={{
            flex: 1, width: "100%", border: "none", outline: "none", resize: "none",
            background: "transparent",
            fontSize: 16, lineHeight: 1.75,
            color: isDark ? "rgba(235,235,245,0.85)" : "#1C1C1E",
            fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', sans-serif",
            minHeight: 300,
          }}
        />
      </div>
    </motion.div>
  );
}

// ── Main Page ─────────────────────────────────────────────────

const STORAGE_KEY = "journal_entries_v1";

function loadEntries(): JournalEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Array<JournalEntry & { date: string }>;
    return parsed.map(e => ({ ...e, date: new Date(e.date) }));
  } catch {
    return [];
  }
}

function saveEntries(entries: JournalEntry[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function useWindowWidth() {
  const [w, setW] = useState(typeof window !== "undefined" ? window.innerWidth : 1200);
  useEffect(() => {
    const h = () => setW(window.innerWidth);
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, []);
  return w;
}

export default function JournalPage() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [activeNav, setActiveNav] = useState("tagebuch");
  const [entries, setEntries] = useState<JournalEntry[]>(loadEntries);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [showPrompts, setShowPrompts] = useState(false);
  const [showContextMenu, setShowContextMenu] = useState(false);
  const windowWidth = useWindowWidth();
  const isMobile = windowWidth < 768;
  // Mobile: show list or editor panel
  const [mobilePanel, setMobilePanel] = useState<"list" | "editor">("list");

  const dailyPrompt = getDailyPrompt();

  const textPrimary = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "rgba(235,235,245,0.5)" : "#8E8E93";
  const sidebarBg = isDark ? "#1C1C1E" : "#F2F2F7";
  const separatorColor = isDark ? "rgba(84,84,88,0.65)" : "rgba(0,0,0,0.1)";
  const { accent } = useThemeColor();
  const accentColor = isDark ? accent.dark : accent.light;

  // Persist on change
  useEffect(() => { saveEntries(entries); }, [entries]);

  // Auto-select first entry
  useEffect(() => {
    if (!activeId && entries.length > 0) {
      setActiveId(entries[0].id);
    }
  }, []);

  const filteredEntries = entries
    .filter(e =>
      search === "" ||
      e.title.toLowerCase().includes(search.toLowerCase()) ||
      e.content.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.date.getTime() - a.date.getTime();
    });

  const activeEntry = entries.find(e => e.id === activeId) || null;

  const createEntry = (promptText?: string) => {
    const prompt = promptText
      ? coachingPrompts.find(p => p.text === promptText.split("\n\n")[0]) || dailyPrompt
      : dailyPrompt;
    const newEntry: JournalEntry = {
      id: generateId(),
      date: new Date(),
      title: "",
      content: promptText || "",
      promptId: prompt.id,
      pinned: false,
      wordCount: 0,
    };
    setEntries(prev => [newEntry, ...prev]);
    setActiveId(newEntry.id);
    setShowPrompts(false);
  };

  const updateEntry = (id: string, field: "title" | "content", value: string) => {
    setEntries(prev => prev.map(e =>
      e.id === id
        ? { ...e, [field]: value, wordCount: field === "content" ? countWords(value) : e.wordCount }
        : e
    ));
  };

  const deleteEntry = (id: string) => {
    setEntries(prev => prev.filter(e => e.id !== id));
    setActiveId(prev => prev === id ? (entries.find(e => e.id !== id)?.id || null) : prev);
  };

  const pinEntry = (id: string) => {
    setEntries(prev => prev.map(e => e.id === id ? { ...e, pinned: !e.pinned } : e));
  };

  // Group entries by month
  const grouped: Record<string, JournalEntry[]> = {};
  filteredEntries.forEach(e => {
    const key = e.date.toLocaleDateString("de-DE", { month: "long", year: "numeric" });
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(e);
  });

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden", background: "var(--app-bg)", transition: "background 0.3s ease" }}>
      <AppleSidebar activeId={activeNav} onSelect={setActiveNav} />

      {/* Notes sidebar */}
      <div style={{
        width: isMobile ? "100%" : 280, flexShrink: 0,
        background: sidebarBg,
        borderRight: isMobile ? "none" : `0.5px solid ${separatorColor}`,
        display: isMobile && mobilePanel === "editor" ? "none" : "flex",
        flexDirection: "column",
        overflow: "hidden",
        transition: "background 0.3s ease",
      }}>
        {/* Header */}
        <div style={{ padding: "20px 16px 12px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: textPrimary, letterSpacing: "-0.02em" }}>
              Tagebuch
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <button
                onClick={() => setShowPrompts(!showPrompts)}
                title="Prompts anzeigen"
                style={{
                  width: 30, height: 30, borderRadius: "50%",
                  background: showPrompts ? `${accentColor}20` : isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
                  border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                  color: showPrompts ? accentColor : textSecondary,
                }}
              >
                <Sparkles size={14} />
              </button>
              <button
                onClick={() => createEntry()}
                title="Neuer Eintrag"
                style={{
                  width: 30, height: 30, borderRadius: "50%",
                  background: accentColor,
                  border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                  color: "white",
                  boxShadow: `0 2px 8px ${accentColor}50`,
                }}
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          {/* Search */}
          <div style={{
            display: "flex", alignItems: "center", gap: 8,
            padding: "8px 12px",
            borderRadius: 10,
            background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
          }}>
            <Search size={14} color={textSecondary} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Einträge suchen…"
              style={{
                flex: 1, border: "none", outline: "none",
                background: "transparent",
                fontSize: 14, color: textPrimary,
                fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
              }}
            />
          </div>
        </div>

        {/* Stats strip */}
        <div style={{
          display: "flex", gap: 0,
          borderTop: `0.5px solid ${separatorColor}`,
          borderBottom: `0.5px solid ${separatorColor}`,
          marginBottom: 8,
        }}>
          {[
            { label: "Einträge", value: entries.length },
            { label: "Wörter", value: entries.reduce((s, e) => s + e.wordCount, 0) },
            { label: "Streak", value: "7 Tage" },
          ].map((stat, i) => (
            <div
              key={stat.label}
              style={{
                flex: 1, padding: "10px 0", textAlign: "center",
                borderRight: i < 2 ? `0.5px solid ${separatorColor}` : "none",
              }}
            >
              <div style={{ fontSize: 16, fontWeight: 700, color: accentColor }}>{stat.value}</div>
              <div style={{ fontSize: 10, color: textSecondary, letterSpacing: "0.02em" }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Entry list */}
        <div style={{ flex: 1, overflowY: "auto", padding: "0 8px 16px" }}>
          {Object.entries(grouped).length === 0 ? (
            <div style={{ textAlign: "center", padding: "32px 16px", color: textSecondary, fontSize: 14 }}>
              Noch keine Einträge.<br />Erstelle deinen ersten Eintrag!
            </div>
          ) : (
            Object.entries(grouped).map(([month, monthEntries]) => (
              <div key={month}>
                <div style={{
                  fontSize: 11, fontWeight: 600, letterSpacing: "0.06em",
                  textTransform: "uppercase", color: textSecondary,
                  padding: "8px 8px 4px",
                }}>
                  {month}
                </div>
                {monthEntries.map(entry => (
                  <EntryListItem
                    key={entry.id}
                    entry={entry}
                    isActive={entry.id === activeId}
                    isDark={isDark}
                    onClick={() => { setActiveId(entry.id); if (isMobile) setMobilePanel("editor"); }}
                  />
                ))}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Main area – hidden on mobile when list is shown */}
      <div style={{ flex: 1, display: isMobile && mobilePanel === "list" ? "none" : "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* Prompts panel */}
        <AnimatePresence>
          {showPrompts && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              style={{
                overflow: "hidden",
                borderBottom: `0.5px solid ${separatorColor}`,
                background: isDark ? "#1C1C1E" : "#FFFFFF",
                transition: "background 0.3s ease",
              }}
            >
              <div style={{ padding: "16px 24px" }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: textSecondary, letterSpacing: "0.04em", textTransform: "uppercase", marginBottom: 12 }}>
                  Coaching-Prompts
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 10, maxHeight: 280, overflowY: "auto" }}>
                  {coachingPrompts.map((p) => {
                    const color = isDark ? p.colorDark : p.colorLight;
                    const isDaily = p.id === dailyPrompt.id;
                    return (
                      <motion.div
                        key={p.id}
                        whileHover={{ scale: 1.01 }}
                        onClick={() => createEntry(`${p.text}\n\n${p.followUp}\n\n`)}
                        style={{
                          padding: "12px 14px",
                          borderRadius: 12,
                          background: isDark ? "#2C2C2E" : "#F2F2F7",
                          border: `1px solid ${isDaily ? color + "50" : "transparent"}`,
                          cursor: "pointer",
                          position: "relative",
                        }}
                      >
                        {isDaily && (
                          <div style={{
                            position: "absolute", top: 8, right: 8,
                            background: color, color: "white",
                            fontSize: 9, fontWeight: 700, padding: "2px 6px",
                            borderRadius: 980, letterSpacing: "0.04em",
                          }}>
                            HEUTE
                          </div>
                        )}
                        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                          <div style={{
                            width: 24, height: 24, borderRadius: 6,
                            background: isDark ? p.darkGradient : p.gradient,
                            display: "flex", alignItems: "center", justifyContent: "center", color: "white",
                          }}>
                            {p.icon}
                          </div>
                          <span style={{ fontSize: 12, fontWeight: 600, color }}>{p.category}</span>
                        </div>
                        <p style={{ fontSize: 12, color: textSecondary, lineHeight: 1.5, margin: 0 }}>
                          {p.text.slice(0, 80)}…
                        </p>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Editor */}
        <Editor
          entry={activeEntry}
          isDark={isDark}
          onChange={updateEntry}
          onDelete={deleteEntry}
          onPin={pinEntry}
          onBack={isMobile ? () => setMobilePanel("list") : undefined}
        />
      </div>
    </div>
  );
}
