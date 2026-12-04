import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { transactionService } from '../services/transactionService';
import { budgetService } from '../services/budgetService';
import { goalService } from '../services/goalService';
import { notificationService } from '../services/notificationService';
import { formatCurrency, getMonthKey } from '../utils/formatters';
import { useAuth } from './AuthContext';

const FinanceContext = createContext(null);

export function FinanceProvider({ children }) {
  const { user, updateProfile } = useAuth();

  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [goals, setGoals] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(() => getMonthKey(new Date()));
  const [toasts, setToasts] = useState([]);

  const currency = user?.currency || 'PKR';

  const addToast = useCallback((message, tone = 'success') => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const loadFinanceData = useCallback(async () => {
    setLoading(true);
    try {
      const [txData, budgetData, goalData] = await Promise.all([
        transactionService.getAll(),
        budgetService.getAll(),
        goalService.getAll(),
      ]);
      setTransactions(txData);
      setBudgets(budgetData);
      setGoals(goalData);
      setNotifications(notificationService.getAll());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFinanceData();
  }, [loadFinanceData]);

  const checkBudgetThresholdAlert = useCallback(
    (updatedTransactions, category, monthKey) => {
      const targetBudget = budgets.find(
        (b) => b.category === category && b.month === monthKey
      );
      if (!targetBudget) return;

      const spent = updatedTransactions
        .filter(
          (t) =>
            t.type === 'expense' &&
            t.category === category &&
            getMonthKey(t.date) === monthKey
        )
        .reduce((s, t) => s + Number(t.amount), 0);

      const pct = targetBudget.limit > 0 ? Math.round((spent / targetBudget.limit) * 100) : 0;

      if (pct >= 100) {
        const updatedNotes = notificationService.add({
          type: 'danger',
          title: `${category} budget exceeded`,
          message: `Spending reached ${formatCurrency(spent, currency)} of your ${formatCurrency(targetBudget.limit, currency)} limit (${pct}%).`,
          link: '/budgets',
        });
        setNotifications(updatedNotes);
      } else if (pct >= 80) {
        const updatedNotes = notificationService.add({
          type: 'warning',
          title: `${category} budget approaching limit`,
          message: `You have used ${pct}% of your ${formatCurrency(targetBudget.limit, currency)} ${category} budget.`,
          link: '/budgets',
        });
        setNotifications(updatedNotes);
      }
    },
    [budgets, currency]
  );

  const addTransaction = async (payload) => {
    const created = await transactionService.create(payload);
    const updated = [created, ...transactions].sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    );
    setTransactions(updated);
    if (created.type === 'expense') {
      checkBudgetThresholdAlert(updated, created.category, getMonthKey(created.date));
    }
    addToast(`${created.type === 'income' ? 'Income' : 'Expense'} added successfully.`);
    return created;
  };

  const updateTransaction = async (id, payload) => {
    const updatedItem = await transactionService.update(id, payload);
    const updated = transactions
      .map((t) => (t.id === id ? updatedItem : t))
      .sort((a, b) => new Date(b.date) - new Date(a.date));
    setTransactions(updated);
    addToast('Transaction updated.');
    return updatedItem;
  };

  const deleteTransaction = async (id) => {
    await transactionService.remove(id);
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    addToast('Transaction deleted.', 'info');
  };

  const addBudget = async (payload) => {
    const created = await budgetService.create(payload);
    setBudgets((prev) => [created, ...prev]);
    addToast(`Budget set for ${created.category}.`);
    return created;
  };

  const updateBudget = async (id, payload) => {
    const updatedItem = await budgetService.update(id, payload);
    setBudgets((prev) => prev.map((b) => (b.id === id ? updatedItem : b)));
    addToast('Budget limit updated.');
    return updatedItem;
  };

  const deleteBudget = async (id) => {
    await budgetService.remove(id);
    setBudgets((prev) => prev.filter((b) => b.id !== id));
    addToast('Budget removed.', 'info');
  };

  const addGoal = async (payload) => {
    const created = await goalService.create(payload);
    setGoals((prev) => [created, ...prev]);
    addToast(`Savings goal "${created.title}" created.`);
    return created;
  };

  const updateGoal = async (id, payload) => {
    const updatedItem = await goalService.update(id, payload);
    setGoals((prev) => prev.map((g) => (g.id === id ? updatedItem : g)));
    addToast('Savings goal updated.');
    return updatedItem;
  };

  const contributeToGoal = async (id, amount) => {
    const prevGoal = goals.find((g) => g.id === id);
    const updatedItem = await goalService.addContribution(id, amount);
    setGoals((prev) => prev.map((g) => (g.id === id ? updatedItem : g)));

    if (
      prevGoal &&
      prevGoal.currentAmount < prevGoal.targetAmount &&
      updatedItem.currentAmount >= updatedItem.targetAmount
    ) {
      const updatedNotes = notificationService.add({
        type: 'success',
        title: `Goal completed: ${updatedItem.title}`,
        message: `You reached 100% of your ${formatCurrency(updatedItem.targetAmount, currency)} savings target.`,
        link: '/goals',
      });
      setNotifications(updatedNotes);
    }

    addToast(`Added ${formatCurrency(amount, currency)} to ${updatedItem.title}.`);
    return updatedItem;
  };

  const deleteGoal = async (id) => {
    await goalService.remove(id);
    setGoals((prev) => prev.filter((g) => g.id !== id));
    addToast('Savings goal deleted.', 'info');
  };

  const markNotificationRead = (id) => {
    setNotifications(notificationService.markAsRead(id));
  };

  const markAllNotificationsRead = () => {
    setNotifications(notificationService.markAllAsRead());
  };

  const removeNotification = (id) => {
    setNotifications(notificationService.remove(id));
  };

  const setCurrency = async (nextCurrency) => {
    await updateProfile({ currency: nextCurrency });
    addToast(`Display currency switched to ${nextCurrency}.`);
  };

  const resetDemoData = async () => {
    const tx = transactionService.resetToSeed();
    const bdg = budgetService.resetToSeed();
    const gl = goalService.resetToSeed();
    setTransactions(tx);
    setBudgets(bdg);
    setGoals(gl);
    addToast('Demo financial data restored to defaults.');
  };

  // Derived financial aggregates computed cleanly from live transactions & goals
  const summary = useMemo(() => {
    const allIncome = transactions
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + Number(t.amount), 0);
    const allExpenses = transactions
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + Number(t.amount), 0);

    const monthlyTx = transactions.filter((t) => getMonthKey(t.date) === selectedMonth);
    const monthlyIncome = monthlyTx
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + Number(t.amount), 0);
    const monthlyExpenses = monthlyTx
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + Number(t.amount), 0);

    const totalGoalSavings = goals.reduce((s, g) => s + Number(g.currentAmount), 0);

    return {
      totalBalance: allIncome - allExpenses,
      monthlyIncome,
      monthlyExpenses,
      monthlyNet: monthlyIncome - monthlyExpenses,
      totalSavings: totalGoalSavings,
      savingsRate:
        monthlyIncome > 0 ? ((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100 : 0,
    };
  }, [transactions, goals, selectedMonth]);

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  return (
    <FinanceContext.Provider
      value={{
        transactions,
        budgets,
        goals,
        notifications,
        unreadNotificationsCount,
        loading,
        selectedMonth,
        setSelectedMonth,
        currency,
        setCurrency,
        summary,
        toasts,
        addToast,
        dismissToast,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        addBudget,
        updateBudget,
        deleteBudget,
        addGoal,
        updateGoal,
        contributeToGoal,
        deleteGoal,
        markNotificationRead,
        markAllNotificationsRead,
        removeNotification,
        resetDemoData,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance must be used inside FinanceProvider');
  return ctx;
}
