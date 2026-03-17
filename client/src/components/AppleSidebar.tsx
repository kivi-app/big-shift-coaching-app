/* ============================================================
   DESIGN: "Frosted Light / Midnight Pro" – Sidebar
   Responsive:
   - Mobile (<768px): Drawer mit Hamburger-Button, Overlay
   - Tablet (768–1024px): Kollabiert (nur Icons, 64px breit)
   - Desktop (>1024px): Volle Sidebar (260px)
   ============================================================ */

import { motion, AnimatePresence } from "framer-motion";
import {
  Brain,
  Heart,
  Sparkles,
  Eye,
  TrendingUp,
  Star,
  Target,
  BookOpen,
  Settings,
  HelpCircle,
  ChevronRight,
  Bookmark,
  Zap,
  Sun,
  Moon,
  Menu,
  X,
  Home,
  BarChart3,
  Flame,
  MessageCircle,
  Newspaper,
  Layers,
  UserCircle,
  ClipboardList,
} from "lucide-react";
import { useLocation } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";
import { useThemeColor } from "@/contexts/ThemeColorContext";
import { useBgColor } from "@/contexts/BgColorContext";
import { useState, useEffect } from "react";

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  color: string;
  darkColor: string;
  bgColor: string;
  darkBgColor: string;
  href?: string;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const navSections: NavSection[] = [
  {
    title: "",
    items: [
      {
        id: "start",
        label: "Start",
        icon: <Home size={16} />,
        color: "accent",
        darkColor: "accent",
        bgColor: "accentBg",
        darkBgColor: "accentBg",
        href: "/",
      },
    ],
  },
  {
    title: "Coaches",
    items: [
      {
        id: "big-shift",
        label: "Big Shift Coach",
        icon: <Star size={16} />,
        color: "#007AFF",
        darkColor: "#0A84FF",
        bgColor: "rgba(0, 122, 255, 0.15)",
        darkBgColor: "rgba(10, 132, 255, 0.18)",
        href: "/chat/big-shift",
      },
      {
        id: "beziehungen",
        label: "Beziehungen",
        icon: <Heart size={16} />,
        color: "#FF2D55",
        darkColor: "#FF375F",
        bgColor: "rgba(255, 45, 85, 0.15)",
        darkBgColor: "rgba(255, 55, 95, 0.18)",
        href: "/chat/beziehungen",
      },
      {
        id: "business",
        label: "Business Mindset",
        icon: <TrendingUp size={16} />,
        color: "#34C759",
        darkColor: "#30D158",
        bgColor: "rgba(52, 199, 89, 0.15)",
        darkBgColor: "rgba(48, 209, 88, 0.18)",
        href: "/chat/business",
      },
    ],
  },
  {
    title: "Tools",
    items: [
      {
        id: "emotional",
        label: "Emotional",
        icon: <Heart size={16} />,
        color: "#FF2D55",
        darkColor: "#FF375F",
        bgColor: "rgba(255, 45, 85, 0.15)",
        darkBgColor: "rgba(255, 55, 95, 0.18)",
        href: "/chat/emotional",
      },
      {
        id: "mentalico",
        label: "Mentalico",
        icon: <Brain size={16} />,
        color: "#AF52DE",
        darkColor: "#BF5AF2",
        bgColor: "rgba(175, 82, 222, 0.15)",
        darkBgColor: "rgba(191, 90, 242, 0.18)",
        href: "/chat/mentalico",
      },
      {
        id: "orakel",
        label: "Orakel",
        icon: <Eye size={16} />,
        color: "#FF9500",
        darkColor: "#FF9F0A",
        bgColor: "rgba(255, 149, 0, 0.15)",
        darkBgColor: "rgba(255, 159, 10, 0.18)",
        href: "/chat/orakel",
      },
      {
        id: "synergetica",
        label: "Synergetica",
        icon: <Sparkles size={16} />,
        color: "#5AC8FA",
        darkColor: "#64D2FF",
        bgColor: "rgba(90, 200, 250, 0.15)",
        darkBgColor: "rgba(100, 210, 255, 0.18)",
        href: "/chat/synergetica",
      },
      {
        id: "deep-dive",
        label: "Deep Dive 21",
        icon: <Zap size={16} />,
        color: "#5856D6",
        darkColor: "#5E5CE6",
        bgColor: "rgba(88, 86, 214, 0.15)",
        darkBgColor: "rgba(94, 92, 230, 0.18)",
        href: "/chat/deep-dive",
      },
    ],
  },
  {
    title: "Meins",
    items: [
      {
        id: "interview",
        label: "Kennenlernen",
        icon: <ClipboardList size={16} />,
        color: "#FF6B35",
        darkColor: "#FF8C5A",
        bgColor: "rgba(255, 107, 53, 0.15)",
        darkBgColor: "rgba(255, 140, 90, 0.18)",
        href: "/interview",
      },
      {
        id: "profil",
        label: "Mein Profil",
        icon: <UserCircle size={16} />,
        color: "#5AC8FA",
        darkColor: "#64D2FF",
        bgColor: "rgba(90, 200, 250, 0.15)",
        darkBgColor: "rgba(100, 210, 255, 0.18)",
        href: "/profil",
      },
      {
        id: "ziele",
        label: "Ziele",
        icon: <Target size={16} />,
        color: "#FF9500",
        darkColor: "#FF9F0A",
        bgColor: "rgba(255, 149, 0, 0.15)",
        darkBgColor: "rgba(255, 159, 10, 0.18)",
        href: "/goals",
      },
      {
        id: "gespeichertes",
        label: "Gespeichertes",
        icon: <Bookmark size={16} />,
        color: "#FF9500",
        darkColor: "#FFD60A",
        bgColor: "rgba(255,149,0,0.15)",
        darkBgColor: "rgba(255,214,10,0.15)",
        href: "/favorites",
      },
      {
        id: "tagebuch",
        label: "Tagebuch",
        icon: <BookOpen size={16} />,
        color: "#34C759",
        darkColor: "#30D158",
        bgColor: "rgba(52, 199, 89, 0.15)",
        darkBgColor: "rgba(48, 209, 88, 0.18)",
        href: "/journal",
      },
      {
        id: "wheel-of-life",
        label: "Wheel of Life",
        icon: <TrendingUp size={16} />,
        color: "#5E5CE6",
        darkColor: "#5E5CE6",
        bgColor: "rgba(94, 92, 230, 0.15)",
        darkBgColor: "rgba(94, 92, 230, 0.18)",
        href: "/wheel-of-life",
      },
      {
        id: "weekly-summary",
        label: "Wochenrückblick",
        icon: <BarChart3 size={16} />,
        color: "#FF9500",
        darkColor: "#FF9F0A",
        bgColor: "rgba(255, 149, 0, 0.15)",
        darkBgColor: "rgba(255, 159, 10, 0.18)",
        href: "/weekly-summary",
      },
      {
        id: "checkin",
        label: "Tages-Check-in",
        icon: <Sparkles size={16} />,
        color: "accent",
        darkColor: "accent",
        bgColor: "accentBg",
        darkBgColor: "accentBg",
        href: "/checkin",
      },
      {
        id: "pronoia",
        label: "Pronoia-Generator",
        icon: <Sparkles size={16} />,
        color: "#FF9500",
        darkColor: "#FFD60A",
        bgColor: "rgba(255,149,0,0.15)",
        darkBgColor: "rgba(255,214,10,0.18)",
        href: "/pronoia",
      },
      {
        id: "future-self",
        label: "Zukunfts-Ich",
        icon: <MessageCircle size={16} />,
        color: "#FF9500",
        darkColor: "#FF9F0A",
        bgColor: "rgba(255,149,0,0.15)",
        darkBgColor: "rgba(255,149,0,0.18)",
        href: "/future-self",
      },
      {
        id: "weekly-reflection",
        label: "Wochenreflexion",
        icon: <Newspaper size={16} />,
        color: "#5AC8FA",
        darkColor: "#64D2FF",
        bgColor: "rgba(90,200,250,0.15)",
        darkBgColor: "rgba(100,210,255,0.18)",
        href: "/weekly-reflection",
      },
      {
        id: "einstellungen",
        label: "Einstellungen",
        icon: <Settings size={16} />,
        color: "#8E8E93",
        darkColor: "#8E8E93",
        bgColor: "rgba(142, 142, 147, 0.12)",
        darkBgColor: "rgba(142, 142, 147, 0.18)",
        href: "/settings",
      },
    ],
  },
  {
    title: "Übungen",
    items: [
      {
        id: "morgen-intention",
        label: "Morgen-Intention",
        icon: <Star size={16} />,
        color: "#FFD60A",
        darkColor: "#FFD60A",
        bgColor: "rgba(255,214,10,0.15)",
        darkBgColor: "rgba(255,214,10,0.18)",
        href: "/morgen-intention",
      },
      {
        id: "koerper-scan",
        label: "Körper-Scan",
        icon: <Flame size={16} />,
        color: "#34C759",
        darkColor: "#30D158",
        bgColor: "rgba(52,199,89,0.15)",
        darkBgColor: "rgba(48,209,88,0.18)",
        href: "/koerper-scan",
      },
      {
        id: "dankbarkeit",
        label: "Dankbarkeits-Ritual",
        icon: <Sparkles size={16} />,
        color: "#FF9500",
        darkColor: "#FF9F0A",
        bgColor: "rgba(255,149,0,0.15)",
        darkBgColor: "rgba(255,159,10,0.18)",
        href: "/dankbarkeit",
      },
      {
        id: "werte-kompass",
        label: "Werte-Kompass",
        icon: <Layers size={16} />,
        color: "#007AFF",
        darkColor: "#0A84FF",
        bgColor: "rgba(0,122,255,0.15)",
        darkBgColor: "rgba(10,132,255,0.18)",
        href: "/werte-kompass",
      },
      {
        id: "entscheidungs-orakel",
        label: "Entscheidungs-Orakel",
        icon: <Eye size={16} />,
        color: "#AF52DE",
        darkColor: "#BF5AF2",
        bgColor: "rgba(175,82,222,0.15)",
        darkBgColor: "rgba(191,90,242,0.18)",
        href: "/entscheidungs-orakel",
      },
      {
        id: "visualisierungs-reise",
        label: "Visualisierungs-Reise",
        icon: <Brain size={16} />,
        color: "#5AC8FA",
        darkColor: "#64D2FF",
        bgColor: "rgba(90,200,250,0.15)",
        darkBgColor: "rgba(100,210,255,0.18)",
        href: "/visualisierungs-reise",
      },
      {
        id: "schlaf-ritual",
        label: "Schlaf-Ritual",
        icon: <Moon size={16} />,
        color: "#5856D6",
        darkColor: "#5E5CE6",
        bgColor: "rgba(88,86,214,0.15)",
        darkBgColor: "rgba(94,92,230,0.18)",
        href: "/schlaf-ritual",
      },
      {
        id: "konflikt-aufloesung",
        label: "Konflikt-Auflösung",
        icon: <Heart size={16} />,
        color: "#FF3B30",
        darkColor: "#FF453A",
        bgColor: "rgba(255,59,48,0.15)",
        darkBgColor: "rgba(255,69,58,0.18)",
        href: "/konflikt-aufloesung",
      },
      {
        id: "flow-finder",
        label: "Flow-Finder",
        icon: <Zap size={16} />,
        color: "#34C759",
        darkColor: "#30D158",
        bgColor: "rgba(52,199,89,0.15)",
        darkBgColor: "rgba(48,209,88,0.18)",
        href: "/flow-finder",
      },
      {
        id: "staerken-aktivierung",
        label: "Stärken-Aktivierung",
        icon: <Star size={16} />,
        color: "#FF9500",
        darkColor: "#FF9F0A",
        bgColor: "rgba(255,149,0,0.15)",
        darkBgColor: "rgba(255,159,10,0.18)",
        href: "/staerken-aktivierung",
      },
      {
        id: "lebens-rueckblick",
        label: "Lebens-Rückblick",
        icon: <BookOpen size={16} />,
        color: "#FF2D55",
        darkColor: "#FF375F",
        bgColor: "rgba(255,45,85,0.15)",
        darkBgColor: "rgba(255,55,95,0.18)",
        href: "/lebens-rueckblick",
      },
    ],
  },
  {
    title: "KI-Tiefenarbeit",
    items: [
      {
        id: "innerer-rat",
        label: "Innerer Rat",
        icon: <Brain size={16} />,
        color: "#5E5CE6",
        darkColor: "#7D7AFF",
        bgColor: "rgba(94,92,230,0.15)",
        darkBgColor: "rgba(125,122,255,0.18)",
        href: "/innerer-rat",
      },
      {
        id: "zeitreise-brief",
        label: "Zeitreise-Brief",
        icon: <Sparkles size={16} />,
        color: "#FF9500",
        darkColor: "#FF9F0A",
        bgColor: "rgba(255,149,0,0.15)",
        darkBgColor: "rgba(255,159,10,0.18)",
        href: "/zeitreise-brief",
      },
      {
        id: "glaubenssatz",
        label: "Glaubenssatz-Dekonstruktor",
        icon: <Zap size={16} />,
        color: "#34C759",
        darkColor: "#30D158",
        bgColor: "rgba(52,199,89,0.15)",
        darkBgColor: "rgba(48,209,88,0.18)",
        href: "/glaubenssatz",
      },
      {
        id: "ego-dissolution",
        label: "Ego-Dissolution",
        icon: <Eye size={16} />,
        color: "#AF52DE",
        darkColor: "#BF5AF2",
        bgColor: "rgba(175,82,222,0.15)",
        darkBgColor: "rgba(191,90,242,0.18)",
        href: "/ego-dissolution",
      },
    ],
  },
];

