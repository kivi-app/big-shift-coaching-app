/* ============================================================
   DESIGN: "Frosted Light / Midnight Pro" – Goals Page
   Apple HIG: Grouped sections, SF Pro, Apple Blue #007AFF/#0A84FF
   Dark mode: #1C1C1E base, #2C2C2E cards, #3A3A3C inputs
   Light mode: #F2F2F7 base, #FFFFFF cards
   Features: Progress bar (Apple Health style), Detail modal with edit,
             centered modals, Home-Stats sync via "coaching_goals" key
   ============================================================ */

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AppleSidebar from "@/components/AppleSidebar";
import {
  CheckCircle2,
  Circle,
  Trash2,
  Clock,
  Plus,
  X,
  Target,
  Briefcase,
  Heart,
  User,
  CalendarDays,
  Sparkles,
  Pencil,
  ChevronRight,
} from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import { toast } from "sonner";

type GoalType = "Beruf" | "Beziehung" | "Persönlich";
type GoalStatus = "aktiv" | "erledigt";

interface Goal {
  id: string;
  title: string;
  description: string;
  growthChance: string;
  dueDate: string;
  type: GoalType;
  status: GoalStatus;
  progress: number; // 0–100
  createdAt: string;
}

const TYPE_CONFIG: Record<GoalType, { color: string; darkColor: string; bg: string; darkBg: string; icon: React.ReactNode }> = {
  Beruf: {
    color: "#007AFF", darkColor: "#0A84FF",
    bg: "rgba(0,122,255,0.10)", darkBg: "rgba(10,132,255,0.16)",
    icon: <Briefcase size={14} />,
  },
  Beziehung: {
    color: "#FF2D55", darkColor: "#FF375F",
    bg: "rgba(255,45,85,0.10)", darkBg: "rgba(255,55,95,0.16)",
    icon: <Heart size={14} />,
  },
  Persönlich: {
    color: "#AF52DE", darkColor: "#BF5AF2",
    bg: "rgba(175,82,222,0.10)", darkBg: "rgba(191,90,242,0.16)",
    icon: <User size={14} />,
  },
};

// Shared storage key used by Home.tsx stats
const STORAGE_KEY = "coaching_goals";

