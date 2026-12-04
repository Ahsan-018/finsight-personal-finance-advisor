import { createSeedBudgets } from '../data/mockSeedData';
// Future backend integration:
// import api from './api';

const STORAGE_KEY = 'finsight_budgets';

function ensureInitialized() {
  const existing = localStorage.getItem(STORAGE_KEY);
  if (!existing) {
    const seed = createSeedBudgets();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }
  try {
    return JSON.parse(existing);
  } catch {
    const seed = createSeedBudgets();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }
}

function saveAll(budgets) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(budgets));
}

export const budgetService = {
  async getAll() {
    // Future: const { data } = await api.get('/budgets'); return data;
    return ensureInitialized();
  },

  async create(payload) {
    // Future: const { data } = await api.post('/budgets', payload); return data;
    const list = ensureInitialized();
    const duplicate = list.find(
      (b) => b.category === payload.category && b.month === payload.month
    );
    if (duplicate) {
      throw new Error(`A budget for "${payload.category}" already exists for this month.`);
    }
    const newItem = {
      ...payload,
      id: `bdg_${Date.now()}`,
      limit: Number(payload.limit),
    };
    const updated = [newItem, ...list];
    saveAll(updated);
    return newItem;
  },

  async update(id, payload) {
    // Future: const { data } = await api.put(`/budgets/${id}`, payload); return data;
    const list = ensureInitialized();
    const updated = list.map((b) =>
      b.id === id ? { ...b, ...payload, limit: Number(payload.limit) } : b
    );
    saveAll(updated);
    return updated.find((b) => b.id === id);
  },

  async remove(id) {
    // Future: await api.delete(`/budgets/${id}`);
    const list = ensureInitialized();
    const updated = list.filter((b) => b.id !== id);
    saveAll(updated);
    return true;
  },

  resetToSeed() {
    const seed = createSeedBudgets();
    saveAll(seed);
    return seed;
  },
};
