import { createSeedGoals } from '../data/mockSeedData';
// Future backend integration:
// import api from './api';

const STORAGE_KEY = 'finsight_goals';

function ensureInitialized() {
  const existing = localStorage.getItem(STORAGE_KEY);
  if (!existing) {
    const seed = createSeedGoals();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }
  try {
    return JSON.parse(existing);
  } catch {
    const seed = createSeedGoals();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }
}

function saveAll(goals) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
}

export const goalService = {
  async getAll() {
    // Future: const { data } = await api.get('/goals'); return data;
    return ensureInitialized();
  },

  async create(payload) {
    // Future: const { data } = await api.post('/goals', payload); return data;
    const list = ensureInitialized();
    const newItem = {
      ...payload,
      id: `gol_${Date.now()}`,
      targetAmount: Number(payload.targetAmount),
      currentAmount: Number(payload.currentAmount || 0),
    };
    const updated = [newItem, ...list];
    saveAll(updated);
    return newItem;
  },

  async update(id, payload) {
    // Future: const { data } = await api.put(`/goals/${id}`, payload); return data;
    const list = ensureInitialized();
    const updated = list.map((g) =>
      g.id === id
        ? {
            ...g,
            ...payload,
            targetAmount: Number(payload.targetAmount),
            currentAmount: Number(payload.currentAmount),
          }
        : g
    );
    saveAll(updated);
    return updated.find((g) => g.id === id);
  },

  async addContribution(id, amount) {
    // Future: const { data } = await api.post(`/goals/${id}/contribute`, { amount }); return data;
    const list = ensureInitialized();
    const contribution = Number(amount);
    if (!Number.isFinite(contribution) || contribution <= 0) {
      throw new Error('Contribution amount must be greater than zero.');
    }
    const updated = list.map((g) => {
      if (g.id !== id) return g;
      return {
        ...g,
        currentAmount: g.currentAmount + contribution,
      };
    });
    saveAll(updated);
    return updated.find((g) => g.id === id);
  },

  async remove(id) {
    // Future: await api.delete(`/goals/${id}`);
    const list = ensureInitialized();
    const updated = list.filter((g) => g.id !== id);
    saveAll(updated);
    return true;
  },

  resetToSeed() {
    const seed = createSeedGoals();
    saveAll(seed);
    return seed;
  },
};
