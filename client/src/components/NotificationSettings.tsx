/* ============================================================
   DESIGN: "Frosted Light / Midnight Pro" – Notification Settings
   Web Notifications API für täglichen Check-in-Reminder
   Nutzer kann Uhrzeit wählen, Erlaubnis erteilen/widerrufen
   ============================================================ */

import { useState, useEffect } from "react";
import { Bell, BellOff, Check, Clock } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";

const STORAGE_KEY = "checkin_reminder_v1";

interface ReminderSettings {
  enabled: boolean;
  hour: number;
  minute: number;
}

function getDefaultSettings(): ReminderSettings {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {}
  return { enabled: false, hour: 8, minute: 0 };
}

function saveSettings(s: ReminderSettings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
}

// Schedule a notification using setTimeout (fires once per session)
// In a real app, a Service Worker would handle this persistently.
let reminderTimer: ReturnType<typeof setTimeout> | null = null;

function scheduleNotification(hour: number, minute: number, accentColor: string) {
  if (reminderTimer) clearTimeout(reminderTimer);

  const now = new Date();
  const target = new Date();
  target.setHours(hour, minute, 0, 0);
  if (target <= now) {
    // Schedule for tomorrow
    target.setDate(target.getDate() + 1);
  }

  const delay = target.getTime() - now.getTime();

  reminderTimer = setTimeout(() => {
    if (Notification.permission === "granted") {
      const n = new Notification("🌅 Tages-Check-in", {
        body: "Wie geht es dir heute? Dein täglicher Check-in wartet auf dich.",
        icon: "/favicon.ico",
        badge: "/favicon.ico",
        tag: "checkin-reminder",
      });
      n.onclick = () => {
        window.focus();
        window.location.href = "/checkin";
        n.close();
      };
    }
    // Re-schedule for next day
    scheduleNotification(hour, minute, accentColor);
  }, delay);
}

function cancelNotification() {
  if (reminderTimer) {
    clearTimeout(reminderTimer);
    reminderTimer = null;
  }
}

