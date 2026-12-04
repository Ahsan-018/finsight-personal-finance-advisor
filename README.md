# FinSight — AI Personal Finance Advisor (Frontend)

A modern React.js frontend for personal finance tracking, category budgeting, savings goals, financial analytics, and conversational AI advisory, designed for seamless integration with a Node.js + Express.js + MongoDB backend.

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables (optional for future backend connection):
   ```bash
   cp .env.example .env
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```

## Folder Structure

- `src/components/common/` — Reusable UI primitives (`Modal`, `ConfirmDialog`, `EmptyState`, `SkeletonLoader`, `ToastContainer`)
- `src/components/layout/` — Authenticated shell (`AppLayout`, `Sidebar`, `TopHeader`, `NotificationDropdown`)
- `src/components/charts/` — Recharts visualizations (`IncomeExpenseChart`, `CategoryDonutChart`, `MonthlyTrendBarChart`, `SavingsTrendChart`)
- `src/components/transactions/`, `budgets/`, `goals/` — Feature-specific form modals
- `src/context/` — Global React Context (`AuthContext`, `FinanceContext`)
- `src/pages/` — Public and authenticated application routes
- `src/services/` — Service layer (`api.js`, `authService.js`, `transactionService.js`, `budgetService.js`, `goalService.js`, `aiService.js`, `reportService.js`, `notificationService.js`)
- `src/data/` — Multi-month PKR seed data
- `src/utils/` — Currency conversion, formatting, and validation helpers

## Mock Services Ready for MERN Backend Replacement

- `src/services/api.js` — Centralized Axios instance configured via `VITE_API_BASE_URL` with JWT Bearer token interceptor
- `src/services/authService.js` — Maps to `/api/auth/login`, `/api/auth/register`, `/api/auth/forgot-password`, and `/api/auth/profile`
- `src/services/transactionService.js` — Maps to `/api/transactions`
- `src/services/budgetService.js` — Maps to `/api/budgets`
- `src/services/goalService.js` — Maps to `/api/goals` and `/api/goals/:id/contribute`
- `src/services/aiService.js` — Maps to `POST /api/ai/chat`
