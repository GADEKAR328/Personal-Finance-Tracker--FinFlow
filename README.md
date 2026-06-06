# 💹 FinFlow — Personal Finance Dashboard

A fully client-side personal finance tracker built with vanilla HTML, CSS, and JavaScript. No backend, no frameworks — just open `index.html` in a browser.

## ✨ Features

- **Dashboard** — Income, expenses, savings, net worth, and a financial health score at a glance
- **Transactions** — Log income and expenses with categories, search, and filters
- **Budget Planner** — Set monthly category budgets with visual progress bars
- **Savings Goals** — Track progress toward financial goals with deadlines
- **Investments** — Portfolio tracker with P&L for stocks, mutual funds, ETFs, FDs, and crypto
- **Debt & EMI** — Track loans and EMIs with repayment progress
- **Subscriptions** — Manage recurring payments with renewal alerts
- **Reports** — Monthly summaries with charts, CSV and PDF export
- **Dark / Light Mode** — Toggle between themes; preference is saved
- **Fully Offline** — All data stored in `localStorage`, nothing sent to any server

## 🗂 Project Structure

```
finflow/
├── index.html          # Main HTML entry point
├── css/
│   └── style.css       # All styles (CSS variables, components, responsive)
└── js/
    ├── db.js           # localStorage wrapper + utility functions
    ├── navigation.js   # Page routing and sidebar
    ├── charts.js       # Dashboard stats and Chart.js rendering
    ├── transactions.js # Transaction list, filters, CRUD helpers
    ├── budget.js       # Budget planner render and CRUD
    ├── savings.js      # Savings goals render and CRUD
    ├── investments.js  # Investment portfolio render and CRUD
    ├── debt.js         # Debt/EMI tracker render and CRUD
    ├── subscriptions.js# Subscriptions render and CRUD
    ├── reports.js      # Monthly reports, CSV and PDF export
    ├── modals.js       # All modal HTML templates and form save logic
    └── app.js          # Theme toggle, toast notifications, app init
```

## 🚀 Getting Started

1. Clone or download this repository
2. Open `index.html` in any modern browser
3. No build step, no install, no server required

```bash
git clone https://github.com/your-username/finflow.git
cd finflow
open index.html   # macOS
# or just double-click index.html on Windows/Linux
```

## 🛠 Tech Stack

- **HTML5** — Semantic markup
- **CSS3** — Custom properties, Grid, Flexbox, animations
- **Vanilla JavaScript** — ES6+, no frameworks
- **[Chart.js 4.4](https://www.chartjs.org/)** — Charts (loaded via CDN)
- **localStorage** — Client-side data persistence

## 📱 Responsive

Works on desktop, tablet, and mobile. Sidebar collapses to a hamburger menu on smaller screens.

## 📄 License

MIT — free to use and modify.
