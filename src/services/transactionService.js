import { createSeedTransactions } from '../data/mockSeedData';
// Future backend integration:
// import api from './api';

const STORAGE_KEY = 'finsight_transactions';

function ensureInitialized() {
  const existing = localStorage.getItem(STORAGE_KEY);
  if (!existing) {
    const seed = createSeedTransactions();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }
  try {
    return JSON.parse(existing);
  } catch {
    const seed = createSeedTransactions();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }
}

function saveAll(transactions) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

export const transactionService = {
  async getAll() {
    // Future: const { data } = await api.get('/transactions'); return data;
    const list = ensureInitialized();
    return [...list].sort((a, b) => new Date(b.date) - new Date(a.date));
  },

  async create(payload) {
    // Future: const { data } = await api.post('/transactions', payload); return data;
    const list = ensureInitialized();
    const newItem = {
      ...payload,
      id: `tx_${Date.now()}`,
      amount: Number(payload.amount),
    };
    const updated = [newItem, ...list];
    saveAll(updated);
    return newItem;
  },

  async update(id, payload) {
    // Future: const { data } = await api.put(`/transactions/${id}`, payload); return data;
    const list = ensureInitialized();
    const updated = list.map((tx) =>
      tx.id === id ? { ...tx, ...payload, amount: Number(payload.amount) } : tx
    );
    saveAll(updated);
    return updated.find((tx) => tx.id === id);
  },

  async remove(id) {
    // Future: await api.delete(`/transactions/${id}`);
    const list = ensureInitialized();
    const updated = list.filter((tx) => tx.id !== id);
    saveAll(updated);
    return true;
  },

  resetToSeed() {
    const seed = createSeedTransactions();
    saveAll(seed);
    return seed;
  },
};
