/**
 * SettingsPage – Apple Human Interface Design
 * Design: Frosted Light / Dark, grouped table-view sections, SF Pro typography
 * Layout: Sidebar + scrollable content, grouped rows with dividers
 * Palette: #007AFF (blue), #34C759 (green), #FF3B30 (red), #FF9500 (orange), #5856D6 (purple)
 */

import { useState, useRef, useEffect, useCallback } from "react";
import MoodHistoryChart from "@/components/MoodHistoryChart";
import NotificationSettings from "@/components/NotificationSettings";
import { ACCENT_COLORS, AccentColorKey, useThemeColor } from "@/contexts/ThemeColorContext";
import { BG_COLORS, BgColorKey, useBgColor } from "@/contexts/BgColorContext";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "@/contexts/ThemeContext";
import AppleSidebar from "@/components/AppleSidebar";
import {
  User, Camera, ChevronRight, Moon, Sun, Bell, Shield,
  Trash2, Download, LogOut, Info, Star, Heart, BookOpen,
  Target, MessageCircle, Bookmark, Check, X, AlertTriangle,
  Palette, Type, Globe, Keyboard, Brain, BarChart3, Zap,
  Lock, Eye, EyeOff, RefreshCw, HelpCircle, Mail, Phone
} from "lucide-react";
import { toast } from "sonner";

// ─── Types ───────────────────────────────────────────────────────────────────

interface UserProfile {
  name: string;
  email: string;
  phone: string;
  plan: string;
  avatar: string | null; // base64 or null
  initials: string;
  avatarColor: string;
  joinDate: string;
}

interface AppSettings {
  darkMode: boolean;
  notifications: boolean;
  notificationsChat: boolean;
  notificationsGoals: boolean;
  notificationsJournal: boolean;
  language: string;
  fontSize: number;
  sendWithEnter: boolean;
  memoryCollection: boolean;
  soundEffects: boolean;
  hapticFeedback: boolean;
  personality: string;
}

// ─── Constants ───────────────────────────────────────────────────────────────

const AVATAR_COLORS = [
  "#007AFF", "#34C759", "#FF9500", "#FF3B30", "#5856D6",
  "#FF2D55", "#AF52DE", "#00C7BE", "#30B0C7", "#32ADE6"
];

const PERSONALITIES = [
  { id: "visionary", label: "Der Visionär", desc: "Denkt groß, inspiriert und motiviert" },
  { id: "analyst", label: "Der Analytiker", desc: "Strukturiert, präzise und datengetrieben" },
  { id: "empath", label: "Der Empath", desc: "Einfühlsam, achtsam und liebevoll" },
  { id: "challenger", label: "Der Challenger", desc: "Direkt, ehrlich und fordernd" },
];

const LANGUAGES = [
  { code: "de", label: "Deutsch" },
  { code: "en", label: "English" },
  { code: "fr", label: "Français" },
  { code: "es", label: "Español" },
];

// ─── Hooks ───────────────────────────────────────────────────────────────────

function useWindowWidth() {
  const [w, setW] = useState(window.innerWidth);
  useEffect(() => {
    const h = () => setW(window.innerWidth);
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, []);
  return w;
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function SectionHeader({ title, isDark }: { title: string; isDark: boolean }) {
  return (
    <div style={{
      fontSize: 12, fontWeight: 600, letterSpacing: "0.06em",
      textTransform: "uppercase",
      color: isDark ? "rgba(235,235,245,0.6)" : "rgba(60,60,67,0.6)",
      padding: "18px 20px 6px",
    }}>
      {title}
    </div>
  );
}

function SettingsRow({
  icon, iconBg, label, subtitle, value, onClick, rightElement, isDark, danger, last
}: {
  icon: React.ReactNode;
  iconBg: string;
  label: string;
  subtitle?: string;
  value?: string;
  onClick?: () => void;
  rightElement?: React.ReactNode;
  isDark: boolean;
  danger?: boolean;
  last?: boolean;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      whileTap={onClick ? { scale: 0.98 } : {}}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
      style={{
        display: "flex", alignItems: "center", gap: 14,
        padding: "11px 16px",
        cursor: onClick ? "pointer" : "default",
        backgroundColor: hovered && onClick
          ? isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)"
          : "transparent",
        transition: "background-color 0.15s ease",
        borderBottom: last ? "none" : `1px solid ${isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)"}`,
      }}
    >
      {/* Icon badge */}
      <div style={{
        width: 30, height: 30, borderRadius: 8,
        background: iconBg,
        display: "flex", alignItems: "center", justifyContent: "center",
        flexShrink: 0,
      }}>
        <span style={{ color: "#fff", display: "flex" }}>{icon}</span>
      </div>

      {/* Label + subtitle */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 16, fontWeight: 400,
          color: danger
            ? "#FF3B30"
            : isDark ? "#FFFFFF" : "#000000",
          lineHeight: 1.3,
        }}>
          {label}
        </div>
        {subtitle && (
          <div style={{
            fontSize: 12, marginTop: 1,
            color: isDark ? "rgba(235,235,245,0.5)" : "rgba(60,60,67,0.5)",
          }}>
            {subtitle}
          </div>
        )}
      </div>

      {/* Right side */}
      {rightElement ? (
        <div style={{ flexShrink: 0 }}>{rightElement}</div>
      ) : value ? (
        <div style={{
          fontSize: 15, color: isDark ? "rgba(235,235,245,0.5)" : "rgba(60,60,67,0.5)",
          marginRight: onClick ? 4 : 0,
        }}>
          {value}
        </div>
      ) : null}
      {onClick && !rightElement && (
        <ChevronRight size={16} style={{ color: isDark ? "rgba(235,235,245,0.3)" : "rgba(60,60,67,0.3)", flexShrink: 0 }} />
      )}
    </motion.div>
  );
}

