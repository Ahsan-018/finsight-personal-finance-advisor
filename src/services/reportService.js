import { jsPDF } from 'jspdf';
import {
  CATEGORY_COLORS,
  formatCurrency,
  formatDate,
  formatMonthKeyLabel,
  getMonthKey,
  getRecentMonthKeys,
} from '../utils/formatters';

export const reportService = {
  buildMonthlyTrends(transactions, monthsCount = 6) {
    const keys = getRecentMonthKeys(monthsCount).reverse();
    return keys.map((monthKey) => {
      const monthTx = transactions.filter((t) => getMonthKey(t.date) === monthKey);
      const income = monthTx
        .filter((t) => t.type === 'income')
        .reduce((s, t) => s + Number(t.amount), 0);
      const expense = monthTx
        .filter((t) => t.type === 'expense')
        .reduce((s, t) => s + Number(t.amount), 0);
      const [y, m] = monthKey.split('-').map(Number);
      const label = new Date(y, m - 1, 1).toLocaleDateString('en-US', {
        month: 'short',
        year: '2-digit',
      });
      return {
        monthKey,
        label,
        income,
        expense,
        savings: Math.max(0, income - expense),
        net: income - expense,
      };
    });
  },

  buildWeeklyBreakdown(transactions, selectedMonth) {
    const monthTx = transactions.filter((t) => getMonthKey(t.date) === selectedMonth);
    const weeks = [
      { label: 'Week 1 (1–7)', income: 0, expense: 0, net: 0 },
      { label: 'Week 2 (8–14)', income: 0, expense: 0, net: 0 },
      { label: 'Week 3 (15–21)', income: 0, expense: 0, net: 0 },
      { label: 'Week 4 (22–31)', income: 0, expense: 0, net: 0 },
    ];

    monthTx.forEach((t) => {
      const day = new Date(t.date).getDate();
      const idx = day <= 7 ? 0 : day <= 14 ? 1 : day <= 21 ? 2 : 3;
      if (t.type === 'income') {
        weeks[idx].income += Number(t.amount);
      } else {
        weeks[idx].expense += Number(t.amount);
      }
      weeks[idx].net = weeks[idx].income - weeks[idx].expense;
    });

    return weeks;
  },

  buildCategoryBreakdown(transactions, selectedMonth) {
    const monthExpenses = transactions.filter(
      (t) => t.type === 'expense' && getMonthKey(t.date) === selectedMonth
    );
    const totals = {};
    monthExpenses.forEach((t) => {
      totals[t.category] = (totals[t.category] || 0) + Number(t.amount);
    });
    const grandTotal = Object.values(totals).reduce((s, v) => s + v, 0);

    return Object.entries(totals)
      .map(([name, value]) => ({
        name,
        value,
        percentage: grandTotal > 0 ? Math.round((value / grandTotal) * 100) : 0,
        color: CATEGORY_COLORS[name] || '#64748B',
      }))
      .sort((a, b) => b.value - a.value);
  },

  exportCsv({ transactions, selectedMonth, currency }) {
    const filtered = transactions.filter((t) => getMonthKey(t.date) === selectedMonth);
    const header = ['Date', 'Type', 'Category', 'Description', 'Payment Method', `Amount (${currency})`];
    const rows = filtered.map((t) => [
      t.date,
      t.type,
      `"${t.category}"`,
      `"${(t.description || '').replace(/"/g, '""')}"`,
      `"${t.paymentMethod || ''}"`,
      t.amount,
    ]);
    const csvContent = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `finsight-report-${selectedMonth}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  },

  exportPdf({ transactions, budgets, goals, selectedMonth, currency, user }) {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const monthLabel = formatMonthKeyLabel(selectedMonth);
    const fmt = (v) => formatCurrency(v, currency);

    const monthTx = transactions.filter((t) => getMonthKey(t.date) === selectedMonth);
    const income = monthTx
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + Number(t.amount), 0);
    const expenses = monthTx
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + Number(t.amount), 0);
    const netSavings = income - expenses;
    const savingsRate = income > 0 ? ((netSavings / income) * 100).toFixed(1) : '0.0';

    // Header
    doc.setFillColor(11, 21, 40);
    doc.rect(0, 0, 595, 92, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.text('FinSight Financial Summary Report', 40, 42);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(203, 213, 225);
    doc.text(
      `Account: ${user?.fullName || 'Member'}  |  Period: ${monthLabel}  |  Generated: ${formatDate(new Date().toISOString())}`,
      40,
      66
    );

    // Summary Metrics
    let y = 128;
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('Monthly Overview', 40, y);

    y += 22;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.text(`Total Income: ${fmt(income)}`, 40, y);
    doc.text(`Total Expenses: ${fmt(expenses)}`, 210, y);
    doc.text(`Net Savings: ${fmt(netSavings)} (${savingsRate}%)`, 380, y);

    // Category Breakdown
    y += 34;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('Category Spending Breakdown', 40, y);
    y += 18;
    const categories = this.buildCategoryBreakdown(transactions, selectedMonth);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    if (categories.length === 0) {
      doc.text('No expenses recorded for this period.', 40, y);
      y += 18;
    } else {
      categories.slice(0, 8).forEach((cat) => {
        doc.text(`${cat.name}`, 40, y);
        doc.text(`${fmt(cat.value)} (${cat.percentage}%)`, 380, y);
        y += 16;
      });
    }

    // Active Budgets
    y += 18;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('Budget Utilization', 40, y);
    y += 18;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    const activeBudgets = budgets.filter((b) => b.month === selectedMonth);
    if (activeBudgets.length === 0) {
      doc.text('No budgets configured for this month.', 40, y);
      y += 18;
    } else {
      activeBudgets.slice(0, 7).forEach((b) => {
        const spent = monthTx
          .filter((t) => t.type === 'expense' && t.category === b.category)
          .reduce((s, t) => s + Number(t.amount), 0);
        const pct = b.limit > 0 ? Math.round((spent / b.limit) * 100) : 0;
        doc.text(`${b.category}`, 40, y);
        doc.text(`${fmt(spent)} / ${fmt(b.limit)} (${pct}%)`, 360, y);
        y += 16;
      });
    }

    // Savings Goals
    y += 18;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('Savings Goals Status', 40, y);
    y += 18;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    goals.slice(0, 5).forEach((g) => {
      const pct = g.targetAmount > 0 ? Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100)) : 0;
      doc.text(`${g.title}`, 40, y);
      doc.text(`${fmt(g.currentAmount)} / ${fmt(g.targetAmount)} (${pct}%)`, 360, y);
      y += 16;
    });

    // Recent Ledger
    y += 20;
    if (y > 680) {
      doc.addPage();
      y = 50;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('Recent Transactions', 40, y);
    y += 18;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    monthTx.slice(0, 12).forEach((t) => {
      if (y > 780) {
        doc.addPage();
        y = 50;
      }
      const sign = t.type === 'income' ? '+' : '-';
      doc.text(`${formatDate(t.date, 'short')}  |  ${t.category}`, 40, y);
      doc.text((t.description || '').slice(0, 36), 210, y);
      doc.text(`${sign}${fmt(t.amount)}`, 460, y);
      y += 15;
    });

    doc.save(`finsight-financial-report-${selectedMonth}.pdf`);
  },
};
