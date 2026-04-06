# Finance Dashboard UI

A frontend-only finance dashboard built for the Zorvyn Frontend Developer Intern assignment.

## Live Features Implemented

- Dashboard overview with summary cards:
  - Total Balance
  - Total Income
  - Total Expenses
- Time-based visualization:
  - Cumulative monthly balance trend line chart (SVG)
- Categorical visualization:
  - Spending breakdown by category (percentage bars)
- Transactions section:
  - Date, description, category, type, amount
  - Search (description/category/amount/date)
  - Filter by type and category
  - Sort by date, description, category, type, amount
- Basic role-based UI simulation:
  - Viewer: read-only
  - Admin: can add/edit transactions
  - Role switch via dropdown
- Insights section:
  - Highest spending category
  - Monthly expense comparison
  - Observation based on savings rate
- State management:
  - Centralized app state in plain JavaScript
  - Transactions, filters, role, theme managed in state
- UX polish:
  - Responsive layout for mobile and desktop
  - Empty state handling for filtered transactions and charts
  - Theme toggle (light/dark)
  - Local persistence via `localStorage`

## Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript (ES6)

No backend dependency and no build step required.

## How to Run

1. Clone the repo:
   ```bash
   git clone https://github.com/AY-10/finance-dashboard-ui.git
   ```
2. Open the `finance-dashboard-ui` folder.
3. Launch `index.html` in a browser.

## Project Structure

```text
finance-dashboard-ui/
  index.html
  styles.css
  app.js
  README.md
```

## Notes and Assumptions

- Data is mock/static initially and then persisted in browser `localStorage`.
- All amounts are represented in INR.
- Role switching is UI-simulated only (no backend authorization).

## Evaluation Mapping

- Design and Creativity: expressive visual style with custom typography and gradient atmosphere.
- Responsiveness: adaptive grid and mobile-first breakpoints.
- Functionality: covers dashboard cards, charts, transaction tools, and role-based actions.
- User Experience: clear controls, readable table, empty states, and smooth interactions.
- Technical Quality: modular JS functions and single source of truth for state.
- Documentation: setup, architecture, and feature explanation included.