function ToggleSwitch({ checked, onChange, color = "#34C759" }: { checked: boolean; onChange: (v: boolean) => void; color?: string }) {
  return (
    <motion.div
      onClick={() => onChange(!checked)}
      style={{
        width: 51, height: 31, borderRadius: 16,
        background: checked ? color : "rgba(120,120,128,0.32)",
        cursor: "pointer", position: "relative",
        transition: "background 0.25s ease",
        flexShrink: 0,
      }}
    >
      <motion.div
        animate={{ x: checked ? 22 : 2 }}
        transition={{ type: "spring", stiffness: 500, damping: 35 }}
        style={{
          position: "absolute", top: 2,
          width: 27, height: 27, borderRadius: "50%",
          background: "#FFFFFF",
          boxShadow: "0 2px 6px rgba(0,0,0,0.25)",
        }}
      />
    </motion.div>
  );
}

function GroupedSection({ children, isDark }: { children: React.ReactNode; isDark: boolean }) {
  return (
    <div style={{
      background: isDark ? "rgba(44,44,46,0.9)" : "rgba(255,255,255,0.9)",
      borderRadius: 12,
      overflow: "hidden",
      margin: "0 16px",
      boxShadow: isDark
        ? "0 1px 0 rgba(255,255,255,0.06)"
        : "0 1px 0 rgba(0,0,0,0.08)",
    }}>
      {children}
    </div>
  );
}

// ─── AccentColorRow ─────────────────────────────────────────────────────────

