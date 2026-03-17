/* ============================================================
   DESIGN: "Frosted Light / Midnight Pro" – Coach Illustrations
   Pure SVG + CSS gradient illustrations, no external images.
   Transparent backgrounds → work in both light and dark mode.
   Each coach has a unique abstract visual identity.
   ============================================================ */

import { motion } from "framer-motion";

interface CoachIllustrationProps {
  coachId: string;
  isDark: boolean;
  size?: number;
}

// ── Big Shift Coach – abstract neural/cosmic orb ─────────────
function BigShiftIllustration({ isDark }: { isDark: boolean }) {
  const c1 = isDark ? "#0A84FF" : "#007AFF";
  const c2 = isDark ? "#5E5CE6" : "#5856D6";
  const c3 = isDark ? "#BF5AF2" : "#AF52DE";
  const glow = isDark ? "rgba(10,132,255,0.25)" : "rgba(0,122,255,0.15)";

  return (
    <svg viewBox="0 0 200 140" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: "100%", height: "100%" }}>
      <defs>
        <radialGradient id="bsg1" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={c1} stopOpacity="0.9" />
          <stop offset="60%" stopColor={c2} stopOpacity="0.6" />
          <stop offset="100%" stopColor={c3} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="bsg2" cx="40%" cy="40%" r="50%">
          <stop offset="0%" stopColor={c2} stopOpacity="0.7" />
          <stop offset="100%" stopColor={c1} stopOpacity="0" />
        </radialGradient>
        <filter id="bsblur">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>

      {/* Glow base */}
      <ellipse cx="100" cy="80" rx="70" ry="50" fill={glow} filter="url(#bsblur)" />

      {/* Main orb */}
      <motion.circle
        cx="100" cy="72" r="44"
        fill="url(#bsg1)"
        animate={{ scale: [1, 1.04, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Inner ring 1 */}
      <motion.ellipse
        cx="100" cy="72" rx="52" ry="36"
        stroke={c1} strokeWidth="0.8" strokeOpacity="0.5" fill="none"
        animate={{ rotate: [0, 360] }}
        transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
        style={{ transformOrigin: "100px 72px" }}
      />

      {/* Inner ring 2 */}
      <motion.ellipse
        cx="100" cy="72" rx="38" ry="52"
        stroke={c2} strokeWidth="0.8" strokeOpacity="0.4" fill="none"
        animate={{ rotate: [0, -360] }}
        transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
        style={{ transformOrigin: "100px 72px" }}
      />

      {/* Highlight */}
      <ellipse cx="84" cy="56" rx="14" ry="10" fill="white" fillOpacity="0.18" />

      {/* Orbiting dot */}
      <motion.circle
        cx="100" cy="26" r="3.5"
        fill={c1}
        animate={{ rotate: [0, 360] }}
        transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
        style={{ transformOrigin: "100px 72px" }}
      />
      <motion.circle
        cx="148" cy="72" r="2.5"
        fill={c3}
        animate={{ rotate: [0, -360] }}
        transition={{ duration: 9, repeat: Infinity, ease: "linear" }}
        style={{ transformOrigin: "100px 72px" }}
      />
    </svg>
  );
}

