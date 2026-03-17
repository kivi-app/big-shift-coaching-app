/* ============================================================
   FAVORITES UTILITY
   Shared storage for saved chat messages and journal entries.
   Key: "favorites_v1"
   ============================================================ */

export type FavoriteType = "chat" | "journal";

export interface FavoriteItem {
  id: string;
  type: FavoriteType;
  savedAt: string; // ISO string
  // Chat-specific
  coachId?: string;
  coachName?: string;
  coachGradientLight?: string;
  coachGradientDark?: string;
  messageRole?: "user" | "ai";
  messageText?: string;
  messageTime?: string; // ISO string
  // Journal-specific
  journalTitle?: string;
  journalContent?: string;
  journalDate?: string; // ISO string
  journalPromptCategory?: string;
  journalPromptGradient?: string;
  journalPromptDarkGradient?: string;
}

const STORAGE_KEY = "favorites_v1";

export function loadFavorites(): FavoriteItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as FavoriteItem[];
  } catch {
    return [];
  }
}

export function saveFavorites(items: FavoriteItem[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function addFavorite(item: Omit<FavoriteItem, "savedAt">): void {
  const existing = loadFavorites();
  if (existing.some((f) => f.id === item.id)) return; // already saved
  saveFavorites([{ ...item, savedAt: new Date().toISOString() }, ...existing]);
}

export function removeFavorite(id: string): void {
  const existing = loadFavorites();
  saveFavorites(existing.filter((f) => f.id !== id));
}

export function isFavorite(id: string): boolean {
  return loadFavorites().some((f) => f.id === id);
}