function AccentColorRow({ isDark }: { isDark: boolean }) {
  const { accentKey, setAccentKey, accent } = useThemeColor();
  const accentHex = isDark ? accent.dark : accent.light;
  return (
    <div style={{
      padding: "14px 16px",
      borderTop: `1px solid ${isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)"}`,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: `linear-gradient(135deg, ${accentHex} 0%, ${accentHex}cc 100%)`,
          display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
        }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="13.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="10.5" r="2.5"/>
            <circle cx="8.5" cy="7.5" r="2.5"/><circle cx="6.5" cy="12.5" r="2.5"/>
            <path d="M12 22V17M12 17C10 17 7 15.5 5 13C3 10.5 2.5 7 4 5C5.5 3 8 2.5 10 3.5"/>
          </svg>
        </div>
        <div>
          <div style={{ fontSize: 15, fontWeight: 500, color: isDark ? "#FFFFFF" : "#000000" }}>
            Akzentfarbe
          </div>
          <div style={{ fontSize: 12, marginTop: 1, color: isDark ? "rgba(235,235,245,0.5)" : "rgba(60,60,67,0.5)" }}>
            Buttons, Links und Hervorhebungen
          </div>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
        {ACCENT_COLORS.map((c) => {
          const isSelected = accentKey === c.key;
          return (
            <button
              key={c.key}
              onClick={() => setAccentKey(c.key as AccentColorKey)}
              style={{
                display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
                background: "transparent", border: "none", cursor: "pointer", padding: "6px 4px",
                borderRadius: 10,
                transition: "background 0.15s",
              }}
              title={c.label}
            >
              <div style={{
                width: 40, height: 40, borderRadius: "50%",
                background: c.hex,
                border: isSelected
                  ? `3px solid ${isDark ? "#FFFFFF" : "#000000"}`
                  : "3px solid transparent",
                boxShadow: isSelected
                  ? `0 0 0 2px ${c.hex}60`
                  : "none",
                display: "flex", alignItems: "center", justifyContent: "center",
                transition: "all 0.2s",
                position: "relative",
              }}>
                {isSelected && (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                )}
              </div>
              <span style={{
                fontSize: 11, fontWeight: isSelected ? 600 : 400,
                color: isSelected ? c.hex : isDark ? "rgba(235,235,245,0.6)" : "rgba(60,60,67,0.6)",
                transition: "color 0.2s",
              }}>
                {c.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── BgColorRow ─────────────────────────────────────────────────────────────

function BgColorRow({ isDark }: { isDark: boolean }) {
  const { bgKey, setBgKey } = useBgColor();

  // Reihenfolge: Weiß, Warm, Rosa, Dunkelgrau, Schwarz, Schwarz/Weiß
  const orderedKeys: BgColorKey[] = ["weiss", "warm", "rosa", "dunkelgrau", "schwarz", "schwarzweiss"];

  const labels: Record<BgColorKey, string> = {
    weiss: "Weiß",
    warm: "Warm",
    rosa: "Rosa",
    dunkelgrau: "Dunkelgrau",
    schwarz: "Schwarz",
    schwarzweiss: "S/W",
  };

  const swatches: Record<BgColorKey, string> = {
    weiss: "#ffffff",
    warm: "#f0e7db",
    rosa: "#fce4ec",
    dunkelgrau: "#484848",
    schwarz: "#1c1c1e",
    schwarzweiss: "#f5f5f3",
  };

  return (
    <div style={{
      padding: "14px 16px",
      borderTop: `1px solid ${isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)"}`,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: isDark ? "#2C2C2E" : "#E5E5EA",
          display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
        }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={isDark ? "#fff" : "#000"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="3"/>
            <path d="M3 9h18M9 21V9"/>
          </svg>
        </div>
        <div>
          <div style={{ fontSize: 15, fontWeight: 500, color: isDark ? "#FFFFFF" : "#000000" }}>
            Hintergrundfarbe
          </div>
          <div style={{ fontSize: 12, marginTop: 1, color: isDark ? "rgba(235,235,245,0.5)" : "rgba(60,60,67,0.5)" }}>
            Seitenhintergrund links und rechts
          </div>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 6 }}>
        {orderedKeys.map((key) => {
          const isSelected = bgKey === key;
          const swatch = swatches[key];
          return (
            <button
              key={key}
              onClick={() => setBgKey(key)}
              style={{
                display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
                background: "transparent", border: "none", cursor: "pointer", padding: "6px 4px",
                borderRadius: 10,
              }}
              title={labels[key]}
            >
              <div style={{
                width: 40, height: 40, borderRadius: "50%",
                background: swatch,
                border: isSelected
                  ? `3px solid ${isDark ? "#FFFFFF" : "#000000"}`
                  : `3px solid ${isDark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.15)"}`,
                boxShadow: isSelected
                  ? `0 0 0 2px ${isDark ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.2)"}`
                  : "none",
                display: "flex", alignItems: "center", justifyContent: "center",
                transition: "all 0.2s",
              }}>
                {isSelected && (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                    stroke={key === "weiss" || key === "warm" || key === "rosa" || key === "schwarzweiss" ? "#000" : "#fff"}
                    strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                )}
              </div>
              <span style={{
                fontSize: 11, fontWeight: isSelected ? 600 : 400,
                color: isSelected
                  ? (isDark ? "#FFFFFF" : "#000000")
                  : (isDark ? "rgba(235,235,245,0.5)" : "rgba(60,60,67,0.5)"),
              }}>
                {labels[key]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Delete Confirmation Modal ────────────────────────────────────────────────

function ConfirmModal({
  isOpen, onClose, onConfirm, title, message, confirmLabel, isDark
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel: string;
  isDark: boolean;
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            style={{
              position: "fixed", inset: 0, zIndex: 999,
              background: "rgba(0,0,0,0.5)",
              backdropFilter: "blur(4px)",
            }}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 20 }}
            transition={{ type: "spring", stiffness: 400, damping: 28 }}
            style={{
              position: "fixed", zIndex: 1000,
              top: "50%", left: "50%",
              transform: "translate(-50%, -50%)",
              width: "min(320px, 90vw)",
              background: isDark ? "rgba(44,44,46,0.98)" : "rgba(255,255,255,0.98)",
              borderRadius: 16,
              overflow: "hidden",
              boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
            }}
          >
            <div style={{ padding: "24px 20px 0", textAlign: "center" }}>
              <div style={{
                width: 52, height: 52, borderRadius: "50%",
                background: "rgba(255,59,48,0.12)",
                display: "flex", alignItems: "center", justifyContent: "center",
                margin: "0 auto 14px",
              }}>
                <AlertTriangle size={24} style={{ color: "#FF3B30" }} />
              </div>
              <div style={{
                fontSize: 17, fontWeight: 600,
                color: isDark ? "#FFFFFF" : "#000000",
                marginBottom: 8,
              }}>
                {title}
              </div>
              <div style={{
                fontSize: 14, lineHeight: 1.5,
                color: isDark ? "rgba(235,235,245,0.6)" : "rgba(60,60,67,0.6)",
                marginBottom: 24,
              }}>
                {message}
              </div>
            </div>
            <div style={{
              borderTop: `1px solid ${isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"}`,
              display: "flex",
            }}>
              <button
                onClick={onClose}
                style={{
                  flex: 1, padding: "14px 0",
                  background: "transparent", border: "none",
                  borderRight: `1px solid ${isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"}`,
                  fontSize: 16, fontWeight: 400,
                  color: isDark ? "rgba(235,235,245,0.8)" : "rgba(60,60,67,0.8)",
                  cursor: "pointer",
                }}
              >
                Abbrechen
              </button>
              <button
                onClick={() => { onConfirm(); onClose(); }}
                style={{
                  flex: 1, padding: "14px 0",
                  background: "transparent", border: "none",
                  fontSize: 16, fontWeight: 600,
                  color: "#FF3B30",
                  cursor: "pointer",
                }}
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── Avatar Editor ────────────────────────────────────────────────────────────

function AvatarEditor({
  profile, onUpdate, isDark
}: {
  profile: UserProfile;
  onUpdate: (updates: Partial<UserProfile>) => void;
  isDark: boolean;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const { accent: themeAccent } = useThemeColor();
  const accentHex = isDark ? themeAccent.dark : themeAccent.light;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      onUpdate({ avatar: ev.target?.result as string });
      toast.success("Profilbild aktualisiert");
    };
    reader.readAsDataURL(file);
  };

  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center",
      padding: "32px 20px 24px",
      background: isDark
        ? "linear-gradient(180deg, rgba(44,44,46,0.6) 0%, transparent 100%)"
        : "linear-gradient(180deg, rgba(242,242,247,0.8) 0%, transparent 100%)",
    }}>
      {/* Avatar */}
      <div style={{ position: "relative", marginBottom: 16 }}>
        <div style={{
          width: 88, height: 88, borderRadius: "50%",
          background: profile.avatar ? "transparent" : profile.avatarColor,
          overflow: "hidden",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
          border: `3px solid ${isDark ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.9)"}`,
        }}>
          {profile.avatar ? (
            <img src={profile.avatar} alt="Avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <span style={{ fontSize: 32, fontWeight: 600, color: "#fff", letterSpacing: "-0.02em" }}>
              {profile.initials}
            </span>
          )}
        </div>

        {/* Camera button */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => fileRef.current?.click()}
          style={{
            position: "absolute", bottom: 0, right: 0,
            width: 28, height: 28, borderRadius: "50%",
            background: accentHex,
            border: `2px solid ${isDark ? "#1C1C1E" : "#F2F2F7"}`,
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer",
          }}
        >
          <Camera size={13} style={{ color: "#fff" }} />
        </motion.button>
        <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleFileChange} />
      </div>

      {/* Name */}
      <div style={{
        fontSize: 22, fontWeight: 700,
        color: isDark ? "#FFFFFF" : "#000000",
        letterSpacing: "-0.02em", marginBottom: 4,
      }}>
        {profile.name}
      </div>
      <div style={{
        fontSize: 14, color: isDark ? "rgba(235,235,245,0.5)" : "rgba(60,60,67,0.5)",
        marginBottom: 12,
      }}>
        {profile.plan} · Mitglied seit {profile.joinDate}
      </div>

      {/* Color picker */}
      {!profile.avatar && (
        <div>
          <button
            onClick={() => setShowColorPicker(!showColorPicker)}
            style={{
              fontSize: 13, fontWeight: 500, color: accentHex,
              background: "transparent", border: "none", cursor: "pointer",
              padding: "4px 8px",
            }}
          >
            Farbe ändern
          </button>
          <AnimatePresence>
            {showColorPicker && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                style={{
                  display: "flex", gap: 8, flexWrap: "wrap",
                  justifyContent: "center", marginTop: 8,
                }}
              >
                {AVATAR_COLORS.map(color => (
                  <motion.button
                    key={color}
                    whileTap={{ scale: 0.85 }}
                    onClick={() => { onUpdate({ avatarColor: color }); setShowColorPicker(false); }}
                    style={{
                      width: 28, height: 28, borderRadius: "50%",
                      background: color, border: "none", cursor: "pointer",
                      outline: profile.avatarColor === color ? `3px solid ${isDark ? "#fff" : "#000"}` : "none",
                      outlineOffset: 2,
                    }}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
      {profile.avatar && (
        <button
          onClick={() => { onUpdate({ avatar: null }); toast.success("Profilbild entfernt"); }}
          style={{
            fontSize: 13, color: "#FF3B30",
            background: "transparent", border: "none", cursor: "pointer",
          }}
        >
          Foto entfernen
        </button>
      )}
    </div>
  );
}

// ─── Stats Overview ───────────────────────────────────────────────────────────

function StatsOverview({ isDark }: { isDark: boolean }) {
  const { accent: themeAccent } = useThemeColor();
  const accentColor = isDark ? themeAccent.dark : themeAccent.light;
  const goals = JSON.parse(localStorage.getItem("coaching_goals") || "[]");
  const journal = JSON.parse(localStorage.getItem("coaching_journal") || "[]");
  const favorites = JSON.parse(localStorage.getItem("favorites_v1") || "[]");
  const sessions = parseInt(localStorage.getItem("coaching_sessions") || "12");

  const activeGoals = goals.filter((g: { status: string }) => g.status === "active").length;
  const completedGoals = goals.filter((g: { status: string }) => g.status === "completed").length;

  const stats = [
    { label: "Sessions", value: sessions, color: accentColor, icon: <MessageCircle size={16} /> },
    { label: "Ziele aktiv", value: activeGoals, color: "#FF9500", icon: <Target size={16} /> },
    { label: "Erledigt", value: completedGoals, color: "#34C759", icon: <Check size={16} /> },
    { label: "Tagebuch", value: journal.length, color: "#AF52DE", icon: <BookOpen size={16} /> },
    { label: "Gespeichert", value: favorites.length, color: isDark ? "#FFD60A" : "#FF9500", icon: <Bookmark size={16} /> },
  ];

  return (
    <div style={{
      display: "flex", gap: 10, padding: "0 16px",
      overflowX: "auto", scrollbarWidth: "none",
    }}>
      {stats.map((s) => (
        <div key={s.label} style={{
          flex: "0 0 auto",
          background: isDark ? "rgba(44,44,46,0.9)" : "rgba(255,255,255,0.9)",
          borderRadius: 12, padding: "14px 16px",
          minWidth: 90, textAlign: "center",
          boxShadow: isDark ? "none" : "0 1px 4px rgba(0,0,0,0.08)",
        }}>
          <div style={{ color: s.color, display: "flex", justifyContent: "center", marginBottom: 6 }}>
            {s.icon}
          </div>
          <div style={{
            fontSize: 22, fontWeight: 700, color: s.color,
            letterSpacing: "-0.02em", lineHeight: 1,
          }}>
            {s.value}
          </div>
          <div style={{
            fontSize: 11, marginTop: 3,
            color: isDark ? "rgba(235,235,245,0.5)" : "rgba(60,60,67,0.5)",
          }}>
            {s.label}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const { accent: themeAccent } = useThemeColor();
  const isDark = theme === "dark";
  const accentColor = isDark ? themeAccent.dark : themeAccent.light;
  const width = useWindowWidth();
  const isMobile = width < 768;
  const [, navigate] = useLocation();

  // ── Profile state ──
  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem("user_profile");
    return saved ? JSON.parse(saved) : {
      name: "Martin",
      email: "martin@example.com",
      phone: "",
      plan: "Pro Plan",
      avatar: null,
      initials: "M",
      avatarColor: accentColor,
      joinDate: "Januar 2026",
    };
  });

  // ── Settings state ──
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem("app_settings");
    return saved ? JSON.parse(saved) : {
      darkMode: isDark,
      notifications: true,
      notificationsChat: true,
      notificationsGoals: true,
      notificationsJournal: false,
      language: "de",
      fontSize: 0,
      sendWithEnter: false,
      memoryCollection: true,
      soundEffects: true,
      hapticFeedback: true,
      personality: "visionary",
    };
  });

  // ── Edit state ──
  const [editingName, setEditingName] = useState(false);
  const [editingEmail, setEditingEmail] = useState(false);
  const [tempName, setTempName] = useState(profile.name);
  const [tempEmail, setTempEmail] = useState(profile.email);

  // ── Confirm modals ──
  const [confirmModal, setConfirmModal] = useState<{
    open: boolean; title: string; message: string; confirmLabel: string; onConfirm: () => void;
  }>({ open: false, title: "", message: "", confirmLabel: "", onConfirm: () => {} });

  // ── Persist ──
  useEffect(() => {
    localStorage.setItem("user_profile", JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem("app_settings", JSON.stringify(settings));
  }, [settings]);

  const updateProfile = useCallback((updates: Partial<UserProfile>) => {
    setProfile(prev => ({ ...prev, ...updates }));
  }, []);

  const updateSetting = useCallback(<K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    if (key === "darkMode") toggleTheme?.();
  }, [toggleTheme]);

  const saveName = () => {
    if (tempName.trim()) {
      const initials = tempName.trim().split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
      updateProfile({ name: tempName.trim(), initials });
      toast.success("Name gespeichert");
    }
    setEditingName(false);
  };

  const saveEmail = () => {
    if (tempEmail.trim()) {
      updateProfile({ email: tempEmail.trim() });
      toast.success("E-Mail gespeichert");
    }
    setEditingEmail(false);
  };

  const openConfirm = (title: string, message: string, confirmLabel: string, onConfirm: () => void) => {
    setConfirmModal({ open: true, title, message, confirmLabel, onConfirm });
  };

  const deleteData = (type: "goals" | "journal" | "favorites" | "all") => {
    if (type === "goals" || type === "all") localStorage.removeItem("coaching_goals");
    if (type === "journal" || type === "all") localStorage.removeItem("coaching_journal");
    if (type === "favorites" || type === "all") localStorage.removeItem("favorites_v1");
    if (type === "all") {
      localStorage.removeItem("app_settings");
      localStorage.removeItem("user_profile");
      localStorage.removeItem("onboarding_complete");
    }
    toast.success(type === "all" ? "Alle Daten gelöscht" : "Daten gelöscht");
    if (type === "all") setTimeout(() => navigate("/"), 1000);
  };

  const exportData = () => {
    const data = {
      profile,
      settings,
      goals: JSON.parse(localStorage.getItem("coaching_goals") || "[]"),
      journal: JSON.parse(localStorage.getItem("coaching_journal") || "[]"),
      favorites: JSON.parse(localStorage.getItem("favorites_v1") || "[]"),
      exportDate: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "ai-coaching-export.json"; a.click();
    URL.revokeObjectURL(url);
    toast.success("Daten exportiert");
  };

  // ── Styles ──
  const cardBg = isDark ? "rgba(44,44,46,0.9)" : "rgba(255,255,255,0.9)";

  return (
    <div style={{
      display: "flex", minHeight: "100vh",
      background: "var(--app-bg)",
      fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', sans-serif",
    }}>
      <AppleSidebar />

      {/* Main content */}
      <div style={{
        flex: 1, minWidth: 0,
        marginLeft: isMobile ? 0 : width < 1024 ? 72 : 260,
        transition: "margin-left 0.3s ease",
        overflowY: "auto", height: "100vh",
      }}>
        {/* Top bar */}
        <div style={{
          position: "sticky", top: 0, zIndex: 10,
          background: isDark ? "rgba(0,0,0,0.85)" : "rgba(242,242,247,0.85)",
          backdropFilter: "blur(20px) saturate(180%)",
          borderBottom: `1px solid ${isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.1)"}`,
          padding: isMobile ? "12px 16px 12px 56px" : "14px 24px",
          display: "flex", alignItems: "center",
        }}>
          <h1 style={{
            fontSize: 20, fontWeight: 700,
            color: isDark ? "#FFFFFF" : "#000000",
            letterSpacing: "-0.02em", margin: 0,
          }}>
            Einstellungen
          </h1>
        </div>

        <div style={{ paddingBottom: 48 }}>

          {/* ── Avatar / Profile Header ── */}
          <div style={{
            margin: "0 16px 0",
            background: cardBg,
            borderRadius: "0 0 16px 16px",
            overflow: "hidden",
          }}>
            <AvatarEditor profile={profile} onUpdate={updateProfile} isDark={isDark} />
          </div>

          {/* ── Stats ── */}
          <SectionHeader title="Meine Statistiken" isDark={isDark} />
          <StatsOverview isDark={isDark} />

          {/* ── Stimmungsverlauf ── */}
          <SectionHeader title="Stimmungsverlauf" isDark={isDark} />
          <div style={{ padding: "0 16px" }}>
            <MoodHistoryChart days={30} />
          </div>

          {/* ── Profil ── */}
          <SectionHeader title="Profil" isDark={isDark} />
          <GroupedSection isDark={isDark}>
            <SettingsRow
              icon={<User size={16} />}
              iconBg={accentColor}
              label="Name"
              isDark={isDark}
              rightElement={
                editingName ? (
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <input
                      autoFocus
                      value={tempName}
                      onChange={e => setTempName(e.target.value)}
                      onKeyDown={e => { if (e.key === "Enter") saveName(); if (e.key === "Escape") setEditingName(false); }}
                      style={{
                        background: "transparent", border: "none", outline: "none",
                        fontSize: 15, color: isDark ? "#FFFFFF" : "#000000",
                        textAlign: "right", width: 140,
                      }}
                    />
                    <button onClick={saveName} style={{ background: "transparent", border: "none", cursor: "pointer", color: accentColor, display: "flex" }}>
                      <Check size={16} />
                    </button>
                    <button onClick={() => setEditingName(false)} style={{ background: "transparent", border: "none", cursor: "pointer", color: "#FF3B30", display: "flex" }}>
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <button onClick={() => { setTempName(profile.name); setEditingName(true); }}
                    style={{ background: "transparent", border: "none", cursor: "pointer", fontSize: 15, color: isDark ? "rgba(235,235,245,0.5)" : "rgba(60,60,67,0.5)" }}>
                    {profile.name}
                  </button>
                )
              }
            />
            <SettingsRow
              icon={<Mail size={16} />}
              iconBg="#34C759"
              label="E-Mail"
              isDark={isDark}
              rightElement={
                editingEmail ? (
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <input
                      autoFocus
                      value={tempEmail}
                      onChange={e => setTempEmail(e.target.value)}
                      onKeyDown={e => { if (e.key === "Enter") saveEmail(); if (e.key === "Escape") setEditingEmail(false); }}
                      style={{
                        background: "transparent", border: "none", outline: "none",
                        fontSize: 15, color: isDark ? "#FFFFFF" : "#000000",
                        textAlign: "right", width: 180,
                      }}
                    />
                    <button onClick={saveEmail} style={{ background: "transparent", border: "none", cursor: "pointer", color: accentColor, display: "flex" }}>
                      <Check size={16} />
                    </button>
                    <button onClick={() => setEditingEmail(false)} style={{ background: "transparent", border: "none", cursor: "pointer", color: "#FF3B30", display: "flex" }}>
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <button onClick={() => { setTempEmail(profile.email); setEditingEmail(true); }}
                    style={{ background: "transparent", border: "none", cursor: "pointer", fontSize: 15, color: isDark ? "rgba(235,235,245,0.5)" : "rgba(60,60,67,0.5)" }}>
                    {profile.email}
                  </button>
                )
              }
            />
            <SettingsRow
              icon={<Star size={16} />}
              iconBg="#FF9500"
              label="Plan"
              value={profile.plan}
              isDark={isDark}
              last
            />
          </GroupedSection>

          {/* ── Darstellung ── */}
          <SectionHeader title="Darstellung" isDark={isDark} />
          <GroupedSection isDark={isDark}>
            <SettingsRow
              icon={isDark ? <Moon size={16} /> : <Sun size={16} />}
              iconBg={isDark ? "#5856D6" : "#FF9500"}
              label="Dark Mode"
              isDark={isDark}
              rightElement={
                <ToggleSwitch
                  checked={isDark}
                  onChange={() => updateSetting("darkMode", !settings.darkMode)}
                  color="#5856D6"
                />
              }
            />
            <SettingsRow
              icon={<Type size={16} />}
              iconBg={accentColor}
              label="Schriftgröße"
              isDark={isDark}
              rightElement={
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <button
                    onClick={() => updateSetting("fontSize", Math.max(-2, settings.fontSize - 1))}
                    style={{
                      width: 28, height: 28, borderRadius: "50%",
                      background: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)",
                      border: "none", cursor: "pointer", fontSize: 18,
                      color: isDark ? "#fff" : "#000",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}
                  >−</button>
                  <span style={{ fontSize: 15, color: isDark ? "rgba(235,235,245,0.6)" : "rgba(60,60,67,0.6)", minWidth: 20, textAlign: "center" }}>
                    {settings.fontSize > 0 ? `+${settings.fontSize}` : settings.fontSize}
                  </span>
                  <button
                    onClick={() => updateSetting("fontSize", Math.min(2, settings.fontSize + 1))}
                    style={{
                      width: 28, height: 28, borderRadius: "50%",
                      background: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)",
                      border: "none", cursor: "pointer", fontSize: 18,
                      color: isDark ? "#fff" : "#000",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}
                  >+</button>
                </div>
              }
            />
            <AccentColorRow isDark={isDark} />
            <BgColorRow isDark={isDark} />
          </GroupedSection>

          {/* ── Benachrichtigungen ── */}
          <SectionHeader title="Benachrichtigungen" isDark={isDark} />
          <GroupedSection isDark={isDark}>
            <SettingsRow
              icon={<Bell size={16} />}
              iconBg="#FF3B30"
              label="Benachrichtigungen"
              isDark={isDark}
              rightElement={
                <ToggleSwitch checked={settings.notifications} onChange={v => updateSetting("notifications", v)} color="#34C759" />
              }
            />
            <SettingsRow
              icon={<MessageCircle size={16} />}
              iconBg={accentColor}
              label="Chat-Antworten"
              subtitle="Neue KI-Antworten"
              isDark={isDark}
              rightElement={
                <ToggleSwitch checked={settings.notificationsChat && settings.notifications} onChange={v => updateSetting("notificationsChat", v)} color="#34C759" />
              }
            />
            <SettingsRow
              icon={<Target size={16} />}
              iconBg="#FF9500"
              label="Ziel-Erinnerungen"
              subtitle="Fällige Ziele"
              isDark={isDark}
              rightElement={
                <ToggleSwitch checked={settings.notificationsGoals && settings.notifications} onChange={v => updateSetting("notificationsGoals", v)} color="#34C759" />
              }
            />
            <SettingsRow
              icon={<BookOpen size={16} />}
              iconBg="#5856D6"
              label="Tagebuch-Prompts"
              subtitle="Tägliche Coaching-Impulse"
              isDark={isDark}
              rightElement={
                <ToggleSwitch checked={settings.notificationsJournal && settings.notifications} onChange={v => updateSetting("notificationsJournal", v)} color="#34C759" />
              }
              last
            />
          </GroupedSection>

          {/* ── Check-in Erinnerung ── */}
          <SectionHeader title="Check-in Erinnerung" isDark={isDark} />
          <div style={{ marginBottom: 24 }}>
            <NotificationSettings />
          </div>

          {/* ── KI & Coaching ── */}
          <SectionHeader title="KI & Coaching" isDark={isDark} />
          <GroupedSection isDark={isDark}>
            <SettingsRow
              icon={<Brain size={16} />}
              iconBg="#AF52DE"
              label="Memory-Sammlung"
              subtitle="KI lernt aus deinen Chats"
              isDark={isDark}
              rightElement={
                <ToggleSwitch checked={settings.memoryCollection} onChange={v => updateSetting("memoryCollection", v)} color="#34C759" />
              }
            />
            <SettingsRow
              icon={<Keyboard size={16} />}
              iconBg="#32ADE6"
              label="Enter zum Senden"
              subtitle="Strg+Enter für neue Zeile"
              isDark={isDark}
              rightElement={
                <ToggleSwitch checked={settings.sendWithEnter} onChange={v => updateSetting("sendWithEnter", v)} color="#34C759" />
              }
            />
            <SettingsRow
              icon={<Globe size={16} />}
              iconBg="#30B0C7"
              label="Sprache"
              isDark={isDark}
              rightElement={
                <select
                  value={settings.language}
                  onChange={e => updateSetting("language", e.target.value)}
                  style={{
                    background: "transparent", border: "none", outline: "none",
                    fontSize: 15, color: isDark ? "rgba(235,235,245,0.6)" : "rgba(60,60,67,0.6)",
                    cursor: "pointer", appearance: "none",
                  }}
                >
                  {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
                </select>
              }
              last
            />
          </GroupedSection>

          {/* ── Persönlichkeit ── */}
          <SectionHeader title="Coaching-Persönlichkeit" isDark={isDark} />
          <div style={{ padding: "0 16px", display: "flex", flexDirection: "column", gap: 8 }}>
            {PERSONALITIES.map(p => (
              <motion.button
                key={p.id}
                whileTap={{ scale: 0.98 }}
                onClick={() => { updateSetting("personality", p.id); toast.success(`Persönlichkeit: ${p.label}`); }}
                style={{
                  display: "flex", alignItems: "center", gap: 14,
                  padding: "14px 16px",
                  background: settings.personality === p.id
                    ? (isDark ? themeAccent.darkBg : themeAccent.lightBg)
                    : cardBg,
                  borderRadius: 12,
                  border: settings.personality === p.id
                    ? `1.5px solid ${accentColor}66`
                    : `1.5px solid ${isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"}`,
                  cursor: "pointer", textAlign: "left",
                }}
              >
                <div style={{
                  width: 36, height: 36, borderRadius: "50%",
                  background: settings.personality === p.id ? accentColor : isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0,
                }}>
                  <Zap size={16} style={{ color: settings.personality === p.id ? "#fff" : isDark ? "rgba(235,235,245,0.5)" : "rgba(60,60,67,0.5)" }} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{
                    fontSize: 15, fontWeight: 500,
                    color: isDark ? "#FFFFFF" : "#000000",
                  }}>
                    {p.label}
                  </div>
                  <div style={{
                    fontSize: 12, marginTop: 2,
                    color: isDark ? "rgba(235,235,245,0.5)" : "rgba(60,60,67,0.5)",
                  }}>
                    {p.desc}
                  </div>
                </div>
                {settings.personality === p.id && (
                  <div style={{
                    width: 22, height: 22, borderRadius: "50%",
                    background: accentColor,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    flexShrink: 0,
                  }}>
                    <Check size={12} style={{ color: "#fff" }} />
                  </div>
                )}
              </motion.button>
            ))}
          </div>

          {/* ── Datenverwaltung ── */}
          <SectionHeader title="Datenverwaltung" isDark={isDark} />
          <GroupedSection isDark={isDark}>
            <SettingsRow
              icon={<Download size={16} />}
              iconBg="#34C759"
              label="Daten exportieren"
              subtitle="JSON-Datei herunterladen"
              isDark={isDark}
              onClick={exportData}
            />
            <SettingsRow
              icon={<Trash2 size={16} />}
              iconBg="#FF9500"
              label="Ziele löschen"
              subtitle="Alle Ziele unwiderruflich entfernen"
              isDark={isDark}
              onClick={() => openConfirm(
                "Ziele löschen",
                "Alle deine Ziele werden unwiderruflich gelöscht. Diese Aktion kann nicht rückgängig gemacht werden.",
                "Löschen",
                () => deleteData("goals")
              )}
            />
            <SettingsRow
              icon={<Trash2 size={16} />}
              iconBg="#FF9500"
              label="Tagebuch löschen"
              subtitle="Alle Einträge unwiderruflich entfernen"
              isDark={isDark}
              onClick={() => openConfirm(
                "Tagebuch löschen",
                "Alle deine Tagebucheinträge werden unwiderruflich gelöscht.",
                "Löschen",
                () => deleteData("journal")
              )}
            />
            <SettingsRow
              icon={<Trash2 size={16} />}
              iconBg="#FF9500"
              label="Gespeichertes löschen"
              subtitle="Alle Favoriten entfernen"
              isDark={isDark}
              onClick={() => openConfirm(
                "Gespeichertes löschen",
                "Alle gespeicherten Inhalte werden unwiderruflich gelöscht.",
                "Löschen",
                () => deleteData("favorites")
              )}
              last
            />
          </GroupedSection>

          {/* ── Konto ── */}
          <SectionHeader title="Konto" isDark={isDark} />
          <GroupedSection isDark={isDark}>
            <SettingsRow
              icon={<Shield size={16} />}
              iconBg={accentColor}
              label="Datenschutz"
              subtitle="Deine Daten bleiben lokal"
              isDark={isDark}
              onClick={() => toast.info("Alle Daten werden lokal in deinem Browser gespeichert.")}
            />
            <SettingsRow
              icon={<HelpCircle size={16} />}
              iconBg="#5856D6"
              label="Hilfe & Support"
              isDark={isDark}
              onClick={() => toast.info("Support: support@aicoaching.app")}
            />
            <SettingsRow
              icon={<Info size={16} />}
              iconBg="#32ADE6"
              label="Version"
              value="1.0.0"
              isDark={isDark}
            />
            <SettingsRow
              icon={<RefreshCw size={16} />}
              iconBg="#FF3B30"
              label="Alle Daten zurücksetzen"
              subtitle="App auf Werkseinstellungen zurücksetzen"
              isDark={isDark}
              danger
              onClick={() => openConfirm(
                "App zurücksetzen",
                "Alle deine Daten, Einstellungen und dein Profil werden unwiderruflich gelöscht. Die App startet neu.",
                "Zurücksetzen",
                () => deleteData("all")
              )}
              last
            />
          </GroupedSection>

          <div style={{ height: 32 }} />
        </div>
      </div>

      {/* Confirm Modal */}
      <ConfirmModal
        isOpen={confirmModal.open}
        onClose={() => setConfirmModal(prev => ({ ...prev, open: false }))}
        onConfirm={confirmModal.onConfirm}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmLabel={confirmModal.confirmLabel}
        isDark={isDark}
      />
    </div>
  );
}
