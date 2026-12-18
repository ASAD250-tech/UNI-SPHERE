import type { AppDatabase } from '../types';
import { createSeedDatabase } from '../data/seedData';

const DB_STORAGE_KEY = 'unisphere_local_preview_db_v1';
const SESSION_USER_KEY = 'unisphere_local_preview_session_uid_v1';

/**
 * Local Preview Persistence Service.
 *
 * Firebase setup was declined for this session, so this service intentionally
 * stores workspace records in browser localStorage rather than pretending a
 * live Firestore database or Firebase Auth backend is attached.
 */
export function loadDatabase(): AppDatabase {
  try {
    const raw = window.localStorage.getItem(DB_STORAGE_KEY);
    if (!raw) {
      const seed = createSeedDatabase();
      saveDatabase(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as AppDatabase;
    if (!parsed || !Array.isArray(parsed.users) || !Array.isArray(parsed.announcements)) {
      const seed = createSeedDatabase();
      saveDatabase(seed);
      return seed;
    }
    return parsed;
  } catch {
    return createSeedDatabase();
  }
}

export function saveDatabase(db: AppDatabase): void {
  try {
    window.localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
  } catch (err) {
    console.error('Failed to persist local preview state:', err);
  }
}

export function resetDatabase(): AppDatabase {
  const seed = createSeedDatabase();
  saveDatabase(seed);
  return seed;
}

export function loadSessionUserId(): string | null {
  try {
    return window.localStorage.getItem(SESSION_USER_KEY);
  } catch {
    return null;
  }
}

export function saveSessionUserId(userId: string | null): void {
  try {
    if (userId) {
      window.localStorage.setItem(SESSION_USER_KEY, userId);
    } else {
      window.localStorage.removeItem(SESSION_USER_KEY);
    }
  } catch (err) {
    console.error('Failed to update local preview session:', err);
  }
}