// Custom hook for responsive breakpoints
function useBreakpoint() {
  const [width, setWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 1200);
  useEffect(() => {
    const handler = () => setWidth(window.innerWidth);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);
  return {
    isMobile: width < 768,
    isTablet: width >= 768 && width < 1024,
    isDesktop: width >= 1024,
  };
}

interface AppleSidebarProps {
  activeId?: string;
  onSelect?: (id: string, href?: string) => void;
}

// ── Sidebar Content (shared between drawer and fixed sidebar) ──
function SidebarContent({
  isDark,
  activeId,
  collapsed,
  onItemClick,
  onClose,
}: {
  isDark: boolean;
  activeId?: string;
  collapsed: boolean;
  onItemClick: (item: NavItem) => void;
  onClose?: () => void;
}) {
  const { accent } = useThemeColor();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const { toggleTheme } = useTheme();
  const { bgKey } = useBgColor();
  const isSimpel = bgKey === "schwarzweiss";
  const accentHex = isDark ? accent.dark : accent.light;
  const accentBgHex = isDark ? accent.darkBg : accent.lightBg;
  const accentHoverHex = isDark ? accent.darkHover : accent.lightHover;

  // Simpel-Theme: Icons in Schwarz (oder Akzentfarbe wenn aktiv)
  // Aktiver Eintrag: schwarzer Hintergrund, weißer Text (wie Stoic)
  const simpelIconColor = accentHex; // Akzentfarbe für Icons (durch Einstellungen änderbar)
  const simpelIconBg = `${accentHex}18`;
  const simpelActiveColor = "#ffffff";
  const simpelActiveBg = "#0a0a0a";
  const simpelHoverBg = "rgba(10,10,10,0.06)";

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Logo area */}
      <div
        style={{
          padding: collapsed ? "16px 8px 12px" : "20px 16px 12px",
          borderBottom: `0.5px solid ${isDark ? "rgba(84,84,88,0.65)" : "rgba(0,0,0,0.08)"}`,
          display: "flex",
          alignItems: "center",
          justifyContent: collapsed ? "center" : "space-between",
          gap: 8,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: collapsed ? 0 : 12 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: `linear-gradient(135deg, ${accentHex} 0%, ${accentHex}cc 100%)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <Brain size={18} color="white" />
          </div>
          {!collapsed && (
            <div
              style={{
                fontSize: 15,
                fontWeight: 600,
                color: "var(--text-primary)",
                letterSpacing: "-0.01em",
                whiteSpace: "nowrap",
              }}
            >
              AI Coaching
            </div>
          )}
        </div>

        {!collapsed && (
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            {/* Theme Toggle */}
            <motion.button
              whileTap={{ scale: 0.88 }}
              onClick={toggleTheme}
              title={isDark ? "Light Mode" : "Dark Mode"}
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                background: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)",
                border: "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                color: isDark ? "#FF9F0A" : "#5856D6",
                transition: "background 0.2s ease",
                flexShrink: 0,
              }}
            >
              <motion.div
                key={isDark ? "moon" : "sun"}
                initial={{ rotate: -30, opacity: 0, scale: 0.7 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                transition={{ duration: 0.25 }}
              >
                {isDark ? <Sun size={15} /> : <Moon size={15} />}
              </motion.div>
            </motion.button>
            {/* Close button for mobile drawer */}
            {onClose && (
              <motion.button
                whileTap={{ scale: 0.88 }}
                onClick={onClose}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  background: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)",
                  border: "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  color: "var(--text-secondary)",
                  flexShrink: 0,
                }}
              >
                <X size={15} />
              </motion.button>
            )}
          </div>
        )}

        {/* Collapsed: show theme toggle only */}
        {collapsed && (
          <div />
        )}
      </div>

      {/* Navigation */}
      <nav style={{ padding: collapsed ? "4px 6px" : "4px 8px", flex: 1, overflowY: "auto" }}>
        {navSections.map((section) => (
          <div key={section.title}>
            {!collapsed && section.title && (
              <div className="section-header">{section.title}</div>
            )}
            {collapsed && (
              <div style={{
                height: 1,
                background: isDark ? "rgba(84,84,88,0.4)" : "rgba(0,0,0,0.06)",
                margin: "8px 4px",
              }} />
            )}
            {section.items.map((item, idx) => {
              const isActive = activeId === item.id;
              const resolvedColor = (c: string) => c === "accent" ? accentHex : c;
              const resolvedBg = (c: string) => c === "accentBg" ? accentBgHex : c;

              // Simpel-Theme: schwarze Icons, aktiver Eintrag = schwarzer Hintergrund + weißer Text
              let color: string;
              let bgColor: string;
              let rowBg: string | undefined;
              let rowColor: string;

              if (isSimpel) {
                if (isActive) {
                  color = simpelActiveColor;       // Icon-Farbe weiß (auf schwarzem Hintergrund)
                  bgColor = simpelActiveBg;        // Icon-Hintergrund schwarz
                  rowBg = simpelActiveBg;          // Zeilen-Hintergrund schwarz
                  rowColor = simpelActiveColor;    // Text weiß
                } else if (hoveredId === item.id) {
                  color = accentHex;               // Hover: Akzentfarbe
                  bgColor = simpelIconBg;
                  rowBg = simpelHoverBg;
                  rowColor = "var(--text-primary)";
                } else {
                  color = simpelIconColor;         // Akzentfarbe für Icons
                  bgColor = simpelIconBg;
                  rowBg = undefined;
                  rowColor = "var(--text-primary)";
                }
              } else {
                color = isActive ? accentHex : resolvedColor(isDark ? item.darkColor : item.color);
                bgColor = isActive ? accentBgHex : resolvedBg(isDark ? item.darkBgColor : item.bgColor);
                rowBg = isActive ? bgColor : hoveredId === item.id ? accentHoverHex : undefined;
                rowColor = isActive ? color : hoveredId === item.id ? accentHex : "var(--text-primary)";
              }

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04, duration: 0.25 }}
                  title={collapsed ? item.label : undefined}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: collapsed ? 0 : 10,
                    padding: collapsed ? "7px" : "7px 10px",
                    borderRadius: isSimpel && isActive ? 12 : 10,
                    marginBottom: 2,
                    cursor: "pointer",
                    justifyContent: collapsed ? "center" : "flex-start",
                    background: rowBg,
                    color: rowColor,
                    fontWeight: isActive ? (isSimpel ? 600 : 500) : undefined,
                    transition: "background 0.15s ease, color 0.15s ease",
                  }}
                  onClick={() => onItemClick(item)}
                  onMouseEnter={() => setHoveredId(item.id)}
                  onMouseLeave={() => setHoveredId(null)}
                >
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: isSimpel ? 0 : 7,
                      background: isSimpel ? "transparent" : bgColor,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: isSimpel ? (isActive ? simpelActiveColor : color) : color,
                      flexShrink: 0,
                    }}
                  >
                    {item.icon}
                  </div>
                  {!collapsed && (
                    <>
                      <span style={{ flex: 1, fontSize: 15 }}>{item.label}</span>
                      {isActive && !isSimpel && (
                        <ChevronRight size={14} style={{ color, opacity: 0.7 }} />
                      )}
                    </>
                  )}
                </motion.div>
              );
            })}
          </div>
        ))}
      </nav>

      {/* User profile footer */}
      <div
        style={{
          padding: collapsed ? "12px 8px" : "12px 16px",
          borderTop: `0.5px solid ${isDark ? "rgba(84,84,88,0.65)" : "rgba(0,0,0,0.08)"}`,
          display: "flex",
          alignItems: "center",
          justifyContent: collapsed ? "center" : "flex-start",
          gap: collapsed ? 0 : 12,
        }}
      >
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: "50%",
            background: `linear-gradient(135deg, ${accentHex} 0%, ${isDark ? accent.dark : accent.light} 100%)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
            fontSize: 14,
            fontWeight: 600,
            flexShrink: 0,
          }}
        >
          M
        </div>
        {!collapsed && (
          <>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 500, color: "var(--text-primary)" }}>
                Martin
              </div>
              <div style={{ fontSize: 12, color: "var(--text-tertiary)" }}>Pro Plan</div>
            </div>
            <HelpCircle size={18} style={{ color: "var(--text-tertiary)" }} />
          </>
        )}
      </div>
    </div>
  );
}

