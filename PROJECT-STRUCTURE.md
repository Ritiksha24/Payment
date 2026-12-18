# Project structure

- `app/` — Next.js App Router pages, global styles and AI API route.
- `components/Dashboard.js` — dashboard shell, navigation, forms, charts and feature screens.
- `context/FinanceContext.js` — shared React Context state and localStorage persistence.
- `.env.example` — optional Gemini and Supabase environment variables.
- `README.md` — setup and run instructions.

## Assignment concepts demonstrated
- React components and props: `StatCard`, `Modal`, `TransactionList`, `BudgetProgress`.
- State and effects: `useState`, `useEffect`, `useMemo`.
- Context API: `createContext`, Provider and `useContext`.
- Controlled forms and validation: transaction, budget and goal forms.
- Conditional and list rendering: page switching, empty states, mapped transactions/budgets/goals.
- API integration: `fetch('/api/assistant')` and a Next.js route handler.
- CRUD: transaction add/edit/delete; budget and goal create/delete/update.
- Responsive layout: CSS Grid, Flexbox and responsive breakpoints.
