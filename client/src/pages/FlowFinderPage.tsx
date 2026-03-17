/**
 * FlowFinderPage – Flow-Zonen-Analyse
 * Aktivitäten nach Energie und Kompetenz einordnen, Flow-Zone identifizieren.
 */
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import { Home, Plus, Trash2, Check, RotateCcw } from "lucide-react";
import AppleSidebar from "@/components/AppleSidebar";

const ZONES = [
  { id: "flow", label: "Flow-Zone", emoji: "⚡", color: "#34C759", desc: "Hohe Energie + Hohe Kompetenz", x: 1, y: 1 },
  { id: "growth", label: "Wachstums-Zone", emoji: "🌱", color: "#007AFF", desc: "Hohe Energie + Niedrige Kompetenz", x: 0, y: 1 },
  { id: "comfort", label: "Komfort-Zone", emoji: "🛋️", color: "#FF9500", desc: "Niedrige Energie + Hohe Kompetenz", x: 1, y: 0 },
  { id: "drain", label: "Energie-Falle", emoji: "🔋", color: "#FF3B30", desc: "Niedrige Energie + Niedrige Kompetenz", x: 0, y: 0 },
];

interface Activity {
  id: number;
  name: string;
  energy: number; // 1-10
  competence: number; // 1-10
}

function getZone(energy: number, competence: number) {
  const highEnergy = energy >= 6;
  const highComp = competence >= 6;
  if (highEnergy && highComp) return ZONES[0];
  if (highEnergy && !highComp) return ZONES[1];
  if (!highEnergy && highComp) return ZONES[2];
  return ZONES[3];
}

