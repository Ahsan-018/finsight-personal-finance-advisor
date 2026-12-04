import { createSeedNotifications } from '../data/mockSeedData';

const STORAGE_KEY = 'finsight_notifications';

function ensureInitialized() {
  const existing = localStorage.getItem(STORAGE_KEY);
  if (!existing) {
    const seed = createSeedNotifications();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }
  try {
    return JSON.parse(existing);
  } catch {
    const seed = createSeedNotifications();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }
}

function saveAll(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export const notificationService = {
  getAll() {
    return ensureInitialized();
  },

  add(notification) {
    const list = ensureInitialized();
    const newItem = {
      id: `ntf_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      read: false,
      ...notification,
    };
    const updated = [newItem, ...list].slice(0, 30);
    saveAll(updated);
    return updated;
  },

  markAsRead(id) {
    const list = ensureInitialized();
    const updated = list.map((item) =>
      item.id === id ? { ...item, read: true } : item
    );
    saveAll(updated);
    return updated;
  },

  markAllAsRead() {
    const list = ensureInitialized();
    const updated = list.map((item) => ({ ...item, read: true }));
    saveAll(updated);
    return updated;
  },

  remove(id) {
    const list = ensureInitialized();
    const updated = list.filter((item) => item.id !== id);
    saveAll(updated);
    return updated;
  },
};
