const SEEN_STORAGE_PREFIX = 'dsavation_seen_announcements_';
const MAX_STORED_SEEN_IDS = 200;

export const ANNOUNCEMENTS_UPDATED_EVENT = 'dsavation:announcements-updated';
export const ANNOUNCEMENTS_SEEN_EVENT = 'dsavation:announcements-seen';

export function getSeenAnnouncementIds(userId) {
  if (!userId || typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(`${SEEN_STORAGE_PREFIX}${userId}`);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set();
  } catch {
    return new Set();
  }
}

export function markAnnouncementsSeen(userId, ids) {
  if (!userId || !Array.isArray(ids) || ids.length === 0 || typeof window === 'undefined') return;
  try {
    const existing = [...getSeenAnnouncementIds(userId)];
    const merged = [...new Set([...ids.map(String), ...existing])].slice(0, MAX_STORED_SEEN_IDS);
    window.localStorage.setItem(`${SEEN_STORAGE_PREFIX}${userId}`, JSON.stringify(merged));
    window.dispatchEvent(new CustomEvent(ANNOUNCEMENTS_SEEN_EVENT, { detail: { userId } }));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function notifyAnnouncementsUpdated(announcements) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(ANNOUNCEMENTS_UPDATED_EVENT, {
      detail: Array.isArray(announcements) ? { announcements } : null,
    })
  );
}