function loadGoals(): Goal[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function saveGoals(goals: Goal[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
  // Notify Home.tsx stats
  window.dispatchEvent(new Event("goals_updated"));
}

function formatDate(iso: string): string {
  if (!iso) return "–";
  const d = new Date(iso);
  return d.toLocaleDateString("de-DE", { day: "2-digit", month: "short", year: "numeric" });
}

function daysLeft(iso: string): number | null {
  if (!iso) return null;
  return Math.ceil((new Date(iso).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

// ── Apple Health-style Progress Ring ─────────────────────────
function ProgressRing({ progress, size = 44, stroke = 4, color }: {
  progress: number; size?: number; stroke?: number; color: string;
}) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (progress / 100) * circ;
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      {/* Track */}
      <circle cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke={color + "22"} strokeWidth={stroke} />
      {/* Progress */}
      <motion.circle
        cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke={color} strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={circ}
        initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      />
    </svg>
  );
}

// ── Apple Health-style Progress Bar ──────────────────────────
function ProgressBar({ progress, color, dark }: { progress: number; color: string; dark: boolean }) {
  return (
    <div style={{ marginTop: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
        <span style={{
          fontSize: 11, fontWeight: 600, color: color,
          fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif",
          textTransform: "uppercase", letterSpacing: "0.4px",
        }}>
          Fortschritt
        </span>
        <span style={{
          fontSize: 12, fontWeight: 700, color: color,
          fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif",
        }}>
          {progress}%
        </span>
      </div>
      {/* Track */}
      <div style={{
        height: 6, borderRadius: 3,
        background: dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)",
        overflow: "hidden",
      }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          style={{
            height: "100%", borderRadius: 3,
            background: progress === 100
              ? "linear-gradient(90deg, #34C759, #30D158)"
              : `linear-gradient(90deg, ${color}, ${color}BB)`,
            boxShadow: `0 0 6px ${color}55`,
          }}
        />
      </div>
    </div>
  );
}

// ── Progress Slider ───────────────────────────────────────────
function ProgressSlider({ value, onChange, color, dark }: {
  value: number; onChange: (v: number) => void; color: string; dark: boolean;
}) {
  return (
    <div style={{ padding: "4px 0" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: dark ? "#8E8E93" : "#6C6C70",
          textTransform: "uppercase", letterSpacing: "0.5px",
          fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif" }}>
          Fortschritt
        </span>
        <span style={{ fontSize: 14, fontWeight: 700, color,
          fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif" }}>
          {value}%
        </span>
      </div>
      <input
        type="range" min={0} max={100} step={5} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{
          width: "100%", height: 6, borderRadius: 3,
          appearance: "none", WebkitAppearance: "none",
          background: `linear-gradient(90deg, ${color} ${value}%, ${dark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.1)"} ${value}%)`,
          cursor: "pointer", outline: "none", border: "none",
        }}
      />
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
        {[0, 25, 50, 75, 100].map((v) => (
          <span key={v} style={{ fontSize: 10, color: dark ? "#48484A" : "#C7C7CC",
            fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif" }}>
            {v}%
          </span>
        ))}
      </div>
    </div>
  );
}

// ── Centered Modal Wrapper ────────────────────────────────────
function CenteredModal({ children, onClose, dark }: {
  children: React.ReactNode; onClose: () => void; dark: boolean;
}) {
  return (
    <>
      <motion.div
        key="overlay"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
        style={{
          position: "fixed", inset: 0, zIndex: 100,
          background: dark ? "rgba(0,0,0,0.72)" : "rgba(0,0,0,0.38)",
          backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)",
        }}
      />
      <motion.div
        key="modal"
        initial={{ opacity: 0, scale: 0.94, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 20 }}
        transition={{ type: "spring", damping: 28, stiffness: 320, mass: 0.7 }}
        onClick={(e) => e.stopPropagation()}
        style={{
          position: "fixed",
          top: 0, left: 0, right: 0, bottom: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
          zIndex: 101,
          pointerEvents: "none",
        }}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            pointerEvents: "auto",
            background: dark ? "#1C1C1E" : "#FFFFFF",
            borderRadius: 24,
            width: "min(540px, 92vw)",
            maxHeight: "88vh",
            overflowY: "auto",
            boxShadow: dark
              ? "0 24px 80px rgba(0,0,0,0.72), 0 0 0 1px rgba(255,255,255,0.07)"
              : "0 24px 80px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.06)",
            fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif",
          }}
        >
          {children}
        </div>
      </motion.div>
    </>
  );
}

// ── Goal Card ─────────────────────────────────────────────────
function GoalCard({ goal, index, dark, cardBg, border, text, textSecondary, onToggle, onDelete, onEdit, onProgressChange }: {
  goal: Goal; index: number; dark: boolean; cardBg: string; border: string;
  text: string; textSecondary: string;
  onToggle: () => void; onDelete: () => void; onEdit: () => void;
  onProgressChange: (v: number) => void;
}) {
  const cfg = TYPE_CONFIG[goal.type];
  const accentColor = dark ? cfg.darkColor : cfg.color;
  const accentBg = dark ? cfg.darkBg : cfg.bg;
  const done = goal.status === "erledigt";
  const days = daysLeft(goal.dueDate);

  const daysLabel = () => {
    if (days === null || done) return null;
    if (days < 0) return { label: `${Math.abs(days)} Tage überfällig`, color: "#FF3B30" };
    if (days === 0) return { label: "Heute fällig", color: "#FF9500" };
    if (days === 1) return { label: "Morgen fällig", color: "#FF9500" };
    return { label: `Noch ${days} Tage`, color: textSecondary };
  };
  const dl = daysLabel();

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
      transition={{ delay: index * 0.04, duration: 0.3 }}
      style={{
        background: cardBg, borderRadius: 18,
        border: `1px solid ${border}`, overflow: "hidden",
        boxShadow: dark ? "0 2px 12px rgba(0,0,0,0.3)" : "0 2px 12px rgba(0,0,0,0.06)",
        opacity: done ? 0.72 : 1, transition: "opacity 0.3s",
        cursor: "pointer",
      }}
      onClick={onEdit}
    >
      {/* Top accent bar */}
      <div style={{
        height: 3,
        background: done
          ? (dark ? "#3A3A3C" : "#C7C7CC")
          : `linear-gradient(90deg, ${accentColor}, ${accentColor}88)`,
        transition: "background 0.3s",
      }} />

      <div style={{ padding: "16px 18px" }}>
        {/* Type badge + Actions */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <span style={{
            display: "inline-flex", alignItems: "center", gap: 5,
            padding: "4px 10px", borderRadius: 20,
            background: done ? (dark ? "rgba(142,142,147,0.15)" : "rgba(142,142,147,0.12)") : accentBg,
            color: done ? textSecondary : accentColor,
            fontSize: 12, fontWeight: 600,
          }}>
            {cfg.icon}{goal.type}
          </span>

          <div style={{ display: "flex", alignItems: "center", gap: 4 }} onClick={(e) => e.stopPropagation()}>
            {/* Edit */}
            <motion.button whileTap={{ scale: 0.85 }} onClick={onEdit} title="Bearbeiten"
              style={{ width: 32, height: 32, borderRadius: "50%", border: "none",
                background: "transparent", cursor: "pointer", display: "flex",
                alignItems: "center", justifyContent: "center", color: textSecondary }}>
              <Pencil size={15} />
            </motion.button>
            {/* Toggle status */}
            <motion.button whileTap={{ scale: 0.85 }} onClick={onToggle}
              title={done ? "Als aktiv markieren" : "Als erledigt markieren"}
              style={{ width: 32, height: 32, borderRadius: "50%", border: "none",
                background: "transparent", cursor: "pointer", display: "flex",
                alignItems: "center", justifyContent: "center",
                color: done ? "#34C759" : textSecondary, transition: "color 0.2s" }}>
              {done ? <CheckCircle2 size={20} /> : <Circle size={20} />}
            </motion.button>
            {/* Delete */}
            <motion.button whileTap={{ scale: 0.85 }} onClick={onDelete} title="Ziel löschen"
              style={{ width: 32, height: 32, borderRadius: "50%", border: "none",
                background: "transparent", cursor: "pointer", display: "flex",
                alignItems: "center", justifyContent: "center", color: textSecondary, transition: "color 0.2s" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#FF3B30")}
              onMouseLeave={(e) => (e.currentTarget.style.color = textSecondary)}>
              <Trash2 size={17} />
            </motion.button>
          </div>
        </div>

        {/* Progress ring + Title row */}
        <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 8 }}>
          <div style={{ flexShrink: 0, position: "relative" }}>
            <ProgressRing progress={done ? 100 : goal.progress} size={44} stroke={4}
              color={done ? "#34C759" : accentColor} />
            <div style={{
              position: "absolute", inset: 0, display: "flex",
              alignItems: "center", justifyContent: "center",
              fontSize: 9, fontWeight: 700, color: done ? "#34C759" : accentColor,
            }}>
              {done ? "✓" : `${goal.progress}%`}
            </div>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3 style={{
              fontSize: 16, fontWeight: 700, color: text, margin: "0 0 4px",
              lineHeight: 1.3, textDecoration: done ? "line-through" : "none",
              transition: "text-decoration 0.2s",
            }}>
              {goal.title}
            </h3>
            {goal.description && (
              <p style={{
                fontSize: 13, color: textSecondary, margin: 0, lineHeight: 1.45,
                display: "-webkit-box", WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical", overflow: "hidden",
              }}>
                {goal.description}
              </p>
            )}
          </div>
        </div>

        {/* Progress bar */}
        <ProgressBar progress={done ? 100 : goal.progress} color={done ? "#34C759" : accentColor} dark={dark} />

        {/* Footer */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 10 }}>
          {goal.dueDate ? (
            <div style={{ display: "flex", alignItems: "center", gap: 5, color: textSecondary, fontSize: 12 }}>
              <CalendarDays size={13} /><span>{formatDate(goal.dueDate)}</span>
            </div>
          ) : <span />}
          {dl && (
            <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 600, color: dl.color }}>
              <Clock size={12} />{dl.label}
            </div>
          )}
          {done && (
            <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 600, color: "#34C759" }}>
              <CheckCircle2 size={12} />Erledigt
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// ── Detail / Edit Modal ───────────────────────────────────────
function GoalDetailModal({ goal, dark, onClose, onSave, onDelete, onToggle }: {
  goal: Goal; dark: boolean;
  onClose: () => void;
  onSave: (updated: Goal) => void;
  onDelete: () => void;
  onToggle: () => void;
}) {
  const cfg = TYPE_CONFIG[goal.type];
  const accentColor = dark ? cfg.darkColor : cfg.color;
  const { accent: themeAccent } = useThemeColor();
  const globalAccent = dark ? themeAccent.dark : themeAccent.light;
  const text = dark ? "#FFFFFF" : "#000000";
  const textSecondary = dark ? "#8E8E93" : "#6C6C70";
  const inputBg = dark ? "#2C2C2E" : "#F2F2F7";
  const border = dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
  const done = goal.status === "erledigt";

  const [title, setTitle] = useState(goal.title);
  const [description, setDescription] = useState(goal.description);
  const [growthChance, setGrowthChance] = useState(goal.growthChance);
  const [dueDate, setDueDate] = useState(goal.dueDate);
  const [type, setType] = useState<GoalType>(goal.type);
  const [progress, setProgress] = useState(goal.progress);

  const handleSave = () => {
    if (!title.trim()) return;
    onSave({ ...goal, title: title.trim(), description, growthChance, dueDate, type, progress });
  };

  return (
    <>
      {/* Header */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "20px 24px 16px",
        borderBottom: `1px solid ${border}`,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 10,
            background: accentColor + "22",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: accentColor,
          }}>
            {cfg.icon}
          </div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: text, margin: 0 }}>Ziel bearbeiten</h2>
        </div>
        <button onClick={onClose} style={{
          width: 30, height: 30, borderRadius: "50%",
          background: dark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)",
          border: "none", cursor: "pointer", display: "flex",
          alignItems: "center", justifyContent: "center", color: textSecondary,
        }}>
          <X size={16} />
        </button>
      </div>

      <div style={{ padding: "20px 24px 28px" }}>
        {/* Type selector */}
        <div style={{ marginBottom: 18 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: textSecondary,
            textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: 8 }}>
            Typ
          </label>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
            {(["Beruf", "Beziehung", "Persönlich"] as GoalType[]).map((t) => {
              const c = TYPE_CONFIG[t];
              const active = type === t;
              const col = dark ? c.darkColor : c.color;
              return (
                <button key={t} onClick={() => setType(t)} style={{
                  padding: "10px 8px", borderRadius: 12,
                  border: `1.5px solid ${active ? col : border}`,
                  background: active ? (dark ? c.darkBg : c.bg) : "transparent",
                  color: active ? col : textSecondary,
                  fontSize: 13, fontWeight: active ? 600 : 400, cursor: "pointer",
                  display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
                  transition: "all 0.2s",
                }}>
                  {c.icon}{t}
                </button>
              );
            })}
          </div>
        </div>

        {/* Title */}
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: textSecondary,
            textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: 6 }}>
            Ziel
          </label>
          <input value={title} onChange={(e) => setTitle(e.target.value)}
            style={{ width: "100%", padding: "11px 14px", borderRadius: 12,
              border: `1px solid ${border}`, background: inputBg, color: text,
              fontSize: 15, outline: "none", boxSizing: "border-box",
              fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif" }} />
        </div>

        {/* Description */}
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: textSecondary,
            textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: 6 }}>
            Beschreibung
          </label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3}
            style={{ width: "100%", padding: "11px 14px", borderRadius: 12,
              border: `1px solid ${border}`, background: inputBg, color: text,
              fontSize: 14, outline: "none", resize: "vertical", boxSizing: "border-box",
              fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif" }} />
        </div>

        {/* Growth Chance */}
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: textSecondary,
            textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: 6 }}>
            Wachstumschance
          </label>
          <textarea value={growthChance} onChange={(e) => setGrowthChance(e.target.value)} rows={2}
            style={{ width: "100%", padding: "11px 14px", borderRadius: 12,
              border: `1px solid ${border}`, background: inputBg, color: text,
              fontSize: 14, outline: "none", resize: "vertical", boxSizing: "border-box",
              fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif" }} />
        </div>

        {/* Due Date */}
        <div style={{ marginBottom: 18 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: textSecondary,
            textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: 6 }}>
            Zieldatum
          </label>
          <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)}
            style={{ width: "100%", padding: "11px 14px", borderRadius: 12,
              border: `1px solid ${border}`, background: inputBg, color: text,
              fontSize: 15, outline: "none", boxSizing: "border-box",
              fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif" }} />
        </div>

        {/* Progress Slider */}
        <div style={{ marginBottom: 22 }}>
          <ProgressSlider value={progress} onChange={setProgress}
            color={dark ? TYPE_CONFIG[type].darkColor : TYPE_CONFIG[type].color} dark={dark} />
        </div>

        {/* Action buttons */}
        <div style={{ display: "flex", gap: 10 }}>
          <motion.button whileTap={{ scale: 0.97 }} onClick={handleSave} style={{
            flex: 1, padding: "13px 0", borderRadius: 14,
            background: accentColor, color: "#fff", border: "none",
            fontSize: 15, fontWeight: 600, cursor: "pointer",
            fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif",
          }}>
            Speichern
          </motion.button>
          <motion.button whileTap={{ scale: 0.97 }} onClick={onToggle} style={{
            flex: 1, padding: "13px 0", borderRadius: 14,
            background: done
              ? (dark ? themeAccent.darkBg : themeAccent.lightBg)
              : (dark ? "rgba(52,199,89,0.15)" : "rgba(52,199,89,0.1)"),
            color: done ? globalAccent : "#34C759",
            border: "none", fontSize: 15, fontWeight: 600, cursor: "pointer",
            fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif",
          }}>
            {done ? "Reaktivieren" : "Erledigt"}
          </motion.button>
        </div>

        {/* Delete */}
        <motion.button whileTap={{ scale: 0.97 }} onClick={onDelete} style={{
          width: "100%", marginTop: 10, padding: "12px 0", borderRadius: 14,
          background: dark ? "rgba(255,59,48,0.12)" : "rgba(255,59,48,0.08)",
          color: "#FF3B30", border: "none", fontSize: 15, fontWeight: 600, cursor: "pointer",
          fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif",
        }}>
          Ziel löschen
        </motion.button>
      </div>
    </>
  );
}

// ── New Goal Form ─────────────────────────────────────────────
function NewGoalForm({ dark, onClose, onSubmit }: {
  dark: boolean; onClose: () => void;
  onSubmit: (g: Omit<Goal, "id" | "createdAt" | "status">) => void;
}) {
  const text = dark ? "#FFFFFF" : "#000000";
  const textSecondary = dark ? "#8E8E93" : "#6C6C70";
  const inputBg = dark ? "#2C2C2E" : "#F2F2F7";
  const border = dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
  const { accent: themeAccent } = useThemeColor();
  const accent = dark ? themeAccent.dark : themeAccent.light;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [growthChance, setGrowthChance] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [type, setType] = useState<GoalType>("Persönlich");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSubmit({ title: title.trim(), description, growthChance, dueDate, type, progress: 0 });
    onClose();
  };

  return (
    <>
      {/* Header */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "20px 24px 16px", borderBottom: `1px solid ${border}`,
      }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: text, margin: 0 }}>Neues Ziel</h2>
        <button onClick={onClose} style={{
          width: 30, height: 30, borderRadius: "50%",
          background: dark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)",
          border: "none", cursor: "pointer", display: "flex",
          alignItems: "center", justifyContent: "center", color: textSecondary,
        }}>
          <X size={16} />
        </button>
      </div>

      <form onSubmit={handleSubmit} style={{ padding: "20px 24px 28px" }}>
        {/* Type */}
        <div style={{ marginBottom: 18 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: textSecondary,
            textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: 8 }}>
            Typ
          </label>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
            {(["Beruf", "Beziehung", "Persönlich"] as GoalType[]).map((t) => {
              const c = TYPE_CONFIG[t];
              const active = type === t;
              const col = dark ? c.darkColor : c.color;
              return (
                <button key={t} type="button" onClick={() => setType(t)} style={{
                  padding: "10px 8px", borderRadius: 12,
                  border: `1.5px solid ${active ? col : border}`,
                  background: active ? (dark ? c.darkBg : c.bg) : "transparent",
                  color: active ? col : textSecondary,
                  fontSize: 13, fontWeight: active ? 600 : 400, cursor: "pointer",
                  display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
                  transition: "all 0.2s",
                }}>
                  {c.icon}{t}
                </button>
              );
            })}
          </div>
        </div>

        {/* Title */}
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: textSecondary,
            textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: 6 }}>
            Ziel
          </label>
          <input required value={title} onChange={(e) => setTitle(e.target.value)}
            placeholder="Was möchtest du erreichen?"
            style={{ width: "100%", padding: "11px 14px", borderRadius: 12,
              border: `1px solid ${border}`, background: inputBg, color: text,
              fontSize: 15, outline: "none", boxSizing: "border-box",
              fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif" }} />
        </div>

        {/* Description */}
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: textSecondary,
            textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: 6 }}>
            Beschreibung
          </label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3}
            placeholder="Beschreibe dein Ziel genauer…"
            style={{ width: "100%", padding: "11px 14px", borderRadius: 12,
              border: `1px solid ${border}`, background: inputBg, color: text,
              fontSize: 14, outline: "none", resize: "vertical", boxSizing: "border-box",
              fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif" }} />
        </div>

        {/* Growth Chance */}
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: textSecondary,
            textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: 6 }}>
            Wachstumschance
          </label>
          <textarea value={growthChance} onChange={(e) => setGrowthChance(e.target.value)} rows={2}
            placeholder="Welche Chance zur persönlichen Weiterentwicklung steckt in diesem Ziel?"
            style={{ width: "100%", padding: "11px 14px", borderRadius: 12,
              border: `1px solid ${border}`, background: inputBg, color: text,
              fontSize: 14, outline: "none", resize: "vertical", boxSizing: "border-box",
              fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif" }} />
        </div>

        {/* Due Date */}
        <div style={{ marginBottom: 22 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: textSecondary,
            textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: 6 }}>
            Zieldatum
          </label>
          <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)}
            style={{ width: "100%", padding: "11px 14px", borderRadius: 12,
              border: `1px solid ${border}`, background: inputBg, color: text,
              fontSize: 15, outline: "none", boxSizing: "border-box",
              fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif" }} />
        </div>

        <motion.button whileTap={{ scale: 0.97 }} type="submit" style={{
          width: "100%", padding: "14px 0", borderRadius: 14,
          background: accent, color: "#fff", border: "none",
          fontSize: 15, fontWeight: 600, cursor: "pointer",
          fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif",
        }}>
          Ziel speichern
        </motion.button>
      </form>
    </>
  );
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

// ── Main Page ─────────────────────────────────────────────────
export default function GoalsPage() {
  const { theme } = useTheme();
  const dark = theme === "dark";
  const windowWidth = useWindowWidth();
  const isMobile = windowWidth < 768;

  const [goals, setGoals] = useState<Goal[]>(loadGoals);
  const [showForm, setShowForm] = useState(false);
  const [editGoal, setEditGoal] = useState<Goal | null>(null);
  const [filter, setFilter] = useState<"alle" | GoalStatus>("alle");
  const [typeFilter, setTypeFilter] = useState<"alle" | GoalType>("alle");

  useEffect(() => { saveGoals(goals); }, [goals]);

  function handleCreate(data: Omit<Goal, "id" | "createdAt" | "status">) {
    const newGoal: Goal = {
      ...data, id: Date.now().toString(),
      status: "aktiv", createdAt: new Date().toISOString(),
    };
    setGoals((prev) => [newGoal, ...prev]);
    setShowForm(false);
    toast.success("Ziel gespeichert", { description: newGoal.title });
  }

  function handleSaveEdit(updated: Goal) {
    setGoals((prev) => prev.map((g) => g.id === updated.id ? updated : g));
    setEditGoal(null);
    toast.success("Ziel aktualisiert");
  }

  function toggleStatus(id: string) {
    setGoals((prev) => prev.map((g) =>
      g.id === id ? { ...g, status: g.status === "aktiv" ? "erledigt" : "aktiv" } : g
    ));
  }

  function deleteGoal(id: string) {
    setGoals((prev) => prev.filter((g) => g.id !== id));
    setEditGoal(null);
    toast("Ziel gelöscht");
  }

  function updateProgress(id: string, value: number) {
    setGoals((prev) => prev.map((g) => g.id === id ? { ...g, progress: value } : g));
  }

  const filtered = goals.filter((g) => {
    const statusOk = filter === "alle" || g.status === filter;
    const typeOk = typeFilter === "alle" || g.type === typeFilter;
    return statusOk && typeOk;
  });

  const activeCount = goals.filter((g) => g.status === "aktiv").length;
  const doneCount = goals.filter((g) => g.status === "erledigt").length;

  // Styles
  const { accent: themeAccent } = useThemeColor();
  const bg = "var(--app-bg)";
  const cardBg = dark ? "#1C1C1E" : "#FFFFFF";
  const border = dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
  const text = dark ? "#FFFFFF" : "#000000";
  const textSecondary = dark ? "#8E8E93" : "#6C6C70";
  const accent = dark ? themeAccent.dark : themeAccent.light;

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden", background: bg }}>
      <AppleSidebar />

      {/* Main content */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* Header */}
        <div style={{
          padding: isMobile ? "60px 16px 14px" : "20px 28px 16px", borderBottom: `1px solid ${border}`,
          backdropFilter: "blur(20px)",
          background: dark ? "rgba(0,0,0,0.6)" : "rgba(242,242,247,0.8)",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          gap: 16, flexShrink: 0,
        }}>
          <div className="app-icon-box" style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div className="app-icon-box" style={{
              width: 36, height: 36, borderRadius: 10,
              background: "linear-gradient(135deg, #FF9500, #FF6B00)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <Target size={18} color="#fff" />
            </div>
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 700, color: text, margin: 0, lineHeight: 1.2 }}>Ziele</h1>
              <p style={{ fontSize: 12, color: textSecondary, margin: 0 }}>
                {activeCount} aktiv · {doneCount} erledigt
              </p>
            </div>
          </div>
          <motion.button whileTap={{ scale: 0.95 }} onClick={() => setShowForm(true)} style={{
            display: "flex", alignItems: "center", gap: 6,
            padding: "8px 16px", borderRadius: 20, background: accent,
            color: "#fff", border: "none", fontSize: 14, fontWeight: 600, cursor: "pointer",
            fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif",
          }}>
            <Plus size={16} />Neues Ziel
          </motion.button>
        </div>

        {/* Filter Bar */}
        <div style={{
          padding: isMobile ? "10px 16px" : "12px 28px", display: "flex", gap: 8, flexWrap: "wrap",
          borderBottom: `1px solid ${border}`, flexShrink: 0,
          overflowX: "auto",
        }}>
          {(["alle", "aktiv", "erledigt"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding: "5px 14px", borderRadius: 20,
              border: `1px solid ${filter === f ? accent : border}`,
              background: filter === f ? (dark ? themeAccent.darkBg : themeAccent.lightBg) : "transparent",
              color: filter === f ? accent : textSecondary,
              fontSize: 13, fontWeight: filter === f ? 600 : 400, cursor: "pointer",
              fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif",
              transition: "all 0.2s", textTransform: "capitalize",
            }}>
              {f === "alle" ? "Alle" : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
          <div style={{ width: 1, background: border, margin: "0 4px" }} />
          {(["alle", "Beruf", "Beziehung", "Persönlich"] as const).map((t) => {
            const cfg = t !== "alle" ? TYPE_CONFIG[t] : null;
            const active = typeFilter === t;
            return (
              <button key={t} onClick={() => setTypeFilter(t)} style={{
                padding: "5px 14px", borderRadius: 20,
                border: `1px solid ${active && cfg ? (dark ? cfg.darkColor : cfg.color) : border}`,
                background: active && cfg ? (dark ? cfg.darkBg : cfg.bg) : "transparent",
                color: active && cfg ? (dark ? cfg.darkColor : cfg.color) : textSecondary,
                fontSize: 13, fontWeight: active ? 600 : 400, cursor: "pointer",
                fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif",
                transition: "all 0.2s", display: "flex", alignItems: "center", gap: 5,
              }}>
                {cfg && <span style={{ opacity: 0.9 }}>{cfg.icon}</span>}
                {t === "alle" ? "Alle Typen" : t}
              </button>
            );
          })}
        </div>

        {/* Goals Grid */}
        <div style={{ flex: 1, overflowY: "auto", padding: isMobile ? "16px" : "24px 28px" }}>
          {filtered.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              style={{ display: "flex", flexDirection: "column", alignItems: "center",
                justifyContent: "center", height: "60%", gap: 16, textAlign: "center" }}
            >
              <div style={{
                width: 64, height: 64, borderRadius: 20,
                background: dark ? "#1C1C1E" : "#E5E5EA",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <Target size={28} color={textSecondary} />
              </div>
              <div>
                <p style={{ fontSize: 17, fontWeight: 600, color: text, margin: "0 0 6px" }}>Keine Ziele</p>
                <p style={{ fontSize: 14, color: textSecondary, margin: 0 }}>
                  Erstelle dein erstes Ziel und starte deine Wachstumsreise.
                </p>
              </div>
              <motion.button whileTap={{ scale: 0.97 }} onClick={() => setShowForm(true)} style={{
                padding: "12px 24px", borderRadius: 20, background: accent,
                color: "#fff", border: "none", fontSize: 15, fontWeight: 600, cursor: "pointer",
                fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif",
              }}>
                Erstes Ziel erstellen
              </motion.button>
            </motion.div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(auto-fill, minmax(320px, 1fr))", gap: isMobile ? 12 : 16 }}>
              <AnimatePresence>
                {filtered.map((goal, i) => (
                  <GoalCard
                    key={goal.id} goal={goal} index={i} dark={dark}
                    cardBg={cardBg} border={border} text={text} textSecondary={textSecondary}
                    onToggle={() => toggleStatus(goal.id)}
                    onDelete={() => deleteGoal(goal.id)}
                    onEdit={() => setEditGoal(goal)}
                    onProgressChange={(v) => updateProgress(goal.id, v)}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      {/* New Goal Modal */}
      <AnimatePresence>
        {showForm && (
          <CenteredModal onClose={() => setShowForm(false)} dark={dark}>
            <NewGoalForm dark={dark} onClose={() => setShowForm(false)} onSubmit={handleCreate} />
          </CenteredModal>
        )}
      </AnimatePresence>

      {/* Detail / Edit Modal */}
      <AnimatePresence>
        {editGoal && (
          <CenteredModal onClose={() => setEditGoal(null)} dark={dark}>
            <GoalDetailModal
              goal={editGoal} dark={dark}
              onClose={() => setEditGoal(null)}
              onSave={handleSaveEdit}
              onDelete={() => deleteGoal(editGoal.id)}
              onToggle={() => { toggleStatus(editGoal.id); setEditGoal(null); }}
            />
          </CenteredModal>
        )}
      </AnimatePresence>
    </div>
  );
}