export default function FlowFinderPage() {
  const [, navigate] = useLocation();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { accent } = useThemeColor();
  const accentColor = isDark ? accent.dark : accent.light;

  const bg = isDark ? "#1C1C1E" : "#F5F5F3";
  const cardBg = isDark ? "#2C2C2E" : "#FFFFFF";
  const text = isDark ? "#FFFFFF" : "#1C1C1E";
  const textSecondary = isDark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.45)";
  const border = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)";

  const [phase, setPhase] = useState<"intro" | "add" | "result">("intro");
  const [activities, setActivities] = useState<Activity[]>([]);
  const [newName, setNewName] = useState("");
  const [newEnergy, setNewEnergy] = useState(5);
  const [newComp, setNewComp] = useState(5);
  const [editingId, setEditingId] = useState<number | null>(null);

  const addActivity = () => {
    if (!newName.trim()) return;
    if (editingId !== null) {
      setActivities(prev => prev.map(a => a.id === editingId ? { ...a, name: newName, energy: newEnergy, competence: newComp } : a));
      setEditingId(null);
    } else {
      setActivities(prev => [...prev, { id: Date.now(), name: newName, energy: newEnergy, competence: newComp }]);
    }
    setNewName("");
    setNewEnergy(5);
    setNewComp(5);
  };

  const flowActivities = activities.filter(a => getZone(a.energy, a.competence).id === "flow");
  const grouped = ZONES.map(z => ({ zone: z, items: activities.filter(a => getZone(a.energy, a.competence).id === z.id) }));

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: bg }}>
      <AppleSidebar />
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-lg mx-auto px-4 py-8 pb-24">

          {/* Header */}
          <div className="flex items-center gap-3 mb-8">
            <button onClick={() => navigate("/")} className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: cardBg, border: `1px solid ${border}` }}>
              <Home size={16} style={{ color: textSecondary }} />
            </button>
            <div>
              <h1 className="text-lg font-bold" style={{ color: text }}>Flow-Finder</h1>
              <p className="text-xs" style={{ color: textSecondary }}>8–12 Minuten · Produktivität & Sinn</p>
            </div>
          </div>

          <AnimatePresence mode="wait">

            {/* ── INTRO ── */}
            {phase === "intro" && (
              <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="text-center py-4">
                  <motion.div className="text-6xl mb-4 inline-block" animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 3, repeat: Infinity }}>⚡</motion.div>
                  <h2 className="text-2xl font-bold mb-3" style={{ color: text }}>Deine Flow-Zone finden</h2>
                  <p className="text-sm leading-relaxed" style={{ color: textSecondary }}>
                    Flow entsteht, wo hohe Kompetenz auf hohe Energie trifft. Trage deine Aktivitäten ein und entdecke, wo du am lebendigsten bist.
                  </p>
                </div>

                {/* 2x2 Matrix Preview */}
                <div className="grid grid-cols-2 gap-2">
                  {ZONES.map(z => (
                    <div key={z.id} className="rounded-2xl p-4 space-y-1" style={{ background: `${z.color}12`, border: `1px solid ${z.color}30` }}>
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{z.emoji}</span>
                        <span className="text-xs font-bold" style={{ color: z.color }}>{z.label}</span>
                      </div>
                      <p className="text-xs" style={{ color: textSecondary }}>{z.desc}</p>
                    </div>
                  ))}
                </div>

                <button onClick={() => setPhase("add")} className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2" style={{ background: accentColor }}>
                  Aktivitäten eintragen ⚡
                </button>
              </motion.div>
            )}

            {/* ── ADD ── */}
            {phase === "add" && (
              <motion.div key="add" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-5">
                <h2 className="text-xl font-bold" style={{ color: text }}>Aktivitäten bewerten</h2>
                <p className="text-sm" style={{ color: textSecondary }}>Denke an Tätigkeiten aus Arbeit, Freizeit, Haushalt – alles zählt.</p>

                {/* Add form */}
                <div className="rounded-2xl p-4 space-y-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
                  <input
                    placeholder="Aktivität (z.B. Präsentationen halten)"
                    value={newName}
                    onChange={e => setNewName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl outline-none text-sm"
                    style={{ background: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)", color: text, border: `1px solid ${border}` }}
                    onKeyDown={e => e.key === "Enter" && addActivity()}
                  />

                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-xs mb-1" style={{ color: textSecondary }}>
                        <span>⚡ Energie / Freude</span>
                        <span className="font-bold" style={{ color: newEnergy >= 6 ? "#34C759" : "#FF9500" }}>{newEnergy}/10</span>
                      </div>
                      <input type="range" min={1} max={10} value={newEnergy} onChange={e => setNewEnergy(+e.target.value)} className="w-full accent-green-500" />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs mb-1" style={{ color: textSecondary }}>
                        <span>🎯 Kompetenz / Können</span>
                        <span className="font-bold" style={{ color: newComp >= 6 ? "#34C759" : "#FF9500" }}>{newComp}/10</span>
                      </div>
                      <input type="range" min={1} max={10} value={newComp} onChange={e => setNewComp(+e.target.value)} className="w-full accent-blue-500" />
                    </div>
                  </div>

                  {newName.trim() && (
                    <div className="flex items-center gap-2 p-2 rounded-xl" style={{ background: `${getZone(newEnergy, newComp).color}15` }}>
                      <span>{getZone(newEnergy, newComp).emoji}</span>
                      <span className="text-xs font-semibold" style={{ color: getZone(newEnergy, newComp).color }}>
                        → {getZone(newEnergy, newComp).label}
                      </span>
                    </div>
                  )}

                  <button
                    onClick={addActivity}
                    disabled={!newName.trim()}
                    className="w-full py-3 rounded-xl text-sm font-semibold text-white disabled:opacity-40 flex items-center justify-center gap-2"
                    style={{ background: accentColor }}
                  >
                    <Plus size={16} /> {editingId !== null ? "Aktualisieren" : "Hinzufügen"}
                  </button>
                </div>

                {/* Activity list */}
                {activities.length > 0 && (
                  <div className="space-y-2">
                    {activities.map(a => {
                      const zone = getZone(a.energy, a.competence);
                      return (
                        <div key={a.id} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: cardBg, border: `1px solid ${border}` }}>
                          <span className="text-lg">{zone.emoji}</span>
                          <div className="flex-1">
                            <p className="text-sm font-semibold" style={{ color: text }}>{a.name}</p>
                            <p className="text-xs" style={{ color: zone.color }}>⚡{a.energy} · 🎯{a.competence}</p>
                          </div>
                          <button onClick={() => setActivities(prev => prev.filter(x => x.id !== a.id))}>
                            <Trash2 size={14} style={{ color: textSecondary }} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {activities.length >= 3 && (
                  <button onClick={() => setPhase("result")} className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-center gap-2" style={{ background: accentColor }}>
                    <Check size={18} /> Flow-Zone analysieren
                  </button>
                )}
              </motion.div>
            )}

            {/* ── RESULT ── */}
            {phase === "result" && (
              <motion.div key="result" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
                <div className="text-center py-2">
                  <h2 className="text-2xl font-bold mb-1" style={{ color: text }}>Deine Flow-Karte</h2>
                  <p className="text-sm" style={{ color: textSecondary }}>{activities.length} Aktivitäten analysiert</p>
                </div>

                {/* Flow highlight */}
                {flowActivities.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="rounded-2xl p-5 space-y-3"
                    style={{ background: "linear-gradient(135deg, #34C75920, #007AFF20)", border: "2px solid #34C75960" }}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">⚡</span>
                      <span className="text-base font-bold" style={{ color: "#34C759" }}>Deine Flow-Aktivitäten</span>
                    </div>
                    {flowActivities.map(a => (
                      <div key={a.id} className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-500" />
                        <span className="text-sm font-semibold" style={{ color: text }}>{a.name}</span>
                        <span className="text-xs ml-auto" style={{ color: textSecondary }}>⚡{a.energy} · 🎯{a.competence}</span>
                      </div>
                    ))}
                  </motion.div>
                )}

                {/* All zones */}
                <div className="space-y-3">
                  {grouped.filter(g => g.items.length > 0).map(({ zone, items }) => (
                    <div key={zone.id} className="rounded-2xl p-4 space-y-2" style={{ background: cardBg, border: `1px solid ${border}` }}>
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{zone.emoji}</span>
                        <span className="text-sm font-bold" style={{ color: zone.color }}>{zone.label}</span>
                        <span className="text-xs ml-auto" style={{ color: textSecondary }}>{items.length} Aktivitäten</span>
                      </div>
                      {items.map(a => (
                        <div key={a.id} className="flex items-center gap-2 pl-2">
                          <div className="w-1.5 h-1.5 rounded-full" style={{ background: zone.color }} />
                          <span className="text-sm" style={{ color: text }}>{a.name}</span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl p-4" style={{ background: `${accentColor}10`, border: `1px solid ${accentColor}30` }}>
                  <p className="text-xs leading-relaxed" style={{ color: text }}>
                    💡 <strong>Empfehlung:</strong> Versuche, mehr Zeit in deiner Flow-Zone zu verbringen. Delegiere oder reduziere Energie-Fallen. Wachstums-Zone-Aktivitäten sind Lernchancen.
                  </p>
                </div>

                <div className="flex gap-3">
                  <button onClick={() => { setPhase("add"); }} className="flex-1 py-3 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2" style={{ background: cardBg, border: `1px solid ${border}`, color: text }}>
                    <Plus size={15} /> Mehr hinzufügen
                  </button>
                  <button onClick={() => navigate("/")} className="flex-1 py-3 rounded-2xl text-sm font-semibold text-white flex items-center justify-center gap-2" style={{ background: accentColor }}>
                    <Home size={15} /> Fertig
                  </button>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