// ── Beziehungen – flowing heart/connection shape ──────────────
function BeziehungenIllustration({ isDark }: { isDark: boolean }) {
  const c1 = isDark ? "#FF375F" : "#FF2D55";
  const c2 = isDark ? "#FF9F0A" : "#FF9500";
  const glow = isDark ? "rgba(255,55,95,0.2)" : "rgba(255,45,85,0.12)";

  return (
    <svg viewBox="0 0 200 140" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: "100%", height: "100%" }}>
      <defs>
        <radialGradient id="bzg1" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor={c1} stopOpacity="0.85" />
          <stop offset="70%" stopColor={c2} stopOpacity="0.5" />
          <stop offset="100%" stopColor={c2} stopOpacity="0" />
        </radialGradient>
        <filter id="bzblur">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>

      {/* Glow */}
      <ellipse cx="100" cy="78" rx="65" ry="45" fill={glow} filter="url(#bzblur)" />

      {/* Heart shape */}
      <motion.path
        d="M100 108 C60 88 36 68 36 50 C36 36 48 26 62 26 C74 26 86 34 100 46 C114 34 126 26 138 26 C152 26 164 36 164 50 C164 68 140 88 100 108Z"
        fill="url(#bzg1)"
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: "100px 70px" }}
      />

      {/* Inner highlight */}
      <motion.path
        d="M100 94 C76 80 58 66 58 54 C58 46 64 40 72 40 C82 40 90 46 100 56 C110 46 118 40 128 40 C136 40 142 46 142 54 C142 66 124 80 100 94Z"
        fill="white" fillOpacity="0.12"
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut", delay: 0.1 }}
        style={{ transformOrigin: "100px 70px" }}
      />

      {/* Sparkle dots */}
      {[[48, 32], [152, 32], [38, 70], [162, 70]].map(([x, y], i) => (
        <motion.circle
          key={i}
          cx={x} cy={y} r="2.5"
          fill={i % 2 === 0 ? c1 : c2}
          animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
          transition={{ duration: 2, repeat: Infinity, delay: i * 0.4 }}
        />
      ))}
    </svg>
  );
}

// ── Business Mindset – geometric growth chart ─────────────────
function BusinessIllustration({ isDark }: { isDark: boolean }) {
  const c1 = isDark ? "#30D158" : "#34C759";
  const c2 = isDark ? "#5AC8FA" : "#00C7BE";
  const glow = isDark ? "rgba(48,209,88,0.2)" : "rgba(52,199,89,0.12)";

  return (
    <svg viewBox="0 0 200 140" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: "100%", height: "100%" }}>
      <defs>
        <linearGradient id="biz1" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={c1} stopOpacity="0.9" />
          <stop offset="100%" stopColor={c2} stopOpacity="0.7" />
        </linearGradient>
        <linearGradient id="biz2" x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor={c1} stopOpacity="0.3" />
          <stop offset="100%" stopColor={c1} stopOpacity="0" />
        </linearGradient>
        <filter id="bizblur">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>

      {/* Glow */}
      <ellipse cx="100" cy="90" rx="70" ry="35" fill={glow} filter="url(#bizblur)" />

      {/* Area fill under chart */}
      <motion.path
        d="M30 110 L30 90 L60 72 L90 58 L120 42 L150 28 L170 22 L170 110 Z"
        fill="url(#biz2)"
        initial={{ opacity: 0, scaleY: 0 }}
        animate={{ opacity: 1, scaleY: 1 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
        style={{ transformOrigin: "100px 110px" }}
      />

      {/* Chart line */}
      <motion.path
        d="M30 90 L60 72 L90 58 L120 42 L150 28 L170 22"
        stroke="url(#biz1)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
        fill="none"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
      />

      {/* Data points */}
      {[[30, 90], [60, 72], [90, 58], [120, 42], [150, 28], [170, 22]].map(([x, y], i) => (
        <motion.circle
          key={i}
          cx={x} cy={y} r="4"
          fill={c1}
          stroke="white" strokeWidth="1.5" strokeOpacity="0.6"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 + i * 0.18, duration: 0.3 }}
        />
      ))}

      {/* Arrow up */}
      <motion.path
        d="M162 14 L170 22 L178 14"
        stroke={c2} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"
        animate={{ y: [-2, 0, -2] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Grid lines */}
      {[60, 80, 100].map((y, i) => (
        <line key={i} x1="28" y1={y} x2="172" y2={y} stroke={c1} strokeOpacity="0.1" strokeWidth="0.8" strokeDasharray="4 4" />
      ))}
    </svg>
  );
}

// ── Main export ───────────────────────────────────────────────

export default function CoachIllustration({ coachId, isDark }: CoachIllustrationProps) {
  switch (coachId) {
    case "big-shift":
      return <BigShiftIllustration isDark={isDark} />;
    case "beziehungen":
      return <BeziehungenIllustration isDark={isDark} />;
    case "business":
      return <BusinessIllustration isDark={isDark} />;
    default:
      return <BigShiftIllustration isDark={isDark} />;
  }
}
