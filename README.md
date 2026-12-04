# FinSight — AI Personal Finance Advisor

A modern React.js frontend for personal finance tracking, category budgeting, savings goals, financial analytics, and conversational AI advisory — engineered with a modular service layer for seamless integration with a **Node.js + Express.js + MongoDB** (MERN) backend.

---

## Key Features

- **Financial Overview & Analytics:** Interactive cashflow visualizations, monthly income vs. expense comparisons, and category spending breakdowns built with Recharts.
- **Transaction Ledger:** Full CRUD tracking for income and expenses with multi-currency support (PKR default), payment method tagging, and category filters.
- **Smart Category Budgeting:** Monthly spending caps with visual threshold alerts (80% warning and 100% breach notifications).
- **Goal-First Savings Allocation:** Dedicated savings targets with contribution tracking and milestone completion alerts.
- **AI Financial Advisor:** Conversational financial assistant interface for spending insights, month-over-month comparisons, and budget optimization.
- **Reports & Theme Support:** Comparative monthly statements, notification center, and seamless Light/Dark mode switching.

---

## Tech Stack

- **Framework:** React.js (Vite)
- **Routing:** React Router DOM
- **Styling:** Tailwind CSS
- **Charts & Icons:** Recharts, Lucide React
- **HTTP Client:** Axios (JWT Bearer interceptor configured)
- **Target Backend:** Node.js, Express.js, MongoDB

---

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables** *(optional for future backend connection)*:
   ```bash
   cp .env.example .env
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Build for production:**
   ```bash
   npm run build
   ```

---

## Project Structure

```text
finsight/
├── src/
│   ├── assets/images/          # Static brand & avatar assets
│   ├── components/
│   │   ├── budgets/            # Budget creation & editing modals
│   │   ├── charts/             # Recharts visualizations (IncomeExpense, CategoryDonut, MonthlyTrend, SavingsTrend)
│   │   ├── common/             # Reusable UI primitives (Modal, ConfirmDialog, EmptyState, SkeletonLoader, ToastContainer)
│   │   ├── goals/              # Goal creation & contribution modals
│   │   ├── layout/             # Authenticated shell (AppLayout, Sidebar, TopHeader, NotificationDropdown)
│   │   └── transactions/       # Transaction entry & edit modals
│   ├── context/                # Global state management (AuthContext, FinanceContext)
│   ├── data/                   # Multi-month PKR seed dataset (mockSeedData.js)
│   ├── pages/                  # Public & authenticated route views
│   ├── services/               # Modular API & mock service layer
│   └── utils/                  # Currency conversion, date formatting & validation helpers
├── .env.example                # Environment variable template
├── index.html
└── package.json
```

---

## MERN Backend Integration Map

The `src/services/` directory decouples UI components from data persistence, allowing mock local storage services to be swapped directly with REST API endpoints:

| Service File | Target Backend Endpoint(s) | Responsibility |
| :--- | :--- | :--- |
| `src/services/api.js` | `VITE_API_BASE_URL` | Centralized Axios instance with JWT Bearer token interceptor |
| `src/services/authService.js` | `/api/auth/login`, `/api/auth/register`, `/api/auth/forgot-password`, `/api/auth/profile` | User authentication, session management & profile updates |
| `src/services/transactionService.js` | `/api/transactions` | Income & expense CRUD operations |
| `src/services/budgetService.js` | `/api/budgets` | Monthly category budget limits & tracking |
| `src/services/goalService.js` | `/api/goals`, `/api/goals/:id/contribute` | Savings goals & deposit contributions |
| `src/services/aiService.js` | `POST /api/ai/chat` | Conversational AI financial advisory queries |
| `src/services/reportService.js` | `/api/reports` | Comparative monthly summaries & analytics |
| `src/services/notificationService.js` | `/api/notifications` | Budget threshold & goal milestone alerts |
