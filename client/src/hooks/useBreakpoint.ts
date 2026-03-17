import { useState, useEffect } from "react";

/**
 * Responsive breakpoint hook – mirrors the same logic used in AppleSidebar.
 * Mobile:  < 768px  → no sidebar, hamburger only
 * Tablet:  768–1023px → collapsed icon sidebar (64px)
 * Desktop: ≥ 1024px → full sidebar (260px)
 */
export function useBreakpoint() {
  const [width, setWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1200
  );

  useEffect(() => {
    const handler = () => setWidth(window.innerWidth);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);

  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const isDesktop = width >= 1024;

  /** Left margin to offset the sidebar */
  const sidebarOffset = isMobile ? 0 : isTablet ? 64 : 260;

  return { isMobile, isTablet, isDesktop, sidebarOffset, width };
}