export default function NotificationSettings() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { accent } = useThemeColor();
  const accentColor = isDark ? accent.dark : accent.light;

  const [settings, setSettings] = useState<ReminderSettings>(getDefaultSettings);
  const [permission, setPermission] = useState<NotificationPermission>(
    typeof Notification !== "undefined" ? Notification.permission : "default"
  );
  const [requesting, setRequesting] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  // On mount: if enabled and permission granted, schedule
  useEffect(() => {
    if (settings.enabled && permission === "granted") {
      scheduleNotification(settings.hour, settings.minute, accentColor);
    }
    return () => cancelNotification();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const textPrimary = isDark ? "#FFFFFF" : "#000000";
  const textSecondary = isDark ? "rgba(235,235,245,0.6)" : "#3C3C43";
  const cardBg = isDark ? "#2C2C2E" : "#F2F2F7";
  const borderColor = isDark ? "rgba(84,84,88,0.65)" : "rgba(0,0,0,0.08)";

  const handleRequestPermission = async () => {
    if (typeof Notification === "undefined") return;
    setRequesting(true);
    const result = await Notification.requestPermission();
    setPermission(result);
    setRequesting(false);
    if (result === "granted") {
      const newSettings = { ...settings, enabled: true };
      setSettings(newSettings);
      saveSettings(newSettings);
      scheduleNotification(newSettings.hour, newSettings.minute, accentColor);
    }
  };

  const handleToggle = () => {
    if (permission !== "granted") {
      handleRequestPermission();
      return;
    }
    const newEnabled = !settings.enabled;
    const newSettings = { ...settings, enabled: newEnabled };
    setSettings(newSettings);
    saveSettings(newSettings);
    if (newEnabled) {
      scheduleNotification(newSettings.hour, newSettings.minute, accentColor);
    } else {
      cancelNotification();
    }
  };

  const handleTimeChange = (hour: number, minute: number) => {
    const newSettings = { ...settings, hour, minute };
    setSettings(newSettings);
    saveSettings(newSettings);
    if (newSettings.enabled && permission === "granted") {
      scheduleNotification(hour, minute, accentColor);
    }
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2000);
  };

  const formatTime = (h: number, m: number) =>
    `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")} Uhr`;

  const getNextFireTime = () => {
    const now = new Date();
    const target = new Date();
    target.setHours(settings.hour, settings.minute, 0, 0);
    if (target <= now) target.setDate(target.getDate() + 1);
    const isToday = target.getDate() === now.getDate();
    return isToday ? `heute um ${formatTime(settings.hour, settings.minute)}` : `morgen um ${formatTime(settings.hour, settings.minute)}`;
  };

  const isSupported = typeof Notification !== "undefined";

  return (
    <div style={{
      borderRadius: 16,
      background: cardBg,
      overflow: "hidden",
      border: `1px solid ${borderColor}`,
    }}>
      {/* Header Row */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "16px 18px",
        borderBottom: settings.enabled && permission === "granted" ? `1px solid ${borderColor}` : "none",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: settings.enabled && permission === "granted"
              ? `linear-gradient(135deg, ${accentColor} 0%, ${accentColor}cc 100%)`
              : isDark ? "#3A3A3C" : "#E5E5EA",
            display: "flex", alignItems: "center", justifyContent: "center",
            transition: "background 0.3s ease",
          }}>
            {settings.enabled && permission === "granted"
              ? <Bell size={18} color="white" />
              : <BellOff size={18} color={isDark ? "#8E8E93" : "#6D6D72"} />
            }
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 600, color: textPrimary }}>
              Check-in Erinnerung
            </div>
            <div style={{ fontSize: 13, color: textSecondary, marginTop: 1 }}>
              {!isSupported
                ? "Nicht unterstützt in diesem Browser"
                : permission === "denied"
                ? "Benachrichtigungen blockiert"
                : settings.enabled && permission === "granted"
                ? `Nächste Erinnerung ${getNextFireTime()}`
                : "Täglich erinnert werden"
              }
            </div>
          </div>
        </div>

        {/* Toggle */}
        {isSupported && permission !== "denied" && (
          <button
            onClick={handleToggle}
            disabled={requesting}
            style={{
              width: 51, height: 31, borderRadius: 980,
              background: settings.enabled && permission === "granted" ? accentColor : isDark ? "#39393D" : "#E5E5EA",
              border: "none", cursor: "pointer", position: "relative",
              transition: "background 0.3s ease",
              flexShrink: 0,
            }}
          >
            <div style={{
              position: "absolute",
              top: 2,
              left: settings.enabled && permission === "granted" ? 22 : 2,
              width: 27, height: 27, borderRadius: "50%",
              background: "white",
              boxShadow: "0 2px 6px rgba(0,0,0,0.25)",
              transition: "left 0.25s ease",
            }} />
          </button>
        )}

        {/* Request button for default state */}
        {isSupported && permission === "default" && !settings.enabled && (
          <button
            onClick={handleRequestPermission}
            disabled={requesting}
            style={{
              padding: "8px 14px", borderRadius: 10,
              background: `linear-gradient(135deg, ${accentColor} 0%, ${accentColor}cc 100%)`,
              border: "none", color: "white", fontSize: 13, fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {requesting ? "…" : "Aktivieren"}
          </button>
        )}
      </div>

      {/* Time Picker – only shown when enabled */}
      {settings.enabled && permission === "granted" && (
        <div style={{ padding: "16px 18px" }}>
          <div style={{ fontSize: 13, fontWeight: 500, color: textSecondary, marginBottom: 12, display: "flex", alignItems: "center", gap: 6 }}>
            <Clock size={13} />
            Erinnerungszeit
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            {/* Hour presets */}
            {[7, 8, 9, 10, 12, 18, 20, 21].map((h) => (
              <button
                key={h}
                onClick={() => handleTimeChange(h, 0)}
                style={{
                  padding: "8px 14px", borderRadius: 10,
                  background: settings.hour === h && settings.minute === 0
                    ? `linear-gradient(135deg, ${accentColor} 0%, ${accentColor}cc 100%)`
                    : isDark ? "#3A3A3C" : "#E5E5EA",
                  border: "none",
                  color: settings.hour === h && settings.minute === 0 ? "white" : textSecondary,
                  fontSize: 13, fontWeight: settings.hour === h && settings.minute === 0 ? 600 : 400,
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                }}
              >
                {String(h).padStart(2, "0")}:00
              </button>
            ))}
          </div>

          {/* Custom time input */}
          <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 10 }}>
            <input
              type="time"
              value={`${String(settings.hour).padStart(2, "0")}:${String(settings.minute).padStart(2, "0")}`}
              onChange={(e) => {
                const [h, m] = e.target.value.split(":").map(Number);
                if (!isNaN(h) && !isNaN(m)) handleTimeChange(h, m);
              }}
              style={{
                padding: "8px 12px", borderRadius: 10,
                background: isDark ? "#3A3A3C" : "#E5E5EA",
                border: `1px solid ${borderColor}`,
                color: textPrimary, fontSize: 14,
                outline: "none", cursor: "pointer",
              }}
            />
            {justSaved && (
              <div style={{ display: "flex", alignItems: "center", gap: 4, color: accentColor, fontSize: 13 }}>
                <Check size={14} />
                Gespeichert
              </div>
            )}
          </div>

          <div style={{
            marginTop: 14, padding: "10px 14px", borderRadius: 10,
            background: isDark ? `${accentColor}14` : `${accentColor}0d`,
            border: `1px solid ${accentColor}30`,
            fontSize: 13, color: textSecondary, lineHeight: 1.5,
          }}>
            💡 <strong style={{ color: accentColor }}>Hinweis:</strong> Die Erinnerung funktioniert nur, wenn die App im Browser geöffnet ist. Für persistente Benachrichtigungen empfehlen wir, die App als PWA zu installieren.
          </div>
        </div>
      )}

      {/* Denied state */}
      {isSupported && permission === "denied" && (
        <div style={{ padding: "12px 18px" }}>
          <div style={{ fontSize: 13, color: textSecondary, lineHeight: 1.5 }}>
            Benachrichtigungen sind blockiert. Bitte aktiviere sie in den Browser-Einstellungen unter <strong>Website-Einstellungen → Benachrichtigungen</strong>.
          </div>
        </div>
      )}
    </div>
  );
}