export default function AppleSidebar({ activeId: activeIdProp, onSelect }: AppleSidebarProps) {
  const [location, navigate] = useLocation();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const { isMobile, isTablet } = useBreakpoint();
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Derive activeId from current URL if not provided externally
  const activeId = (() => {
    if (activeIdProp) {
      // Check if the activeIdProp matches the current URL; if not, use URL-based detection
      const allItems = navSections.flatMap(s => s.items);
      const matchByUrl = allItems.find(item => {
        if (!item.href) return false;
        if (item.href === "/") return location === "/";
        return location.startsWith(item.href);
      });
      if (matchByUrl) return matchByUrl.id;
    }
    // URL-based detection
    const allItems = navSections.flatMap(s => s.items);
    const matchByUrl = allItems.find(item => {
      if (!item.href) return false;
      if (item.href === "/") return location === "/";
      return location.startsWith(item.href);
    });
    return matchByUrl?.id ?? activeIdProp;
  })();

  // Close drawer on navigation
  const handleClick = (item: NavItem) => {
    if (onSelect) onSelect(item.id, item.href);
    if (item.href) navigate(item.href);
    if (isMobile) setDrawerOpen(false);
  };

  const sidebarBg = "var(--app-sidebar-bg)";

  const sidebarStyle = {
    background: sidebarBg,
    backdropFilter: "blur(24px) saturate(180%)",
    WebkitBackdropFilter: "blur(24px) saturate(180%)",
    borderRight: `0.5px solid ${isDark ? "rgba(84,84,88,0.65)" : "rgba(0,0,0,0.08)"}`,
    transition: "background 0.3s ease",
  };

  // ── Mobile: Hamburger + Drawer ─────────────────────────────
  if (isMobile) {
    return (
      <>
        {/* Hamburger Button – floats top-left */}
        <motion.button
          whileTap={{ scale: 0.88 }}
          onClick={() => setDrawerOpen(true)}
          style={{
            position: "fixed",
            top: 14,
            left: 14,
            zIndex: 200,
            width: 40,
            height: 40,
            borderRadius: 12,
            background: isDark ? "rgba(44,44,46,0.95)" : "rgba(255,255,255,0.95)",
            border: `0.5px solid ${isDark ? "rgba(84,84,88,0.65)" : "rgba(0,0,0,0.1)"}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            color: "var(--text-primary)",
            boxShadow: isDark ? "0 2px 12px rgba(0,0,0,0.5)" : "0 2px 12px rgba(0,0,0,0.1)",
            backdropFilter: "blur(12px)",
          }}
        >
          <Menu size={18} />
        </motion.button>

        {/* Drawer Overlay + Panel */}
        <AnimatePresence>
          {drawerOpen && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setDrawerOpen(false)}
                style={{
                  position: "fixed",
                  inset: 0,
                  zIndex: 300,
                  background: "rgba(0,0,0,0.45)",
                  backdropFilter: "blur(2px)",
                }}
              />
              {/* Drawer Panel */}
              <motion.aside
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ type: "spring", stiffness: 340, damping: 36 }}
                style={{
                  position: "fixed",
                  top: 0,
                  left: 0,
                  bottom: 0,
                  width: 280,
                  zIndex: 400,
                  ...sidebarStyle,
                }}
              >
                <SidebarContent
                  isDark={isDark}
                  activeId={activeId}
                  collapsed={false}
                  onItemClick={handleClick}
                  onClose={() => setDrawerOpen(false)}
                />
              </motion.aside>
            </>
          )}
        </AnimatePresence>
      </>
    );
  }

  // ── Tablet: Collapsed Icon Sidebar ─────────────────────────
  if (isTablet) {
    return (
      <aside
        style={{
          width: 64,
          minWidth: 64,
          height: "100vh",
          maxHeight: "100vh",
          flexShrink: 0,
          ...sidebarStyle,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <SidebarContent
          isDark={isDark}
          activeId={activeId}
          collapsed={true}
          onItemClick={handleClick}
        />
        {/* Theme toggle at bottom for tablet */}
        <div style={{
          padding: "8px",
          display: "flex",
          justifyContent: "center",
          borderTop: `0.5px solid ${isDark ? "rgba(84,84,88,0.65)" : "rgba(0,0,0,0.08)"}`,
        }}>
          <motion.button
            whileTap={{ scale: 0.88 }}
            onClick={toggleTheme}
            title={isDark ? "Light Mode" : "Dark Mode"}
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              background: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)",
              border: "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              color: isDark ? "#FF9F0A" : "#5856D6",
            }}
          >
            {isDark ? <Sun size={15} /> : <Moon size={15} />}
          </motion.button>
        </div>
      </aside>
    );
  }

  // ── Desktop: Full Sidebar ───────────────────────────────────
  return (
    <aside
      style={{
        width: 260,
        minWidth: 260,
        height: "100vh",
        maxHeight: "100vh",
        flexShrink: 0,
        overflowY: "auto",
        ...sidebarStyle,
      }}
    >
      <SidebarContent
        isDark={isDark}
        activeId={activeId}
        collapsed={false}
        onItemClick={handleClick}
      />
    </aside>
  );
}
